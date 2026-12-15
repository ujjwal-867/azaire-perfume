import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AZAIRE — Essence Beyond Desire | Luxury Fragrance House",
  description:
    "Discover AZAIRE's curated collection of artisanal solid extraits, signature duos, and upcoming liquid perfumes crafted for timeless presence.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#080706] text-[#f4eee4] selection:bg-[#d4af6a]/30 selection:text-[#ebd09b]">
        {children}
      </body>
    </html>
  );
}
