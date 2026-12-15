"use client";

import { useState } from "react";
import Image from "next/image";
import { Menu, ShoppingBag, X } from "lucide-react";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { label: "HOME", href: "#home" },
  { label: "COLLECTION", href: "#collection" },
  { label: "COMBOS", href: "#combos" },
  { label: "SPECIFICATIONS", href: "#specifications" },
  { label: "LIQUID PERFUME", href: "#liquid-perfume" },
  { label: "MEMBERSHIP", href: "#membership" },
  { label: "FEEDBACK", href: "#feedback" },
  { label: "CONTACT", href: "#contact" },
];

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#d4af6a]/15 bg-[#080706]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Crest */}
        <a
          href="#home"
          className="flex items-center gap-3 focus:outline-none"
          aria-label="AZAIRE Home"
        >
          <div className="relative h-9 w-9 overflow-hidden rounded-full border border-[#d4af6a]/50 shadow-[0_0_16px_rgba(212,175,106,0.2)]">
            <Image
              src="/images/azaire-crest.jpg"
              alt="AZAIRE Monogram"
              fill
              className="object-cover scale-125"
              sizes="36px"
              priority
            />
          </div>
          <span className="font-serif text-lg tracking-[0.25em] text-[#ebd09b] sm:hidden">
            AZAIRE
          </span>
        </a>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-5 lg:flex xl:gap-6"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#9e9485] transition-colors duration-200 hover:text-[#ebd09b]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-sm border border-[#d4af6a]/35 bg-[#141210] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#ebd09b] transition-all hover:border-[#d4af6a] hover:bg-[#d4af6a]/10"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#d4af6a]" />
            <span>CART ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-sm border border-[#d4af6a]/25 p-1.5 text-[#ebd09b] lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-[#d4af6a]/15 bg-[#0d0b09] px-6 py-4 lg:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-[#9e9485] transition-colors hover:text-[#ebd09b]"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
