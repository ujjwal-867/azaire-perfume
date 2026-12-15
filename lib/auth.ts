import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "azaire_admin_session";
export const ADMIN_EMAIL =
  process.env.AZAIRE_ADMIN_EMAIL || "admin@azaireperfume.com";
export const ADMIN_PASSWORD =
  process.env.AZAIRE_ADMIN_PASSWORD || "azaire2026";
const SESSION_TOKEN =
  process.env.AZAIRE_ADMIN_TOKEN || "azaire-atelier-admin-session-2026";

export function verifyCredentials(email: string, password: string): boolean {
  return (
    email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
    password === ADMIN_PASSWORD
  );
}

export function getSessionToken(): string {
  return SESSION_TOKEN;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return token === SESSION_TOKEN;
}
