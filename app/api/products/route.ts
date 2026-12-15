import { NextResponse } from "next/server";
import { Fragrance } from "@/data/azaire";
import { isAdminAuthenticated } from "@/lib/auth";
import { upsertFragrance } from "@/lib/store";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const payload = (await request.json()) as Partial<Fragrance>;
    if (!payload.name?.trim() || !payload.price) {
      return NextResponse.json(
        { error: "Fragrance name and price are required." },
        { status: 400 }
      );
    }

    const slug = payload.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const id = `${slug || "fragrance"}-${Date.now().toString().slice(-4)}`;

    const newFragrance: Fragrance = {
      id,
      name: payload.name.trim(),
      eyebrow:
        payload.eyebrow?.trim() ||
        `ATELIER · ${payload.category || "UNISEX"}`,
      category: payload.category || "UNISEX",
      format: payload.format?.trim() || "Solid Extrait · 15g",
      price: Number(payload.price),
      description:
        payload.description?.trim() ||
        "Small-batch artisanal extrait blended for lasting skin intimacy.",
      visualType: payload.visualType || "tin",
      monogramLetter: payload.monogramLetter?.trim() || undefined,
      accentNote: payload.accentNote?.trim() || "Signature Blend",
      inStock: payload.inStock ?? true,
      notes: {
        top: payload.notes?.top?.trim() || "Bergamot, Saffron",
        heart: payload.notes?.heart?.trim() || "Damascus Rose, Jasmine",
        base: payload.notes?.base?.trim() || "Sandalwood, Amber",
      },
      longevity: payload.longevity?.trim() || "8–10 Hours on pulse points",
      intensity: payload.intensity?.trim() || "Moderate Sillage",
    };

    await upsertFragrance(newFragrance);
    return NextResponse.json(newFragrance, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid fragrance payload." },
      { status: 400 }
    );
  }
}
