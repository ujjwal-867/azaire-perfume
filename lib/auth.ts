import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "azaire_admin_session";
export const SESSION_LIFETIME_SECONDS = 14400; // 4 hours
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_WINDOW_MS = 900 * 1000; // 15 minutes

interface LoginAttemptRecord {
  count: number;
  lastAttempt: number;
}

const loginAttempts = new Map<string, LoginAttemptRecord>();

function getAuthConfig() {
  const email = process.env.AZAIRE_ADMIN_EMAIL?.trim();
  const password = process.env.AZAIRE_ADMIN_PASSWORD;
  const secret = process.env.AZAIRE_ADMIN_TOKEN;
  if (!email || !password || !secret) {
    return null;
  }
  return { email, password, secret };
}

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyCredentials(email: string, password: string): boolean {
  const config = getAuthConfig();
  if (!config || !email || !password) return false;
  const emailMatch = constantTimeEquals(
    email.trim().toLowerCase(),
    config.email.toLowerCase()
  );
  const passwordMatch = constantTimeEquals(password, config.password);
  return emailMatch && passwordMatch;
}

export function createSignedSessionToken(): string {
  const config = getAuthConfig();
  if (!config) {
    throw new Error("Admin session secret is not configured.");
  }
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_LIFETIME_SECONDS;
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `${expiresAt}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", config.secret)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifySignedSessionToken(token: string | undefined): boolean {
  const config = getAuthConfig();
  if (!config || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [expiresStr, nonce, sig] = parts;
  const expiresAt = Number(expiresStr);
  if (
    !Number.isFinite(expiresAt) ||
    expiresAt <= Math.floor(Date.now() / 1000)
  ) {
    return false;
  }

  const expectedSig = crypto
    .createHmac("sha256", config.secret)
    .update(`${expiresStr}.${nonce}`)
    .digest("hex");

  return constantTimeEquals(sig, expectedSig);
}

export function checkLoginLockout(ip: string): {
  locked: boolean;
  remainingMinutes: number;
} {
  const record = loginAttempts.get(ip);
  if (!record) return { locked: false, remainingMinutes: 0 };

  const elapsed = Date.now() - record.lastAttempt;
  if (elapsed >= LOCKOUT_WINDOW_MS) {
    loginAttempts.delete(ip);
    return { locked: false, remainingMinutes: 0 };
  }

  if (record.count >= MAX_LOGIN_ATTEMPTS) {
    const remainingMinutes = Math.max(
      1,
      Math.ceil((LOCKOUT_WINDOW_MS - elapsed) / 60000)
    );
    return { locked: true, remainingMinutes };
  }

  return { locked: false, remainingMinutes: 0 };
}

export function recordFailedLogin(ip: string): number {
  const current = loginAttempts.get(ip);
  const count =
    current && Date.now() - current.lastAttempt < LOCKOUT_WINDOW_MS
      ? current.count + 1
      : 1;
  loginAttempts.set(ip, { count, lastAttempt: Date.now() });
  return Math.max(0, MAX_LOGIN_ATTEMPTS - count);
}

export function clearFailedLogins(ip: string): void {
  loginAttempts.delete(ip);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySignedSessionToken(token);
}
