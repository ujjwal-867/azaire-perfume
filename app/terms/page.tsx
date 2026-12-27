import type { Metadata } from "next";
import { PolicyLayout } from "@/components/PolicyLayout";

export const metadata: Metadata = {
  title: "Terms & Conditions | AZAIRE Perfume House",
  description:
    "Terms of service, product usage guidelines, and AZAIRE Privilege membership terms.",
};

export default function TermsPage() {
  return (
    <PolicyLayout
      eyebrow="TRUST & LEGAL"
      title="Terms & Conditions"
      updatedAt="December 2026"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-2xl text-[#ebd09b]">
          1. Products &amp; Pricing
        </h2>
        <p className="text-xs leading-relaxed text-[#9e9485] sm:text-sm">
          All current fragrances in The Collection are direct-use, alcohol-free
          solid perfumes (15g net weight per tin). All prices are listed in Indian
          Rupees (₹ INR) and verified on the server at order confirmation.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-2xl text-[#ebd09b]">
          2. AZAIRE Privilege Membership (₹549 / 2 Years)
        </h2>
        <p className="text-xs leading-relaxed text-[#9e9485] sm:text-sm">
          The optional AZAIRE Privilege pass grants 15% member savings on all
          eligible orders, complimentary engraving/gift wrapping, and early
          access to limited-batch releases. &ldquo;Eligible orders&rdquo; include
          all single solid perfumes, two-perfume signature combos, and upcoming
          liquid perfume bottles (excluding shipping fees and membership passes).
          Your 2-year validity period starts on the date your membership order is
          confirmed.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-2xl text-[#ebd09b]">
          3. External Use &amp; Allergens
        </h2>
        <p className="text-xs leading-relaxed text-[#9e9485] sm:text-sm">
          AZAIRE solid perfumes are formulated with natural waxes, carrier oils,
          and IFRA-compliant fragrance oils for external pulse-point application
          only. Perform a small wrist patch test before regular use if you have
          sensitive skin.
        </p>
      </section>
    </PolicyLayout>
  );
}
