// Copy of the About page. Every sentence is the brand's own text, word for word;
// the display headlines are short phrases lifted from those same sentences.

import { lines, lineHref, type LineSlug } from "@/lib/data";

export const aboutHero = {
  eyebrow: "About us",
  title: { top: "Ultra Skin", accent: "Revive" },
  intro:
    "At Ultra Skin Revive, we deliver safe, effective, and affordable aesthetic solutions with visible results and professional standards.",
  cta: { label: "Explore our lines", href: "/#lines" },
  photo: {
    src: "/images/newsletter/newsletter-flatlay.webp",
    alt: "Amber jars and bottles with rose-gold lids among lilac boxes, laid out on a lilac table in soft sunlight",
  },
};

/** "Effective, Safe … and Attainable", around the mosaic portrait. */
export const aboutBelief = {
  /** the headline is cut in two: the first half opens the section, the second closes it */
  top: { accent: "Effective,", rest: "Safe" },
  bottom: { accent: "and", rest: "Attainable" },
  text: "At Ultra Skin Revive, we believe that advanced beauty care should be effective, safe, and attainable.",
  photo: {
    src: "/images/connect/connect-main.webp",
    alt: "Young woman with a glossy brown bob, eyes closed and face lifted into warm sunlight",
  },
};

export const aboutStory = {
  title: "About Ultra Skin Revive",
  /** pull quote: the words of the first sentence below */
  quote: { lead: "Reliable aesthetic solutions tailored to", accent: "everyday needs" },
  paragraphs: [
    "Our approach focuses on offering reliable aesthetic solutions tailored to everyday needs, without unnecessary complexity or excessive cost.",
    "We serve individuals who value quality, visible results, and professional standards—while still appreciating smart, affordable choices.",
  ],
  product: {
    src: "/images/collections/skin-care-line.webp",
    alt: "Ultra Skin Revive DNA Repair Serum bottle lying on beige stone and soft fleece",
  },
  portrait: {
    src: "/images/values/values-laughing.webp",
    alt: "Laughing woman with curly hair and lilac eyeliner, eyes closed, holding her face in her hands",
  },
};

export const aboutPromise = {
  title: "Our Promise",
  heading: { top: "Our Promise,", lead: "Beauty", accent: "without excess" },
  body: [
    "Ultra Skin Revive is committed to delivering trusted aesthetic solutions that enhance beauty without excess.",
    "Every service and product is selected to provide real value, visible results, and confident experiences.",
  ],
};

export const aboutWide = {
  src: "/images/collections/injectables-studio.webp",
  alt: "Ultra Skin Revive vials, ampoules, a dropper bottle and a syringe arranged on travertine plinths against draped linen",
};

export type ReasonIcon = "badge" | "shield" | "price" | "target" | "flask";

export const aboutWhy = {
  title: "Why Choose Ultra Skin Revive",
  heading: { top: "Why Choose", lead: "Ultra Skin", accent: "Revive" },
  body: "Ultra Skin Revive is chosen for its safe, science-based aesthetic solutions that deliver natural results using professional-quality treatments at accessible prices.",
  points: [
    { label: "Professional-grade products and treatments", icon: "badge" },
    { label: "Focus on safety and natural results", icon: "shield" },
    { label: "High quality at accessible pricing", icon: "price" },
    { label: "Solutions tailored to real aesthetic needs", icon: "target" },
    { label: "Modern, science-based beauty approach", icon: "flask" },
  ] as { label: string; icon: ReasonIcon }[],
  /** words of the opening line of the page */
  statement: { lead: "Safe, effective, and affordable", accent: "aesthetic solutions" },
};

/** True figure, counted from the catalogue: the lines and the two ends of the range. */
export const aboutStat = {
  value: lines.length,
  lead: "lines, from",
  from: lines[0].name,
  to: lines[lines.length - 1].name,
};

export type LineGlyph = "drop" | "brush" | "syringe" | "device";

const glyphs: Record<LineSlug, LineGlyph> = {
  "skin-care": "drop",
  makeup: "brush",
  "aesthetic-injectables": "syringe",
  devices: "device",
};

/** The four lines as round icons, labelled over two lines ("Aesthetic / Injectables"). */
export const aboutLines = lines.map((l) => ({
  slug: l.slug,
  name: l.name,
  top: l.titleTop,
  accent: l.titleAccent,
  href: lineHref(l.slug),
  glyph: glyphs[l.slug],
}));

export const aboutMeta = {
  title: "About",
  description: aboutHero.intro,
};
