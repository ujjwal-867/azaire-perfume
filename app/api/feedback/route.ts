import { NextResponse } from "next/server";
import { FeedbackEntry } from "@/data/azaire";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  deleteFeedbackById,
  insertFeedback,
  setFeedbackApproved,
} from "@/lib/store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      rating?: string;
      message?: string;
    };

    if (!body.name?.trim() || !body.message?.trim()) {
      return NextResponse.json(
        { error: "Name and feedback message are required." },
        { status: 400 }
      );
    }

    const entry: FeedbackEntry = {
      id: `fb-${Date.now()}`,
      name: body.name.trim(),
      rating: body.rating?.trim() || "5 / 5 — Extraordinary",
      message: body.message.trim(),
      date: "Recent Guest",
      approved: true,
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

    const updated = await setFeedbackApproved(body.id, body.approved);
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
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Feedback id required." },
      { status: 400 }
    );
  }

  await deleteFeedbackById(id);
  return NextResponse.json({ deleted: id });
}
