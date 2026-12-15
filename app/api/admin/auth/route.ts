import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  SESSION_LIFETIME_SECONDS,
  checkLoginLockout,
  clearFailedLogins,
  createSignedSessionToken,
  isAdminAuthenticated,
  recordFailedLogin,
  verifyCredentials,
} from "@/lib/auth";
import { getClientIp } from "@/lib/security";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request: Request) {
  const clientIp = getClientIp(request);

  const lockout = checkLoginLockout(clientIp);
  if (lockout.locked) {
    return NextResponse.json(
      {
        error: `Too many failed attempts. Access locked for security. Please try again in ${lockout.remainingMinutes} minute(s).`,
      },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    if (!body.email || !body.password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (!verifyCredentials(body.email, body.password)) {
      const remainingAttempts = recordFailedLogin(clientIp);
      // 400ms penalty delay against automated brute force
      await new Promise((resolve) => setTimeout(resolve, 400));
      return NextResponse.json(
        {
          error: "Invalid atelier credentials.",
          remainingAttempts,
        },
        { status: 401 }
      );
    }

    clearFailedLogins(clientIp);
    const token = createSignedSessionToken();

    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_LIFETIME_SECONDS,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process sign-in." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  return response;
}
