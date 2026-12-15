import { NextResponse } from "next/server";
import { WaitlistEntry } from "@/data/azaire";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteWaitlistById, insertWaitlist } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      preferredSize?: string;
    };

    if (!body.email?.trim()) {
      return NextResponse.json(
        { error: "Email is required." },
        { status: 400 }
      );
    }

    const entry: WaitlistEntry = {
      id: `wl-${Date.now()}`,
      email: body.email.trim().toLowerCase(),
      preferredSize: body.preferredSize || "50ml",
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
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Waitlist id required." },
      { status: 400 }
    );
  }

  await deleteWaitlistById(id);
  return NextResponse.json({ deleted: id });
}
