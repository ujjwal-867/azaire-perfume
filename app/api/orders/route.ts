import { NextResponse } from "next/server";
import { Order, OrderItem, OrderStatus } from "@/data/azaire";
import { isAdminAuthenticated } from "@/lib/auth";
import { insertOrder, setOrderStatus } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      customerName?: string;
      customerEmail?: string;
      customerPhone?: string;
      shippingAddress?: string;
      items?: OrderItem[];
    };

    if (
      !body.customerName?.trim() ||
      !body.customerEmail?.trim() ||
      !body.shippingAddress?.trim() ||
      !body.items?.length
    ) {
      return NextResponse.json(
        { error: "Customer details and at least one item are required." },
        { status: 400 }
      );
    }

    const total = body.items.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );

    const orderNumber = `AZ-2026-${Date.now().toString().slice(-4)}`;
    const newOrder: Order = {
      id: orderNumber,
      customerName: body.customerName.trim(),
      customerEmail: body.customerEmail.trim(),
      customerPhone: body.customerPhone?.trim() || "Not provided",
      shippingAddress: body.shippingAddress.trim(),
      items: body.items,
      total,
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    await insertOrder(newOrder);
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

    const updated = await setOrderStatus(body.id, body.status);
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
