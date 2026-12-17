"use client";

import { useId, useRef, useState } from "react";
import { Brush, ShieldCheck } from "lucide-react";
import SplitReveal from "@/components/anim/SplitReveal";
import ProductCard from "@/components/collection/ProductCard";
import LinePageFeature from "@/components/lines/LinePageFeature";
import CircleLink from "@/components/ui/CircleLink";
import { productsOf, type Line, type LineSlug, type Product } from "@/lib/data";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/* ------------------------------------------------------------------ */
/*  Order                                                              */
/* ------------------------------------------------------------------ */

type Sort = "featured" | "low" | "high";

const sorts: { value: Sort; label: string; short: string }[] = [
  { value: "featured", label: "Featured", short: "Featured" },
  { value: "low", label: "Price, low to high", short: "Price ↑" },
  { value: "high", label: "Price, high to low", short: "Price ↓" },
];

/** Products for the wide cells in the featured order: slim shapes, with room for the name beside them. */
const stars: Record<LineSlug, string[]> = {
  "aesthetic-injectables": ["reglow-booster", "secretlift-threads"],
  devices: ["celltick-precision-injector"],
  makeup: ["ultralipstick-red", "eyeshadow-palette"],
  "skin-care": ["nightrepair-cream"],
};

/* ------------------------------------------------------------------ */
/*  Rhythm                                                             */
/* ------------------------------------------------------------------ */

type Cell = "card" | "wide" | "note";

/**
 * Rows of four units: a card is one, a wide product or the closing note two.
 * Every row is complete for any number of products, and since each half row is
 * complete too, the same order works on two columns.
 *   5 → W··  ·· N        8 → W··  ·· N  ·· W
 *   7 → W··  ····       12 → W··  ····  ·· N  ·· W
 */
function compose(count: number): Cell[] {
  if (count < 3 || count === 4) return Array<Cell>(count).fill("card");
  const left = count - 3;
  const tail: Record<number, Cell[]> = {
    0: [],
    1: ["card", "card", "note", "card", "card", "wide"], // takes five
    2: ["card", "card", "note"],
    3: ["card", "card", "wide"],
  };
  const end = tail[left % 4];
  const inEnd = end.filter((c) => c !== "note").length;
  return ["wide", "card", "card", ...Array<Cell>(left - inEnd).fill("card"), ...end];
}

/** Puts the stars in the wide cells, everything else keeps the catalogue order. */
function featured(line: Line, products: Product[], cells: Cell[]) {
  const wide = stars[line.slug].flatMap((id) => products.find((p) => p.id === id) ?? []);
  const rest = products.filter((p) => !wide.includes(p));
  return cells
    .filter((c) => c !== "note")
    .flatMap((c) => (c === "wide" ? (wide.shift() ?? rest.shift()) : (rest.shift() ?? wide.shift())) ?? []);
}

/* ------------------------------------------------------------------ */

/** All products of a line, as an editorial grid with a small sort control. */
export default function LineGrid({ line }: { line: Line }) {
  const root = useRef<HTMLElement>(null);
  const [sort, setSort] = useState<Sort>("featured");
  const products = productsOf(line.slug);
  const cells = compose(products.length);
  const order =
    sort === "featured"
      ? featured(line, products, cells)
      : [...products].sort((a, b) => (sort === "low" ? a.price - b.price : b.price - a.price));

  // Cells rise in as they enter; after a new sort they are dealt again. Opacity
  // only (no visibility), so a cell that hasn't entered yet can still be tabbed to.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const items = gsap.utils.toArray<HTMLElement>("[data-cell]");
      gsap.set(items, { opacity: 0, y: 70 });
      ScrollTrigger.batch(items, {
        start: "top 96%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { opacity: 1, y: 0, duration: 1.2, stagger: 0.07, ease: "revive", clearProps: "transform" }),
      });
    },
    { scope: root, dependencies: [sort], revertOnUpdate: true },
  );

  let next = 0;

  return (
    <section
      ref={root}
      id="products"
      aria-labelledby="products-title"
      className="px-page pb-[clamp(5rem,8.4vw,11rem)] pt-[clamp(4rem,9.4vw,12rem)] text-ink"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <SplitReveal
          as="h2"
          id="products-title"
          start="top 95%"
          className="text-[clamp(2.5rem,3.34vw,5.75rem)] leading-[1.015em]"
        >
          <span className="title leading-[inherit]">The full </span>
          <span className="serif-i text-[1.06em]">line</span>
        </SplitReveal>
        <SortControl value={sort} onChange={setSort} />
      </div>

      <ul className="mt-[clamp(1.75rem,2.6vw,4.5rem)] grid grid-cols-2 gap-[clamp(0.5rem,0.84vw,1.25rem)] lg:grid-cols-4">
        {cells.map((cell) => {
          if (cell === "note") {
            return (
              <li key="note" data-cell className="col-span-2">
                <Note line={line} usage={products[0].usage} />
              </li>
            );
          }
          const product = order[next++];
          return (
            <li key={product.id} data-cell className={cn(cell === "wide" && "col-span-2")}>
              {cell === "wide" ? (
                <LinePageFeature product={product} cardClass={line.cardClass} />
              ) : (
                // the line's name is the title of this page: the chip carries the item number
                <ProductCard
                  product={product}
                  tag={product.sku}
                  cardClass={line.cardClass}
                  sizes="(min-width: 1024px) 23vw, 46vw"
                />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Sort control                                                       */
/* ------------------------------------------------------------------ */

/** Three radio buttons that look like text links; the chosen one is underlined. */
function SortControl({ value, onChange }: { value: Sort; onChange: (sort: Sort) => void }) {
  const name = useId();
  return (
    <fieldset className="flex items-center gap-[clamp(1.25rem,1.7vw,2.25rem)]">
      <legend className="sr-only">Sort the products</legend>
      {sorts.map((option) => (
        <label
          key={option.value}
          className={cn(
            "eyebrow relative flex h-11 cursor-pointer items-center text-[clamp(0.8125rem,0.78vw,1.1rem)] tracking-normal",
            "transition-colors duration-300 hover:text-ink",
            "rounded-sm outline-offset-2 outline-ink has-[:focus-visible]:outline-2",
            value === option.value ? "text-ink" : "text-ink-soft",
          )}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            aria-label={option.label}
            className="absolute inset-0 cursor-pointer appearance-none outline-hidden"
          />
          <span
            aria-hidden
            className={cn(
              "bg-[image:linear-gradient(currentColor,currentColor)] bg-no-repeat pb-[0.3em]",
              "transition-[background-size] duration-700 ease-out-expo",
              value === option.value
                ? "bg-[length:100%_1px] bg-[position:0%_100%]"
                : "bg-[length:0%_1px] bg-[position:100%_100%]",
            )}
          >
            <span className="sm:hidden">{option.short}</span>
            <span className="max-sm:hidden">{option.label}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */
/*  Note                                                               */
/* ------------------------------------------------------------------ */

/** How the line is meant to be used, in its own words, with a way to ask about it. */
function Note({ line, usage }: { line: Line; usage: Product["usage"] }) {
  const professional = productsOf(line.slug).every((p) => p.professional);
  const Icon = professional ? ShieldCheck : Brush;
  // the last sentence (or the last half of a single one) goes to the italic serif
  const sentences = usage.body.split(/(?<=\.)\s+/);
  const words = sentences[0].split(" ");
  const half = Math.ceil(words.length * 0.55);
  const [first, accent] =
    sentences.length > 1
      ? [sentences[0], sentences.slice(1).join(" ")]
      : [words.slice(0, half).join(" "), words.slice(half).join(" ")];

  return (
    <div
      className={cn(
        "flex h-full min-h-[22rem] flex-col justify-between gap-10 rounded-[clamp(8px,0.52vw,12px)] bg-night text-paper",
        "p-[clamp(1.25rem,2.1vw,3.25rem)] md:aspect-[1.4] md:min-h-0 lg:aspect-auto",
      )}
    >
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="grid size-[clamp(3.25rem,3.9vw,6rem)] shrink-0 place-items-center rounded-full bg-paper text-ink"
        >
          <Icon strokeWidth={0.95} className="size-[40%]" />
        </span>
        <p className="eyebrow text-[clamp(0.8125rem,0.78vw,1.1rem)] tracking-normal">
          {professional ? "For professionals" : usage.title}
        </p>
      </div>
      <p className="max-w-[14em] text-balance text-[clamp(1.875rem,5.4vw,3.5rem)] leading-none lg:text-[clamp(1.75rem,3.1vw,5rem)]">
        <span className="title leading-[inherit]">{first} </span>
        <span className="serif-i text-[1.08em]">{accent}</span>
      </p>
      <CircleLink href="/contact" variant="light" size="md" labelClassName="max-w-[6.5em]!">
        Ask about this line
      </CircleLink>
    </div>
  );
}
