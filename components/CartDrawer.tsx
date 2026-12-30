"use client";

import { FormEvent, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";

export interface CartItem {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClearCart: () => void;
}

const WHATSAPP_NUMBER = "917398549455";

function buildWhatsAppOrderUrl(params: {
  orderId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  cityPin: string;
  shippingAddress: string;
  items: CartItem[];
  subtotal: number;
  deliveryLabel: string;
}) {
  const itemLines = params.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.subtitle}) — Qty: ${item.quantity} × ₹${item.price} = ₹${
          item.price * item.quantity
        }`
    )
    .join("\n");

  const message = [
    `*AZAIRE PERFUME — ORDER PROFORMA*`,
    `Proforma Ref: ${params.orderId}`,
    ``,
    `*Product Details:*`,
    itemLines,
    ``,
    `Delivery: ${params.deliveryLabel}`,
    `*Final Payable Price:* ₹${params.subtotal.toLocaleString("en-IN")}`,
    ``,
    `*Customer Details:*`,
    `Name: ${params.customerName}`,
    `Mobile: ${params.customerPhone}`,
    params.customerEmail ? `Email: ${params.customerEmail}` : null,
    `City & PIN: ${params.cityPin}`,
    `Address: ${params.shippingAddress}`,
  ]
    .filter(Boolean)
    .join("\n");

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<"bag" | "checkout" | "success">("bag");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [cityPin, setCityPin] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [saveWarning, setSaveWarning] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const freeShippingThreshold = 999;
  const remainingForFreeShipping = Math.max(
    0,
    freeShippingThreshold - subtotal
  );
  const deliveryLabel =
    remainingForFreeShipping === 0
      ? "Complimentary Atelier Delivery"
      : "Standard Delivery (Confirmed on WhatsApp)";

  const handleOrderSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const digits = customerPhone.replace(/\D/g, "");
    const cleanPhone =
      digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError(
        "Please provide a valid 10-digit Indian mobile number (e.g. 7398549455)."
      );
      return;
    }

    setSubmitting(true);
    setSaveWarning(null);
    const bytes = new Uint8Array(3);
    crypto.getRandomValues(bytes);
    const hexId = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
    const resolvedOrderId = `AZ-2026-${hexId}`;
    const snapshotItems = [...items];
    const fullAddress = `${shippingAddress.trim()}, ${cityPin.trim()}`;

    const waLink = buildWhatsAppOrderUrl({
      orderId: resolvedOrderId,
      customerName: customerName.trim(),
      customerPhone: cleanPhone,
      customerEmail: customerEmail.trim(),
      cityPin: cityPin.trim(),
      shippingAddress: shippingAddress.trim(),
      items: snapshotItems,
      subtotal,
      deliveryLabel,
    });

    // Save order to Supabase/API first (bounded to 2.5s)
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    let savedToServer = false;
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          orderId: resolvedOrderId,
          customerName: customerName.trim(),
          customerEmail:
            customerEmail.trim() || "whatsapp-order@azaireperfum.com",
          customerPhone: cleanPhone,
          shippingAddress: fullAddress,
          items: snapshotItems,
        }),
      });
      savedToServer = res.ok;
    } catch {
      savedToServer = false;
    } finally {
      clearTimeout(timer);
    }

    if (!savedToServer) {
      setSaveWarning(
        "Order record could not be saved online—please send the WhatsApp message below so our team has your order."
      );
    }

    setOrderId(resolvedOrderId);
    setWhatsappUrl(waLink);
    setStep("success");
    onClearCart();
    setCustomerName("");
    setCustomerEmail("");
    setCustomerPhone("");
    setCityPin("");
    setShippingAddress("");
    setSubmitting(false);

    const popup = window.open(waLink, "_blank", "noopener,noreferrer");
    if (!popup) {
      window.location.assign(waLink);
    }
  };

  const handleClose = () => {
    setStep("bag");
    setError(null);
    setWhatsappUrl(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={handleClose} aria-hidden="true" />
      <aside
        aria-label="Shopping Bag"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#d4af6a]/25 bg-[#0d0b09] text-[#f4eee4] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#d4af6a]/15 px-6 py-5">
          <div className="flex items-center gap-2.5">
            {step === "checkout" ? (
              <button
                type="button"
                onClick={() => setStep("bag")}
                className="rounded-sm p-1 text-[#9e9485] hover:text-[#ebd09b]"
                aria-label="Back to bag"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : (
              <ShoppingBag className="h-4 w-4 text-[#d4af6a]" />
            )}
            <h2 className="font-serif text-xl tracking-wide text-[#ebd09b]">
              {step === "checkout"
                ? "Order Proforma"
                : "Your Atelier Bag"}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-sm p-1 text-[#9e9485] transition-colors hover:text-[#ebd09b]"
            aria-label="Close bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === "success" ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <CheckCircle2 className="h-12 w-12 text-[#d4af6a]" />
              <h3 className="mt-4 font-serif text-2xl text-[#ebd09b]">
                Proforma Ready on WhatsApp
              </h3>
              {orderId && (
                <p className="mt-1.5 text-[11px] uppercase tracking-[0.22em] text-[#d4af6a]">
                  Proforma Ref · {orderId}
                </p>
              )}
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#9e9485]">
                Your completed proforma has been prepared for WhatsApp. Tap send
                in WhatsApp so our team can confirm and contact you directly.
              </p>

              {saveWarning && (
                <div className="mt-3 max-w-xs border border-amber-500/40 bg-amber-950/30 px-3 py-2 text-[11px] text-amber-200">
                  {saveWarning}
                </div>
              )}

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 bg-[#d4af6a] px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#080706] transition-colors hover:bg-[#ebd09b]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Open WhatsApp Chat</span>
                </a>
              )}

              <button
                type="button"
                onClick={handleClose}
                className="mt-3 border border-[#d4af6a]/40 px-6 py-2.5 text-[10px] uppercase tracking-[0.24em] text-[#ebd09b] transition-colors hover:bg-[#d4af6a]/15"
              >
                Continue Exploring
              </button>
            </div>
          ) : step === "checkout" ? (
            <div className="space-y-5">
              {/* Pre-filled Proforma Invoice Card */}
              <div className="border border-[#d4af6a]/30 bg-[#12100d] p-4">
                <div className="flex items-center justify-between border-b border-[#d4af6a]/15 pb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#d4af6a]" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ebd09b]">
                      Proforma Summary
                    </span>
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#9e9485]">
                    AZAIRE House
                  </span>
                </div>

                <div className="mt-3 space-y-2 text-xs">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 border-b border-[#d4af6a]/10 pb-2 last:border-b-0 last:pb-0"
                    >
                      <div>
                        <p className="font-medium text-[#f4eee4]">
                          {item.name}
                        </p>
                        <p className="text-[10px] text-[#9e9485]">
                          {item.quantity} × ₹{item.price} · {item.subtitle}
                        </p>
                      </div>
                      <span className="shrink-0 font-medium text-[#ebd09b]">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 space-y-1.5 border-t border-[#d4af6a]/20 pt-3 text-xs">
                  <div className="flex justify-between text-[#9e9485]">
                    <span>Delivery</span>
                    <span className="text-right text-[11px] text-[#f4eee4]/80">
                      {remainingForFreeShipping === 0
                        ? "Complimentary"
                        : "Confirmed on WhatsApp"}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-[#ebd09b]">Final Price</span>
                    <span className="font-serif text-lg text-[#ebd09b]">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Customer Fill-In Section */}
              <form
                id="azaire-checkout-form"
                onSubmit={handleOrderSubmit}
                className="space-y-3.5"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d4af6a]">
                  Fill Your Details to Complete Proforma
                </p>

                {error && (
                  <div className="border border-red-500/40 bg-red-950/30 px-3 py-2 text-xs text-red-300">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Riya Kapoor"
                    className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3.5 py-2.5 text-xs text-[#f4eee4] placeholder:text-[#9e9485]/60 focus:border-[#d4af6a] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    WhatsApp / Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3.5 py-2.5 text-xs text-[#f4eee4] placeholder:text-[#9e9485]/60 focus:border-[#d4af6a] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                      City &amp; PIN Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={cityPin}
                      onChange={(e) => setCityPin(e.target.value)}
                      placeholder="e.g. Mumbai 400050"
                      className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3.5 py-2.5 text-xs text-[#f4eee4] placeholder:text-[#9e9485]/60 focus:border-[#d4af6a] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3.5 py-2.5 text-xs text-[#f4eee4] placeholder:text-[#9e9485]/60 focus:border-[#d4af6a] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    Delivery Address *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="House/Flat No., Street, Landmark"
                    className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3.5 py-2.5 text-xs text-[#f4eee4] placeholder:text-[#9e9485]/60 focus:border-[#d4af6a] focus:outline-none"
                  />
                </div>
              </form>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-[#d4af6a]/30" />
              <p className="mt-4 font-serif text-xl text-[#ebd09b]/90">
                Your bag is empty
              </p>
              <p className="mt-1.5 max-w-xs text-xs text-[#9e9485]">
                Explore our signature solid extraits or two-perfume duos to
                begin your collection.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-sm border border-[#d4af6a]/20 bg-[#141210] p-3 text-[11px] text-[#9e9485]">
                {remainingForFreeShipping === 0 ? (
                  <span className="text-[#ebd09b]">
                    Complimentary insured atelier delivery unlocked.
                  </span>
                ) : (
                  <span>
                    Add{" "}
                    <strong className="text-[#ebd09b]">
                      ₹{remainingForFreeShipping}
                    </strong>{" "}
                    more for complimentary delivery.
                  </span>
                )}
              </div>

              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-4 border-b border-[#d4af6a]/15 pb-4"
                >
                  <div>
                    <h3 className="font-serif text-lg text-[#f4eee4]">
                      {item.name}
                    </h3>
                    <p className="text-[11px] text-[#9e9485]">{item.subtitle}</p>
                    <p className="mt-1.5 text-xs font-medium text-[#d4af6a]">
                      ₹{item.price * item.quantity}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center border border-[#d4af6a]/25 bg-[#141210]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        className="p-1.5 text-[#9e9485] hover:text-[#ebd09b]"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-2.5 text-xs text-[#f4eee4]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        className="p-1.5 text-[#9e9485] hover:text-[#ebd09b]"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.15em] text-[#9e9485] hover:text-red-400"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {step !== "success" && items.length > 0 && (
          <div className="border-t border-[#d4af6a]/15 bg-[#100e0c] px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#9e9485]">
                Subtotal
              </span>
              <span className="font-serif text-xl text-[#ebd09b]">
                ₹{subtotal.toLocaleString("en-IN")}
              </span>
            </div>
            <p className="mt-1 text-[10px] text-[#9e9485]">
              Direct WhatsApp confirmation — no advance payment required.
            </p>
            {step === "bag" ? (
              <button
                key="proceed-proforma-btn"
                type="button"
                onClick={() => setStep("checkout")}
                className="mt-4 flex w-full items-center justify-center gap-2 bg-[#d4af6a] py-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#080706] transition-colors hover:bg-[#ebd09b]"
              >
                <FileText className="h-4 w-4" />
                <span>Proceed to Order Proforma</span>
              </button>
            ) : (
              <button
                key="submit-proforma-btn"
                type="submit"
                form="azaire-checkout-form"
                disabled={submitting}
                className="relative mt-4 flex w-full items-center justify-center gap-2 overflow-hidden bg-[#d4af6a] py-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#080706] transition-all hover:bg-[#ebd09b] disabled:opacity-80"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Preparing Proforma...</span>
                  </>
                ) : (
                  <>
                    <MessageCircle className="h-4 w-4" />
                    <span>Send Proforma on WhatsApp</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
