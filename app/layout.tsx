import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = "https://azaire-perfume.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "AZAIRE — Essence Beyond Desire | Solid Perfumes & Luxury Extraits",
  description:
    "Discover AZAIRE's alcohol-free, direct-use 15g solid perfumes (Shafaa, Velouré, Élan D'or, Sana-Al-Noir) and signature duos crafted for lasting intimacy.",
  openGraph: {
    title: "AZAIRE — Essence Beyond Desire",
    description:
      "Alcohol-free, direct-use 15g solid perfumes crafted in small batches with saffron, vetiver, Damascus rose, and aged oud.",
    url: SITE_URL,
    siteName: "AZAIRE Perfume House",
    images: [
      {
        url: "/images/products/shafaa.webp",
        width: 640,
        height: 674,
        alt: "AZAIRE Shafaa Solid Perfume",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AZAIRE — Essence Beyond Desire",
    description:
      "Direct-use 15g solid perfumes crafted in small batches.",
    images: ["/images/products/shafaa.webp"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" className="h-full antialiased">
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
