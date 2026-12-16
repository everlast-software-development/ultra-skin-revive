// Static content for the Ultra Skin Revive landing page.
// All copy is original to this brand.

export const brand = {
  name: "Ultra Skin Revive",
  tagline: "Clean, conscious, clinical skincare.",
  subTagline: "Honest products that truly work.",
  email: "hello@ultraskinrevive.com",
  phone: "+1 (555) 014-2290",
  instagram: "https://instagram.com/",
  facebook: "https://facebook.com/",
};

export const navLinks = [
  { label: "Shop", href: "#shop" },
  { label: "Philosophy", href: "#philosophy" },
  { label: "Offers", href: "#offers" },
  { label: "Journal", href: "#journal" },
] as const;

export type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  /** second shot the card fades to on hover (product tilted beside its texture) */
  imageAlt: string;
  /** short descriptor shown on hover */
  note: string;
};

export type Collection = {
  id: string;
  /** first line, wide grotesk */
  titleTop: string;
  /** second line, italic serif */
  titleAccent: string;
  tag: string;
  /** tailwind bg-* token for the cards */
  cardClass: string;
  lifestyle: { src: string; alt: string };
  products: Product[];
};

export const collections: Collection[] = [
  {
    id: "glow-ritual",
    titleTop: "Glow",
    titleAccent: "Ritual",
    tag: "Glow Ritual",
    cardClass: "bg-blush",
    lifestyle: {
      src: "/images/collections/glow-lifestyle.webp",
      alt: "Woman with a swipe of white moisturiser across her cheekbone",
    },
    products: [
      {
        id: "glow-cleanser",
        name: "Vitamin C Brightening Gel Cleanser",
        price: 32,
        image: "/images/products/glow-cleanser.webp",
        imageAlt: "/images/products/glow-cleanser-alt.webp",
        note: "Daily · All skin types",
      },
      {
        id: "glow-mask",
        name: "Overnight Glow Renewal Mask",
        price: 46,
        image: "/images/products/glow-mask.webp",
        imageAlt: "/images/products/glow-mask-alt.webp",
        note: "Night · Dull skin",
      },
      {
        id: "glow-toner",
        name: "5% AHA Resurfacing Toner",
        price: 34,
        image: "/images/products/glow-toner.webp",
        imageAlt: "/images/products/glow-toner-alt.webp",
        note: "PM · Texture",
      },
      {
        id: "glow-serum",
        name: "15% Vitamin C Radiance Serum",
        price: 58,
        image: "/images/products/glow-serum.webp",
        imageAlt: "/images/products/glow-serum-alt.webp",
        note: "AM · Dark spots",
      },
    ],
  },
  {
    id: "botanic-blends",
    titleTop: "Botanic",
    titleAccent: "Blends",
    tag: "Botanic Blends",
    cardClass: "bg-taupe",
    lifestyle: {
      src: "/images/collections/botanic-lifestyle.webp",
      alt: "Close-up of freckled, luminous skin",
    },
    products: [
      {
        id: "botanic-oil",
        name: "Golden Radiance Facial Oil",
        price: 52,
        image: "/images/products/botanic-oil.webp",
        imageAlt: "/images/products/botanic-oil-alt.webp",
        note: "Night · Dry skin",
      },
      {
        id: "botanic-mask",
        name: "Calming Herb Rescue Mask",
        price: 44,
        image: "/images/products/botanic-mask.webp",
        imageAlt: "/images/products/botanic-mask-alt.webp",
        note: "Weekly · Redness",
      },
      {
        id: "botanic-gel",
        name: "Saffron Dew Moisture Gel",
        price: 48,
        image: "/images/products/botanic-gel.webp",
        imageAlt: "/images/products/botanic-gel-alt.webp",
        note: "Daily · Combination",
      },
      {
        id: "botanic-rosehip",
        name: "Rosehip & Bakuchiol Perfecting Oil",
        price: 56,
        image: "/images/products/botanic-rosehip.webp",
        imageAlt: "/images/products/botanic-rosehip-alt.webp",
        note: "PM · Fine lines",
      },
    ],
  },
];

export type ValueIcon = "search" | "leaf" | "heart" | "flask";

export const values: { title: string; body: string; icon: ValueIcon }[] = [
  {
    title: "Full Formula Disclosure",
    body: "Every ingredient and every percentage, printed in plain sight. No proprietary blends, no guesswork about what touches your skin.",
    icon: "search",
  },
  {
    title: "Clean, Verified",
    body: "Only independently verified ingredients — and a strict no-list of over 1,800 questionable ones. What you put on your skin matters.",
    icon: "leaf",
  },
  {
    title: "Conscious & Kind",
    body: "Certified vegan and never tested on animals. Housed in recyclable glass and responsibly sourced packaging.",
    icon: "heart",
  },
  {
    title: "Potent & Multi-Tasking",
    body: "Formulas dense with actives, antioxidants and barrier-repair agents, backed by dermal science and built for visible results.",
    icon: "flask",
  },
];

export const ethosPoints = [
  {
    label: "100% Disclosed Formulas",
    icon: "drops" as const,
    heading: "Highest Standards.",
    body: "We formulate to the strictest standards of efficacy and safety — proven, verified ingredients in skin-compatible bases, free from over 1,800 questionable ingredients.",
  },
  {
    label: "Only Verified Ingredients",
    icon: "check" as const,
    heading: "Real Results.",
    body: "Skincare rich in antioxidants and skin-restoring agents at balanced pH levels. No miracle promises — just results you can see and feel.",
  },
];

export type JournalPost = {
  id: string;
  title: string;
  excerpt?: string;
  date: string;
  image: string;
  alt: string;
};

export const featuredPost: JournalPost = {
  id: "rituals-around-the-world",
  title: "Beauty Rituals From Around the World: Ingredients Worth Borrowing",
  excerpt:
    "From Korean layering to Moroccan argan traditions, we explore the time-tested rituals that inspired our formulas — and the science that explains why they work.",
  date: "8 Feb 2026",
  image: "/images/journal/journal-featured.webp",
  alt: "Makeup brush and foundation swatches on a cream background",
};

export const journalPosts: JournalPost[] = [
  {
    id: "routine-and-wellbeing",
    title: "How Your Skincare Routine Shapes Your Well-Being",
    date: "20 Dec 2025",
    image: "/images/journal/journal-drop.webp",
    alt: "A drop of skin tint above a pump bottle",
  },
  {
    id: "eco-friendly-routine",
    title: "Five Easy Ways to Make Your Routine More Eco-Friendly",
    date: "25 Jan 2026",
    image: "/images/journal/journal-mask.webp",
    alt: "Face with a clay mask and a green leaf",
  },
];

export const footerColumns = [
  {
    title: "Explore",
    links: [
      { label: "Shop", href: "#shop" },
      { label: "Philosophy", href: "#philosophy" },
      { label: "Offers", href: "#offers" },
      { label: "Journal", href: "#journal" },
      { label: "Sign up / Login", href: "#account" },
    ],
  },
  {
    title: "Follow us",
    links: [
      { label: "Instagram", href: brand.instagram },
      { label: "Facebook", href: brand.facebook },
    ],
  },
  {
    title: "Contact us",
    links: [
      { label: brand.email, href: `mailto:${brand.email}` },
      { label: brand.phone, href: "tel:+15550142290" },
    ],
  },
];

export const formatPrice = (n: number) => `$${n}`;
