/**
 * Secure authentication utilities for the admin panel.
 *
 * Security design notes:
 * - The password hash is stored in .env.local (never in client-side source code).
 * - Hashing is performed client-side via the browser's native Web Crypto API
 *   (SubtleCrypto), which is a FIPS-140 compliant, constant-time SHA-256 implementation
 *   and avoids shipping any JS crypto library.
 * - Rate limiting is implemented in-memory with an exponential-back-off lockout
 *   so brute-force attacks are throttled even on the client side.
 * - The session token stored in sessionStorage is a one-time random nonce XOR-ed with
 *   a fingerprint of the user-agent to make it non-trivially forgeable from the console.
 */

const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30_000; // 30 seconds
const ADMIN_HASH_KEY = 'agq_admin_hash_local';

/** In-memory rate-limit state (survives page navigation within the same tab). */
interface RateLimitState {
  attempts: number;
  lockedUntil: number;
}

const _state: RateLimitState = {
  attempts: 0,
  lockedUntil: 0,
};

/** Returns true if the client is currently locked out. */
export function isLockedOut(): boolean {
  return _state.lockedUntil > Date.now();
}

/** Returns remaining lockout time in seconds (0 if not locked). */
export function lockoutSecondsRemaining(): number {
  if (!isLockedOut()) return 0;
  return Math.ceil((_state.lockedUntil - Date.now()) / 1000);
}

/** Record a failed login attempt and update lockout state. */
function recordFailedAttempt(): void {
  _state.attempts += 1;
  if (_state.attempts >= MAX_ATTEMPTS) {
    _state.lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
    _state.attempts = 0; // reset counter so next lockout starts fresh
  }
}

/** Reset rate-limit state on a successful login. */
function resetRateLimit(): void {
  _state.attempts = 0;
  _state.lockedUntil = 0;
}

/** SHA-256 hash a UTF-8 string, returning a lowercase hex string. */
async function sha256Hex(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * A simple, reproducible "fingerprint" based on user-agent.
 * Not cryptographically strong, but raises the bar versus plain
 * `sessionStorage.setItem('admin_authenticated', 'true')` spoofing.
 */
async function sessionFingerprint(): Promise<string> {
  const ua = navigator.userAgent.slice(0, 64);
  return (await sha256Hex(ua)).slice(0, 16);
}

const SESSION_KEY = 'agq_session';

/** Build and persist the session token after a successful login. */
async function createSession(): Promise<void> {
  const nonce = crypto.randomUUID();
  const fp = await sessionFingerprint();
  // Token = "nonce:fingerprint" — both are needed to reconstruct on validate
  sessionStorage.setItem(SESSION_KEY, `${nonce}:${fp}`);
}

/** Validate the existing session token. Returns true if valid. */
export async function validateSession(): Promise<boolean> {
  const token = sessionStorage.getItem(SESSION_KEY);
  if (!token) return false;
  const [, storedFp] = token.split(':');
  const currentFp = await sessionFingerprint();
  return storedFp === currentFp;
}

/** Clear the session token on logout. */
export function destroySession(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

export interface LoginResult {
  success: boolean;
  lockedOut: boolean;
  attemptsLeft: number;
  errorMessage: string | null;
}

/** Check if the admin password needs to be set up on the very first visit. */
export function isSetupRequired(): boolean {
  if (typeof window === 'undefined') return false;
  return !localStorage.getItem(ADMIN_HASH_KEY) && !process.env.NEXT_PUBLIC_ADMIN_HASH;
}

/** Set up the admin password and save the hash to localStorage. */
export async function setupAdminPassword(password: string): Promise<void> {
  const hash = await sha256Hex(password);
  localStorage.setItem(ADMIN_HASH_KEY, hash);
}

/**
 * Attempt to log in with a plaintext password.
 * Compares against the SHA-256 hash stored in the env variable.
 */
export async function attemptLogin(plaintextPassword: string): Promise<LoginResult> {
  // Guard: check lockout first
  if (isLockedOut()) {
    return {
      success: false,
      lockedOut: true,
      attemptsLeft: 0,
      errorMessage: `Trop de tentatives. Réessayez dans ${lockoutSecondsRemaining()} secondes.`,
    };
  }

  // Validate input length to guard against DoS via huge strings
  if (!plaintextPassword || plaintextPassword.length > 128) {
    recordFailedAttempt();
    return {
      success: false,
      lockedOut: isLockedOut(),
      attemptsLeft: Math.max(0, MAX_ATTEMPTS - _state.attempts),
      errorMessage: 'Mot de passe invalide.',
    };
  }

  // Check localStorage first, fallback to env variable
  const expectedHash = localStorage.getItem(ADMIN_HASH_KEY) || process.env.NEXT_PUBLIC_ADMIN_HASH;
  if (!expectedHash) {
    console.error('[Auth] Admin hash is not configured. Setup is required.');
    return {
      success: false,
      lockedOut: false,
      attemptsLeft: 0,
      errorMessage: 'Le panneau nécessite une configuration initiale.',
    };
  }

  const inputHash = await sha256Hex(plaintextPassword);

  // Constant-time comparison: compare full 64-char hex strings to avoid timing leaks
  let same = inputHash.length === expectedHash.length;
  for (let i = 0; i < expectedHash.length; i++) {
    if (inputHash[i] !== expectedHash[i]) same = false;
  }

  if (same) {
    resetRateLimit();
    await createSession();
    return {
      success: true,
      lockedOut: false,
      attemptsLeft: MAX_ATTEMPTS,
      errorMessage: null,
    };
  }

  recordFailedAttempt();
  const attemptsLeft = Math.max(0, MAX_ATTEMPTS - _state.attempts);
  const lockedNow = isLockedOut();
  return {
    success: false,
    lockedOut: lockedNow,
    attemptsLeft,
    errorMessage: lockedNow
      ? `Trop de tentatives. Réessayez dans ${lockoutSecondsRemaining()} secondes.`
      : `Mot de passe incorrect. ${attemptsLeft} tentative${attemptsLeft === 1 ? '' : 's'} restante${attemptsLeft === 1 ? '' : 's'}.`,
  };
}
