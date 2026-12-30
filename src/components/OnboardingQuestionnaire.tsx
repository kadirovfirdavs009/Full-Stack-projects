import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Github,
  GraduationCap,
  Layers,
  Loader2,
  Lock,
  Mail,
  Rocket,
  Server,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import type { LearnerGrade, LearnerProfile, LearnerRole, StudyPath } from '../types/app';
import { SeniorForgeIcon } from './SeniorForgeIcon';
import { SHARDS } from './OnboardingSlides';
import { signInWithGooglePopup } from '../firebase';

interface OnboardingQuestionnaireProps {
  onComplete: (profile: LearnerProfile) => void;
}

const AIM_OPTIONS = [
  { id: 'first-job', label: 'Land my first junior developer job', icon: Briefcase },
  { id: 'senior-level', label: 'Reach middle or senior engineer level', icon: TrendingUp },
  { id: 'ai-ml', label: 'Master AI & Machine Learning engineering', icon: Sparkles },
  { id: 'cybersecurity', label: 'Build a career in cybersecurity defense', icon: Shield },
  { id: 'competitions', label: 'Win coding competitions (ICPC, Codeforces, Kaggle)', icon: Trophy },
  { id: 'startup', label: 'Launch my own startup or SaaS product', icon: Rocket },
  { id: 'career-switch', label: 'Switch careers into software engineering', icon: Target },
  { id: 'remote-income', label: 'Earn remote global & freelance income', icon: Award },
  { id: 'fullstack-apps', label: 'Build real-world full-stack apps & portfolios', icon: Layers },
  { id: 'interviews', label: 'Ace technical interviews at top tech teams', icon: Users },
];

const ROLE_OPTIONS: { id: LearnerRole; title: string; detail: string; icon: typeof GraduationCap }[] = [
  {
    id: 'student',
    title: "I'm a student",
    detail: 'Learning foundations and preparing for internships or my first role.',
    icon: GraduationCap,
  },
  {
    id: 'developer',
    title: "I'm a developer",
    detail: 'Already writing code and leveling up toward senior engineering.',
    icon: Code2,
  },
  {
    id: 'competitive',
    title: "I'm a competitive programmer",
    detail: 'Training speed, algorithms, and problem-solving for contests.',
    icon: Trophy,
  },
];

const GRADE_OPTIONS: { id: LearnerGrade; title: string; detail: string }[] = [
  {
    id: 'under18',
    title: "I'm under 18",
    detail: 'Building strong coding habits and a portfolio early.',
  },
  {
    id: 'graduate',
    title: "I'm a graduate",
    detail: 'Bridging university theory into production engineering skills.',
  },
  {
    id: 'adult',
    title: "I'm an adult",
    detail: 'Growing my tech career or transitioning into high-demand IT.',
  },
];

const PATH_OPTIONS: {
  id: StudyPath;
  title: string;
  detail: string;
  stack: string;
  icon: typeof Server;
}[] = [
  {
    id: 'backend',
    title: 'Backend Developer',
    detail: 'Build reliable APIs, databases, authentication, servers, and scalable systems.',
    stack: 'Node.js · SQL · APIs · Cloud',
    icon: Server,
  },
  {
    id: 'frontend',
    title: 'Frontend Developer',
    detail: 'Craft fast, accessible, interactive user interfaces with modern web tech.',
    stack: 'HTML · CSS · JavaScript · React',
    icon: Code2,
  },
  {
    id: 'fullstack',
    title: 'Full Stack Developer',
    detail: 'Design and ship complete web applications from database to interface.',
    stack: 'Frontend · Backend · Deployment',
    icon: Layers,
  },
  {
    id: 'cpp',
    title: 'C++ Programming Language',
    detail: 'Master modern C++20, STL, algorithms, memory safety, and systems/game coding.',
    stack: 'C++20 · STL · DSA · Systems',
    icon: Trophy,
  },
];

interface AuthenticatedAccount {
  provider: 'email' | 'github' | 'google';
  email: string;
  firstName: string;
  lastName: string;
  githubLogin?: string;
  avatarUrl?: string;
}

const TOTAL_STEPS = 6; // 0: Aim, 1: Role, 2: Grade, 3: Name, 4: Auth, 5: Path
const SHATTER_CLEANUP_MS = 2050;
const EXIT_DURATION_MS = 520;

export function OnboardingQuestionnaire({ onComplete }: OnboardingQuestionnaireProps) {
  const [step, setStep] = useState(0);
  const [shatterKey, setShatterKey] = useState<number | null>(null);
  const [prevStepSnapshot, setPrevStepSnapshot] = useState<number | null>(null);
  const [isExiting, setIsExiting] = useState(false);

  // Collected profile answers
  const [aims, setAims] = useState<string[]>([]);
  const [role, setRole] = useState<LearnerRole | null>(null);
  const [grade, setGrade] = useState<LearnerGrade | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [studyPath, setStudyPath] = useState<StudyPath | null>(null);

  // Auth state
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [googleConnecting, setGoogleConnecting] = useState(false);
  const [githubConnecting, setGithubConnecting] = useState(false);
  const [githubConfigured, setGithubConfigured] = useState<boolean | null>(null);
  const [missingEnv, setMissingEnv] = useState<string[]>([]);
  const [callbackUrl, setCallbackUrl] = useState('');
  const [copiedCallback, setCopiedCallback] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authedUser, setAuthedUser] = useState<AuthenticatedAccount | null>(null);

  const shatterSeqRef = useRef(0);
  const shatterTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  const transitionToStep = (nextStep: number) => {
    if (isExiting || nextStep === step || nextStep < 0 || nextStep >= TOTAL_STEPS) return;
    const nextKey = ++shatterSeqRef.current;
    setPrevStepSnapshot(step);
    setShatterKey(nextKey);
    setStep(nextStep);
    setAuthError(null);

    if (shatterTimerRef.current !== null) window.clearTimeout(shatterTimerRef.current);
    shatterTimerRef.current = window.setTimeout(() => {
      setShatterKey((curr) => (curr === nextKey ? null : curr));
      setPrevStepSnapshot((curr) => (curr !== null ? null : curr));
    }, SHATTER_CLEANUP_MS);
  };

  const checkAuthStatus = async () => {
    try {
      const res = await fetch('/api/auth/status', { credentials: 'include' });
      if (!res.ok) return null;
      const text = await res.text();
      const data = JSON.parse(text) as {
        connected: boolean;
        githubConfigured?: boolean;
        missingEnv?: string[];
        callbackUrl?: string;
        user: AuthenticatedAccount | null;
      };
      if (typeof data.githubConfigured === 'boolean') {
        setGithubConfigured(data.githubConfigured);
      }
      if (Array.isArray(data.missingEnv)) {
        setMissingEnv(data.missingEnv);
      }
      if (typeof data.callbackUrl === 'string' && data.callbackUrl) {
        setCallbackUrl(data.callbackUrl);
      }
      if (data.connected && data.user) {
        setAuthedUser(data.user);
        if (!firstName && data.user.firstName) setFirstName(data.user.firstName);
        if (!lastName && data.user.lastName) setLastName(data.user.lastName);
        return data.user;
      }
      return null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    void checkAuthStatus();
    return () => {
      if (shatterTimerRef.current !== null) window.clearTimeout(shatterTimerRef.current);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      stopPolling();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Strict same-origin listener for GitHub OAuth popup
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!popupRef.current || event.source !== popupRef.current) return;

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        stopPolling();
        popupRef.current = null;
        setGithubConnecting(false);
        setAuthError(null);
        void checkAuthStatus().then((user) => {
          if (user) transitionToStep(5);
        });
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        stopPolling();
        popupRef.current = null;
        setGithubConnecting(false);
        setAuthError(
          typeof event.data.error === 'string'
            ? event.data.error
            : 'GitHub sign-in failed. Please try again.'
        );
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, isExiting]);

  const toggleAim = (label: string) => {
    setAims((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }

    setAuthLoading(true);
    try {
      const endpoint = authMode === 'signup' ? '/api/auth/register' : '/api/auth/login';
      const body =
        authMode === 'signup'
          ? {
              email: trimmedEmail,
              password,
              firstName: firstName.trim(),
              lastName: lastName.trim(),
            }
          : { email: trimmedEmail, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { user?: AuthenticatedAccount; error?: string };
      if (!res.ok || !data.user) {
        setAuthError(data.error || 'Authentication failed. Please try again.');
        return;
      }

      setAuthedUser(data.user);
      setPassword('');
      transitionToStep(5);
    } catch {
      setAuthError('Network error while connecting to ITGuide. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGithubSignIn = async () => {
    setAuthError(null);
    setGithubConnecting(true);
    try {
      const response = await fetch('/api/auth/url', { credentials: 'include' });
      const rawText = await response.text();
      let data: { url?: string; error?: string; callbackUrl?: string; missingEnv?: string[] } = {};
      try {
        data = JSON.parse(rawText) as typeof data;
      } catch {
        setGithubConnecting(false);
        setAuthError(
          'The server did not return a valid GitHub sign-in response. Please wait a second and try again.'
        );
        return;
      }

      if (typeof data.callbackUrl === 'string' && data.callbackUrl) {
        setCallbackUrl(data.callbackUrl);
      }
      if (Array.isArray(data.missingEnv)) {
        setMissingEnv(data.missingEnv);
        setGithubConfigured(data.missingEnv.length === 0);
      }

      if (!response.ok || !data.url) {
        setGithubConnecting(false);
        setAuthError(
          data.error ||
            'GitHub Sign-In is not configured yet. Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in Settings > Secrets, or sign up with Email.'
        );
        return;
      }

      if (data.callbackUrl) {
        try {
          const expectedOrigin = new URL(data.callbackUrl).origin;
          if (expectedOrigin !== window.location.origin) {
            setGithubConnecting(false);
            setAuthError(
              `Please open the app at ${expectedOrigin} to complete GitHub Sign-In (current address is ${window.location.origin}).`
            );
            return;
          }
        } catch {
          // Ignore malformed callback URL check
        }
      }

      const popup = window.open(data.url, 'oauth_popup', 'width=600,height=700');
      if (!popup) {
        setGithubConnecting(false);
        setAuthError('Popup blocked. Please allow popups for this site and click Sign in with GitHub again.');
        return;
      }

      popupRef.current = popup;
      stopPolling();
      pollTimerRef.current = window.setInterval(async () => {
        if (!popup.closed) return;
        stopPolling();
        popupRef.current = null;
        setGithubConnecting(false);
        const user = await checkAuthStatus();
        if (user) transitionToStep(5);
      }, 500);
    } catch {
      setGithubConnecting(false);
      setAuthError('Network error starting GitHub Sign-In. Please try again or sign up with Email.');
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleConnecting(true);
    setAuthError(null);
    try {
      const user = await signInWithGooglePopup();
      const parts = (user.displayName || user.email?.split('@')[0] || 'Developer')
        .trim()
        .split(/\s+/);
      const account: AuthenticatedAccount = {
        provider: 'google',
        email: user.email || '',
        firstName: firstName.trim() || parts[0] || 'Developer',
        lastName: lastName.trim() || parts.slice(1).join(' '),
        avatarUrl: user.photoURL || undefined,
      };
      setAuthedUser(account);
      if (!firstName.trim()) setFirstName(account.firstName);
      if (!lastName.trim() && account.lastName) setLastName(account.lastName);
      transitionToStep(5);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Google sign-in popup was closed before completing.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup was blocked by your browser. Please allow popups and try again.');
      } else {
        setAuthError('Could not sign in with Google right now. Please try again or use Email.');
      }
    } finally {
      setGoogleConnecting(false);
    }
  };

  const handleCopyCallback = async () => {
    const target = callbackUrl || `${window.location.origin}/auth/callback`;
    try {
      await navigator.clipboard.writeText(target);
      setCopiedCallback(true);
      window.setTimeout(() => setCopiedCallback(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleFinish = () => {
    if (!studyPath || !role || !grade || !authedUser) return;
    if (exitTimerRef.current !== null) return;

    const finalProfile: LearnerProfile = {
      aims,
      role,
      grade,
      firstName: firstName.trim() || authedUser.firstName,
      lastName: lastName.trim() || authedUser.lastName,
      email: authedUser.email,
      authProvider: authedUser.provider,
      githubLogin: authedUser.githubLogin,
      avatarUrl: authedUser.avatarUrl,
      studyPath,
      completedAt: new Date().toISOString(),
    };

    setIsExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      onComplete(finalProfile);
    }, EXIT_DURATION_MS);
  };

  const renderStepContent = (targetStep: number, interactive: boolean) => {
    if (targetStep === 0) {
      return (
        <div className="w-full space-y-5">
          <div className="space-y-2 text-center sm:text-left">
            <div className="text-xs font-medium text-orange-400">Step 1 of 6 · Roadmap Goal</div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#f4efe8] sm:text-4xl [text-wrap:balance]">
              What is your aim for this roadmap?
            </h2>
            <p className="text-xs text-[#a69c91] sm:text-sm">
              Choose one or more goals so ITGuide focuses on what matters most to you.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {AIM_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = aims.includes(opt.label);
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!interactive}
                  onClick={() => toggleAim(opt.label)}
                  className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-xs font-medium transition-colors sm:text-sm ${
                    selected
                      ? 'border-orange-500 bg-orange-500/15 text-[#f4efe8]'
                      : 'border-[#26201b] bg-[#14110f] text-[#c7bdb2] hover:border-[#3d332a] hover:bg-[#191613]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      selected ? 'text-orange-400' : 'text-[#8c8277]'
                    }`}
                  />
                  <span className="flex-1 leading-snug">{opt.label}</span>
                  {selected && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (targetStep === 1) {
      return (
        <div className="w-full max-w-3xl mx-auto space-y-6">
          <div className="space-y-2 text-center">
            <div className="text-xs font-medium text-orange-400">Step 2 of 6 · Profile</div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#f4efe8] sm:text-4xl">
              Who are you?
            </h2>
            <p className="text-xs text-[#a69c91] sm:text-sm">
              Tell us where you are starting from so we match your pace.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {ROLE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = role === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!interactive}
                  onClick={() => setRole(opt.id)}
                  className={`flex flex-col items-start gap-3 rounded-2xl border p-5 text-left transition-colors ${
                    selected
                      ? 'border-orange-500 bg-orange-500/14'
                      : 'border-[#26201b] bg-[#14110f] hover:border-[#3d332a] hover:bg-[#191613]'
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                      selected ? 'bg-orange-500/25 text-orange-300' : 'bg-[#1e1a16] text-[#a69c91]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-display text-base font-bold text-[#f4efe8]">
                      {opt.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#a69c91]">{opt.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (targetStep === 2) {
      return (
        <div className="w-full max-w-3xl mx-auto space-y-6">
          <div className="space-y-2 text-center">
            <div className="text-xs font-medium text-orange-400">Step 3 of 6 · Stage</div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#f4efe8] sm:text-4xl">
              What is your grade?
            </h2>
            <p className="text-xs text-[#a69c91] sm:text-sm">
              Helps tailor study guidance and career milestones for you.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {GRADE_OPTIONS.map((opt) => {
              const selected = grade === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!interactive}
                  onClick={() => setGrade(opt.id)}
                  className={`flex flex-col items-start justify-between gap-3 rounded-2xl border p-6 text-left transition-colors ${
                    selected
                      ? 'border-orange-500 bg-orange-500/14'
                      : 'border-[#26201b] bg-[#14110f] hover:border-[#3d332a] hover:bg-[#191613]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-display text-lg font-bold text-[#f4efe8]">
                      {opt.title}
                    </span>
                    {selected && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
                  </div>
                  <p className="text-xs leading-relaxed text-[#a69c91]">{opt.detail}</p>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (targetStep === 3) {
      return (
        <div className="w-full max-w-lg mx-auto space-y-6">
          <div className="space-y-2 text-center">
            <div className="text-xs font-medium text-orange-400">Step 4 of 6 · Identity</div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#f4efe8] sm:text-4xl">
              What is your name and surname?
            </h2>
            <p className="text-xs text-[#a69c91] sm:text-sm">
              We use this to personalize your ITGuide workspace and certificates.
            </p>
          </div>

          <div className="space-y-4 rounded-2xl border border-[#2a241f] bg-[#14110f] p-6">
            <div>
              <label htmlFor="sf-first-name" className="text-xs font-medium text-[#c7bdb2]">
                Name
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#736a60]" />
                <input
                  id="sf-first-name"
                  type="text"
                  disabled={!interactive}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Enter your first name"
                  className="w-full rounded-xl border border-[#2d2620] bg-[#0d0c0b] py-3 pr-4 pl-10 text-sm text-[#f4efe8] placeholder:text-[#6f665d] focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="sf-last-name" className="text-xs font-medium text-[#c7bdb2]">
                Surname
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#736a60]" />
                <input
                  id="sf-last-name"
                  type="text"
                  disabled={!interactive}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Enter your surname"
                  className="w-full rounded-xl border border-[#2d2620] bg-[#0d0c0b] py-3 pr-4 pl-10 text-sm text-[#f4efe8] placeholder:text-[#6f665d] focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (targetStep === 4) {
      return (
        <div className="w-full max-w-xl mx-auto space-y-5">
          <div className="space-y-2 text-center">
            <div className="text-xs font-medium text-orange-400">Step 5 of 6 · Account</div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#f4efe8] sm:text-3xl">
              Create your account or sign in
            </h2>
            <p className="text-xs text-[#a69c91] sm:text-sm">
              Complete sign-up with Email or connect directly with GitHub to unlock your study path.
            </p>
          </div>

          <div className="space-y-4 rounded-2xl border border-[#2a241f] bg-[#14110f] p-5 sm:p-6">
            {/* Option 0: Continue with Google (Firebase Auth) */}
            <button
              type="button"
              disabled={!interactive || googleConnecting}
              onClick={() => void handleGoogleSignIn()}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#e6ddd2]/25 bg-[#f4efe8] px-4 py-3 text-sm font-semibold text-[#141210] transition-colors hover:bg-white disabled:opacity-60"
            >
              {googleConnecting ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#141210]" />
              ) : (
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              {googleConnecting ? 'Connecting Google Account...' : 'Sign in with Google'}
            </button>

            {/* Option 2: GitHub OAuth */}
            <button
              type="button"
              disabled={!interactive || githubConnecting}
              onClick={() => void handleGithubSignIn()}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#3a3129] bg-[#1d1916] px-4 py-3 text-sm font-semibold text-[#f4efe8] transition-colors hover:bg-[#26201c] disabled:opacity-60"
            >
              {githubConnecting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Github className="h-4 w-4" />
              )}
              {githubConnecting ? 'Connecting to GitHub...' : 'Sign in with GitHub'}
            </button>

            {githubConfigured === false && (
              <div className="space-y-2 rounded-xl border border-[#2f2720] bg-[#191613] p-3 text-[11px] leading-relaxed text-[#a69c91]">
                <p>
                  GitHub Sign-In needs{' '}
                  <span className="font-mono text-[#f4efe8]">
                    {missingEnv.length > 0
                      ? missingEnv.join(' & ')
                      : 'GITHUB_CLIENT_ID & GITHUB_CLIENT_SECRET'}
                  </span>{' '}
                  added in <strong className="text-[#f4efe8]">Settings &gt; Secrets</strong>. Once
                  connected, click <strong className="text-[#f4efe8]">Continue with Google</strong>{' '}
                  on GitHub&apos;s sign-in page if your Google account is linked to GitHub.
                </p>
                <div className="flex items-center justify-between gap-2 rounded-lg border border-[#2d2620] bg-[#0e0c0b] px-2.5 py-1.5">
                  <span className="truncate font-mono text-[10px] text-orange-300">
                    {callbackUrl || `${window.location.origin}/auth/callback`}
                  </span>
                  <button
                    type="button"
                    disabled={!interactive}
                    onClick={() => void handleCopyCallback()}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#241f1b] px-2 py-0.5 text-[10px] font-medium text-[#f4efe8] hover:bg-[#332b24]"
                  >
                    {copiedCallback ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy URL
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {authError && (
              <p
                role="alert"
                className="rounded-xl border border-red-500/35 bg-red-500/10 px-3 py-2 text-xs leading-relaxed text-red-200"
              >
                {authError}
              </p>
            )}

            <div className="flex items-center gap-3 text-[11px] text-[#736a60]">
              <span className="h-px flex-1 bg-[#241f1b]" />
              <span>or continue with email</span>
              <span className="h-px flex-1 bg-[#241f1b]" />
            </div>

            {/* Option 1: Sign up / Log in with email */}
            <div className="grid grid-cols-2 rounded-xl border border-[#241f1b] bg-[#0e0c0b] p-1">
              <button
                type="button"
                disabled={!interactive}
                onClick={() => {
                  setAuthMode('signup');
                  setAuthError(null);
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                  authMode === 'signup'
                    ? 'bg-[#26201a] text-orange-300'
                    : 'text-[#8c8277] hover:text-[#f4efe8]'
                }`}
              >
                Sign Up
              </button>
              <button
                type="button"
                disabled={!interactive}
                onClick={() => {
                  setAuthMode('login');
                  setAuthError(null);
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                  authMode === 'login'
                    ? 'bg-[#26201a] text-orange-300'
                    : 'text-[#8c8277] hover:text-[#f4efe8]'
                }`}
              >
                Log In
              </button>
            </div>

            {interactive ? (
              <form onSubmit={(e) => void handleEmailAuth(e)} className="space-y-3">
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#736a60]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#2d2620] bg-[#0d0c0b] py-2.5 pr-4 pl-10 text-sm text-[#f4efe8] placeholder:text-[#6f665d] focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#736a60]" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={authMode === 'signup' ? 'Create password (min 6 chars)' : 'Enter your password'}
                    className="w-full rounded-xl border border-[#2d2620] bg-[#0d0c0b] py-2.5 pr-4 pl-10 text-sm text-[#f4efe8] placeholder:text-[#6f665d] focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 disabled:opacity-60"
                >
                  {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {authMode === 'signup' ? 'Sign Up & Continue' : 'Log In & Continue'}
                </button>
              </form>
            ) : (
              <div className="space-y-3 opacity-70">
                <div className="h-10 rounded-xl border border-[#2d2620] bg-[#0d0c0b]" />
                <div className="h-10 rounded-xl border border-[#2d2620] bg-[#0d0c0b]" />
                <div className="h-11 rounded-xl bg-orange-500" />
              </div>
            )}

            {authedUser && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Signed in as {authedUser.githubLogin ? `@${authedUser.githubLogin}` : authedUser.email}
                </span>
                <button
                  type="button"
                  disabled={!interactive}
                  onClick={() => transitionToStep(5)}
                  className="font-semibold text-emerald-300 underline"
                >
                  Continue
                </button>
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="w-full max-w-4xl mx-auto space-y-6">
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Account ready · Welcome, {firstName.trim() || authedUser?.firstName || 'Developer'}
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#f4efe8] sm:text-4xl">
            Which path do you study?
          </h2>
          <p className="text-xs text-[#a69c91] sm:text-sm">
            Pick your primary engineering track to launch ITGuide.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PATH_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const selected = studyPath === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={!interactive}
                onClick={() => setStudyPath(opt.id)}
                className={`flex flex-col items-start gap-4 rounded-2xl border p-6 text-left transition-colors ${
                  selected
                    ? 'border-orange-500 bg-orange-500/14'
                    : 'border-[#26201b] bg-[#14110f] hover:border-[#3d332a] hover:bg-[#191613]'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                      selected ? 'bg-orange-500/25 text-orange-300' : 'bg-[#1e1a16] text-[#a69c91]'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  {selected && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
                </div>
                <div className="space-y-1.5">
                  <div className="font-display text-lg font-bold text-[#f4efe8]">{opt.title}</div>
                  <p className="text-xs leading-relaxed text-[#a69c91]">{opt.detail}</p>
                  <div className="pt-1 font-mono text-[11px] text-orange-300">{opt.stack}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const canContinue =
    (step === 0 && aims.length > 0) ||
    (step === 1 && role !== null) ||
    (step === 2 && grade !== null) ||
    (step === 3 && firstName.trim().length > 0 && lastName.trim().length > 0) ||
    (step === 4 && authedUser !== null) ||
    (step === 5 && studyPath !== null);

  return (
    <div
      className={`fixed inset-0 z-40 flex h-dvh flex-col justify-between overflow-hidden bg-[#0c0b0a] slides-overlay-transition ${
        isExiting ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="ITGuide account setup"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_22%,rgba(249,115,22,0.14),transparent_58%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 forge-subtle-grid opacity-55"
      />

      {/* Top 6-segment progress bar */}
      <div className="relative z-30 mx-auto flex w-full max-w-5xl shrink-0 items-center gap-1.5 px-5 pt-3.5 sm:px-6">
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-[#241f1b]">
            <div
              className={`h-full transition-all duration-500 ${
                i < step
                  ? 'w-full bg-orange-500/90'
                  : i === step
                    ? 'w-full bg-gradient-to-r from-orange-600 via-orange-400 to-amber-300'
                    : 'w-0'
              }`}
            />
          </div>
        ))}
      </div>

      <header className="relative z-30 mx-auto flex w-full max-w-5xl shrink-0 items-center justify-between px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <SeniorForgeIcon size={30} />
          <span className="font-display text-base font-bold tracking-tight text-[#f4efe8] sm:text-lg">
            ITGuide
          </span>
        </div>
        <span className="text-xs font-medium text-[#8c8277] tabular-nums">
          {step + 1} / {TOTAL_STEPS}
        </span>
      </header>

      <main className="relative z-10 mx-auto flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center overflow-y-auto px-5 py-3 sm:px-6">
        <div className="relative flex w-full items-center">
          <div
            key={`q-active-${step}`}
            className={`w-full ${shatterKey !== null ? 'anim-slide-reveal' : ''}`}
          >
            {renderStepContent(step, true)}
          </div>

          {shatterKey !== null && (
            <div
              key={`q-flash-${shatterKey}`}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 z-20 rounded-3xl bg-[radial-gradient(circle_at_50%_50%,rgba(251,146,60,0.4),transparent_68%)] anim-fracture-flash"
            />
          )}

          {shatterKey !== null && prevStepSnapshot !== null && (
            <div
              key={`q-shatter-${shatterKey}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20"
            >
              {SHARDS.map((shard) => {
                const shardStyle = {
                  clipPath: shard.clipPath,
                  '--tx': shard.tx,
                  '--ty': shard.ty,
                  '--rot': shard.rot,
                  '--sc': shard.sc,
                  '--delay': shard.delay,
                } as React.CSSProperties;

                return (
                  <div
                    key={`${shatterKey}-${shard.id}`}
                    style={shardStyle}
                    className="absolute inset-0 flex items-center bg-[#0c0b0a] anim-shard-break"
                  >
                    {renderStepContent(prevStepSnapshot, false)}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-30 mx-auto flex w-full max-w-5xl shrink-0 items-center justify-between gap-4 px-5 pb-6 pt-3 sm:px-6 sm:pb-8">
        <div>
          {step > 0 && (
            <button
              type="button"
              onClick={() => transitionToStep(step - 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2d2620] bg-[#161311] px-4 py-2.5 text-xs font-medium text-[#f4efe8] transition-colors hover:bg-[#221d18] sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {step < 4 && (
            <button
              type="button"
              disabled={!canContinue}
              onClick={() => transitionToStep(step + 1)}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-xs font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          {step === 4 && authedUser && (
            <button
              type="button"
              onClick={() => transitionToStep(5)}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-xs font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 sm:text-sm"
            >
              Choose Study Path
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          {step === 5 && (
            <button
              type="button"
              disabled={!canContinue}
              onClick={handleFinish}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-xs font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
            >
              Enter ITGuide
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
