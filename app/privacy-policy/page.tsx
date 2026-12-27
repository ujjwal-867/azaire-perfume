import type { Metadata } from "next";
import { PolicyLayout } from "@/components/PolicyLayout";

export const metadata: Metadata = {
  title: "Privacy Policy | AZAIRE Perfume House",
  description:
    "How AZAIRE Perfume House collects, uses, and protects your order and contact information.",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="TRUST & LEGAL"
      title="Privacy Policy"
      updatedAt="December 2026"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-2xl text-[#ebd09b]">
          1. Information We Collect
        </h2>
        <p className="text-xs leading-relaxed text-[#9e9485] sm:text-sm">
          When you place an Order Proforma, join the Liquid Perfume waitlist, or
          submit a Guestbook review on AZAIRE, we collect only the details you
          provide: your name, mobile/WhatsApp number, delivery address, city and
          PIN code, and optional email address.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-2xl text-[#ebd09b]">
          2. How We Use Your Data
        </h2>
        <p className="text-xs leading-relaxed text-[#9e9485] sm:text-sm">
          Your contact and address details are used strictly to confirm your
          order via WhatsApp, dispatch your solid perfumes, share tracking
          updates, and respond to support inquiries. We never sell or rent
          customer data to third parties.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-2xl text-[#ebd09b]">
          3. Payment &amp; Security
        </h2>
        <p className="text-xs leading-relaxed text-[#9e9485] sm:text-sm">
          All pages are served over HTTPS. We do not collect or store credit/debit
          card details on our servers. Any future online payments will be
          processed exclusively through PCI-DSS compliant gateways.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-2xl text-[#ebd09b]">4. Contact Us</h2>
        <p className="text-xs leading-relaxed text-[#9e9485] sm:text-sm">
          To request deletion or correction of your order or waitlist details,
          email{" "}
          <a
            href="mailto:azaireperfum@gmail.com"
            className="text-[#ebd09b] underline"
          >
            azaireperfum@gmail.com
          </a>{" "}
          or call/WhatsApp +91 7398549455.
        </p>
      </section>
    </PolicyLayout>
  );
}
