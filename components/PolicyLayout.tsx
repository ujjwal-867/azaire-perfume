import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AzaireLogo } from "./AzaireLogo";
import { ThemeToggle } from "./ThemeToggle";

interface PolicyLayoutProps {
  eyebrow: string;
  title: string;
  updatedAt: string;
  children: React.ReactNode;
}

export function PolicyLayout({
  eyebrow,
  title,
  updatedAt,
  children,
}: PolicyLayoutProps) {
  return (
    <div className="min-h-screen bg-[#080706] text-[#f4eee4]">
      <header className="border-b border-[#d4af6a]/15 bg-[#080706]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="h-9 w-9 overflow-hidden rounded-full">
              <AzaireLogo variant="compact" className="h-full w-full" />
            </div>
            <span className="font-serif text-lg tracking-[0.22em] text-[#ebd09b]">
              AZAIRE
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex items-center gap-2 border border-[#d4af6a]/35 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#ebd09b] transition-colors hover:bg-[#d4af6a] hover:text-[#080706]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Store</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:py-20">
        <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#d4af6a]">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-serif text-4xl font-normal text-[#f4eee4] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-2 text-xs text-[#9e9485]">Last updated: {updatedAt}</p>

        <div className="mt-10 space-y-8 border-t border-[#d4af6a]/15 pt-8 text-sm leading-relaxed text-[#f4eee4]/85">
          {children}
        </div>
      </main>
    </div>
  );
}
