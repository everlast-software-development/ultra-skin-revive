// How each product is staged on its page: the two giant words, the shades and
// the close-ups. Names, prices and copy come from @/lib/data.

import type { CSSProperties } from "react";
import type { Product } from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  The name                                                           */
/* ------------------------------------------------------------------ */

/** "UltraSkinRevive ReGlow Booster" → brand prefix (if any), title, sun rating (if any). */
export function splitName({ name, shortName }: Product) {
  const branded = name !== shortName && name.endsWith(shortName);
  const [title, rating = ""] = (branded ? shortName : name).split(/ (?=SPF)/);
  return {
    prefix: branded ? name.slice(0, -shortName.length).trim() : "",
    title,
    /** "SPF 30 PA+++", kept on one line */
    rating,
  };
}

/**
 * The giant words are the first and the last word of the short name. These
 * names read better cut somewhere else.
 */
const WORDS: Record<string, [string, string]> = {
  "ha-comfortfill": ["HA Comfort", "Fill"],
  "ha-purefill": ["HA Pure", "Fill"],
  "prp-purecell-kit": ["PureCell", "Kit"],
  "superfine-bb-cushion": ["Superfine", "Cushion"],
  "nude-skin-glowing-cushion": ["Nude Skin", "Cushion"],
  "ultralipstick-red": ["Lipstick", "Red"],
  "ultralipstick-pink": ["Lipstick", "Pink"],
  "ultralipstick-nude": ["Lipstick", "Nude"],
  "bouncing-blush-jelly": ["Blush", "Jelly"],
  "hair-and-brow-setting-mascara": ["Hair & Brow", "Mascara"],
  "dna-repair-serum": ["DNA Repair", "Serum"],
  "ice-soothing-gel": ["Soothing", "Gel"],
  "eye-neck-cream": ["Eye & Neck", "Cream"],
};

/** Rough advance widths in em, measured from the two fonts. */
const capsWidth = (c: string) =>
  c === "I" ? 0.27 : c === " " ? 0.24 : "MW".includes(c) ? 0.91 : "EFJLT".includes(c) ? 0.55 : 0.68;
const serifWidth = (c: string) =>
  /[A-Z]/.test(c) ? 0.59 : "fijlt".includes(c) ? 0.27 : "mw".includes(c) ? 0.7 : "ers".includes(c) ? 0.38 : 0.46;

const measure = (word: string, width: (c: string) => number) =>
  Math.round(Array.from(word).reduce((sum, c) => sum + width(c), 0) * 100) / 100;

/** Both words with their width in em, so each can be sized to fill its space. */
export function giantWords(product: Product) {
  const parts = product.shortName.split(" ");
  const [back, front] = WORDS[product.id] ?? [parts[0], parts[parts.length - 1]];
  return {
    back: { text: back, em: measure(back.toUpperCase(), capsWidth) },
    front: { text: front, em: measure(front, serifWidth) },
  };
}

/* ------------------------------------------------------------------ */
/*  Shades — only where they are real, separate products               */
/* ------------------------------------------------------------------ */

export type Shade = { id: string; name: string; color: string };

const SHADES: Shade[][] = [
  [
    { id: "ultralipstick-red", name: "Red", color: "#b5151c" },
    { id: "ultralipstick-pink", name: "Pink", color: "#e2909a" },
    { id: "ultralipstick-nude", name: "Nude", color: "#b8664f" },
  ],
];

export const shadesOf = (id: string) => SHADES.find((set) => set.some((s) => s.id === id));

/* ------------------------------------------------------------------ */
/*  Close-ups, cut out of the one photo every product has              */
/* ------------------------------------------------------------------ */

/** centre (0–1 of the photo) and the share of the photo's width that shows */
export type Spot = [x: number, y: number, share: number];

type Closeups = { whole?: Spot; details: [Spot, Spot] };

const CLOSEUPS: Record<string, Closeups> = {
  // 1500 × 1500
  "reglow-booster": { details: [[0.49, 0.62, 0.42], [0.49, 0.27, 0.38]] },
  "purederma-booster": { details: [[0.5, 0.68, 0.36], [0.6, 0.3, 0.42]] },
  "exorepair-booster": { details: [[0.48, 0.67, 0.36], [0.48, 0.26, 0.34]] },
  "exoscalp-therapy": { details: [[0.49, 0.61, 0.34], [0.6, 0.34, 0.32]] },
  // the syringe in this photo carries the PureFill label: stay off it
  "ha-comfortfill": { details: [[0.49, 0.26, 0.32], [0.5, 0.84, 0.28]] },
  "secretlift-threads": { details: [[0.5, 0.5, 0.42], [0.745, 0.74, 0.3]] },
  "miraclelift-series": { details: [[0.46, 0.62, 0.42], [0.87, 0.62, 0.25]] },
  "skinart-ampoules": { details: [[0.5, 0.74, 0.34], [0.6, 0.48, 0.34]] },
  "mesopulse-injector": { details: [[0.5, 0.27, 0.34], [0.5, 0.62, 0.36]] },
  "dermashot-pro": { details: [[0.54, 0.31, 0.4], [0.52, 0.68, 0.34]] },
  "celltick-precision-injector": { details: [[0.46, 0.4, 0.38], [0.68, 0.36, 0.34]] },
  "ha-purefill": { details: [[0.49, 0.56, 0.32], [0.49, 0.26, 0.32]] },
  "dna-repair-serum": { details: [[0.5, 0.62, 0.36], [0.5, 0.3, 0.34]] },
  "exorenew-complex": { details: [[0.5, 0.72, 0.36], [0.5, 0.38, 0.36]] },
  "nightrepair-cream": { details: [[0.5, 0.54, 0.46], [0.44, 0.31, 0.36]] },
  // 1408 × 768
  "prp-purecell-kit": { whole: [0.48, 0.5, 1], details: [[0.45, 0.38, 0.28], [0.585, 0.62, 0.22]] },
  "makeup-fixing-spray": { details: [[0.5, 0.6, 0.26], [0.66, 0.7, 0.2]] },
  "superfine-bb-cushion": { whole: [0.47, 0.5, 1], details: [[0.52, 0.46, 0.3], [0.36, 0.55, 0.24]] },
  "nude-skin-glowing-cushion": { whole: [0.47, 0.5, 1], details: [[0.4, 0.56, 0.3], [0.6, 0.76, 0.2]] },
  "ultraliquid-lipstick": { details: [[0.49, 0.62, 0.24], [0.55, 0.36, 0.24]] },
  "ultralipstick-red": { details: [[0.5, 0.68, 0.26], [0.55, 0.27, 0.22]] },
  "ultralipstick-pink": { details: [[0.5, 0.7, 0.24], [0.5, 0.3, 0.24]] },
  "ultralipstick-nude": { details: [[0.49, 0.68, 0.24], [0.49, 0.28, 0.24]] },
  "eyeshadow-palette": { details: [[0.42, 0.5, 0.24], [0.6, 0.52, 0.24]] },
  "bouncing-blush-jelly": { details: [[0.51, 0.68, 0.24], [0.49, 0.28, 0.22]] },
  "classic-black-eyeliner": { details: [[0.45, 0.68, 0.24], [0.53, 0.32, 0.24]] },
  "maximizer-long-volume-mascara": { details: [[0.48, 0.68, 0.24], [0.53, 0.28, 0.22]] },
  "hair-and-brow-setting-mascara": { details: [[0.5, 0.68, 0.24], [0.54, 0.32, 0.22]] },
  "peeling-solution": { details: [[0.49, 0.62, 0.26], [0.45, 0.32, 0.24]] },
  "gel-repair": { details: [[0.49, 0.52, 0.24], [0.635, 0.62, 0.2]] },
  "ice-soothing-gel": { details: [[0.49, 0.6, 0.26], [0.345, 0.72, 0.18]] },
  "eye-neck-cream": { details: [[0.5, 0.56, 0.26], [0.31, 0.28, 0.18]] },
};

const FALLBACK: Closeups["details"] = [[0.5, 0.62, 0.3], [0.5, 0.34, 0.3]];

export function closeupsOf({ id }: Product): Required<Closeups> {
  const { whole = [0.5, 0.5, 1], details = FALLBACK } = CLOSEUPS[id] ?? {};
  return { whole, details };
}

/** keeps a window of size `span` inside 0–1 and returns where it starts */
const startOf = (centre: number, span: number) => Math.min(1 - span, Math.max(0, centre - span / 2));
const pct = (n: number) => `${Math.round(n * 1e4) / 100}%`;

/** Share of the photo's width and height that `object-cover` shows in a frame of this ratio. */
function coverOf({ width, height }: Product["wide"], ratio: number) {
  const shape = width / height;
  return shape > ratio ? { w: ratio / shape, h: 1 } : { w: 1, h: shape / ratio };
}

/**
 * Inline style for a next/image (`fill`, object-cover) that shows only `spot` of
 * the photo in a frame of the given ratio (width / height). object-position
 * brings the spot into the cover window, the transform zooms in on it; it never
 * shows past the edge of the photo.
 */
export function cropStyle(photo: Product["wide"], [x, y, share]: Spot, ratio: number): CSSProperties {
  const cover = coverOf(photo, ratio);
  const zoom = Math.max(1, cover.w / share);
  const axis = (centre: number, seen: number) => {
    const win = startOf(centre, seen);
    const spot = startOf(centre, seen / zoom);
    return { position: seen < 1 ? win / (1 - seen) : 0.5, shift: ((spot - win) / seen) * zoom };
  };
  const h = axis(x, cover.w);
  const v = axis(y, cover.h);
  return {
    objectPosition: `${pct(h.position)} ${pct(v.position)}`,
    transformOrigin: "0 0",
    transform: `translate(${pct(-h.shift)}, ${pct(-v.shift)}) scale(${Math.round(zoom * 1e3) / 1e3})`,
  };
}

/** `sizes` for a cropped photo: how wide the whole photo is drawn, in vw. */
export function cropSizes(
  photo: Product["wide"],
  share: number,
  ratio: number,
  frame: { desktop: number; phone: number },
) {
  const shown = Math.min(share, coverOf(photo, ratio).w);
  return `(min-width: 1024px) ${Math.round(frame.desktop / shown)}vw, ${Math.round(frame.phone / shown)}vw`;
}
