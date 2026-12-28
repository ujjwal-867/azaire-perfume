import { NextResponse } from "next/server";
import { Fragrance } from "@/data/azaire";
import { isAdminAuthenticated } from "@/lib/auth";
import { sanitizeImageUrl } from "@/lib/security";
import {
  deleteFragranceById,
  readStore,
  upsertFragrance,
} from "@/lib/store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const updates = (await request.json()) as Partial<Fragrance>;
    const db = await readStore();
    const current = db.fragrances.find((item) => item.id === id);

    if (!current) {
      return NextResponse.json(
        { error: "Fragrance not found." },
        { status: 404 }
      );
    }

    const imageUrl =
      updates.imageUrl !== undefined
        ? sanitizeImageUrl(updates.imageUrl)
        : current.imageUrl;

    const updated: Fragrance = {
      ...current,
      ...updates,
      id: current.id,
      imageUrl,
      price:
        updates.price !== undefined ? Number(updates.price) : current.price,
      notes: updates.notes
        ? { ...current.notes, ...updates.notes }
        : current.notes,
    };

    await upsertFragrance(updated);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "Failed to update fragrance." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteFragranceById(id);

  if (!deleted) {
    return NextResponse.json(
      { error: "Fragrance not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ deleted: id });
}
