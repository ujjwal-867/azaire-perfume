import { NextResponse } from "next/server";
import { readStore } from "@/lib/store";

export async function GET() {
  const hasUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

  try {
    const store = await readStore();
    return NextResponse.json({
      ok: true,
      mode: hasUrl && hasKey ? "supabase" : "local-json",
      fragrances: store.fragrances.length,
      combos: store.combos.length,
      orders: store.orders.length,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        mode: hasUrl && hasKey ? "supabase" : "local-json",
        error: err instanceof Error ? err.message : "Store read failed",
      },
      { status: 500 }
    );
  }
}
