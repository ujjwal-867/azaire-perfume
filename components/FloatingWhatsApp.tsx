"use client";

import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "917398549455";

export function FloatingWhatsApp() {
  const defaultMessage = encodeURIComponent(
    "Hello AZAIRE Atelier, I would like to inquire about / order a fragrance."
  );

  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${defaultMessage}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order or chat with AZAIRE on WhatsApp"
      className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-[#d4af6a]/50 bg-[#100e0c]/95 px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#ebd09b] shadow-[0_10px_30px_rgba(0,0,0,0.75)] backdrop-blur-md transition-all duration-300 hover:border-[#d4af6a] hover:bg-[#d4af6a] hover:text-[#080706]"
    >
      <MessageCircle className="h-4 w-4 shrink-0" />
      <span className="hidden sm:inline">WhatsApp Order</span>
    </a>
  );
}
