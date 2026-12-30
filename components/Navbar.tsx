"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { AzaireLogo } from "./AzaireLogo";
import { ThemeToggle } from "./ThemeToggle";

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
  const [activeHref, setActiveHref] = useState<string>("#home");
  const navLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  // Update gliding pill position whenever activeHref changes or window resizes
  useEffect(() => {
    const updatePill = () => {
      const activeEl = navLinkRefs.current[activeHref];
      if (activeEl) {
        setPillStyle({
          left: activeEl.offsetLeft,
          width: activeEl.offsetWidth,
        });
      }
    };
    updatePill();
    window.addEventListener("resize", updatePill);
    return () => window.removeEventListener("resize", updatePill);
  }, [activeHref]);

  // Sync active nav link as user scrolls through sections
  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.href.slice(1));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHref(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[#d4af6a]/15 bg-[#080706]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Crest */}
        <a
          href="#home"
          onClick={() => setActiveHref("#home")}
          className="flex items-center gap-3 focus:outline-none"
          aria-label="AZAIRE Home"
        >
          <div className="relative h-9 w-9 overflow-hidden rounded-full shadow-[0_0_16px_rgba(212,175,106,0.2)]">
            <AzaireLogo variant="compact" className="h-full w-full" />
          </div>
          <span className="font-serif text-lg tracking-[0.25em] text-[#ebd09b] sm:hidden">
            AZAIRE
          </span>
        </a>

        {/* Desktop Nav with Tab Pill Glide */}
        <nav
          aria-label="Primary Navigation"
          className="relative hidden items-center gap-5 py-1 lg:flex xl:gap-6"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeHref === link.href;
            return (
              <a
                key={link.href}
                ref={(el) => {
                  navLinkRefs.current[link.href] = el;
                }}
                href={link.href}
                onClick={() => setActiveHref(link.href)}
                className={`relative py-1 text-[10px] font-medium uppercase tracking-[0.2em] transition-colors duration-200 ${
                  isActive
                    ? "text-[#ebd09b]"
                    : "text-[#9e9485] hover:text-[#ebd09b]"
                }`}
              >
                {link.label}
              </a>
            );
          })}
          {pillStyle.width > 0 && (
            <span
              aria-hidden="true"
              style={{
                left: pillStyle.left,
                width: pillStyle.width,
              }}
              className="pointer-events-none absolute bottom-0 h-[1.5px] bg-[#d4af6a] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle />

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
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Origin-aware Mobile Dropdown */}
      {mobileOpen && (
        <div className="az-origin-menu border-t border-[#d4af6a]/15 bg-[#0d0b09] px-6 py-4 lg:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  setActiveHref(link.href);
                  setMobileOpen(false);
                }}
                className={`py-1 text-[11px] font-medium uppercase tracking-[0.22em] transition-colors ${
                  activeHref === link.href
                    ? "text-[#ebd09b]"
                    : "text-[#9e9485] hover:text-[#ebd09b]"
                }`}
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
