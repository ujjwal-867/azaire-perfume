import { NextResponse } from "next/server";
import { WaitlistEntry } from "@/data/azaire";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  hasHoneypotTriggered,
  isValidEmail,
  sanitizeText,
} from "@/lib/security";
import { deleteWaitlistById, insertWaitlist } from "@/lib/store";

const ALLOWED_SIZES = ["30ml", "50ml", "100ml"];

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const limit = checkRateLimit("waitlist", clientIp, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many waitlist requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;

    if (hasHoneypotTriggered(body)) {
      return NextResponse.json({ id: "wl-ignored" }, { status: 201 });
    }

    const email = sanitizeText(body.email, 120).toLowerCase();
    const rawSize = sanitizeText(body.preferredSize, 10);
    const preferredSize = ALLOWED_SIZES.includes(rawSize) ? rawSize : "50ml";

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const entry: WaitlistEntry = {
      id: `wl-${Date.now()}`,
      email,
      preferredSize,
      createdAt: new Date().toISOString(),
    };

    await insertWaitlist(entry);
    return NextResponse.json(entry, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to join waitlist." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = sanitizeText(searchParams.get("id"), 64);
  if (!id) {
    return NextResponse.json(
      { error: "Waitlist id required." },
      { status: 400 }
    );
  }

  await deleteWaitlistById(id);
  return NextResponse.json({ deleted: id });
}
