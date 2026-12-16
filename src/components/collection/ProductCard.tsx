"use client";

import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import Tag from "@/components/ui/Tag";
import { toggleBag, useBag } from "@/lib/bag";
import { formatPrice, type Product } from "@/lib/data";
import { cn } from "@/lib/cn";

export type ProductCardProps = {
  product: Product;
  /** collection label shown in the white chip, e.g. "Glow Ritual" */
  tag: string;
  /** tailwind bg-* class for the card surface (collection.cardClass) */
  cardClass: string;
  className?: string;
  /** next/image `sizes`; defaults to the carousel card width */
  sizes?: string;
  /** load both photos right away (the carousel sets this shortly before it scrolls into view) */
  eager?: boolean;
};

/**
 * Product tile used in the collection carousels.
 *
 * - The whole card is a link (stretched-link pattern: the name's <a> covers
 *   the card), so the bag toggle can stay a real, separate <button>.
 * - Hover / keyboard focus: the product shot dissolves into a second photo of
 *   the same product lying tilted beside its texture. Nothing else moves.
 * - Drag-vs-click is handled by the parent carousel (clicks after a drag are
 *   swallowed there).
 */
export default function ProductCard({
  product,
  tag,
  cardClass,
  className,
  sizes = "(min-width: 1280px) 21vw, 280px",
  eager = false,
}: ProductCardProps) {
  const inBag = useBag().includes(product.id);
  const loading = eager ? "eager" : "lazy";

  return (
    <article
      className={cn(
        "group/card relative isolate flex aspect-[385/561] w-full select-none flex-col justify-between overflow-hidden rounded-[clamp(8px,0.52vw,12px)]",
        "[--disc:1.625rem] [--pad:clamp(0.75rem,0.833vw,1.25rem)] md:[--disc:clamp(1.25rem,1.05vw,1.6rem)]",
        "outline-offset-4 outline-ink has-[a:focus-visible]:outline-2",
        cardClass,
        className,
      )}
    >
      {/* product shots — shown whole; their backdrop is the card colour, and the
          short fade at the top and bottom edge hides the last trace of a seam */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[6%] -z-10 aspect-[4/5] [mask-image:linear-gradient(transparent,#000_9%,#000_91%,transparent)]"
      >
        <Image
          src={product.image}
          alt=""
          fill
          sizes={sizes}
          loading={loading}
          draggable={false}
          className="object-cover"
        />
        <Image
          src={product.imageAlt}
          alt=""
          fill
          sizes={sizes}
          loading={loading}
          draggable={false}
          className={cn(
            "object-cover opacity-0 transition-opacity duration-300 ease-in-out will-change-[opacity]",
            "group-hover/card:opacity-100 group-has-[:focus-visible]/card:opacity-100",
          )}
        />
      </div>

      {/* name / price — first in the DOM so the link is the first tab stop */}
      <div className="order-2 flex items-end justify-between gap-3 px-(--pad) pb-[clamp(0.9rem,1.3vw,2rem)] text-[clamp(0.8125rem,0.845vw,1.3rem)] leading-[1.2] tracking-[0.012em] text-ink">
        <h3 className="min-w-0 max-w-[78%] font-normal uppercase">
          <a
            href={`#${product.id}`}
            draggable={false}
            className={cn(
              "cursor-[inherit] focus-visible:outline-none",
              "after:absolute after:inset-0 after:content-['']",
            )}
          >
            {product.name}
          </a>
        </h3>
        <p className="shrink-0 tabular-nums">
          <span className="sr-only">Price </span>
          {formatPrice(product.price)}
        </p>
      </div>

      {/* collection chip */}
      <div className="order-1 flex px-(--pad) pt-[clamp(0.85rem,1.25vw,2rem)]">
        <Tag
          variant="solid"
          className="h-[clamp(1.65rem,1.82vw,2.8rem)]! px-[clamp(0.9rem,1.66vw,2.5rem)]! text-[clamp(0.6875rem,0.71vw,1.1rem)]! tracking-normal!"
        >
          {tag}
        </Tag>
      </div>

      {/* bag toggle: a small white disc inside a 44px hit area */}
      <button
        type="button"
        aria-pressed={inBag}
        aria-label={inBag ? `Remove ${product.name} from bag` : `Add ${product.name} to bag`}
        onClick={() => toggleBag(product.id)}
        className={cn(
          "group/bag absolute z-10 grid size-11 cursor-pointer place-items-center rounded-full outline-ink focus-visible:-outline-offset-4",
          "right-[calc(var(--pad)+var(--disc)/2-1.375rem)] top-[calc(clamp(0.85rem,1.25vw,2rem)+clamp(1.65rem,1.82vw,2.8rem)/2-0.12vw-1.375rem)]",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "grid size-(--disc) place-items-center rounded-full",
            "transition-[background-color,color,scale] duration-300 ease-out-expo group-hover/bag:scale-125 group-active/bag:scale-95",
            inBag ? "bg-ink text-paper" : "bg-paper text-ink",
          )}
        >
          <ShoppingBag strokeWidth={1.5} className="size-[55%]" />
        </span>
      </button>
    </article>
  );
}
