import { promises as fs } from "fs";
import path from "path";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import {
  COMBOS,
  ComboOffer,
  FRAGRANCES,
  FeedbackEntry,
  Fragrance,
  INITIAL_FEEDBACK,
  INITIAL_ORDERS,
  INITIAL_WAITLIST,
  Order,
  OrderStatus,
  StoreDatabase,
  WaitlistEntry,
} from "@/data/azaire";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

function normalizeSupabaseUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;
  const cleaned = rawUrl.replace(/\s+/g, "");
  try {
    return new URL(cleaned).origin;
  } catch {
    return null;
  }
}

function getSupabaseClient(): SupabaseClient | null {
  const url = normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.replace(/\s+/g, "");
  if (!url || !serviceKey) return null;

  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getSeedData(): StoreDatabase {
  return {
    fragrances: FRAGRANCES,
    combos: COMBOS,
    feedback: INITIAL_FEEDBACK,
    orders: INITIAL_ORDERS,
    waitlist: INITIAL_WAITLIST,
  };
}

async function readLocalDb(): Promise<StoreDatabase> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw) as StoreDatabase;
  } catch {
    const seed = getSeedData();
    await writeLocalDb(seed);
    return seed;
  }
}

async function writeLocalDb(data: StoreDatabase): Promise<void> {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

// Row mappers for Supabase snake_case <-> TypeScript camelCase
function mapFragranceRow(row: Record<string, unknown>): Fragrance {
  const id = String(row.id);
  const rawName = String(row.name);
  const name =
    id === "sana-al-nure" && rawName === "Sana Al Nure"
      ? "Sana-Al-Noir"
      : rawName;
  const fallbackImage = FRAGRANCES.find((f) => f.id === id)?.imageUrl;
  return {
    id,
    name,
    eyebrow: String(row.eyebrow),
    category: row.category as Fragrance["category"],
    format: String(row.format),
    price: Number(row.price),
    description: String(row.description),
    visualType: row.visual_type as Fragrance["visualType"],
    imageUrl: row.image_url ? String(row.image_url) : fallbackImage,
    monogramLetter: row.monogram_letter
      ? String(row.monogram_letter)
      : undefined,
    accentNote: String(row.accent_note),
    inStock: Boolean(row.in_stock),
    notes: row.notes as Fragrance["notes"],
    longevity: String(row.longevity),
    intensity: String(row.intensity),
  };
}

function toFragranceRow(item: Fragrance) {
  return {
    id: item.id,
    name: item.name,
    eyebrow: item.eyebrow,
    category: item.category,
    format: item.format,
    price: item.price,
    description: item.description,
    visual_type: item.visualType,
    monogram_letter: item.monogramLetter ?? null,
    accent_note: item.accentNote,
    in_stock: item.inStock,
    notes: item.notes,
    longevity: item.longevity,
    intensity: item.intensity,
  };
}

function mapComboRow(row: Record<string, unknown>): ComboOffer {
  return {
    id: String(row.id),
    name: String(row.name),
    pair: String(row.pair),
    price: Number(row.price),
    originalPrice: Number(row.original_price),
    description: String(row.description),
  };
}

function mapOrderRow(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    customerPhone: String(row.customer_phone),
    shippingAddress: String(row.shipping_address),
    items: row.items as Order["items"],
    total: Number(row.total),
    status: row.status as OrderStatus,
    createdAt: String(row.created_at),
  };
}

function mapWaitlistRow(row: Record<string, unknown>): WaitlistEntry {
  return {
    id: String(row.id),
    email: String(row.email),
    preferredSize: String(row.preferred_size),
    createdAt: String(row.created_at),
  };
}

export async function readPublicStore(): Promise<{
  fragrances: Fragrance[];
  combos: ComboOffer[];
  feedback: FeedbackEntry[];
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const local = await readLocalDb();
    return {
      fragrances: local.fragrances,
      combos: local.combos,
      feedback: local.feedback.filter((entry) => entry.approved),
    };
  }

  const [fragrancesRes, combosRes, feedbackRes] = await Promise.all([
    supabase
      .from("fragrances")
      .select("*")
      .order("created_at", { ascending: true }),
    supabase
      .from("combos")
      .select("*")
      .order("created_at", { ascending: true }),
    supabase
      .from("feedback")
      .select("*")
      .eq("approved", true)
      .order("created_at", { ascending: false }),
  ]);

  return {
    fragrances:
      fragrancesRes.error || !fragrancesRes.data?.length
        ? FRAGRANCES
        : fragrancesRes.data.map(mapFragranceRow),
    combos:
      combosRes.error || !combosRes.data?.length
        ? COMBOS
        : combosRes.data.map(mapComboRow),
    feedback:
      feedbackRes.error || !feedbackRes.data?.length
        ? INITIAL_FEEDBACK
        : (feedbackRes.data as FeedbackEntry[]),
  };
}

export async function readStore(): Promise<StoreDatabase> {
  const supabase = getSupabaseClient();
  if (!supabase) return readLocalDb();

  const [fragrancesRes, combosRes, feedbackRes, ordersRes, waitlistRes] =
    await Promise.all([
      supabase.from("fragrances").select("*").order("created_at", { ascending: true }),
      supabase.from("combos").select("*").order("created_at", { ascending: true }),
      supabase.from("feedback").select("*").order("created_at", { ascending: false }),
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("waitlist").select("*").order("created_at", { ascending: false }),
    ]);

  // Auto-seed default catalog into Supabase on first run if empty
  if (!fragrancesRes.error && fragrancesRes.data?.length === 0) {
    await supabase.from("fragrances").upsert(FRAGRANCES.map(toFragranceRow));
  }
  if (!combosRes.error && combosRes.data?.length === 0) {
    await supabase.from("combos").upsert(
      COMBOS.map((c) => ({
        id: c.id,
        name: c.name,
        pair: c.pair,
        price: c.price,
        original_price: c.originalPrice,
        description: c.description,
      }))
    );
  }
  if (!feedbackRes.error && feedbackRes.data?.length === 0) {
    await supabase.from("feedback").upsert(INITIAL_FEEDBACK);
  }

  return {
    fragrances:
      fragrancesRes.error || !fragrancesRes.data?.length
        ? FRAGRANCES
        : fragrancesRes.data.map(mapFragranceRow),
    combos:
      combosRes.error || !combosRes.data?.length
        ? COMBOS
        : combosRes.data.map(mapComboRow),
    feedback:
      feedbackRes.error || !feedbackRes.data?.length
        ? INITIAL_FEEDBACK
        : (feedbackRes.data as FeedbackEntry[]),
    orders: ordersRes.error ? [] : (ordersRes.data ?? []).map(mapOrderRow),
    waitlist: waitlistRes.error
      ? []
      : (waitlistRes.data ?? []).map(mapWaitlistRow),
  };
}

export async function upsertFragrance(item: Fragrance): Promise<Fragrance> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const db = await readLocalDb();
    const idx = db.fragrances.findIndex((f) => f.id === item.id);
    if (idx === -1) db.fragrances.push(item);
    else db.fragrances[idx] = item;
    await writeLocalDb(db);
    return item;
  }

  const { error } = await supabase
    .from("fragrances")
    .upsert(toFragranceRow(item));
  if (error) throw new Error(error.message);
  return item;
}

export async function deleteFragranceById(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const db = await readLocalDb();
    const next = db.fragrances.filter((f) => f.id !== id);
    if (next.length === db.fragrances.length) return false;
    db.fragrances = next;
    await writeLocalDb(db);
    return true;
  }

  const { error } = await supabase.from("fragrances").delete().eq("id", id);
  if (error) throw new Error(error.message);
  return true;
}

export async function upsertCombo(combo: ComboOffer): Promise<ComboOffer> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const db = await readLocalDb();
    const idx = db.combos.findIndex((c) => c.id === combo.id);
    if (idx === -1) db.combos.push(combo);
    else db.combos[idx] = combo;
    await writeLocalDb(db);
    return combo;
  }

  const { error } = await supabase.from("combos").upsert({
    id: combo.id,
    name: combo.name,
    pair: combo.pair,
    price: combo.price,
    original_price: combo.originalPrice,
    description: combo.description,
  });
  if (error) throw new Error(error.message);
  return combo;
}

export async function deleteComboById(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const db = await readLocalDb();
    db.combos = db.combos.filter((c) => c.id !== id);
    await writeLocalDb(db);
    return;
  }

  const { error } = await supabase.from("combos").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function insertOrder(order: Order): Promise<Order> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const db = await readLocalDb();
    db.orders.unshift(order);
    await writeLocalDb(db);
    return order;
  }

  const { error } = await supabase.from("orders").insert({
    id: order.id,
    customer_name: order.customerName,
    customer_email: order.customerEmail,
    customer_phone: order.customerPhone,
    shipping_address: order.shippingAddress,
    items: order.items,
    total: order.total,
    status: order.status,
    created_at: order.createdAt,
  });
  if (error) throw new Error(error.message);
  return order;
}

export async function setOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order | null> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const db = await readLocalDb();
    const order = db.orders.find((o) => o.id === id);
    if (!order) return null;
    order.status = status;
    await writeLocalDb(db);
    return order;
  }

  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();
  if (error || !data) return null;
  return mapOrderRow(data as Record<string, unknown>);
}

export async function insertFeedback(
  entry: FeedbackEntry
): Promise<FeedbackEntry> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const db = await readLocalDb();
    db.feedback.unshift(entry);
    await writeLocalDb(db);
    return entry;
  }

  const { error } = await supabase.from("feedback").insert(entry);
  if (error) throw new Error(error.message);
  return entry;
}

export async function setFeedbackApproved(
  id: string,
  approved: boolean
): Promise<FeedbackEntry | null> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const db = await readLocalDb();
    const item = db.feedback.find((f) => f.id === id);
    if (!item) return null;
    item.approved = approved;
    await writeLocalDb(db);
    return item;
  }

  const { data, error } = await supabase
    .from("feedback")
    .update({ approved })
    .eq("id", id)
    .select("*")
    .single();
  if (error || !data) return null;
  return data as FeedbackEntry;
}

export async function deleteFeedbackById(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const db = await readLocalDb();
    db.feedback = db.feedback.filter((f) => f.id !== id);
    await writeLocalDb(db);
    return;
  }

  const { error } = await supabase.from("feedback").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function insertWaitlist(
  entry: WaitlistEntry
): Promise<WaitlistEntry> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const db = await readLocalDb();
    db.waitlist.unshift(entry);
    await writeLocalDb(db);
    return entry;
  }

  const { error } = await supabase.from("waitlist").insert({
    id: entry.id,
    email: entry.email,
    preferred_size: entry.preferredSize,
    created_at: entry.createdAt,
  });
  if (error) throw new Error(error.message);
  return entry;
}

export async function deleteWaitlistById(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const db = await readLocalDb();
    db.waitlist = db.waitlist.filter((w) => w.id !== id);
    await writeLocalDb(db);
    return;
  }

  const { error } = await supabase.from("waitlist").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
