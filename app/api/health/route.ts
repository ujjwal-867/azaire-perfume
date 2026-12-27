import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdminAuthenticated } from "@/lib/auth";
import { readStore } from "@/lib/store";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\s+/g, "");
  let url: string | undefined;
  try {
    url = rawUrl ? new URL(rawUrl).origin : undefined;
  } catch {
    url = undefined;
  }
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.replace(/\s+/g, "");
  const hasUrl = Boolean(url);
  const hasKey = Boolean(key);

  let supabaseStatus = "not-configured";
  let supabaseError: string | null = null;

  if (url && key) {
    try {
      const client = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { error, count } = await client
        .from("fragrances")
        .select("id", { count: "exact", head: true });
      if (error) {
        supabaseStatus = "error";
        supabaseError = error.message;
      } else {
        supabaseStatus = `connected (${count ?? 0} rows)`;
      }
    } catch (err) {
      supabaseStatus = "exception";
      supabaseError = err instanceof Error ? err.message : "Unknown error";
    }
  }

  const store = await readStore();
  return NextResponse.json({
    ok: true,
    mode: hasUrl && hasKey ? "supabase" : "local-json",
    supabaseStatus,
    supabaseError,
    fragrances: store.fragrances.length,
    combos: store.combos.length,
    orders: store.orders.length,
  });
}
