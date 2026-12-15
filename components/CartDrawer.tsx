"use client";

import { FormEvent, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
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
  const [shippingAddress, setShippingAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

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

  const handleOrderSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          items,
        }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "Unable to place order.");
      }

      const order = (await res.json()) as { id: string };
      setOrderId(order.id);
      setStep("success");
      onClearCart();
      setCustomerName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setShippingAddress("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setStep("bag");
    setError(null);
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
              {step === "checkout" ? "Atelier Dispatch Details" : "Your Atelier Bag"}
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
                Order Confirmed
              </h3>
              {orderId && (
                <p className="mt-1.5 text-[11px] uppercase tracking-[0.22em] text-[#d4af6a]">
                  Reference · {orderId}
                </p>
              )}
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#9e9485]">
                Thank you for choosing AZAIRE. Your order has been logged with
                our atelier and will be hand-poured for dispatch.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 border border-[#d4af6a]/50 px-6 py-2.5 text-[10px] uppercase tracking-[0.24em] text-[#ebd09b] transition-colors hover:bg-[#d4af6a] hover:text-[#080706]"
              >
                Continue Exploring
              </button>
            </div>
          ) : step === "checkout" ? (
            <form
              id="azaire-checkout-form"
              onSubmit={handleOrderSubmit}
              className="space-y-4"
            >
              {error && (
                <div className="border border-red-500/40 bg-red-950/30 px-3 py-2 text-xs text-red-300">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Riya Kapoor"
                  className="mt-1.5 w-full border border-[#d4af6a]/25 bg-[#080706] px-3.5 py-2.5 text-xs text-[#f4eee4] placeholder:text-[#9e9485]/60 focus:border-[#d4af6a] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="riya@example.com"
                  className="mt-1.5 w-full border border-[#d4af6a]/25 bg-[#080706] px-3.5 py-2.5 text-xs text-[#f4eee4] placeholder:text-[#9e9485]/60 focus:border-[#d4af6a] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98201 44120"
                  className="mt-1.5 w-full border border-[#d4af6a]/25 bg-[#080706] px-3.5 py-2.5 text-xs text-[#f4eee4] placeholder:text-[#9e9485]/60 focus:border-[#d4af6a] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                  Shipping Address
                </label>
                <textarea
                  rows={3}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Street, Apartment, City, PIN Code"
                  className="mt-1.5 w-full border border-[#d4af6a]/25 bg-[#080706] px-3.5 py-2.5 text-xs text-[#f4eee4] placeholder:text-[#9e9485]/60 focus:border-[#d4af6a] focus:outline-none"
                />
              </div>

              <div className="border border-[#d4af6a]/15 bg-[#141210] p-3.5 text-xs">
                <div className="flex justify-between text-[#9e9485]">
                  <span>Items ({items.reduce((s, i) => s + i.quantity, 0)})</span>
                  <span className="text-[#ebd09b]">
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </form>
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
              Inclusive of taxes. Hand-poured &amp; dispatched within 24 hours.
            </p>
            {step === "bag" ? (
              <button
                type="button"
                onClick={() => setStep("checkout")}
                className="mt-4 w-full bg-[#d4af6a] py-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#080706] transition-colors hover:bg-[#ebd09b]"
              >
                Proceed to Checkout
              </button>
            ) : (
              <button
                type="submit"
                form="azaire-checkout-form"
                disabled={submitting}
                className="mt-4 w-full bg-[#d4af6a] py-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#080706] transition-colors hover:bg-[#ebd09b] disabled:opacity-60"
              >
                {submitting ? "Placing Order..." : "Confirm & Place Order"}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
