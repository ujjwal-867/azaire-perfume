import crypto from "crypto";
import { NextResponse } from "next/server";
import { COMBOS, FRAGRANCES, Order, OrderItem, OrderStatus } from "@/data/azaire";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  hasHoneypotTriggered,
  isValidEmail,
  normalizeIndianPhone,
  sanitizeText,
} from "@/lib/security";
import { insertOrder, readStore, setOrderStatus } from "@/lib/store";

const ALLOWED_STATUSES: OrderStatus[] = [
  "Pending",
  "Hand-Poured",
  "Dispatched",
  "Delivered",
  "Cancelled",
];

const MEMBERSHIP_ITEM = {
  id: "azaire-privilege-2yr",
  name: "AZAIRE Privilege Membership",
  subtitle: "2-Year Collector Pass",
  price: 549,
};

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const limit = checkRateLimit("orders", clientIp, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many order requests. Please wait ${limit.retryAfterSeconds}s before trying again.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;

    if (hasHoneypotTriggered(body)) {
      return NextResponse.json(
        { id: "AZ-2026-0000", status: "Pending" },
        { status: 201 }
      );
    }

    const customerName = sanitizeText(body.customerName, 100);
    const customerEmail = sanitizeText(body.customerEmail, 120).toLowerCase();
    const rawPhone = sanitizeText(body.customerPhone, 30);
    const shippingAddress = sanitizeText(body.shippingAddress, 300);
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerEmail || !shippingAddress || !rawItems.length) {
      return NextResponse.json(
        { error: "Customer details and at least one item are required." },
        { status: 400 }
      );
    }

    if (!isValidEmail(customerEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const cleanPhone = normalizeIndianPhone(rawPhone);
    if (!cleanPhone) {
      return NextResponse.json(
        {
          error:
            "Please provide a valid 10-digit Indian mobile number (e.g. 7398549455).",
        },
        { status: 400 }
      );
    }

    // Server-side authoritative price & stock verification
    const store = await readStore();
    const verifiedItems: OrderItem[] = [];

    for (const rawItem of rawItems.slice(0, 20)) {
      if (!rawItem || typeof rawItem !== "object") continue;
      const itemId = sanitizeText((rawItem as { id?: unknown }).id, 80);
      const qty = Math.floor(Number((rawItem as { quantity?: unknown }).quantity));
      if (!itemId || !Number.isFinite(qty) || qty < 1 || qty > 20) {
        return NextResponse.json(
          { error: "Invalid item quantity in bag." },
          { status: 400 }
        );
      }

      if (itemId === MEMBERSHIP_ITEM.id) {
        verifiedItems.push({ ...MEMBERSHIP_ITEM, quantity: qty });
        continue;
      }

      const fragrance =
        store.fragrances.find((f) => f.id === itemId) ??
        FRAGRANCES.find((f) => f.id === itemId);
      if (fragrance) {
        if (!fragrance.inStock) {
          return NextResponse.json(
            { error: `${fragrance.name} is currently out of stock.` },
            { status: 400 }
          );
        }
        verifiedItems.push({
          id: fragrance.id,
          name: fragrance.name,
          subtitle: fragrance.format,
          price: fragrance.price,
          quantity: qty,
        });
        continue;
      }

      const combo =
        store.combos.find((c) => c.id === itemId) ??
        COMBOS.find((c) => c.id === itemId);
      if (combo) {
        verifiedItems.push({
          id: combo.id,
          name: combo.name,
          subtitle: `Signature Duo · ${combo.pair}`,
          price: combo.price,
          quantity: qty,
        });
        continue;
      }

      return NextResponse.json(
        { error: `Unknown item in bag: ${itemId}` },
        { status: 400 }
      );
    }

    const total = verifiedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const requestedId = sanitizeText(body.orderId, 32);
    const orderNumber = /^AZ-2026-[A-F0-9]{6}$/.test(requestedId)
      ? requestedId
      : `AZ-2026-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const newOrder: Order = {
      id: orderNumber,
      customerName,
      customerEmail,
      customerPhone: cleanPhone,
      shippingAddress,
      items: verifiedItems,
      total,
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    try {
      await insertOrder(newOrder);
    } catch (dbErr) {
      console.error("Order DB insert failed:", dbErr);
      return NextResponse.json(
        { error: "Unable to save order to our database. Please send your order directly on WhatsApp." },
        { status: 500 }
      );
    }
    return NextResponse.json(newOrder, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create order." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      status?: OrderStatus;
    };

    if (!body.id || !body.status) {
      return NextResponse.json(
        { error: "Order id and status are required." },
        { status: 400 }
      );
    }

    if (!ALLOWED_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: "Invalid order status value." },
        { status: 400 }
      );
    }

    const updated = await setOrderStatus(sanitizeText(body.id, 64), body.status);
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "Unable to update order status." },
      { status: 400 }
    );
  }
}
