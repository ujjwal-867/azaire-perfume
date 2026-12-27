export type FragranceCategory = "ALL" | "FOR HIM" | "FOR HER" | "UNISEX";

export interface Fragrance {
  id: string;
  name: string;
  eyebrow: string;
  category: Exclude<FragranceCategory, "ALL">;
  format: string;
  price: number;
  description: string;
  visualType: "tin" | "monogram";
  imageUrl?: string;
  monogramLetter?: string;
  accentNote: string;
  inStock: boolean;
  notes: {
    top: string;
    heart: string;
    base: string;
  };
  longevity: string;
  intensity: string;
}

export interface ComboOffer {
  id: string;
  name: string;
  pair: string;
  price: number;
  originalPrice: number;
  description: string;
}

export interface FeedbackEntry {
  id: string;
  name: string;
  rating: string;
  message: string;
  date: string;
  approved: boolean;
}

export type OrderStatus =
  | "Pending"
  | "Hand-Poured"
  | "Dispatched"
  | "Delivered"
  | "Cancelled";

export interface OrderItem {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface WaitlistEntry {
  id: string;
  email: string;
  preferredSize: string;
  createdAt: string;
}

export interface StoreDatabase {
  fragrances: Fragrance[];
  combos: ComboOffer[];
  feedback: FeedbackEntry[];
  orders: Order[];
  waitlist: WaitlistEntry[];
}

export const FRAGRANCES: Fragrance[] = [
  {
    id: "shafaa",
    name: "Shafaa",
    eyebrow: "SIGNATURE · FOR HER",
    category: "FOR HER",
    format: "Solid Perfume · 15g Net Wt.",
    price: 499,
    description:
      "Luminous white jasmine and Kashmir saffron resting on a veil of warm cashmere musk.",
    visualType: "tin",
    imageUrl: "/images/products/shafaa.webp",
    accentNote: "Floral Amber",
    inStock: true,
    notes: {
      top: "Kashmir Saffron, Pink Pepper, Bergamot Zest",
      heart: "Night-Blooming Jasmine, Turkish Rose, Orris",
      base: "Cashmere Musk, Golden Amber, Sandalwood",
    },
    longevity: "8–10 Hours on pulse points",
    intensity: "Intimate to Moderate Sillage",
  },
  {
    id: "veloure",
    name: "Velouré",
    eyebrow: "SIGNATURE · FOR HIM",
    category: "FOR HIM",
    format: "Solid Perfume · 15g Net Wt.",
    price: 499,
    description:
      "Smoked Haitian vetiver and Atlas cedarwood tempered by crushed black pepper and ambergris.",
    visualType: "tin",
    imageUrl: "/images/products/veloure.webp",
    accentNote: "Woody Spice",
    inStock: true,
    notes: {
      top: "Crushed Black Pepper, Cardamom, Bitter Orange",
      heart: "Smoked Vetiver, Atlas Cedarwood, Nutmeg",
      base: "Dark Ambergris, Leather, Smoked Patchouli",
    },
    longevity: "10–12 Hours on skin",
    intensity: "Rich, Commanding Presence",
  },
  {
    id: "elan-dor",
    name: "Élan D'or",
    eyebrow: "ATELIER · UNISEX",
    category: "UNISEX",
    format: "Solid Perfume · 15g Net Wt.",
    price: 549,
    description:
      "Sun-drenched Sicilian bergamot and golden neroli layered over resinous labdanum and aged oud.",
    visualType: "tin",
    imageUrl: "/images/products/elan-dor.webp",
    accentNote: "Citrus Resin",
    inStock: true,
    notes: {
      top: "Sicilian Bergamot, Mandarin Peel, Aldehydes",
      heart: "Golden Neroli, Labdanum, Incense Smoke",
      base: "Aged Agarwood, Benzoin, Roasted Tonka",
    },
    longevity: "9–11 Hours on skin",
    intensity: "Radiant & Balanced",
  },
  {
    id: "sana-al-nure",
    name: "Sana-Al-Noir",
    eyebrow: "LIMITED EDITION · UNISEX",
    category: "UNISEX",
    format: "Solid Perfume · 15g Net Wt.",
    price: 599,
    description:
      "Sacred Omani frankincense and Damascus rose infused with Mysore sandalwood and glowing amber.",
    visualType: "monogram",
    imageUrl: "/images/products/sana-al-noir.webp",
    monogramLetter: "S",
    accentNote: "Royal Oud & Rose",
    inStock: true,
    notes: {
      top: "Omani Frankincense, Cardamom Pod, Clove",
      heart: "Damascus Rose, Myrrh, Velvet Honey",
      base: "Mysore Sandalwood, Amber Resin, White Oud",
    },
    longevity: "12+ Hours on pulse points",
    intensity: "Opulent & Lingering",
  },
];

export const COMBOS: ComboOffer[] = [
  {
    id: "combo-signature-duo",
    name: "Shafaa + Velouré",
    pair: "For Her & For Him · 2 × 15g",
    price: 899,
    originalPrice: 998,
    description:
      "Our contrasting day-to-night pairing uniting luminous jasmine saffron with smoked cedarwood.",
  },
  {
    id: "combo-golden-reserve",
    name: "Velouré + Élan D'or",
    pair: "Woody & Citrus Oud · 2 × 15g",
    price: 949,
    originalPrice: 1048,
    description:
      "Crisp Sicilian neroli meets deep vetiver and leather for effortless layering.",
  },
  {
    id: "combo-royal-atelier",
    name: "Élan D'or + Sana-Al-Noir",
    pair: "Unisex Atelier Pair · 2 × 15g",
    price: 1049,
    originalPrice: 1148,
    description:
      "Two radiant unisex extraits crafted for evening ceremonies and signature gifting.",
  },
];

export const MEMBERSHIP_PERKS = [
  "Priority access to limited-batch solid & liquid releases",
  "Complimentary bespoke engraving and obsidian gift wrapping",
  "15% member privilege across all extraits, combos, and refills",
];

export const INITIAL_FEEDBACK: FeedbackEntry[] = [
  {
    id: "fb-1",
    name: "Aarav M.",
    rating: "5 / 5 — Extraordinary",
    message:
      "Velouré stays on my wrist well past midnight. The solid tin feels like a piece of jewelry in my pocket.",
    date: "Verified Collector",
    approved: true,
  },
  {
    id: "fb-2",
    name: "Meher K.",
    rating: "5 / 5 — Extraordinary",
    message:
      "Sana-Al-Noir has the most balanced rose and frankincense opening I have worn. Effortlessly elegant.",
    date: "Privilege Member",
    approved: true,
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "AZ-2026-1042",
    customerName: "Riya Kapoor",
    customerEmail: "riya.kapoor@example.com",
    customerPhone: "+91 98201 44120",
    shippingAddress: "402 Pali Hill Residences, Bandra West, Mumbai 400050",
    items: [
      {
        id: "combo-signature-duo",
        name: "Shafaa + Velouré",
        subtitle: "Signature Duo · For Her & For Him · 2 × 15g",
        price: 899,
        quantity: 1,
      },
      {
        id: "azaire-privilege-2yr",
        name: "AZAIRE Privilege Membership",
        subtitle: "2-Year Collector Pass",
        price: 549,
        quantity: 1,
      },
    ],
    total: 1448,
    status: "Dispatched",
    createdAt: "2026-12-14T14:20:00.000Z",
  },
  {
    id: "AZ-2026-1041",
    customerName: "Kabir Malhotra",
    customerEmail: "kabir.m@example.com",
    customerPhone: "+91 98112 77390",
    shippingAddress: "18 Jor Bagh, New Delhi 110003",
    items: [
      {
        id: "sana-al-nure",
        name: "Sana Al Nure",
        subtitle: "Solid Extrait · 15g",
        price: 599,
        quantity: 2,
      },
    ],
    total: 1198,
    status: "Hand-Poured",
    createdAt: "2026-12-15T09:45:00.000Z",
  },
];

export const INITIAL_WAITLIST: WaitlistEntry[] = [
  {
    id: "wl-1",
    email: "devika.rao@example.com",
    preferredSize: "50ml",
    createdAt: "2026-12-14T11:10:00.000Z",
  },
  {
    id: "wl-2",
    email: "arjun.sen@example.com",
    preferredSize: "100ml",
    createdAt: "2026-12-15T08:30:00.000Z",
  },
];
