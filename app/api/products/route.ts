import { NextResponse } from "next/server";
import { Fragrance } from "@/data/azaire";
import { isAdminAuthenticated } from "@/lib/auth";
import { sanitizeText } from "@/lib/security";
import { upsertFragrance } from "@/lib/store";

const ALLOWED_CATEGORIES: Fragrance["category"][] = [
  "FOR HIM",
  "FOR HER",
  "UNISEX",
];
const ALLOWED_VISUALS: Fragrance["visualType"][] = ["tin", "monogram"];

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const payload = (await request.json()) as Partial<Fragrance>;
    const name = sanitizeText(payload.name, 80);
    const price = Math.round(Number(payload.price));

    if (!name || !Number.isFinite(price) || price < 1 || price > 100000) {
      return NextResponse.json(
        { error: "Valid fragrance name and price are required." },
        { status: 400 }
      );
    }

    const category = ALLOWED_CATEGORIES.includes(
      payload.category as Fragrance["category"]
    )
      ? (payload.category as Fragrance["category"])
      : "UNISEX";
    const visualType = ALLOWED_VISUALS.includes(
      payload.visualType as Fragrance["visualType"]
    )
      ? (payload.visualType as Fragrance["visualType"])
      : "tin";

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const id = `${slug || "fragrance"}-${Date.now().toString().slice(-4)}`;

    const rawImageUrl = sanitizeText(payload.imageUrl, 300);
    const imageUrl =
      rawImageUrl &&
      (rawImageUrl.startsWith("/") || rawImageUrl.startsWith("https://"))
        ? rawImageUrl
        : undefined;

    const newFragrance: Fragrance = {
      id,
      name,
      eyebrow:
        sanitizeText(payload.eyebrow, 60) || `ATELIER · ${category}`,
      category,
      format: sanitizeText(payload.format, 60) || "Solid Perfume · 15g Net Wt.",
      price,
      description:
        sanitizeText(payload.description, 400) ||
        "Small-batch artisanal solid perfume blended for lasting skin intimacy.",
      visualType,
      imageUrl,
      monogramLetter: sanitizeText(payload.monogramLetter, 2) || undefined,
      accentNote: sanitizeText(payload.accentNote, 60) || "Signature Blend",
      inStock: payload.inStock ?? true,
      notes: {
        top: sanitizeText(payload.notes?.top, 160) || "Bergamot, Saffron",
        heart:
          sanitizeText(payload.notes?.heart, 160) || "Damascus Rose, Jasmine",
        base: sanitizeText(payload.notes?.base, 160) || "Sandalwood, Amber",
      },
      longevity:
        sanitizeText(payload.longevity, 80) || "8–10 Hours on pulse points",
      intensity: sanitizeText(payload.intensity, 80) || "Moderate Sillage",
    };

    await upsertFragrance(newFragrance);
    return NextResponse.json(newFragrance, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Invalid fragrance payload.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
