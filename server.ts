import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import JSZip from 'jszip';
import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  consumeOAuthState,
  createOAuthState,
  createSession,
  deleteSession,
  getRedirectUri,
  getSession,
  isAllowedRequestOrigin,
  registerLocalAccount,
  renderOAuthCallbackHtml,
  verifyLocalAccount,
} from './server/oauthHelpers.ts';

const GITHUB_AUTHORIZE_URL = 'https://github.com/login/oauth/authorize';
const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';
const GITHUB_USER_URL = 'https://api.github.com/user';

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/',
};

const STATE_COOKIE_BASE = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/auth/callback',
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

type MentorMode = 'hint' | 'explain' | 'review' | 'ask';
type ResponseLang = 'en' | 'tj' | 'ru';

const LANGUAGE_NAME: Record<ResponseLang, string> = {
  en: 'English',
  tj: 'Tajik (Тоҷикӣ)',
  ru: 'Russian (Русский)',
};

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function createApp() {
  const app = express();
  // Required so Express emits Secure cookies behind the TLS-terminating Nginx reverse proxy
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // --- Auth Status ---
  app.get('/api/auth/status', (req, res) => {
    const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    const session = getSession(sid);
    const missingEnv: string[] = [];
    if (!process.env['GITHUB_CLIENT_ID']?.trim()) missingEnv.push('GITHUB_CLIENT_ID');
    if (!process.env['GITHUB_CLIENT_SECRET']?.trim()) missingEnv.push('GITHUB_CLIENT_SECRET');
    res.json({
      connected: Boolean(session),
      githubConfigured: missingEnv.length === 0,
      missingEnv,
      callbackUrl: getRedirectUri('/auth/callback'),
      user: session ? session.user : null,
    });
  });

  // --- Local Email / Password Sign Up ---
  app.post('/api/auth/register', async (req, res) => {
    try {
      const email = sanitizeString(req.body?.email, 160).toLowerCase();
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const firstName = sanitizeString(req.body?.firstName, 80);
      const lastName = sanitizeString(req.body?.lastName, 80);

      if (!firstName || !lastName) {
        res.status(400).json({ error: 'Please enter both your name and surname.' });
        return;
      }
      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (password.length < 6 || password.length > 128) {
        res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
        return;
      }

      const result = await registerLocalAccount({ email, password, firstName, lastName });
      if (!result.ok) {
        res.status(409).json({ error: result.error });
        return;
      }

      const sessionId = createSession(result.user);
      res.cookie(SESSION_COOKIE_NAME, sessionId, {
        ...BASE_COOKIE_OPTIONS,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      res.status(201).json({ user: result.user });
    } catch {
      res.status(500).json({ error: 'Could not create your account right now. Please try again.' });
    }
  });

  // --- Local Email / Password Log In ---
  app.post('/api/auth/login', async (req, res) => {
    try {
      const email = sanitizeString(req.body?.email, 160).toLowerCase();
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!isValidEmail(email) || !password) {
        res.status(400).json({ error: 'Please enter a valid email and password.' });
        return;
      }

      const result = await verifyLocalAccount(email, password);
      if (!result.ok) {
        res.status(401).json({ error: result.error });
        return;
      }

      const sessionId = createSession(result.user);
      res.cookie(SESSION_COOKIE_NAME, sessionId, {
        ...BASE_COOKIE_OPTIONS,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      res.json({ user: result.user });
    } catch {
      res.status(500).json({ error: 'Could not sign in right now. Please try again.' });
    }
  });

  // --- GitHub OAuth 2.0 URL Generator ---
  app.get('/api/auth/url', (_req, res) => {
    const clientId = process.env['GITHUB_CLIENT_ID']?.trim();
    const clientSecret = process.env['GITHUB_CLIENT_SECRET']?.trim();
    const missingEnv: string[] = [];
    if (!clientId) missingEnv.push('GITHUB_CLIENT_ID');
    if (!clientSecret) missingEnv.push('GITHUB_CLIENT_SECRET');

    const callbackUrl = getRedirectUri('/auth/callback');
    if (!clientId || !clientSecret) {
      res.status(503).json({
        error: `GitHub Sign-In is missing ${missingEnv.join(' and ')} in Settings > Secrets. Add them there (with callback ${callbackUrl}) or sign up with Email.`,
        missingEnv,
        callbackUrl,
      });
      return;
    }

    const { state, nonce } = createOAuthState();
    res.cookie(STATE_COOKIE_NAME, nonce, {
      ...STATE_COOKIE_BASE,
      maxAge: 10 * 60 * 1000,
    });

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: callbackUrl,
      response_type: 'code',
      scope: 'read:user user:email',
      allow_signup: 'true',
      state,
    });
    res.json({ url: `${GITHUB_AUTHORIZE_URL}?${params.toString()}`, callbackUrl });
  });

  // --- GitHub OAuth Callback (both with and without trailing slash) ---
  app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
    const error = typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
    const errorDesc =
      typeof req.query['error_description'] === 'string'
        ? req.query['error_description']
        : undefined;
    const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
    const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
    const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

    res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);

    if (error) {
      res
        .status(400)
        .type('html')
        .send(renderOAuthCallbackHtml(false, errorDesc || error));
      return;
    }

    if (!code || !consumeOAuthState(state, stateNonce)) {
      res
        .status(400)
        .type('html')
        .send(
          renderOAuthCallbackHtml(
            false,
            'Session check expired or cookies are blocked in this browser. Please allow third-party cookies and try again.'
          )
        );
      return;
    }

    try {
      const tokenResp = await fetch(GITHUB_TOKEN_URL, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          client_id: process.env['GITHUB_CLIENT_ID']?.trim() || '',
          client_secret: process.env['GITHUB_CLIENT_SECRET']?.trim() || '',
          code,
          redirect_uri: getRedirectUri('/auth/callback'),
        }),
        signal: AbortSignal.timeout(12000),
      });

      const tokenText = await tokenResp.text();
      let tokenData: { access_token?: string; error?: string; error_description?: string } = {};
      try {
        tokenData = JSON.parse(tokenText) as typeof tokenData;
      } catch {
        throw new Error('GitHub returned an unexpected response during sign-in.');
      }

      if (!tokenResp.ok || !tokenData.access_token) {
        throw new Error(tokenData.error_description || tokenData.error || 'Token exchange failed');
      }

      const ghHeaders = {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'ITGuide',
      };

      const profileResp = await fetch(GITHUB_USER_URL, {
        headers: ghHeaders,
        signal: AbortSignal.timeout(12000),
      });
      if (!profileResp.ok) {
        throw new Error('Could not load your GitHub profile.');
      }
      const ghUser = (await profileResp.json()) as {
        id: number;
        login: string;
        name?: string | null;
        email?: string | null;
        avatar_url?: string;
      };

      let resolvedEmail = ghUser.email || '';
      if (!resolvedEmail) {
        try {
          const emailResp = await fetch('https://api.github.com/user/emails', {
            headers: ghHeaders,
            signal: AbortSignal.timeout(8000),
          });
          if (emailResp.ok) {
            const emails = (await emailResp.json()) as {
              email: string;
              primary: boolean;
              verified: boolean;
            }[];
            const primaryVerified = emails.find((e) => e.primary && e.verified);
            const anyVerified = emails.find((e) => e.verified);
            resolvedEmail = primaryVerified?.email || anyVerified?.email || '';
          }
        } catch {
          // Non-fatal: fall back to GitHub noreply email below
        }
      }

      const parts = (ghUser.name || ghUser.login || '').trim().split(/\s+/);
      const safeUser = {
        id: `gh-${ghUser.id}`,
        provider: 'github' as const,
        email: resolvedEmail || `${ghUser.login}@users.noreply.github.com`,
        firstName: parts[0] || ghUser.login,
        lastName: parts.slice(1).join(' '),
        githubLogin: ghUser.login,
        avatarUrl: ghUser.avatar_url,
      };

      const sessionId = createSession(safeUser, tokenData.access_token);
      res.cookie(SESSION_COOKIE_NAME, sessionId, {
        ...BASE_COOKIE_OPTIONS,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      res.type('html').send(renderOAuthCallbackHtml(true));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'GitHub sign-in failed';
      console.error('[GitHub OAuth callback error]', msg);
      res.status(500).type('html').send(renderOAuthCallbackHtml(false, msg));
    }
  });

  // --- Logout (exact Origin CSRF check for SameSite=None cookie mutations) ---
  app.post('/api/auth/logout', (req, res) => {
    if (!isAllowedRequestOrigin(req.headers.origin)) {
      res.status(403).json({ error: 'Forbidden origin' });
      return;
    }
    const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    deleteSession(sid);
    res.clearCookie(SESSION_COOKIE_NAME, BASE_COOKIE_OPTIONS);
    res.json({ ok: true });
  });

  app.post('/api/gemini/mentor', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error:
            'Gemini API key is not configured. Please check the Settings > Secrets panel and try again.',
        });
      }

      const modeRaw = sanitizeString(req.body?.mode, 20);
      const mode: MentorMode =
        modeRaw === 'hint' || modeRaw === 'explain' || modeRaw === 'review' || modeRaw === 'ask'
          ? modeRaw
          : 'hint';

      const langRaw = sanitizeString(req.body?.language, 5);
      const responseLang: ResponseLang =
        langRaw === 'tj' || langRaw === 'ru' ? langRaw : 'en';

      const codeLanguage = sanitizeString(req.body?.codeLanguage, 16) || 'html';
      const contextTitle = sanitizeString(req.body?.contextTitle, 160);
      const taskPrompt = sanitizeString(req.body?.taskPrompt, 1200);
      const code = typeof req.body?.code === 'string' ? req.body.code.slice(0, 12000) : '';
      const question = sanitizeString(req.body?.question, 800);
      const testSummary = sanitizeString(req.body?.testSummary, 1500);
      const isExamMode = Boolean(req.body?.isExamMode);

      if (mode === 'ask' && !question) {
        return res.status(400).json({ error: 'Please type a question before asking AI Gemini.' });
      }

      const modeInstruction: Record<MentorMode, string> = {
        hint: 'Give 2–3 concise, actionable hints pointing toward the next step. Do NOT write out the complete final solution code.',
        explain:
          'Explain what the student’s current code does in clear, beginner-friendly language using short bullet points. Focus on the key concepts.',
        review:
          'Review the code like a supportive senior developer: note what works well, point out bugs or missing pieces, and suggest up to 3 concrete improvements. Do NOT hand over a complete copy-paste solution.',
        ask: 'Answer the student’s question clearly and concisely in the context of their code. Guide them to understand and fix it themselves rather than dumping a full solution.',
      };

      const systemInstruction = [
        'You are the AI Gemini coding mentor inside ITGuide, helping a learner grow into a senior software developer.',
        `Always respond in ${LANGUAGE_NAME[responseLang]}.`,
        'Keep responses focused, practical, encouraging, and short (under 180 words unless a brief snippet helps clarify one concept).',
        'Never provide the complete solved exercise or exam answer; give targeted hints, explanations, and senior-style feedback.',
        isExamMode
          ? 'The learner is currently in a timed exam. Only give very high-level conceptual nudges about syntax or debugging steps—never reveal test solutions.'
          : '',
        modeInstruction[mode],
      ]
        .filter(Boolean)
        .join('\n');

      const userInput = [
        contextTitle ? `Context: ${contextTitle}` : '',
        `Code Language: ${codeLanguage.toUpperCase()}`,
        taskPrompt ? `Goal / Task:\n${taskPrompt}` : '',
        testSummary ? `Current test results:\n${testSummary}` : '',
        code ? `Learner code:\n\`\`\`${codeLanguage}\n${code}\n\`\`\`` : 'Learner code: (empty)',
        question ? `Learner question: ${question}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: userInput,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: 'AI Gemini returned an empty response. Please try again.',
        });
      }

      return res.json({ reply });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const rawMessage = typeof errObj?.message === 'string' ? errObj.message : 'Unexpected server error';

      console.error('[AI Gemini Error]', status, rawMessage);

      if (status === 400 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMessage)) {
        return res.status(status === 403 ? 403 : 400).json({
          error:
            'Unable to authenticate with Gemini AI. Please check your API key in Settings > Secrets.',
        });
      }

      if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMessage)) {
        return res.status(429).json({
          error:
            'Gemini AI rate limit reached. Please wait a moment and try again, or check your quota in Settings > Secrets.',
        });
      }

      return res.status(500).json({
        error: 'AI Gemini could not respond right now. Please try again in a moment.',
      });
    }
  });

  // --- Full GitHub Account Proxy (uses server-side HttpOnly session token) ---
  app.get('/api/github/profile', async (req, res) => {
    const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    const session = getSession(sid);
    if (!session || session.provider !== 'github' || !session.accessToken) {
      res.status(401).json({
        error: 'No active GitHub session found. Connect your GitHub account to load live stats.',
      });
      return;
    }

    const ghHeaders = {
      Authorization: `Bearer ${session.accessToken}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'ITGuide',
    };

    try {
      const [profileResp, reposResp] = await Promise.all([
        fetch(GITHUB_USER_URL, { headers: ghHeaders, signal: AbortSignal.timeout(10000) }),
        fetch('https://api.github.com/user/repos?per_page=100&sort=updated', {
          headers: ghHeaders,
          signal: AbortSignal.timeout(10000),
        }),
      ]);

      if (!profileResp.ok) {
        const status = profileResp.status === 401 ? 401 : 502;
        res.status(status).json({
          error:
            profileResp.status === 401
              ? 'Your GitHub authorization expired. Please reconnect GitHub.'
              : 'Could not reach GitHub API right now. Please try again shortly.',
        });
        return;
      }

      const ghUser = (await profileResp.json()) as {
        id: number;
        login: string;
        name?: string | null;
        bio?: string | null;
        avatar_url?: string;
        html_url?: string;
        company?: string | null;
        location?: string | null;
        followers?: number;
        following?: number;
        public_repos?: number;
        created_at?: string;
      };

      let totalStars = 0;
      if (reposResp.ok) {
        const repos = (await reposResp.json()) as { stargazers_count?: number }[];
        if (Array.isArray(repos)) {
          totalStars = repos.reduce((sum, r) => sum + (Number(r.stargazers_count) || 0), 0);
        }
      }

      res.json({
        login: ghUser.login,
        name: ghUser.name || ghUser.login,
        bio: ghUser.bio || '',
        avatarUrl: ghUser.avatar_url || '',
        htmlUrl: ghUser.html_url || `https://github.com/${ghUser.login}`,
        company: ghUser.company || '',
        location: ghUser.location || '',
        followers: Number(ghUser.followers) || 0,
        following: Number(ghUser.following) || 0,
        publicRepos: Number(ghUser.public_repos) || 0,
        totalStars,
        createdAt: ghUser.created_at || '',
      });
    } catch {
      res.status(502).json({ error: 'Could not load your GitHub profile. Please try again.' });
    }
  });

  app.get('/api/github/repos', async (req, res) => {
    const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    const session = getSession(sid);
    if (!session || session.provider !== 'github' || !session.accessToken) {
      res.status(401).json({
        error: 'No active GitHub session found. Connect your GitHub account first.',
      });
      return;
    }

    try {
      const reposResp = await fetch(
        'https://api.github.com/user/repos?sort=updated&per_page=12&affiliation=owner,collaborator',
        {
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
            Accept: 'application/vnd.github+json',
            'User-Agent': 'ITGuide',
          },
          signal: AbortSignal.timeout(10000),
        }
      );

      if (!reposResp.ok) {
        const status = reposResp.status === 401 ? 401 : 502;
        res.status(status).json({
          error:
            reposResp.status === 401
              ? 'Your GitHub authorization expired. Please reconnect GitHub.'
              : 'Could not load repositories from GitHub right now.',
        });
        return;
      }

      const rawRepos = (await reposResp.json()) as {
        id: number;
        name: string;
        full_name: string;
        description?: string | null;
        html_url: string;
        language?: string | null;
        stargazers_count?: number;
        forks_count?: number;
        updated_at?: string;
        private?: boolean;
      }[];

      const repos = (Array.isArray(rawRepos) ? rawRepos : []).map((r) => ({
        id: r.id,
        name: r.name,
        fullName: r.full_name,
        description: r.description || '',
        htmlUrl: r.html_url,
        language: r.language || '',
        stargazersCount: Number(r.stargazers_count) || 0,
        forksCount: Number(r.forks_count) || 0,
        updatedAt: r.updated_at || '',
        isPrivate: Boolean(r.private),
      }));

      res.json({ repos });
    } catch {
      res.status(502).json({ error: 'Failed to fetch GitHub repositories. Please try again.' });
    }
  });

  // --- Global AI Gemini Copilot Agent ---
  type CopilotMode = 'mentor' | 'plan' | 'hint' | 'interview';

  app.post('/api/gemini/copilot', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error:
            'Gemini API key is not configured. Please check the Settings > Secrets panel and try again.',
        });
      }

      const message = sanitizeString(req.body?.message, 2000);
      if (!message) {
        return res.status(400).json({ error: 'Please enter a message for AI Copilot.' });
      }

      const modeRaw = sanitizeString(req.body?.agentMode, 20);
      const agentMode: CopilotMode =
        modeRaw === 'plan' || modeRaw === 'hint' || modeRaw === 'interview' ? modeRaw : 'mentor';

      const langRaw = sanitizeString(req.body?.language, 5);
      const responseLang: ResponseLang =
        langRaw === 'tj' || langRaw === 'ru' ? langRaw : 'en';

      const pathLabel = sanitizeString(req.body?.pathLabel, 100);
      const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
      const historyLines = rawHistory
        .slice(-8)
        .map((turn: { role?: unknown; text?: unknown }) => {
          const role = turn?.role === 'assistant' ? 'Copilot' : 'Learner';
          const text = sanitizeString(turn?.text, 1200);
          return text ? `${role}: ${text}` : '';
        })
        .filter(Boolean);

      const modeDirectives: Record<CopilotMode, string> = {
        mentor:
          'Act as a senior software engineering mentor. Explain architecture, concepts, debugging steps, and best practices clearly with concise bullet points and brief code snippets when useful.',
        plan:
          'Act as a structured Study Planner agent. Build a concrete, realistic daily/weekly study plan with focused milestones, project ideas, and daily coding habits tailored to the learner’s path.',
        hint:
          'Act as a Challenge Hint coach. Give progressive hints, complexity analysis nudges, and edge cases to check — do NOT dump the entire final solution unless the learner specifically asks to compare after trying.',
        interview:
          'Act as a technical interviewer. Ask sharp, realistic interview questions for the learner’s path, evaluate any answers they give with honest feedback and a score out of 10, then ask one follow-up question.',
      };

      const systemInstruction = [
        'You are ITGuide AI Copilot, powered by Gemini, guiding developers across Full-Stack, Frontend, Backend, and C++ Competitive Programming.',
        `Always respond in ${LANGUAGE_NAME[responseLang]}.`,
        pathLabel ? `Active learning track: ${pathLabel}.` : '',
        modeDirectives[agentMode],
        'Keep replies structured, practical, motivating, and under 280 words.',
      ]
        .filter(Boolean)
        .join('\n');

      const promptParts: string[] = [];
      if (historyLines.length > 0) {
        promptParts.push(`Recent conversation:\n${historyLines.join('\n\n')}`);
      }
      promptParts.push(`Learner: ${message}`);

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: promptParts.join('\n\n---\n\n'),
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: 'AI Copilot returned an empty response. Please try again.',
        });
      }

      return res.json({ reply });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const rawMessage = typeof errObj?.message === 'string' ? errObj.message : 'Unexpected error';
      console.error('[AI Copilot Error]', status, rawMessage);

      if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMessage)) {
        return res.status(429).json({
          error: 'AI Copilot rate limit reached. Please wait a moment and try again.',
        });
      }
      return res.status(500).json({
        error: 'AI Copilot could not respond right now. Please try again in a moment.',
      });
    }
  });

  // --- Live Codeforces 1000 Rated C++ Problems Proxy ---
  interface CfProblemDTO {
    id: string;
    contestId: number;
    index: string;
    name: string;
    rating: number;
    tags: string[];
    solvedCount: number;
    url: string;
  }

  let cfCache: { problems: CfProblemDTO[]; fetchedAt: number } | null = null;
  const CF_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

  async function fetchCodeforces1000(): Promise<CfProblemDTO[]> {
    const resp = await fetch('https://codeforces.com/api/problemset.problems', {
      headers: { Accept: 'application/json', 'User-Agent': 'ITGuide/1.0' },
      signal: AbortSignal.timeout(15000),
    });
    if (!resp.ok) {
      throw new Error(`Codeforces API responded with status ${resp.status}`);
    }
    const payload = (await resp.json()) as {
      status?: string;
      comment?: string;
      result?: {
        problems?: {
          contestId?: number;
          index?: string;
          name?: string;
          rating?: number;
          tags?: string[];
        }[];
        problemStatistics?: {
          contestId?: number;
          index?: string;
          solvedCount?: number;
        }[];
      };
    };

    if (payload.status !== 'OK' || !payload.result?.problems) {
      throw new Error(payload.comment || 'Codeforces API returned an unexpected payload.');
    }

    const solvedMap = new Map<string, number>();
    for (const st of payload.result.problemStatistics || []) {
      if (st.contestId && st.index) {
        solvedMap.set(`${st.contestId}${st.index}`, Number(st.solvedCount) || 0);
      }
    }

    // Group rated problems into rating buckets so the 1000 problems span 800..2500+
    const buckets = new Map<number, CfProblemDTO[]>();
    for (const p of payload.result.problems) {
      if (
        typeof p.contestId !== 'number' ||
        typeof p.index !== 'string' ||
        typeof p.name !== 'string' ||
        typeof p.rating !== 'number'
      ) {
        continue;
      }
      const key = `${p.contestId}${p.index}`;
      const dto: CfProblemDTO = {
        id: key,
        contestId: p.contestId,
        index: p.index,
        name: p.name,
        rating: p.rating,
        tags: Array.isArray(p.tags) ? p.tags : [],
        solvedCount: solvedMap.get(key) ?? 0,
        url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`,
      };
      const list = buckets.get(p.rating) ?? [];
      list.push(dto);
      buckets.set(p.rating, list);
    }

    // Prioritize the most solved (classic, well-tested) problems per rating bucket
    for (const list of buckets.values()) {
      list.sort((a, b) => b.solvedCount - a.solvedCount);
    }

    // Select a balanced 1000-problem ladder across ratings 800..3500
    const sortedRatings = Array.from(buckets.keys()).sort((a, b) => a - b);
    const selected: CfProblemDTO[] = [];
    const seen = new Set<string>();

    const perBucketCap = (rating: number): number => {
      if (rating <= 1000) return 90;
      if (rating <= 1400) return 75;
      if (rating <= 1800) return 55;
      if (rating <= 2200) return 40;
      return 20;
    };

    for (const r of sortedRatings) {
      if (selected.length >= 1000) break;
      const list = buckets.get(r) ?? [];
      const take = Math.min(perBucketCap(r), list.length, 1000 - selected.length);
      for (let i = 0; i < take; i += 1) {
        selected.push(list[i]);
        seen.add(list[i].id);
      }
    }

    // Fill any remaining slots up to 1000 with next most-solved rated problems
    if (selected.length < 1000) {
      const leftovers: CfProblemDTO[] = [];
      for (const list of buckets.values()) {
        for (const item of list) {
          if (!seen.has(item.id)) leftovers.push(item);
        }
      }
      leftovers.sort((a, b) => b.solvedCount - a.solvedCount);
      for (const item of leftovers) {
        if (selected.length >= 1000) break;
        selected.push(item);
      }
    }

    // Final sort strictly by rating ascending, then solvedCount descending
    selected.sort((a, b) => a.rating - b.rating || b.solvedCount - a.solvedCount);
    return selected;
  }

  app.get('/api/codeforces/problems', async (req, res) => {
    const force = req.query.refresh === '1';
    const isFresh = cfCache && Date.now() - cfCache.fetchedAt < CF_CACHE_TTL_MS;

    if (!force && isFresh && cfCache) {
      res.json({
        problems: cfCache.problems,
        total: cfCache.problems.length,
        fetchedAt: cfCache.fetchedAt,
        cached: true,
      });
      return;
    }

    try {
      const problems = await fetchCodeforces1000();
      cfCache = { problems, fetchedAt: Date.now() };
      res.json({
        problems,
        total: problems.length,
        fetchedAt: cfCache.fetchedAt,
        cached: false,
      });
    } catch (err) {
      if (cfCache) {
        res.json({
          problems: cfCache.problems,
          total: cfCache.problems.length,
          fetchedAt: cfCache.fetchedAt,
          cached: true,
          staleWarning: 'Showing cached problems while Codeforces API is temporarily busy.',
        });
        return;
      }
      // Fallback to bundled offline-problemset.json on disk
      try {
        const bundledPath = path.resolve(__dirname, 'public', 'offline-problemset.json');
        if (fs.existsSync(bundledPath)) {
          const parsed = JSON.parse(fs.readFileSync(bundledPath, 'utf8')) as {
            problems?: CfProblemDTO[];
            savedAt?: string;
          };
          if (Array.isArray(parsed.problems) && parsed.problems.length > 0) {
            cfCache = { problems: parsed.problems, fetchedAt: Date.now() };
            res.json({
              problems: parsed.problems,
              total: parsed.problems.length,
              fetchedAt: cfCache.fetchedAt,
              cached: true,
              offlineFallback: true,
            });
            return;
          }
        }
      } catch {
        // Proceed to 502 error response below
      }
      const message =
        err instanceof Error ? err.message : 'Unable to reach Codeforces right now.';
      console.error('[Codeforces API Error]', message);
      res.status(502).json({
        error: 'Could not load problems from Codeforces right now. Please try again in a moment.',
      });
    }
  });

  // --- Strict Contest Code Judge (evaluates C++ and JS submissions against test cases) ---
  app.post('/api/contest/judge', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: 'Code judge service is not configured. Please check the Settings > Secrets panel and try again.',
        });
      }

      const code = typeof req.body?.code === 'string' ? req.body.code.slice(0, 12000) : '';
      const language = req.body?.language === 'cpp' ? 'cpp' : 'javascript';
      const mode = req.body?.mode === 'test' ? 'test' : 'submit';
      const problemTitle = sanitizeString(req.body?.problemTitle, 160);
      const problemStatement = sanitizeString(req.body?.problemStatement, 2000);
      const functionSignature = sanitizeString(req.body?.functionSignature, 160);
      const rawTests = Array.isArray(req.body?.testCases) ? req.body.testCases : [];

      const testCases = rawTests
        .slice(0, 6)
        .map((tc: { label?: unknown; input?: unknown; expected?: unknown }, i: number) => ({
          label: sanitizeString(tc?.label, 80) || `Test ${i + 1}`,
          input: sanitizeString(tc?.input, 400),
          expected: sanitizeString(tc?.expected, 400),
        }))
        .filter((tc: { expected: string }) => tc.expected.length > 0);

      if (testCases.length === 0) {
        return res.status(400).json({ error: 'No test cases provided for this problem.' });
      }

      if (code.trim().length < 15) {
        return res.json({
          verdict: 'Failed',
          statusLabel: 'Compilation Error',
          summary: 'Your submission is empty or too short to solve the problem.',
          feedback: 'Write your complete implementation before testing or submitting.',
          testResults: testCases.map((tc: { label: string; input: string; expected: string }) => ({
            label: tc.label,
            input: tc.input,
            expected: tc.expected,
            actual: '',
            passed: false,
            error: 'No runnable solution found.',
          })),
        });
      }

      const systemInstruction = [
        'You are a strict, accurate automated competitive programming judge inside ITGuide.',
        `Evaluate the submitted ${language === 'cpp' ? 'C++20' : 'JavaScript'} code carefully against EVERY single test case provided.`,
        'Rules:',
        '1. Check syntax, compilation/type errors, missing includes/declarations, unimplemented TODO stubs, and edge cases.',
        '2. Trace the EXACT logic of the submitted code step-by-step on every test case input to compute the actual output.',
        '3. If the code has ANY compilation/syntax error, runtime error (division by zero, out-of-bounds, infinite loop, integer overflow on given constraints), or wrong output on even ONE test case, set passed=false for that test and overall verdict="Failed".',
        '4. Set verdict="Accepted" and statusLabel="Accepted" ONLY if the code is valid, complete, and produces the EXACT expected result for ALL test cases.',
        '5. Be honest and strict — never pass placeholder code, empty functions, comments-only code, or wrong logic.',
        '6. Keep feedback concise (1-2 sentences) giving a helpful hint without pasting a full solution.',
        '7. Return valid JSON strictly matching the schema.',
      ].join('\n');

      const testBlock = testCases
        .map(
          (tc: { label: string; input: string; expected: string }, idx: number) =>
            `${idx + 1}. ${tc.label}\n   Input: ${tc.input}\n   Expected: ${tc.expected}`
        )
        .join('\n');

      const userInput = [
        `Mode: ${mode === 'test' ? 'Sample Test Run' : 'Final Contest Submission'}`,
        `Problem: ${problemTitle}`,
        functionSignature ? `Expected signature / format: ${functionSignature}` : '',
        `Statement:\n${problemStatement}`,
        `Test Cases:\n${testBlock}`,
        `Submitted ${language === 'cpp' ? 'C++20' : 'JavaScript'} Code:\n\`\`\`${language}\n${code}\n\`\`\``,
      ]
        .filter(Boolean)
        .join('\n\n');

      const judgeSchema = {
        type: 'object',
        properties: {
          verdict: { type: 'string', enum: ['Accepted', 'Failed'] },
          statusLabel: {
            type: 'string',
            enum: ['Accepted', 'Wrong Answer', 'Compilation Error', 'Runtime Error', 'Logic Error'],
          },
          summary: { type: 'string' },
          feedback: { type: 'string' },
          testResults: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                input: { type: 'string' },
                expected: { type: 'string' },
                actual: { type: 'string' },
                passed: { type: 'boolean' },
                error: { type: 'string' },
              },
              required: ['label', 'input', 'expected', 'actual', 'passed'],
            },
          },
        },
        required: ['verdict', 'statusLabel', 'summary', 'feedback', 'testResults'],
      };

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: userInput,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: judgeSchema,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim() || '';
      const parsed = JSON.parse(rawText) as {
        verdict?: string;
        statusLabel?: string;
        summary?: string;
        feedback?: string;
        testResults?: {
          label?: string;
          input?: string;
          expected?: string;
          actual?: string;
          passed?: boolean;
          error?: string;
        }[];
      };

      const normalizedResults = testCases.map(
        (tc: { label: string; input: string; expected: string }, idx: number) => {
          const modelRow = parsed.testResults?.[idx];
          return {
            label: tc.label,
            input: tc.input,
            expected: tc.expected,
            actual: typeof modelRow?.actual === 'string' ? modelRow.actual : '',
            passed: Boolean(modelRow?.passed),
            error: typeof modelRow?.error === 'string' && modelRow.error ? modelRow.error : undefined,
          };
        }
      );

      const allPassed =
        normalizedResults.length > 0 &&
        normalizedResults.every((r: { passed: boolean }) => r.passed);
      const verdict = allPassed && parsed.verdict === 'Accepted' ? 'Accepted' : 'Failed';
      const statusLabel =
        verdict === 'Accepted'
          ? 'Accepted'
          : typeof parsed.statusLabel === 'string' && parsed.statusLabel !== 'Accepted'
            ? parsed.statusLabel
            : 'Wrong Answer';

      return res.json({
        verdict,
        statusLabel,
        summary:
          typeof parsed.summary === 'string' && parsed.summary.trim()
            ? parsed.summary.trim()
            : verdict === 'Accepted'
              ? 'All test cases passed.'
              : 'One or more test cases failed.',
        feedback: typeof parsed.feedback === 'string' ? parsed.feedback.trim() : '',
        testResults: normalizedResults,
      });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const rawMessage = typeof errObj?.message === 'string' ? errObj.message : 'Unexpected judge error';
      console.error('[Contest Judge Error]', status, rawMessage);

      if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMessage)) {
        return res.status(429).json({
          error: 'Code judge rate limit reached. Please wait a few seconds and try again.',
        });
      }
      return res.status(500).json({
        error: 'Could not evaluate your code right now. Please try submitting again.',
      });
    }
  });

  // --- Problemset Problem Statement & 5 Sample Cases Generator (cached per problem id) ---
  interface ProblemSampleDTO {
    input: string;
    output: string;
    explanation: string;
  }

  interface ProblemDetailsDTO {
    id: string;
    name: string;
    rating: number;
    description: string;
    inputSpec: string;
    outputSpec: string;
    constraints: string;
    timeLimit: string;
    memoryLimit: string;
    samples: ProblemSampleDTO[];
    requiredTopics: string[];
  }

  const problemDetailsCache = new Map<string, ProblemDetailsDTO>();
  try {
    const detailsPath = path.join(process.cwd(), 'public', 'offline-problem-details.json');
    if (fs.existsSync(detailsPath)) {
      const parsedBundle = JSON.parse(fs.readFileSync(detailsPath, 'utf-8')) as {
        details?: Record<string, ProblemDetailsDTO>;
      };
      if (parsedBundle.details && typeof parsedBundle.details === 'object') {
        for (const [id, dto] of Object.entries(parsedBundle.details)) {
          if (dto && typeof dto.description === 'string') {
            problemDetailsCache.set(id, dto);
          }
        }
        console.log(`Loaded ${problemDetailsCache.size} bundled offline problem statements.`);
      }
    }
  } catch (err) {
    console.warn('Could not preload bundled offline problem details:', err);
  }

  app.post('/api/problemset/details', async (req, res) => {
    try {
      const id = sanitizeString(req.body?.id, 30);
      const name = sanitizeString(req.body?.name, 160);
      const rating = Math.min(4000, Math.max(800, Number(req.body?.rating) || 800));
      const tags = Array.isArray(req.body?.tags)
        ? req.body.tags
            .filter((x: unknown): x is string => typeof x === 'string')
            .map((x: string) => x.trim().slice(0, 50))
            .slice(0, 8)
        : [];

      if (!id || !name) {
        res.status(400).json({ error: 'Missing problem id or name.' });
        return;
      }

      const cached = problemDetailsCache.get(id);
      if (cached) {
        res.json({ details: cached, cached: true });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error: 'Problem details service is not configured. Please check Settings > Secrets.',
        });
        return;
      }

      const detailsSchema = {
        type: 'object',
        properties: {
          description: { type: 'string' },
          inputSpec: { type: 'string' },
          outputSpec: { type: 'string' },
          constraints: { type: 'string' },
          timeLimit: { type: 'string' },
          memoryLimit: { type: 'string' },
          requiredTopics: {
            type: 'array',
            items: { type: 'string' },
          },
          samples: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                input: { type: 'string' },
                output: { type: 'string' },
                explanation: { type: 'string' },
              },
              required: ['input', 'output', 'explanation'],
            },
          },
        },
        required: [
          'description',
          'inputSpec',
          'outputSpec',
          'constraints',
          'timeLimit',
          'memoryLimit',
          'requiredTopics',
          'samples',
        ],
      };

      const systemInstruction = [
        'You are a competitive programming problem author creating a crisp, accurate, complete problem statement for ITGuide.',
        'Given a problem ID, title, difficulty rating, and algorithm tags, produce a clear, self-contained competitive programming specification.',
        'Rules:',
        '1. Write a clear, concise problem description (2-4 short paragraphs) matching the classic problem theme, rating, and tags — written cleanly in your own words.',
        '2. Provide exact Input description and Output description using standard stdin/stdout conventions.',
        '3. Provide realistic constraints matching the difficulty rating (e.g., 1 <= n <= 2*10^5).',
        '4. Provide EXACTLY 5 mathematically accurate, distinct sample test cases (covering normal, edge, minimal, and tricky cases). Verify every sample output carefully by hand so it strictly follows the description!',
        '5. List 2-5 concise requiredTopics to study before solving (e.g. "Prefix Sums", "Greedy Sorting", "Modular Arithmetic").',
        '6. Return valid JSON matching the schema strictly.',
      ].join('\n');

      const userInput = [
        `Problem ID: ${id}`,
        `Title: ${name}`,
        `Difficulty Rating: ${rating}`,
        `Tags: ${tags.length > 0 ? tags.join(', ') : 'implementation'}`,
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: userInput,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: detailsSchema,
        },
        store: false,
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || '{}') as Partial<ProblemDetailsDTO>;
      const rawSamples = Array.isArray(parsed.samples) ? parsed.samples : [];
      const samples: ProblemSampleDTO[] = rawSamples
        .slice(0, 5)
        .map((s) => ({
          input: typeof s?.input === 'string' ? s.input : '',
          output: typeof s?.output === 'string' ? s.output : '',
          explanation: typeof s?.explanation === 'string' ? s.explanation : '',
        }))
        .filter((s) => s.input.length > 0 || s.output.length > 0);

      if (!parsed.description || samples.length === 0) {
        res.status(502).json({ error: 'Could not generate problem statement. Please retry.' });
        return;
      }

      const details: ProblemDetailsDTO = {
        id,
        name,
        rating,
        description: parsed.description.trim(),
        inputSpec: typeof parsed.inputSpec === 'string' ? parsed.inputSpec.trim() : '',
        outputSpec: typeof parsed.outputSpec === 'string' ? parsed.outputSpec.trim() : '',
        constraints: typeof parsed.constraints === 'string' ? parsed.constraints.trim() : 'Standard constraints apply.',
        timeLimit: typeof parsed.timeLimit === 'string' ? parsed.timeLimit.trim() : '1.0 s',
        memoryLimit: typeof parsed.memoryLimit === 'string' ? parsed.memoryLimit.trim() : '256 MB',
        samples,
        requiredTopics:
          Array.isArray(parsed.requiredTopics) && parsed.requiredTopics.length > 0
            ? parsed.requiredTopics.filter((x): x is string => typeof x === 'string').slice(0, 6)
            : tags,
      };

      // Bound memory cache to 1,050 problems so full offline pack stays warm
      if (problemDetailsCache.size >= 1050) {
        const oldestKey = problemDetailsCache.keys().next().value;
        if (oldestKey) problemDetailsCache.delete(oldestKey);
      }
      problemDetailsCache.set(id, details);

      res.json({ details, cached: false });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const rawMessage = typeof errObj?.message === 'string' ? errObj.message : 'Unexpected error';
      console.error('[Problem Details Error]', status, rawMessage);
      if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMessage)) {
        res.status(429).json({
          error: 'Rate limit reached while loading this problem. Please try again in a few seconds.',
        });
        return;
      }
      res.status(500).json({ error: 'Could not load problem details right now. Please try again.' });
    }
  });

  // --- Batch Problemset Details Generator for Offline Download ---
  app.post('/api/problemset/details-batch', async (req, res) => {
    try {
      const rawItems = Array.isArray(req.body?.problems) ? req.body.problems : [];
      const items = rawItems.slice(0, 4).map((p: Record<string, unknown>) => ({
        id: sanitizeString(p?.id, 30),
        name: sanitizeString(p?.name, 160),
        rating: Math.min(4000, Math.max(800, Number(p?.rating) || 800)),
        tags: Array.isArray(p?.tags)
          ? p.tags
              .filter((x: unknown): x is string => typeof x === 'string')
              .map((x: string) => x.trim().slice(0, 50))
              .slice(0, 8)
          : [],
      })).filter((p: { id: string; name: string }) => p.id && p.name);

      if (items.length === 0) {
        res.status(400).json({ error: 'No problems provided for batch download.' });
        return;
      }

      const results: ProblemDetailsDTO[] = [];
      const errors: { id: string; error: string }[] = [];

      const uncached: typeof items = [];
      for (const item of items) {
        const hit = problemDetailsCache.get(item.id);
        if (hit) results.push(hit);
        else uncached.push(item);
      }

      if (uncached.length > 0 && !process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'Problem generator is not configured. Check Settings > Secrets.',
          details: results,
        });
        return;
      }

      const batchSchema = {
        type: 'object',
        properties: {
          description: { type: 'string' },
          inputSpec: { type: 'string' },
          outputSpec: { type: 'string' },
          constraints: { type: 'string' },
          timeLimit: { type: 'string' },
          memoryLimit: { type: 'string' },
          requiredTopics: { type: 'array', items: { type: 'string' } },
          samples: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                input: { type: 'string' },
                output: { type: 'string' },
                explanation: { type: 'string' },
              },
              required: ['input', 'output', 'explanation'],
            },
          },
        },
        required: [
          'description',
          'inputSpec',
          'outputSpec',
          'constraints',
          'timeLimit',
          'memoryLimit',
          'requiredTopics',
          'samples',
        ],
      };

      const settled = await Promise.allSettled(
        uncached.map(async (item: { id: string; name: string; rating: number; tags: string[] }) => {
          const interaction = await ai.interactions.create({
            model: 'gemini-helium',
            system_instruction: [
              'You are a competitive programming problem author creating a crisp, self-contained problem sheet.',
              'Provide a clear description (2-3 short paragraphs), exact Input and Output specs, realistic constraints, 2-5 concise requiredTopics, and EXACTLY 5 accurate distinct sample test cases verified carefully by hand.',
              'Return strictly valid JSON matching the schema.',
            ].join('\n'),
            input: `Problem ID: ${item.id}\nTitle: ${item.name}\nDifficulty Rating: ${item.rating}\nTags: ${item.tags.join(', ') || 'implementation'}`,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: batchSchema,
            },
            store: false,
          });
          const parsed = JSON.parse(interaction.output_text?.trim() || '{}') as Partial<ProblemDetailsDTO>;
          const samples = (Array.isArray(parsed.samples) ? parsed.samples : [])
            .slice(0, 5)
            .map((s) => ({
              input: typeof s?.input === 'string' ? s.input : '',
              output: typeof s?.output === 'string' ? s.output : '',
              explanation: typeof s?.explanation === 'string' ? s.explanation : '',
            }))
            .filter((s) => s.input.length > 0 || s.output.length > 0);
          if (!parsed.description || samples.length === 0) {
            throw new Error(`Incomplete response for ${item.id}`);
          }
          const detail: ProblemDetailsDTO = {
            id: item.id,
            name: item.name,
            rating: item.rating,
            description: parsed.description.trim(),
            inputSpec: typeof parsed.inputSpec === 'string' ? parsed.inputSpec.trim() : '',
            outputSpec: typeof parsed.outputSpec === 'string' ? parsed.outputSpec.trim() : '',
            constraints: typeof parsed.constraints === 'string' ? parsed.constraints.trim() : 'Standard constraints.',
            timeLimit: typeof parsed.timeLimit === 'string' ? parsed.timeLimit.trim() : '1.0 s',
            memoryLimit: typeof parsed.memoryLimit === 'string' ? parsed.memoryLimit.trim() : '256 MB',
            samples,
            requiredTopics:
              Array.isArray(parsed.requiredTopics) && parsed.requiredTopics.length > 0
                ? parsed.requiredTopics.filter((x): x is string => typeof x === 'string').slice(0, 6)
                : item.tags,
          };
          if (problemDetailsCache.size >= 1050) {
            const oldestKey = problemDetailsCache.keys().next().value;
            if (oldestKey) problemDetailsCache.delete(oldestKey);
          }
          problemDetailsCache.set(item.id, detail);
          return detail;
        })
      );

      settled.forEach((outcome, idx) => {
        if (outcome.status === 'fulfilled') {
          results.push(outcome.value);
        } else {
          const msg = outcome.reason instanceof Error ? outcome.reason.message : 'Failed to generate';
          errors.push({ id: uncached[idx].id, error: msg });
        }
      });

      res.json({ details: results, errors });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Batch download error';
      console.error('[Batch Details Error]', msg);
      res.status(500).json({ error: 'Batch offline download hit a temporary error.' });
    }
  });

  // --- Multi-Language Problemset Code Judge ---
  const ALLOWED_JUDGE_LANGS: Record<string, string> = {
    cpp: 'C++20',
    python: 'Python 3',
    javascript: 'JavaScript (Node.js)',
    java: 'Java 21',
    csharp: 'C# (.NET)',
    go: 'Go 1.22',
    rust: 'Rust',
  };

  app.post('/api/problemset/judge', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error: 'Code judge service is not configured. Please check Settings > Secrets.',
        });
        return;
      }

      const langKey = sanitizeString(req.body?.language, 20).toLowerCase();
      const langLabel = ALLOWED_JUDGE_LANGS[langKey] || 'C++20';
      const mode = req.body?.mode === 'test' ? 'test' : 'submit';
      const code = typeof req.body?.code === 'string' ? req.body.code.slice(0, 15000) : '';
      const problemTitle = sanitizeString(req.body?.problemTitle, 180);
      const description = sanitizeString(req.body?.description, 2500);
      const inputSpec = sanitizeString(req.body?.inputSpec, 1000);
      const outputSpec = sanitizeString(req.body?.outputSpec, 1000);
      const rawSamples = Array.isArray(req.body?.samples) ? req.body.samples : [];

      const testCases = rawSamples
        .slice(0, 5)
        .map((s: { input?: unknown; output?: unknown }, idx: number) => ({
          label: `Sample ${idx + 1}`,
          input: sanitizeString(s?.input, 500),
          expected: sanitizeString(s?.output, 500),
        }))
        .filter((tc: { input: string; expected: string }) => tc.expected.length > 0 || tc.input.length > 0);

      if (testCases.length === 0) {
        res.status(400).json({ error: 'No sample test cases available to check.' });
        return;
      }

      if (code.trim().length < 18) {
        res.json({
          verdict: 'Failed',
          statusLabel: 'Compilation Error',
          summary: 'Your submission is empty or too short to solve this problem.',
          feedback: `Write a complete ${langLabel} solution reading from stdin and printing to stdout.`,
          timeComplexity: 'N/A',
          testResults: testCases.map((tc: { label: string; input: string; expected: string }) => ({
            label: tc.label,
            input: tc.input,
            expected: tc.expected,
            actual: '',
            passed: false,
            error: 'No runnable solution found.',
          })),
        });
        return;
      }

      const judgeSchema = {
        type: 'object',
        properties: {
          verdict: { type: 'string', enum: ['Accepted', 'Failed'] },
          statusLabel: {
            type: 'string',
            enum: ['Accepted', 'Wrong Answer', 'Compilation Error', 'Runtime Error', 'Logic Error'],
          },
          summary: { type: 'string' },
          feedback: { type: 'string' },
          timeComplexity: { type: 'string' },
          testResults: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                input: { type: 'string' },
                expected: { type: 'string' },
                actual: { type: 'string' },
                passed: { type: 'boolean' },
                error: { type: 'string' },
              },
              required: ['label', 'input', 'expected', 'actual', 'passed'],
            },
          },
        },
        required: ['verdict', 'statusLabel', 'summary', 'feedback', 'timeComplexity', 'testResults'],
      };

      const systemInstruction = [
        'You are a strict, accurate multi-language competitive programming judge inside ITGuide.',
        `Evaluate the submitted ${langLabel} code carefully against EVERY single sample test case provided.`,
        'Rules:',
        `1. Check valid ${langLabel} syntax, imports/headers, class/function entry point, types, and unimplemented placeholders.`,
        '2. Trace the EXACT submitted code logic on each sample input to determine the exact stdout produced.',
        '3. Ignore harmless trailing whitespace/newlines when comparing output, otherwise require exact match.',
        '4. If ANY syntax error, runtime bug, overflow, missing logic, or wrong sample output exists, mark passed=false for that test and overall verdict="Failed".',
        '5. Return verdict="Accepted" and statusLabel="Accepted" ONLY when ALL sample test cases pass completely and the algorithm handles the stated constraints cleanly.',
        '6. Give concise timeComplexity (e.g. "O(N log N)") and short actionable feedback (1-2 sentences, do NOT dump the full solution code).',
        '7. Output strictly valid JSON matching the schema.',
      ].join('\n');

      const testBlock = testCases
        .map(
          (tc: { label: string; input: string; expected: string }) =>
            `${tc.label}\nInput:\n${tc.input}\nExpected Output:\n${tc.expected}`
        )
        .join('\n\n');

      const userInput = [
        `Mode: ${mode === 'test' ? 'Run Sample Tests' : 'Final Submission'}`,
        `Language: ${langLabel}`,
        `Problem: ${problemTitle}`,
        `Description:\n${description}`,
        inputSpec ? `Input Spec:\n${inputSpec}` : '',
        outputSpec ? `Output Spec:\n${outputSpec}` : '',
        `Sample Test Cases:\n${testBlock}`,
        `Submitted ${langLabel} Code:\n\`\`\`${langKey}\n${code}\n\`\`\``,
      ]
        .filter(Boolean)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: userInput,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: judgeSchema,
        },
        store: false,
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || '{}') as {
        verdict?: string;
        statusLabel?: string;
        summary?: string;
        feedback?: string;
        timeComplexity?: string;
        testResults?: {
          label?: string;
          input?: string;
          expected?: string;
          actual?: string;
          passed?: boolean;
          error?: string;
        }[];
      };

      const normalizedResults = testCases.map(
        (tc: { label: string; input: string; expected: string }, idx: number) => {
          const row = parsed.testResults?.[idx];
          return {
            label: tc.label,
            input: tc.input,
            expected: tc.expected,
            actual: typeof row?.actual === 'string' ? row.actual : '',
            passed: Boolean(row?.passed),
            error: typeof row?.error === 'string' && row.error ? row.error : undefined,
          };
        }
      );

      const allPassed =
        normalizedResults.length > 0 &&
        normalizedResults.every((r: { passed: boolean }) => r.passed);
      const verdict = allPassed && parsed.verdict === 'Accepted' ? 'Accepted' : 'Failed';
      const statusLabel =
        verdict === 'Accepted'
          ? 'Accepted'
          : typeof parsed.statusLabel === 'string' && parsed.statusLabel !== 'Accepted'
            ? parsed.statusLabel
            : 'Wrong Answer';

      res.json({
        verdict,
        statusLabel,
        summary:
          typeof parsed.summary === 'string' && parsed.summary.trim()
            ? parsed.summary.trim()
            : verdict === 'Accepted'
              ? `Accepted! Passed all ${normalizedResults.length}/${normalizedResults.length} samples.`
              : 'Failed: one or more sample tests did not match.',
        feedback: typeof parsed.feedback === 'string' ? parsed.feedback.trim() : '',
        timeComplexity:
          typeof parsed.timeComplexity === 'string' ? parsed.timeComplexity.trim() : '',
        testResults: normalizedResults,
      });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const rawMessage = typeof errObj?.message === 'string' ? errObj.message : 'Unexpected judge error';
      console.error('[Problemset Judge Error]', status, rawMessage);
      if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMessage)) {
        res.status(429).json({
          error: 'Code judge rate limit reached. Please wait a few seconds and try again.',
        });
        return;
      }
      res.status(500).json({
        error: 'Could not evaluate your submission right now. Please try again.',
      });
    }
  });

  // --- Safe Source Code ZIP Download (strict allowlist; excludes secrets, .env, node_modules, dist) ---
  app.get('/api/export/app-zip', async (_req, res) => {
    try {
      const zip = new JSZip();
      const rootDir = __dirname;
      const rootFolder = zip.folder('ITGuide');
      if (!rootFolder) {
        res.status(500).json({ error: 'Could not initialize ZIP archive.' });
        return;
      }

      const ALLOWED_ROOT_FILES = [
        '.env.example',
        '.gitignore',
        'bun.lock',
        'electron-builder.json',
        'eslint.config.mjs',
        'firebase-applet-config.json',
        'firebase-blueprint.json',
        'firestore.rules',
        'index.html',
        'metadata.json',
        'package.json',
        'server.ts',
        'tsconfig.json',
        'vite.config.ts',
      ];
      const ALLOWED_ROOT_DIRS = ['src', 'public', 'server', 'electron', '.github'];
      const SKIP_NAMES = new Set(['node_modules', '.git', 'dist', '.DS_Store']);

      const addDirRecursive = (absDir: string, relPrefix: string) => {
        const entries = fs.readdirSync(absDir);
        for (const entry of entries) {
          if (SKIP_NAMES.has(entry)) continue;
          if (entry.startsWith('.env') && entry !== '.env.example') continue;
          if (entry.endsWith('.zip')) continue;
          const absPath = path.join(absDir, entry);
          const stat = fs.lstatSync(absPath);
          if (stat.isSymbolicLink()) continue;
          const relPath = relPrefix ? `${relPrefix}/${entry}` : entry;
          if (stat.isDirectory()) {
            addDirRecursive(absPath, relPath);
          } else if (stat.isFile()) {
            rootFolder.file(relPath, fs.readFileSync(absPath));
          }
        }
      };

      for (const fileName of ALLOWED_ROOT_FILES) {
        const absPath = path.join(rootDir, fileName);
        if (!fs.existsSync(absPath)) continue;
        const stat = fs.lstatSync(absPath);
        if (stat.isFile() && !stat.isSymbolicLink()) {
          rootFolder.file(fileName, fs.readFileSync(absPath));
        }
      }

      for (const dirName of ALLOWED_ROOT_DIRS) {
        const absDir = path.join(rootDir, dirName);
        if (!fs.existsSync(absDir)) continue;
        const stat = fs.lstatSync(absDir);
        if (stat.isDirectory() && !stat.isSymbolicLink()) {
          addDirRecursive(absDir, dirName);
        }
      }

      const buffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="itguide-app.zip"');
      res.setHeader('Cache-Control', 'no-store');
      res.send(buffer);
    } catch (err) {
      console.error('[App ZIP Export Error]', err);
      res.status(500).json({ error: 'Could not generate app ZIP file right now.' });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ITGuide server listening on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start ITGuide server:', err);
  process.exit(1);
});
