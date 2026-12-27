import type { Metadata } from "next";
import { PolicyLayout } from "@/components/PolicyLayout";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy | AZAIRE Perfume House",
  description:
    "Order cancellation, damaged item replacement, and refund guidelines for AZAIRE Perfume.",
};

export default function RefundPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="TRUST & LEGAL"
      title="Refund & Cancellation Policy"
      updatedAt="December 2026"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-2xl text-[#ebd09b]">
          1. Order Cancellations
        </h2>
        <p className="text-xs leading-relaxed text-[#9e9485] sm:text-sm">
          You may cancel your order free of charge anytime before it is
          dispatched by messaging us on WhatsApp (+91 7398549455) or emailing{" "}
          <a
            href="mailto:azaireperfum@gmail.com"
            className="text-[#ebd09b] underline"
          >
            azaireperfum@gmail.com
          </a>{" "}
          with your Proforma Reference (e.g. AZ-2026-XXXX).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-2xl text-[#ebd09b]">
          2. Returns &amp; Replacements
        </h2>
        <p className="text-xs leading-relaxed text-[#9e9485] sm:text-sm">
          Due to hygiene and personal-care standards, opened or used solid
          perfumes cannot be returned. However, if your tin arrives damaged,
          leaking, or incorrect, share an unboxing photo/video within 48 hours of
          delivery and we will send a free replacement or issue a full refund.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-2xl text-[#ebd09b]">
          3. Refund Processing
        </h2>
        <p className="text-xs leading-relaxed text-[#9e9485] sm:text-sm">
          Approved refunds for prepaid orders are credited back to your original
          payment method within 5–7 business days.
        </p>
      </section>
    </PolicyLayout>
  );
}
