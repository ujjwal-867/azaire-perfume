import Image from "next/image";
import { Fragrance } from "@/data/azaire";

interface PerfumeLabelCardProps {
  fragrance: Fragrance;
}

export function PerfumeLabelCard({ fragrance }: PerfumeLabelCardProps) {
  if (fragrance.imageUrl) {
    return (
      <div className="relative flex h-56 w-full items-center justify-center overflow-hidden rounded-sm border border-[#d4af6a]/25 bg-gradient-to-b from-[#17130e] via-[#0c0a08] to-[#080706] p-4">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(212,175,106,0.16)_0%,transparent_70%)]" />
        <div className="relative h-full w-full">
          <Image
            src={fragrance.imageUrl}
            alt={`${fragrance.name} — AZAIRE Solid Perfume`}
            fill
            className="object-contain p-1 drop-shadow-[0_14px_24px_rgba(0,0,0,0.9)] transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        </div>
        <span className="absolute bottom-2.5 left-2.5 border border-[#d4af6a]/40 bg-[#080706]/85 px-2 py-0.5 text-[9px] uppercase tracking-[0.22em] text-[#ebd09b] backdrop-blur-sm">
          Direct-Use Solid Perfume
        </span>
      </div>
    );
  }

  if (fragrance.visualType === "monogram") {
    return (
      <div className="relative flex h-56 w-full items-center justify-center overflow-hidden rounded-sm border border-[#d4af6a]/25 bg-gradient-to-b from-[#1a1610] via-[#0d0b09] to-[#080706]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,106,0.18)_0%,transparent_68%)]" />
        <div className="relative flex flex-col items-center">
          <span className="font-serif text-6xl font-medium tracking-wide text-[#d4af6a] drop-shadow-[0_0_24px_rgba(212,175,106,0.35)]">
            {fragrance.monogramLetter ?? fragrance.name.charAt(0)}
          </span>
          <span className="mt-2 text-[9px] uppercase tracking-[0.35em] text-[#d4af6a]/70">
            AZAIRE ATELIER
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-56 w-full items-center justify-center overflow-hidden rounded-sm border border-[#d4af6a]/20 bg-gradient-to-b from-[#17130e] via-[#0c0a08] to-[#080706] p-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(212,175,106,0.12)_0%,transparent_70%)]" />
      {/* Black & gold rounded tin label */}
      <div className="relative flex h-34 w-28 flex-col items-center justify-between rounded-xl border border-[#d4af6a]/65 bg-[#090807] px-3 py-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.85),inset_0_0_16px_rgba(212,175,106,0.08)]">
        <div className="relative h-12 w-12 overflow-hidden rounded-full border border-[#d4af6a]/30">
          <Image
            src="/images/azaire-crest.jpg"
            alt="AZAIRE Crest"
            fill
            className="object-cover scale-125"
            sizes="48px"
          />
        </div>
        <div className="flex flex-col items-center text-center">
          <span className="text-[7px] uppercase tracking-[0.3em] text-[#d4af6a]/80">
            AZAIRE
          </span>
          <span className="mt-0.5 font-serif text-sm font-medium tracking-wider text-[#ebd09b]">
            {fragrance.name.toUpperCase()}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-px w-4 bg-[#d4af6a]/40" />
          <span className="h-1.5 w-1.5 rotate-45 border border-[#d4af6a]/80" />
          <span className="h-px w-4 bg-[#d4af6a]/40" />
        </div>
      </div>
    </div>
  );
}
