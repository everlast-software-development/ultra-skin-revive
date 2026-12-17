// All copy of the site. The words come from ultraskinrevive.com; the catalogue is in ./products.ts

import { products, type LineSlug, type Product } from "@/lib/products";

export { products };
export type { LineSlug, Product };

/* ------------------------------------------------------------------ */
/*  Brand + contact details (single place to edit them)                */
/* ------------------------------------------------------------------ */

export const brand = {
  name: "Ultra Skin Revive",
  tagline: "Science-driven aesthetic solutions for radiant skin.",
  statement:
    "Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.",
  email: "info@ultraskinrevive.com",
  location: "Abu Dhabi, Dubai",
  /** as listed on ultraskinrevive.com/contact */
  phones: [
    { label: "212-371-8500", href: "tel:212-371-8500" },
    { label: "212-371-8555", href: "tel:212-371-8555" },
  ],
  /** the live site shows these four icons without an address: fill in `href` to switch a link on */
  socials: [
    { label: "Facebook", href: null },
    { label: "Instagram", href: null },
    { label: "X (Twitter)", href: null },
    { label: "YouTube", href: null },
  ] as { label: "Facebook" | "Instagram" | "X (Twitter)" | "YouTube"; href: string | null }[],
  mapEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d926870.4987443849!2d54.18254145397252!3d24.843763355405535!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e5f43496ad9c645%3A0xbde66e5084295162!2sDubai%20-%20United%20Arab%20Emirates!5e0!3m2!1sen!2seg!4v1730038272633!5m2!1sen!2seg",
  mapLink: "https://www.google.com/maps/search/?api=1&query=Dubai%2C+United+Arab+Emirates",
};

/* ------------------------------------------------------------------ */
/*  The four lines                                                     */
/* ------------------------------------------------------------------ */

export type Line = {
  slug: LineSlug;
  /** official name, as in the menu of the live site */
  name: string;
  /** heading, first line (wide grotesk) and second line (italic serif) */
  titleTop: string;
  titleAccent: string;
  /** short caption under the product rail */
  caption: string;
  /** opening paragraph of the line's own page */
  intro: string;
  /** large portrait photo (desktop showcase, line page); `position` is its CSS object-position */
  photo: { src: string; alt: string; position?: string };
  /** portrait photo for the tilted cards on phones and the header menu */
  card: { src: string; alt: string; position?: string };
  /** accent used for the crescents of the mobile slider */
  accent: string;
  /** tailwind bg-* token behind the product photos */
  cardClass: string;
};

export const lines: Line[] = [
  {
    slug: "skin-care",
    name: "Skin Care",
    titleTop: "Skin",
    titleAccent: "Care",
    caption: "Advanced skincare for a visible improvement in skin quality.",
    intro:
      "Advanced skincare and cosmeceuticals for a visible improvement in skin quality. Dermatologically tested and suitable for all skin types.",
    photo: {
      src: "/images/collections/glow-lifestyle.webp",
      alt: "Woman with a swipe of white cream across her cheekbone",
    },
    card: {
      src: "/images/collections/glow-lifestyle.webp",
      alt: "Woman with a swipe of white cream across her cheekbone",
    },
    accent: "#aebb97",
    cardClass: "bg-[#d9c7b3]",
  },
  {
    slug: "makeup",
    name: "Makeup",
    titleTop: "Professional",
    titleAccent: "Makeup",
    caption: "Professional quality pigments with comfortable all-day wear.",
    intro:
      "Professional quality pigments in long-lasting formulas, made for comfortable all-day wear on all skin types.",
    photo: {
      src: "/images/collections/botanic-lifestyle.webp",
      alt: "Close-up of a woman with freckled, luminous skin and softly tinted lips",
    },
    card: {
      src: "/images/collections/makeup-line.webp",
      alt: "Red UltraLipstick beside its cap, over a bold swatch of the same red",
    },
    accent: "#dd6a5c",
    cardClass: "bg-[#e4cfb8]",
  },
  {
    slug: "aesthetic-injectables",
    name: "Aesthetic Injectables",
    titleTop: "Aesthetic",
    titleAccent: "Injectables",
    caption: "Boosters, fillers and lifting threads for visible rejuvenation.",
    intro:
      "Professional-grade boosters, fillers and lifting threads for visible rejuvenation with natural results. Administered by qualified practitioners.",
    photo: {
      src: "/images/collections/injectables-studio.webp",
      alt: "Vials, ampoules, a syringe and a dropper bottle arranged on travertine plinths against draped linen",
      // wide studio shot: keep the vial, dropper and syringe on the left in the tall frames
      position: "15% 50%",
    },
    card: {
      src: "/images/collections/injectables-studio.webp",
      alt: "Vials, ampoules, a syringe and a dropper bottle arranged on travertine plinths against draped linen",
      // wide studio shot: keep the vial, dropper and syringe on the left in the tall frames
      position: "15% 50%",
    },
    accent: "#d9b878",
    cardClass: "bg-[#dcc9b2]",
  },
  {
    slug: "devices",
    name: "Devices",
    titleTop: "Professional",
    titleAccent: "Devices",
    caption: "Precision tools for controlled, consistent, comfortable treatments.",
    intro:
      "Precision tools for controlled, consistent and comfortable treatments. Designed for trained aesthetic practitioners in clinical settings.",
    photo: {
      src: "/images/collections/devices-studio.webp",
      alt: "Handheld aesthetic devices and an accessory kit arranged on marble plinths against draped linen",
      // wide studio shot: keep the two handheld devices in the middle in the tall frames
      position: "45% 50%",
    },
    card: {
      src: "/images/collections/devices-studio.webp",
      alt: "Handheld aesthetic devices and an accessory kit arranged on marble plinths against draped linen",
      // wide studio shot: keep the two handheld devices in the middle in the tall frames
      position: "45% 50%",
    },
    accent: "#b3aca4",
    cardClass: "bg-[#dcc9b2]",
  },
];

export const getLine = (slug: string) => lines.find((l) => l.slug === slug);
export const lineHref = (slug: LineSlug) => `/lines/${slug}`;

export const getProduct = (id: string) => products.find((p) => p.id === id);
export const productsOf = (slug: LineSlug) => products.filter((p) => p.line === slug);
export const productHref = (id: string) => `/products/${id}`;

/** "Our picks" slider on phones: two from every line */
export const picks: Product[] = [
  "dna-repair-serum",
  "ultralipstick-red",
  "reglow-booster",
  "dermashot-pro",
  "nightrepair-cream",
  "superfine-bb-cushion",
  "purederma-booster",
  "mesopulse-injector",
].map((id) => getProduct(id)!);

/* ------------------------------------------------------------------ */
/*  Navigation                                                         */
/* ------------------------------------------------------------------ */

export type NavLink = { label: string; href: string; children?: { label: string; href: string }[] };

export const navLinks: NavLink[] = [
  { label: "About", href: "/about" },
  {
    label: "Lines",
    href: "/#lines",
    children: lines.map((l) => ({ label: l.name, href: lineHref(l.slug) })),
  },
  { label: "Reviews", href: "/#reviews" },
  { label: "Contact", href: "/contact" },
];

/* ------------------------------------------------------------------ */
/*  Why Ultra Skin Revive                                              */
/* ------------------------------------------------------------------ */

export type ValueIcon = "badge" | "shield" | "price" | "flask";

export const values: { title: string; body: string; icon: ValueIcon }[] = [
  {
    title: "Professional Grade",
    body: "Professional-grade products and treatments, each one selected to provide real value and visible results.",
    icon: "badge",
  },
  {
    title: "Safe & Natural",
    body: "A focus on safety and natural results. We enhance beauty without excess.",
    icon: "shield",
  },
  {
    title: "Accessible Pricing",
    body: "High quality at smart, affordable prices, without unnecessary cost or complexity.",
    icon: "price",
  },
  {
    title: "Science-Based",
    body: "A modern, science-based beauty approach, with solutions tailored to real aesthetic needs.",
    icon: "flask",
  },
];

/* ------------------------------------------------------------------ */
/*  About                                                              */
/* ------------------------------------------------------------------ */

export const about = {
  /** paragraphs of the About text on the live site, word for word */
  paragraphs: [
    "At Ultra Skin Revive, we provide effective, safe, and accessible aesthetic solutions tailored to everyday needs. We believe in reliable, professional beauty care with visible results at smart, affordable prices.",
    "Advanced, safe beauty care designed for real needs—without unnecessary cost or complexity. Professional aesthetic solutions focused on quality, results, and accessibility.",
  ],
};

export const promise = {
  title: "Our Promise",
  body: "We are committed to delivering trusted aesthetic solutions that enhance beauty without excess. Every service and product is selected to provide real value, visible results, and confident experiences.",
};

/* ------------------------------------------------------------------ */
/*  Reviews — the three published on the live site, word for word      */
/* ------------------------------------------------------------------ */

export type Review = {
  name: string;
  quote: string;
  /** the key phrase, set in the italic serif: copied word for word from `quote` */
  highlight: string;
  /** short caption under the name, built only from words of `quote` */
  topic: string;
};

export const reviews: Review[] = [
  {
    name: "Mariam Ahmed",
    quote:
      "I’ve been using UltraSkinRevive products for a few weeks now, and I can already see a major difference in the texture and tone of my skin. The products are gentle yet effective, and my skin feels smoother and more hydrated than ever before. Highly recommend it!",
    highlight: "a major difference in the texture and tone of my skin",
    topic: "Texture & tone",
  },
  {
    name: "Aisha Hussein",
    quote:
      "I tried UltraSkinRevive for the first time, and I was blown away by how quickly I saw results! My skin feels rejuvenated, and the fine lines around my eyes have softened. I’m definitely adding this to my daily skincare routine.",
    highlight: "blown away by how quickly I saw results",
    topic: "Fine lines",
  },
  {
    name: "Noura Mohamed",
    quote:
      "I have very sensitive skin, and I’ve struggled to find a product that doesn’t irritate it. UltraSkinRevive is gentle, soothing, and provides great results. My skin feels nourished without any redness or irritation. I’m so happy with my purchase!",
    highlight: "nourished without any redness or irritation",
    topic: "Sensitive skin",
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const formatPrice = (n: number) => usd.format(n);
