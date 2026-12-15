import { NextResponse } from "next/server";
import { ComboOffer } from "@/data/azaire";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteComboById, readStore, upsertCombo } from "@/lib/store";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<ComboOffer>;
    if (!body.name?.trim() || !body.price) {
      return NextResponse.json(
        { error: "Combo name and price are required." },
        { status: 400 }
      );
    }

    const newCombo: ComboOffer = {
      id: `combo-${Date.now().toString().slice(-5)}`,
      name: body.name.trim(),
      pair: body.pair?.trim() || "Signature Pairing · 2 × 15g",
      price: Number(body.price),
      originalPrice: Number(body.originalPrice || Number(body.price) + 100),
      description:
        body.description?.trim() ||
        "Curated two-perfume pairing presented in a matte obsidian box.",
    };

    await upsertCombo(newCombo);
    return NextResponse.json(newCombo, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid combo payload." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<ComboOffer> & { id?: string };
    if (!body.id) {
      return NextResponse.json({ error: "Combo id required." }, { status: 400 });
    }

    const db = await readStore();
    const current = db.combos.find((c) => c.id === body.id);
    if (!current) {
      return NextResponse.json({ error: "Combo not found." }, { status: 404 });
    }

    const updated: ComboOffer = {
      ...current,
      ...body,
      id: current.id,
      price: body.price !== undefined ? Number(body.price) : current.price,
      originalPrice:
        body.originalPrice !== undefined
          ? Number(body.originalPrice)
          : current.originalPrice,
    };

    await upsertCombo(updated);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "Failed to update combo." },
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
    return NextResponse.json({ error: "Combo id required." }, { status: 400 });
  }

  await deleteComboById(id);
  return NextResponse.json({ deleted: id });
}
