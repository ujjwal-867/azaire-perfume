import type { Metadata } from "next";
import { PolicyLayout } from "@/components/PolicyLayout";

export const metadata: Metadata = {
  title: "Shipping Policy | AZAIRE Perfume House",
  description:
    "Dispatch timelines, complimentary delivery threshold, and tracking details for AZAIRE orders.",
};

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="TRUST & LEGAL"
      title="Shipping Policy"
      updatedAt="December 2026"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-2xl text-[#ebd09b]">
          1. Dispatch Timeline
        </h2>
        <p className="text-xs leading-relaxed text-[#9e9485] sm:text-sm">
          Once your Order Proforma is confirmed via WhatsApp (+91 7398549455),
          orders are hand-packed and dispatched within 24–48 business hours.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-2xl text-[#ebd09b]">
          2. Delivery Charges
        </h2>
        <p className="text-xs leading-relaxed text-[#9e9485] sm:text-sm">
          Orders of ₹999 or above qualify for complimentary insured atelier
          delivery across India. For orders below ₹999, standard shipping fees
          (based on your PIN code) are shared upfront on WhatsApp before final
          confirmation.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-2xl text-[#ebd09b]">
          3. Estimated Delivery
        </h2>
        <p className="text-xs leading-relaxed text-[#9e9485] sm:text-sm">
          Metro deliveries typically arrive within 3–5 business days; other
          locations within 5–7 business days. Tracking links are sent directly on
          WhatsApp or email.
        </p>
      </section>
    </PolicyLayout>
  );
}
