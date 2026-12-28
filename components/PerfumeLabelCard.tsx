import Image from "next/image";
import { Fragrance } from "@/data/azaire";

interface PerfumeLabelCardProps {
  fragrance: Fragrance;
}

export function PerfumeLabelCard({ fragrance }: PerfumeLabelCardProps) {
  if (fragrance.imageUrl) {
    return (
      <div className="relative flex h-64 w-full items-center justify-center overflow-hidden rounded-sm border border-[#d4af6a]/25 bg-[#161411] p-1">
        <div className="relative h-full w-full">
          <Image
            src={fragrance.imageUrl}
            alt={`${fragrance.name} — AZAIRE Solid Perfume`}
            fill
            quality={95}
            unoptimized={fragrance.imageUrl.startsWith("data:")}
            className="object-contain transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        </div>
      </div>
    );
  }

  // Dynamic studio label matching Shafaa / Velouré / Élan D'or / Sana-Al-Noir for any new product
  const displayName = fragrance.name.toUpperCase();
  const titleFontSize =
    displayName.length > 14 ? "text-[13px]" : displayName.length > 10 ? "text-sm" : "text-base";

  return (
    <div className="relative flex h-64 w-full items-center justify-center overflow-hidden rounded-sm border border-[#d4af6a]/25 bg-[#161411] p-3">
      <div className="relative flex h-full w-40 flex-col items-center justify-between rounded-2xl border border-[#d4af6a]/75 bg-[#0e0d0b] px-3 py-3 shadow-[0_14px_32px_rgba(0,0,0,0.85)] transition-transform duration-500 group-hover:scale-[1.03]">
        {/* Inner gold hairline frame */}
        <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-[#d4af6a]/30" />

        {/* Sleek A + swoosh + star */}
        <div className="relative z-10 flex flex-col items-center">
          <svg
            viewBox="0 0 64 56"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-10 w-10"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="labelGold" x1="0" y1="0" x2="64" y2="56" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F3DCAC" />
                <stop offset="50%" stopColor="#D4AF6A" />
                <stop offset="100%" stopColor="#9C7A42" />
              </linearGradient>
            </defs>
            <path d="M32 6L17 44H23L32 20L41 44H47L32 6Z" fill="url(#labelGold)" />
            <path
              d="M12 29C17 20 34 20 49 38C37 28 22 25 15 31C13.5 32.2 11.4 30 12 29Z"
              fill="url(#labelGold)"
            />
            <path
              d="M32 29L33.4 33L37.4 34.4L33.4 35.8L32 39.8L30.6 35.8L26.6 34.4L30.6 33L32 29Z"
              fill="url(#labelGold)"
            />
          </svg>
          <span className="mt-0.5 font-serif text-base font-medium tracking-[0.22em] text-[#d4af6a]">
            AZAIRE
          </span>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="h-px w-3 bg-[#d4af6a]/50" />
            <span className="text-[7px] uppercase tracking-[0.28em] text-[#ebd09b]/90">
              PERFUME
            </span>
            <span className="h-px w-3 bg-[#d4af6a]/50" />
          </div>
        </div>

        {/* 4-point star divider */}
        <div className="relative z-10 flex w-full items-center justify-center gap-2">
          <span className="h-px flex-1 bg-[#d4af6a]/35" />
          <svg viewBox="0 0 16 16" className="h-2.5 w-2.5 fill-[#d4af6a]" aria-hidden="true">
            <path d="M8 1L9.8 6.2L15 8L9.8 9.8L8 15L6.2 9.8L1 8L6.2 6.2L8 1Z" />
          </svg>
          <span className="h-px flex-1 bg-[#d4af6a]/35" />
        </div>

        {/* Dynamic Product Name */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <span
            className={`font-serif font-medium tracking-[0.12em] text-[#d4af6a] ${titleFontSize}`}
          >
            {displayName}
          </span>
          <span className="mt-0.5 text-[7px] uppercase tracking-[0.25em] text-[#ebd09b]/80">
            EAU DE PARFUM
          </span>
        </div>

        {/* 8-petal rosette & tagline */}
        <div className="relative z-10 flex w-full flex-col items-center">
          <div className="flex w-full items-center justify-center gap-2">
            <span className="h-px flex-1 bg-[#d4af6a]/35" />
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#d4af6a"
              strokeWidth="1"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <circle cx="12" cy="8.5" r="2.5" />
              <circle cx="12" cy="15.5" r="2.5" />
              <circle cx="8.5" cy="12" r="2.5" />
              <circle cx="15.5" cy="12" r="2.5" />
              <circle cx="9.5" cy="9.5" r="2.5" />
              <circle cx="14.5" cy="9.5" r="2.5" />
              <circle cx="9.5" cy="14.5" r="2.5" />
              <circle cx="14.5" cy="14.5" r="2.5" />
            </svg>
            <span className="h-px flex-1 bg-[#d4af6a]/35" />
          </div>
          <span className="mt-1.5 text-[6px] uppercase tracking-[0.26em] text-[#9e9485]">
            ESSENCE BEYOND DESIRE
          </span>
        </div>
      </div>
    </div>
  );
}
