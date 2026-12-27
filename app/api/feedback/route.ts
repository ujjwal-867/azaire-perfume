import { NextResponse } from "next/server";
import { FeedbackEntry } from "@/data/azaire";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  hasHoneypotTriggered,
  sanitizeText,
} from "@/lib/security";
import {
  deleteFeedbackById,
  insertFeedback,
  setFeedbackApproved,
} from "@/lib/store";

const ALLOWED_RATINGS = [
  "5 / 5 — Extraordinary",
  "4 / 5 — Memorable",
  "3 / 5 — Pleasant",
];

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const limit = checkRateLimit("feedback", clientIp, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many feedback submissions. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;

    if (hasHoneypotTriggered(body)) {
      return NextResponse.json({ id: "fb-ignored" }, { status: 201 });
    }

    const name = sanitizeText(body.name, 80);
    const message = sanitizeText(body.message, 600);
    const rawRating = sanitizeText(body.rating, 40);
    const rating = ALLOWED_RATINGS.includes(rawRating)
      ? rawRating
      : "5 / 5 — Extraordinary";

    if (!name || !message) {
      return NextResponse.json(
        { error: "Name and feedback message are required." },
        { status: 400 }
      );
    }

    const entry: FeedbackEntry = {
      id: `fb-${Date.now()}`,
      name,
      rating,
      message,
      date: "Recent Guest",
      approved: false,
    };

    await insertFeedback(entry);
    return NextResponse.json(entry, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit feedback." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { id?: string; approved?: boolean };
    if (!body.id || body.approved === undefined) {
      return NextResponse.json(
        { error: "Feedback id and approved flag required." },
        { status: 400 }
      );
    }

    const updated = await setFeedbackApproved(
      sanitizeText(body.id, 64),
      Boolean(body.approved)
    );
    if (!updated) {
      return NextResponse.json(
        { error: "Feedback not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "Unable to update feedback." },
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
      { error: "Feedback id required." },
      { status: 400 }
    );
  }

  await deleteFeedbackById(id);
  return NextResponse.json({ deleted: id });
}
