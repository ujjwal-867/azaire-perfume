"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Loader2, Sparkles, Star } from "lucide-react";
import {
  COMBOS,
  ComboOffer,
  FRAGRANCES,
  Fragrance,
  FragranceCategory,
  INITIAL_FEEDBACK,
  MEMBERSHIP_PERKS,
  FeedbackEntry,
} from "@/data/azaire";
import { Navbar } from "./Navbar";
import { CartDrawer, CartItem } from "./CartDrawer";
import { PerfumeLabelCard } from "./PerfumeLabelCard";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import { AzaireLogo } from "./AzaireLogo";

const FILTER_TABS: { label: string; value: FragranceCategory }[] = [
  { label: "ALL FRAGRANCES", value: "ALL" },
  { label: "FOR HIM", value: "FOR HIM" },
  { label: "FOR HER", value: "FOR HER" },
  { label: "UNISEX", value: "UNISEX" },
];

export function AzaireStorefront() {
  const [fragrances, setFragrances] = useState<Fragrance[]>(FRAGRANCES);
  const [combos, setCombos] = useState<ComboOffer[]>(COMBOS);
  const [activeCategory, setActiveCategory] =
    useState<FragranceCategory>("ALL");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Liquid perfume waitlist
  const [selectedSize, setSelectedSize] = useState<string>("50ml");
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistSubmitting, setWaitlistSubmitting] = useState(false);
  const [waitlistJoined, setWaitlistJoined] = useState(false);
  const [waitlistError, setWaitlistError] = useState<string | null>(null);

  // Feedback form
  const [feedbackList, setFeedbackList] =
    useState<FeedbackEntry[]>(INITIAL_FEEDBACK);
  const [fbName, setFbName] = useState("");
  const [fbRating, setFbRating] = useState("5 / 5 — Extraordinary");
  const [fbMessage, setFbMessage] = useState("");
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbSubmitted, setFbSubmitted] = useState(false);
  const [fbError, setFbError] = useState<string | null>(null);

  // Magnetic Hero CTA
  const [magnetOffset, setMagnetOffset] = useState({ x: 0, y: 0 });

  // Tab Pill Glide refs & indicator
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  useEffect(() => {
    const activeBtn = tabRefs.current[activeCategory];
    if (activeBtn) {
      setPillStyle({
        left: activeBtn.offsetLeft,
        width: activeBtn.offsetWidth,
      });
    }
  }, [activeCategory]);

  useEffect(() => {
    fetch("/api/store")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            fragrances?: Fragrance[];
            combos?: ComboOffer[];
            feedback?: FeedbackEntry[];
          } | null
        ) => {
          if (!data) return;
          if (data.fragrances) setFragrances(data.fragrances);
          if (data.combos) setCombos(data.combos);
          if (data.feedback) setFeedbackList(data.feedback);
        }
      )
      .catch(() => {});
  }, []);

  const filteredFragrances = useMemo(() => {
    if (activeCategory === "ALL") return fragrances;
    return fragrances.filter((item) => item.category === activeCategory);
  }, [activeCategory, fragrances]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2600);
  };

  const addToCart = (item: Omit<CartItem, "quantity">) => {
    setCart((prev) => {
      const existing = prev.find((entry) => entry.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.id === item.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    showToast(`${item.name} added to your Atelier Bag`);
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleWaitlistSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail.trim() || waitlistSubmitting) return;
    setWaitlistError(null);
    setWaitlistSubmitting(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: waitlistEmail.trim(),
          preferredSize: selectedSize,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setWaitlistError(data.error || "Unable to join waitlist right now.");
        return;
      }
      setWaitlistJoined(true);
      setWaitlistEmail("");
      showToast(`Added to the ${selectedSize} Liquid Perfume private waitlist`);
    } catch {
      setWaitlistError("Network error. Please try again.");
    } finally {
      setWaitlistSubmitting(false);
    }
  };

  const handleFeedbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fbName.trim() || !fbMessage.trim() || fbSubmitting) return;
    setFbError(null);
    setFbSubmitting(true);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fbName.trim(),
          rating: fbRating,
          message: fbMessage.trim(),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setFbError(data.error || "Unable to submit review right now.");
        return;
      }
      setFbName("");
      setFbMessage("");
      setFbSubmitted(true);
      showToast("Thank you! Your review has been submitted for approval.");
      setTimeout(() => setFbSubmitted(false), 4000);
    } catch {
      setFbError("Network error. Please try again.");
    } finally {
      setFbSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#080706] text-[#f4eee4]">
      <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      {/* Ambient top glow */}
      <div className="ambient-gold-glow pointer-events-none fixed inset-x-0 top-0 h-[520px]" />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-sm border border-[#d4af6a]/50 bg-[#141210]/95 px-4 py-3 text-xs tracking-wide text-[#ebd09b] shadow-[0_10px_30px_rgba(0,0,0,0.7)] backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#d4af6a]" />
          <span>{toast}</span>
        </div>
      )}

      <main className="relative z-10">
        {/* 1. HERO SECTION */}
        <section
          id="home"
          className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 pb-20 pt-14 sm:px-6 md:grid-cols-12 md:pt-20 lg:px-8 lg:pb-28"
        >
          <div className="md:col-span-7">
            <p className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#d4af6a]">
              AZAIRE ATELIER · LUXURY FRAGRANCE HOUSE
            </p>
            <h1 className="mt-4 font-serif text-5xl font-normal leading-[1.08] tracking-tight text-[#f4eee4] sm:text-6xl lg:text-[4.25rem]">
              Essence Beyond Desire
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#9e9485] sm:text-[15px]">
              Crafted in small batches for lasting intimacy. Discover solid
              extraits and signature duos blended with rare saffron, smoked
              vetiver, Damascus rose, and aged oud.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#collection"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = Math.max(
                    -5,
                    Math.min(5, (e.clientX - rect.left - rect.width / 2) * 0.14)
                  );
                  const y = Math.max(
                    -5,
                    Math.min(5, (e.clientY - rect.top - rect.height / 2) * 0.22)
                  );
                  setMagnetOffset({ x, y });
                }}
                onMouseLeave={() => setMagnetOffset({ x: 0, y: 0 })}
                style={{
                  transform: `translate3d(${magnetOffset.x}px, ${magnetOffset.y}px, 0)`,
                }}
                className="group inline-flex items-center gap-3 border border-[#d4af6a]/55 bg-transparent px-6 py-3 text-[10px] font-medium uppercase tracking-[0.26em] text-[#ebd09b] transition-[transform,background-color,border-color,color] duration-200 ease-out hover:border-[#ebd09b] hover:bg-[#d4af6a] hover:text-[#080706]"
              >
                <span>EXPLORE THE COLLECTION</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              <a
                href="#combos"
                className="px-4 py-3 text-[10px] font-medium uppercase tracking-[0.24em] text-[#9e9485] transition-colors hover:text-[#ebd09b]"
              >
                VIEW SIGNATURE DUOS
              </a>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="mx-auto max-w-sm border border-[#d4af6a]/25 bg-[#0e0c0a] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
              <div className="relative aspect-square w-full overflow-hidden border border-[#d4af6a]/20 bg-[#080706]">
                <AzaireLogo variant="crest" className="h-full w-full" />
              </div>
              <p className="mt-3.5 text-center text-[9px] uppercase tracking-[0.32em] text-[#9e9485]">
                THE ART OF LUMINOUS EXPRESSION
              </p>
            </div>
          </div>
        </section>

        {/* 2. THE COLLECTION */}
        <section
          id="collection"
          className="border-t border-[#d4af6a]/15 py-20 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl">
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#d4af6a]">
                CURATED EXTRAITS
              </p>
              <h2 className="mt-2 font-serif text-3xl font-normal text-[#f4eee4] sm:text-4xl">
                The Collection
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-[#9e9485] sm:text-sm">
                Ready-to-apply, alcohol-free solid perfumes housed in matte
                obsidian &amp; brushed-gold tins—glide directly onto pulse
                points anytime.
              </p>
            </div>

            {/* Category Tabs with gliding indicator */}
            <div
              role="tablist"
              aria-label="Filter fragrances by category"
              className="relative mt-8 flex flex-wrap gap-6 border-b border-[#d4af6a]/15 pb-3"
            >
              {FILTER_TABS.map((tab) => {
                const isActive = activeCategory === tab.value;
                return (
                  <button
                    key={tab.value}
                    ref={(el) => {
                      tabRefs.current[tab.value] = el;
                    }}
                    role="tab"
                    aria-selected={isActive}
                    type="button"
                    onClick={() => setActiveCategory(tab.value)}
                    className={`relative pb-2 text-[10px] font-medium uppercase tracking-[0.24em] transition-colors ${
                      isActive
                        ? "text-[#ebd09b]"
                        : "text-[#9e9485] hover:text-[#f4eee4]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
              {pillStyle.width > 0 && (
                <span
                  aria-hidden="true"
                  style={{
                    left: pillStyle.left,
                    width: pillStyle.width,
                  }}
                  className="pointer-events-none absolute bottom-0 h-[2px] bg-[#d4af6a] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              )}
            </div>

            {/* 4-Column Product Grid */}
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredFragrances.map((fragrance) => (
                <article
                  key={fragrance.id}
                  className="group flex flex-col justify-between border border-[#d4af6a]/20 bg-[#100e0c] p-4 transition-all duration-300 hover:border-[#d4af6a]/55 hover:bg-[#141210]"
                >
                  <div>
                    <PerfumeLabelCard fragrance={fragrance} />

                    <div className="mt-4">
                      <p className="text-[9px] uppercase tracking-[0.26em] text-[#d4af6a]">
                        {fragrance.eyebrow}
                      </p>
                      <h3 className="mt-1 font-serif text-2xl text-[#f4eee4]">
                        {fragrance.name}
                      </h3>
                      <p className="text-[11px] text-[#9e9485]">
                        {fragrance.format}
                      </p>
                      <p className="mt-2 font-serif text-lg text-[#ebd09b]">
                        ₹{fragrance.price}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#9e9485]">
                        {fragrance.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!fragrance.inStock}
                    onClick={() =>
                      addToCart({
                        id: fragrance.id,
                        name: fragrance.name,
                        subtitle: fragrance.format,
                        price: fragrance.price,
                      })
                    }
                    className="mt-5 w-full border border-[#d4af6a]/40 bg-transparent py-2.5 text-[10px] font-medium uppercase tracking-[0.24em] text-[#ebd09b] transition-all duration-200 hover:border-[#d4af6a] hover:bg-[#d4af6a] hover:text-[#080706] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {fragrance.inStock ? "ADD TO CART" : "OUT OF STOCK"}
                  </button>
                </article>
              ))}
            </div>

            {/* Bottom Collection Note */}
            <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[#d4af6a]/10 pt-5 sm:flex-row sm:items-center">
              <p className="text-[11px] text-[#9e9485]">
                Every AZAIRE extrait is IFRA-compliant, cruelty-free, and
                hand-poured in small numbered runs.
              </p>
              <a
                href="#specifications"
                className="border border-[#d4af6a]/30 px-4 py-2 text-[10px] uppercase tracking-[0.22em] text-[#ebd09b] transition-colors hover:border-[#d4af6a] hover:bg-[#d4af6a]/10"
              >
                VIEW OLFACTORY NOTES
              </a>
            </div>
          </div>
        </section>

        {/* 3. TWO-PERFUME COMBOS */}
        <section
          id="combos"
          className="border-t border-[#d4af6a]/15 bg-[#0b0a08] py-20 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl">
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#d4af6a]">
                SIGNATURE PAIRING
              </p>
              <h2 className="mt-2 font-serif text-3xl font-normal text-[#f4eee4] sm:text-4xl">
                Two-perfume signature
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-[#9e9485] sm:text-sm">
                Curated duos designed for effortless scent layering or timeless
                gifting—presented in a matte obsidian keepsake box.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {combos.map((combo) => (
                <article
                  key={combo.id}
                  className="flex flex-col justify-between border border-[#d4af6a]/20 bg-[#12100d] p-6 transition-all duration-300 hover:border-[#d4af6a]/55"
                >
                  <div>
                    <h3 className="font-serif text-2xl text-[#f4eee4]">
                      {combo.name}
                    </h3>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-[#9e9485]">
                      {combo.pair}
                    </p>
                    <div className="mt-4 flex items-baseline gap-2.5">
                      <span className="font-serif text-2xl text-[#ebd09b]">
                        ₹{combo.price}
                      </span>
                      <span className="text-xs text-[#9e9485] line-through">
                        ₹{combo.originalPrice}
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#9e9485]">
                      {combo.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        id: combo.id,
                        name: combo.name,
                        subtitle: `Signature Duo · ${combo.pair}`,
                        price: combo.price,
                      })
                    }
                    className="mt-6 w-full border border-[#d4af6a]/45 py-2.5 text-[10px] font-medium uppercase tracking-[0.24em] text-[#ebd09b] transition-all hover:bg-[#d4af6a] hover:text-[#080706]"
                  >
                    ADD COMBO TO CART
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. FRAGRANCE SPECIFICATIONS */}
        <section
          id="specifications"
          className="border-t border-[#d4af6a]/15 py-20 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl">
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#d4af6a]">
                OLFACTORY ARCHITECTURE
              </p>
              <h2 className="mt-2 font-serif text-3xl font-normal text-[#f4eee4] sm:text-4xl">
                Fragrance specifications
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-[#9e9485] sm:text-sm">
                Explore the top, heart, and base accords along with skin
                longevity for each signature creation.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
              {fragrances.map((item) => (
                <div
                  key={item.id}
                  className="border border-[#d4af6a]/20 bg-[#100e0c] p-6 transition-colors hover:border-[#d4af6a]/45"
                >
                  <div className="flex items-center justify-between border-b border-[#d4af6a]/15 pb-3">
                    <h3 className="font-serif text-2xl text-[#ebd09b]">
                      {item.name}
                    </h3>
                    <span className="text-[10px] uppercase tracking-[0.22em] text-[#9e9485]">
                      {item.accentNote}
                    </span>
                  </div>

                  <dl className="mt-4 space-y-2.5 text-xs">
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                      <dt className="min-w-[82px] uppercase tracking-[0.18em] text-[#d4af6a]/85 text-[10px]">
                        Top Notes
                      </dt>
                      <dd className="text-[#f4eee4]/90">{item.notes.top}</dd>
                    </div>
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                      <dt className="min-w-[82px] uppercase tracking-[0.18em] text-[#d4af6a]/85 text-[10px]">
                        Heart Notes
                      </dt>
                      <dd className="text-[#f4eee4]/90">{item.notes.heart}</dd>
                    </div>
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                      <dt className="min-w-[82px] uppercase tracking-[0.18em] text-[#d4af6a]/85 text-[10px]">
                        Base Notes
                      </dt>
                      <dd className="text-[#f4eee4]/90">{item.notes.base}</dd>
                    </div>
                  </dl>

                  <div className="mt-4 flex flex-wrap gap-4 border-t border-[#d4af6a]/10 pt-3 text-[11px] text-[#9e9485]">
                    <span>Longevity: {item.longevity}</span>
                    <span>•</span>
                    <span>{item.intensity}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Format, Net Weight, Ingredients & Allergen Notice */}
            <div className="mt-6 grid grid-cols-1 gap-4 border border-[#d4af6a]/20 bg-[#100e0c] p-5 text-xs text-[#9e9485] sm:grid-cols-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ebd09b]">
                  FORMAT &amp; NET WEIGHT
                </p>
                <p className="mt-1.5 leading-relaxed">
                  All current fragrances are{" "}
                  <strong className="text-[#f4eee4]">
                    ready-to-use Solid Perfumes (15g net weight per tin)
                  </strong>
                  —alcohol-free and applied directly to wrists, neck, or pulse
                  points.
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ebd09b]">
                  INGREDIENTS
                </p>
                <p className="mt-1.5 leading-relaxed">
                  Natural beeswax / plant waxes, cold-pressed jojoba &amp;
                  fractionated coconut carrier oils, Vitamin E, and
                  IFRA-compliant parfum oils.
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ebd09b]">
                  ALLERGEN &amp; SKIN SAFETY
                </p>
                <p className="mt-1.5 leading-relaxed">
                  For external use only. Contains natural botanical &amp;
                  fragrance oils; perform a small wrist patch test 24 hours
                  before regular use if you have sensitive skin.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. COMING SOON — INTRODUCING LIQUID PERFUMES */}
        <section
          id="liquid-perfume"
          className="liquid-banner-bg border-y border-[#d4af6a]/25 py-16 lg:py-20"
        >
          <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
            <div className="max-w-xl">
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#d4af6a]">
                COMING SOON · NEW LAUNCH
              </p>
              <h2 className="mt-2 font-serif text-3xl font-normal text-[#f4eee4] sm:text-4xl">
                Introducing liquid perfumes
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-[#d4c8b4]/85 sm:text-sm">
                Our signature accords distilled into high-concentration Eau de
                Parfum flacons. Reserve early access to our inaugural liquid
                atelier release.
              </p>

              <form
                onSubmit={handleWaitlistSubmit}
                className="mt-5 flex max-w-md flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="email"
                  required
                  value={waitlistEmail}
                  onChange={(e) => setWaitlistEmail(e.target.value)}
                  placeholder="Enter your email for early access"
                  className="flex-1 border border-[#d4af6a]/30 bg-[#080706]/80 px-3.5 py-2.5 text-xs text-[#f4eee4] placeholder:text-[#9e9485] focus:border-[#d4af6a] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={waitlistSubmitting}
                  className="inline-flex min-w-[126px] items-center justify-center gap-2 border border-[#d4af6a] bg-[#d4af6a] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#080706] transition-all duration-200 hover:bg-[#ebd09b] disabled:opacity-75"
                >
                  {waitlistSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>SAVING</span>
                    </>
                  ) : waitlistJoined ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>RESERVED</span>
                    </>
                  ) : (
                    <span>NOTIFY ME</span>
                  )}
                </button>
              </form>
              {waitlistError && (
                <p className="mt-2 text-xs text-red-400">{waitlistError}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {["30ml", "50ml", "100ml"].map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`border px-5 py-2.5 text-[11px] uppercase tracking-[0.22em] transition-all ${
                      active
                        ? "border-[#d4af6a] bg-[#d4af6a]/20 text-[#ebd09b]"
                        : "border-[#d4af6a]/30 bg-[#080706]/60 text-[#9e9485] hover:border-[#d4af6a]/60 hover:text-[#f4eee4]"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. MEMBERSHIP */}
        <section id="membership" className="py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-8 border border-[#d4af6a]/25 bg-[#100e0c] p-8 sm:p-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#d4af6a]">
                  AZAIRE PRIVILEGE
                </p>
                <h2 className="mt-2 font-serif text-3xl font-normal text-[#f4eee4] sm:text-4xl">
                  A lifetime, for more.
                </h2>
                <p className="mt-2 font-serif text-lg text-[#ebd09b]">
                  Optional subscription: ₹549 for 2 years
                </p>
                <p className="mt-3 max-w-md text-xs leading-relaxed text-[#9e9485]">
                  Join the inner circle of AZAIRE collectors for private
                  previews, complimentary personalization, and 15% member
                  savings on all{" "}
                  <strong className="text-[#f4eee4]">eligible orders</strong>{" "}
                  (all single solid perfumes, two-perfume combos, and upcoming
                  liquid perfume bottles, excluding shipping fees). Your 2-year
                  validity starts on the date your membership order is
                  confirmed, and our concierge applies your 15% discount on
                  WhatsApp.
                </p>
              </div>

              <div className="lg:col-span-6">
                <ul className="space-y-3">
                  {MEMBERSHIP_PERKS.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-start gap-3 text-xs text-[#f4eee4]/90"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#d4af6a]/50 text-[#d4af6a]">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() =>
                    addToCart({
                      id: "azaire-privilege-2yr",
                      name: "AZAIRE Privilege Membership",
                      subtitle: "2-Year Collector Pass",
                      price: 549,
                    })
                  }
                  className="mt-6 inline-flex items-center justify-center border border-[#d4af6a]/55 px-7 py-3 text-[10px] font-medium uppercase tracking-[0.25em] text-[#ebd09b] transition-all hover:bg-[#d4af6a] hover:text-[#080706]"
                >
                  JOIN AZAIRE PRIVILEGE
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 7. SHARE YOUR EXPERIENCE */}
        <section
          id="feedback"
          className="border-t border-[#d4af6a]/15 bg-[#0b0a08] py-20 lg:py-24"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#d4af6a]">
                GUESTBOOK &amp; REVIEWS
              </p>
              <h2 className="mt-2 font-serif text-3xl font-normal text-[#f4eee4] sm:text-4xl">
                Share your experience
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-[#9e9485] sm:text-sm">
                Tell us how an AZAIRE extrait wears on your skin, or leave a
                note for fellow collectors.
              </p>

              {/* Recent Reviews */}
              <div className="mt-8 space-y-4">
                {feedbackList.length === 0 ? (
                  <div className="border border-[#d4af6a]/15 bg-[#12100d] p-4 text-xs text-[#9e9485]">
                    Be the first collector to share your AZAIRE experience.
                  </div>
                ) : (
                  feedbackList.slice(0, 3).map((entry) => (
                    <div
                      key={entry.id}
                      className="border border-[#d4af6a]/15 bg-[#12100d] p-4"
                    >
                      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#d4af6a]">
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3 w-3 fill-[#d4af6a]" />
                          {entry.rating}
                        </span>
                        <span className="text-[#9e9485]">{entry.date}</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#f4eee4]/90">
                        &ldquo;{entry.message}&rdquo;
                      </p>
                      <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                        — {entry.name}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleFeedbackSubmit}
                className="space-y-5 border border-[#d4af6a]/20 bg-[#100e0c] p-6 sm:p-8"
              >
                <div>
                  <label
                    htmlFor="fb-name"
                    className="block text-[10px] uppercase tracking-[0.22em] text-[#9e9485]"
                  >
                    Your Name
                  </label>
                  <input
                    id="fb-name"
                    type="text"
                    required
                    value={fbName}
                    onChange={(e) => setFbName(e.target.value)}
                    placeholder="e.g. Ananya S."
                    className="mt-2 w-full border border-[#d4af6a]/25 bg-[#080706] px-4 py-3 text-xs text-[#f4eee4] placeholder:text-[#9e9485]/60 focus:border-[#d4af6a] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="fb-rating"
                    className="block text-[10px] uppercase tracking-[0.22em] text-[#9e9485]"
                  >
                    Your Rating
                  </label>
                  <select
                    id="fb-rating"
                    value={fbRating}
                    onChange={(e) => setFbRating(e.target.value)}
                    className="mt-2 w-full border border-[#d4af6a]/25 bg-[#080706] px-4 py-3 text-xs text-[#f4eee4] focus:border-[#d4af6a] focus:outline-none"
                  >
                    <option value="5 / 5 — Extraordinary">
                      5 / 5 — Extraordinary
                    </option>
                    <option value="4 / 5 — Memorable">4 / 5 — Memorable</option>
                    <option value="3 / 5 — Pleasant">3 / 5 — Pleasant</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="fb-message"
                    className="block text-[10px] uppercase tracking-[0.22em] text-[#9e9485]"
                  >
                    Your Message
                  </label>
                  <textarea
                    id="fb-message"
                    rows={4}
                    required
                    value={fbMessage}
                    onChange={(e) => setFbMessage(e.target.value)}
                    placeholder="Share your impression of the scent, longevity, or packaging..."
                    className="mt-2 w-full border border-[#d4af6a]/25 bg-[#080706] px-4 py-3 text-xs text-[#f4eee4] placeholder:text-[#9e9485]/60 focus:border-[#d4af6a] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <button
                    type="submit"
                    disabled={fbSubmitting}
                    className="inline-flex min-w-[172px] items-center justify-center gap-2 bg-[#d4af6a] px-7 py-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#080706] transition-all duration-200 hover:bg-[#ebd09b] disabled:opacity-75"
                  >
                    {fbSubmitting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>SUBMITTING...</span>
                      </>
                    ) : fbSubmitted ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>SUBMITTED</span>
                      </>
                    ) : (
                      <span>SUBMIT FEEDBACK</span>
                    )}
                  </button>
                  {fbSubmitted && (
                    <span className="text-xs text-[#ebd09b]">
                      Submitted for approval
                    </span>
                  )}
                  {fbError && (
                    <span className="text-xs text-red-400">{fbError}</span>
                  )}
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* 8. FOOTER — THE AZAIRE WORLD */}
      <footer
        id="contact"
        className="border-t border-[#d4af6a]/20 bg-[#080706] pb-10 pt-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-8">
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#d4af6a]">
                HOUSE OF AZAIRE
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#f4eee4]">
                The Azaire World
              </h2>

              <div className="mt-8 grid grid-cols-2 gap-8 sm:grid-cols-3">
                <div>
                  <h3 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#ebd09b]">
                    DISCOVER
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs text-[#9e9485]">
                    <li>
                      <a href="#collection" className="hover:text-[#ebd09b]">
                        The Collection
                      </a>
                    </li>
                    <li>
                      <a href="#combos" className="hover:text-[#ebd09b]">
                        Two-Perfume Duos
                      </a>
                    </li>
                    <li>
                      <a href="#liquid-perfume" className="hover:text-[#ebd09b]">
                        Liquid Perfumes
                      </a>
                    </li>
                    <li>
                      <a href="#membership" className="hover:text-[#ebd09b]">
                        AZAIRE Privilege
                      </a>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#ebd09b]">
                    POLICIES &amp; CARE
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs text-[#9e9485]">
                    <li>
                      <Link
                        href="/shipping-policy"
                        className="hover:text-[#ebd09b]"
                      >
                        Shipping Policy
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/refund-policy"
                        className="hover:text-[#ebd09b]"
                      >
                        Refund &amp; Cancellation
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/privacy-policy"
                        className="hover:text-[#ebd09b]"
                      >
                        Privacy Policy
                      </Link>
                    </li>
                    <li>
                      <Link href="/terms" className="hover:text-[#ebd09b]">
                        Terms &amp; Conditions
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <h3 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#ebd09b]">
                    ORDER &amp; SUPPORT
                  </h3>
                  <div className="mt-3 space-y-1.5 text-xs text-[#9e9485]">
                    <p>
                      <a
                        href="tel:+917398549455"
                        className="transition-colors hover:text-[#ebd09b]"
                      >
                        +91 7398549455
                      </a>
                    </p>
                    <p>
                      <a
                        href="tel:+918808552395"
                        className="transition-colors hover:text-[#ebd09b]"
                      >
                        +91 8808552395
                      </a>
                    </p>
                    <p>
                      <a
                        href="mailto:azaireperfum@gmail.com"
                        className="transition-colors hover:text-[#ebd09b]"
                      >
                        azaireperfum@gmail.com
                      </a>
                    </p>
                    <p>
                      <a
                        href="https://www.instagram.com/azaire_perfumes?utm_source=qr&lqvp=amZyMTFjNnFubjk="
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#d4af6a] transition-colors hover:text-[#ebd09b]"
                      >
                        Instagram · @azaire_perfumes
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* QR Code Block */}
            <div className="flex flex-col items-start md:col-span-4 md:items-end">
              <p className="text-[10px] uppercase tracking-[0.25em] text-[#9e9485]">
                SCAN OR TAP FOR INSTAGRAM
              </p>
              <a
                href="https://www.instagram.com/azaire_perfumes?utm_source=qr&lqvp=amZyMTFjNnFubjk="
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 block overflow-hidden rounded-lg border border-[#d4af6a]/35 shadow-[0_12px_30px_rgba(0,0,0,0.65)] transition-transform hover:scale-[1.03]"
                aria-label="Follow @azaire_perfumes on Instagram"
              >
                <Image
                  src="/images/azaire-instagram-qr.webp"
                  alt="AZAIRE Perfumes Instagram QR Code"
                  width={128}
                  height={128}
                  loading="lazy"
                  className="h-32 w-32 object-cover"
                />
              </a>
              <a
                href="https://www.instagram.com/azaire_perfumes?utm_source=qr&lqvp=amZyMTFjNnFubjk="
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 text-[10px] tracking-[0.18em] text-[#d4af6a] hover:text-[#ebd09b]"
              >
                @azaire_perfumes
              </a>
            </div>
          </div>

          <div className="mt-12 border-t border-[#d4af6a]/15 pt-6 text-center text-[10px] uppercase tracking-[0.24em] text-[#9e9485]">
            © 2026 AZAIRE Perfume House. All rights reserved.
          </div>
        </div>
      </footer>

      <FloatingWhatsApp />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onClearCart={() => setCart([])}
      />
    </div>
  );
}
