import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(crypto.scrypt);

const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_PENDING_STATES = 1000;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_SESSIONS = 5000;
const MAX_ACCOUNTS = 10000;

export interface SafeAuthUser {
  id: string;
  provider: 'email' | 'github';
  email: string;
  firstName: string;
  lastName: string;
  githubLogin?: string;
  avatarUrl?: string;
}

interface PendingStateEntry {
  nonceHash: string;
  expiresAt: number;
}

interface SessionEntry {
  provider: 'email' | 'github';
  user: SafeAuthUser;
  accessToken?: string;
  expiresAt: number;
}

interface AccountRecord {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  salt: string;
  passwordHash: string;
  createdAt: number;
}

const globalStore = globalThis as typeof globalThis & {
  __sfOAuthPendingStates?: Map<string, PendingStateEntry>;
  __sfAuthSessions?: Map<string, SessionEntry>;
  __sfLocalAccounts?: Map<string, AccountRecord>;
};

const pendingStates = (globalStore.__sfOAuthPendingStates ??= new Map());
const sessions = (globalStore.__sfAuthSessions ??= new Map());
const localAccounts = (globalStore.__sfLocalAccounts ??= new Map());

export const STATE_COOKIE_NAME = 'oauth_state_nonce';
export const SESSION_COOKIE_NAME = 'oauth_session';

export function getAppUrl(): string {
  const raw = process.env['APP_URL'] || 'http://localhost:3000';
  return raw.replace(/\/+$/, '');
}

export function getExpectedOrigin(): string {
  return new URL(getAppUrl()).origin;
}

export function isAllowedRequestOrigin(originHeader: string | undefined): boolean {
  if (!originHeader) return false;
  try {
    return new URL(originHeader).origin === getExpectedOrigin();
  } catch {
    return false;
  }
}

export function getRedirectUri(callbackPath = '/auth/callback'): string {
  return `${getAppUrl()}${callbackPath}`;
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

export function createOAuthState(): { state: string; nonce: string } {
  const now = Date.now();
  for (const [key, entry] of pendingStates.entries()) {
    if (entry.expiresAt <= now) pendingStates.delete(key);
  }
  while (pendingStates.size >= MAX_PENDING_STATES) {
    const oldestKey = pendingStates.keys().next().value;
    if (!oldestKey) break;
    pendingStates.delete(oldestKey);
  }
  const state = crypto.randomBytes(32).toString('hex');
  const nonce = crypto.randomBytes(32).toString('hex');
  pendingStates.set(state, {
    nonceHash: sha256Hex(nonce),
    expiresAt: now + STATE_TTL_MS,
  });
  return { state, nonce };
}

export function consumeOAuthState(
  incomingState: string | undefined,
  cookieNonce: string | undefined
): boolean {
  if (!incomingState || !cookieNonce) return false;
  const entry = pendingStates.get(incomingState);
  if (!entry) return false;
  pendingStates.delete(incomingState);
  if (entry.expiresAt <= Date.now()) return false;

  const expectedBuf = Buffer.from(entry.nonceHash, 'utf8');
  const actualBuf = Buffer.from(sha256Hex(cookieNonce), 'utf8');
  return (
    expectedBuf.length === actualBuf.length &&
    crypto.timingSafeEqual(expectedBuf, actualBuf)
  );
}

export function createSession(user: SafeAuthUser, accessToken?: string): string {
  const now = Date.now();
  for (const [key, entry] of sessions.entries()) {
    if (entry.expiresAt <= now) sessions.delete(key);
  }
  while (sessions.size >= MAX_SESSIONS) {
    const oldestKey = sessions.keys().next().value;
    if (!oldestKey) break;
    sessions.delete(oldestKey);
  }
  const sessionId = crypto.randomBytes(32).toString('hex');
  sessions.set(sessionId, {
    provider: user.provider,
    user,
    accessToken,
    expiresAt: now + SESSION_TTL_MS,
  });
  return sessionId;
}

export function getSession(sessionId: string | undefined): SessionEntry | null {
  if (!sessionId) return null;
  const entry = sessions.get(sessionId);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return null;
  }
  return entry;
}

export function deleteSession(sessionId: string | undefined): void {
  if (sessionId) sessions.delete(sessionId);
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return derived.toString('hex');
}

export async function registerLocalAccount(params: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}): Promise<{ ok: true; user: SafeAuthUser } | { ok: false; error: string }> {
  const normalizedEmail = params.email.trim().toLowerCase();
  if (localAccounts.has(normalizedEmail)) {
    return { ok: false, error: 'An account with this email already exists. Please log in instead.' };
  }
  if (localAccounts.size >= MAX_ACCOUNTS) {
    const oldest = localAccounts.keys().next().value;
    if (oldest) localAccounts.delete(oldest);
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = await hashPassword(params.password, salt);
  const record: AccountRecord = {
    id: crypto.randomUUID(),
    email: normalizedEmail,
    firstName: params.firstName.trim(),
    lastName: params.lastName.trim(),
    salt,
    passwordHash,
    createdAt: Date.now(),
  };
  localAccounts.set(normalizedEmail, record);

  return {
    ok: true,
    user: {
      id: record.id,
      provider: 'email',
      email: record.email,
      firstName: record.firstName,
      lastName: record.lastName,
    },
  };
}

export async function verifyLocalAccount(
  email: string,
  password: string
): Promise<{ ok: true; user: SafeAuthUser } | { ok: false; error: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  const record = localAccounts.get(normalizedEmail);
  if (!record) {
    return { ok: false, error: 'No account found for that email address.' };
  }

  const candidateHex = await hashPassword(password, record.salt);
  const expectedBuf = Buffer.from(record.passwordHash, 'hex');
  const candidateBuf = Buffer.from(candidateHex, 'hex');
  if (
    expectedBuf.length !== candidateBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, candidateBuf)
  ) {
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }

  return {
    ok: true,
    user: {
      id: record.id,
      provider: 'email',
      email: record.email,
      firstName: record.firstName,
      lastName: record.lastName,
    },
  };
}

export function renderOAuthCallbackHtml(
  success: boolean,
  errorMessage?: string
): string {
  const payload = success
    ? { type: 'OAUTH_AUTH_SUCCESS' }
    : { type: 'OAUTH_AUTH_ERROR', error: errorMessage || 'Authentication failed' };
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  const statusText = success
    ? 'GitHub connected. This window will close automatically.'
    : 'Authentication failed. You can close this window and try again.';

  return `<!doctype html>
<html>
  <head><meta charset="utf-8" /><title>ITGuide GitHub Sign-In</title></head>
  <body style="font-family:system-ui,sans-serif;background:#0c0b0a;color:#f4efe8;padding:24px;">
    <script>
      (function () {
        var msg = ${safeJson};
        if (window.opener) {
          window.opener.postMessage(msg, window.location.origin);
          window.close();
        } else {
          window.location.href = '/';
        }
      })();
    </script>
    <p>${statusText}</p>
  </body>
</html>`;
}
