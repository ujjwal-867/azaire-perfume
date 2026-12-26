import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { readPublicStore, readStore } from "@/lib/store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  if (scope === "admin") {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const db = await readStore();
    return NextResponse.json(db, {
      headers: { "Cache-Control": "no-store" },
    });
  }

  const publicData = await readPublicStore();
  return NextResponse.json(publicData, {
    headers: {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
    },
  });
}
