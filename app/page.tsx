import { Suspense } from "react";
import { AzaireStorefront } from "@/components/AzaireStorefront";
import { readPublicStore } from "@/lib/store";

const SITE_URL = "https://azaire-perfume.vercel.app";

async function DynamicProductSchemas() {
  const { fragrances } = await readPublicStore();
  const productSchemas = fragrances.map((item) => ({
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${item.name} Solid Perfume, 15 g`,
    image: item.imageUrl
      ? item.imageUrl.startsWith("http")
        ? item.imageUrl
        : `${SITE_URL}${item.imageUrl}`
      : `${SITE_URL}/images/products/shafaa.webp`,
    description: item.description,
    brand: {
      "@type": "Brand",
      name: "Azaire",
    },
    offers: {
      "@type": "Offer",
      price: String(item.price),
      priceCurrency: "INR",
      availability: item.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/#collection`,
    },
  }));

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "AZAIRE Perfume",
    alternateName: ["AZAIRE", "AZAIRE Perfume House"],
    url: `${SITE_URL}/`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchemas) }}
      />
    </>
  );
}

export default function Home() {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicProductSchemas />
      </Suspense>
      <AzaireStorefront />
    </>
  );
}
