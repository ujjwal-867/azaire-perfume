import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { readStore } from "@/lib/store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");
  const db = await readStore();

  if (scope === "admin") {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(db);
  }

  return NextResponse.json({
    fragrances: db.fragrances,
    combos: db.combos,
    feedback: db.feedback.filter((entry) => entry.approved),
  });
}
