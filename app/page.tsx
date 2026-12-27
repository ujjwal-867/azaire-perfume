import { AzaireStorefront } from "@/components/AzaireStorefront";
import { FRAGRANCES } from "@/data/azaire";

const SITE_URL = "https://azaire-perfume.vercel.app";

export default function Home() {
  const productSchemas = FRAGRANCES.map((item) => ({
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${item.name} Solid Perfume, 15 g`,
    image: item.imageUrl
      ? `${SITE_URL}${item.imageUrl}`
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchemas) }}
      />
      <AzaireStorefront />
    </>
  );
}
