import Image from "next/image";
import Tag from "@/components/ui/Tag";
import SmartLink from "@/components/ui/SmartLink";
import { formatPrice, productHref, type Product } from "@/lib/data";
import { cn } from "@/lib/cn";

export type ProductCardProps = {
  product: Product;
  /** label in the white chip, e.g. the name of the line */
  tag: string;
  /** tailwind bg-* class in the tone of the photos (line.cardClass) */
  cardClass: string;
  className?: string;
  /** next/image `sizes`; defaults to the carousel card width */
  sizes?: string;
  /** load both photos right away (the carousel sets this shortly before it scrolls into view) */
  eager?: boolean;
};

/**
 * Product tile: a photo from edge to edge, the line in a chip, name and price.
 *
 * - The whole card is a link (stretched-link pattern: the name's <a> covers it).
 * - The foot of the photo melts into its own beige, so the name stays readable
 *   over every product. The veil is as tall as the text needs.
 * - Hover / keyboard focus: the shot dissolves into a close-up of the label
 *   that slowly settles. Nothing else moves.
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
  const photo = {
    src: product.image,
    alt: "",
    fill: true,
    sizes,
    loading: eager ? ("eager" as const) : ("lazy" as const),
    draggable: false,
  };

  return (
    <article
      className={cn(
        "group/card @container relative isolate flex aspect-[385/561] w-full select-none flex-col justify-between overflow-hidden rounded-[clamp(8px,0.52vw,12px)]",
        "[--fade:clamp(3.5rem,5.2vw,7rem)] [--pad:clamp(0.75rem,0.833vw,1.25rem)]",
        "outline-offset-4 outline-ink has-[a:focus-visible]:outline-2",
        cardClass,
        className,
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <Image {...photo} alt="" className="object-cover" />
        <Image
          {...photo}
          alt=""
          className={cn(
            "origin-[50%_62%] scale-[1.62] object-cover opacity-0",
            "[transition:opacity_.45s_ease-in-out,scale_1.6s_var(--ease-out-expo)]",
            "group-hover/card:scale-[1.45] group-hover/card:opacity-100",
            "group-has-[:focus-visible]/card:scale-[1.45] group-has-[:focus-visible]/card:opacity-100",
          )}
        />
      </div>

      {/* name / price — first in the DOM so the link leads */}
      <div className="order-2 grid text-[clamp(0.8125rem,0.845vw,1.3rem)] leading-[1.2] tracking-[0.012em] text-ink">
        <div
          aria-hidden
          className={cn(
            "pointer-events-none -z-10 mt-[calc(var(--fade)*-1)] opacity-92 [grid-area:1/1]",
            "[mask-image:linear-gradient(transparent,rgb(0_0_0/0.28)_calc(var(--fade)*0.45),rgb(0_0_0/0.8)_calc(var(--fade)*0.85),#000_calc(var(--fade)*1.1))]",
            cardClass,
          )}
        />
        <div
          className={cn(
            "flex flex-col items-start gap-x-4 gap-y-1 px-(--pad) pb-[clamp(0.9rem,1.3vw,2rem)] [grid-area:1/1]",
            "@[13.5rem]:flex-row @[13.5rem]:items-end @[13.5rem]:justify-between",
          )}
        >
          <h3 className="min-w-0 font-normal text-balance uppercase">
            <SmartLink
              href={productHref(product.id)}
              draggable={false}
              className={cn(
                "cursor-[inherit] focus-visible:outline-none",
                "after:absolute after:inset-0 after:content-['']",
              )}
            >
              {product.shortName}
            </SmartLink>
          </h3>
          <p className="shrink-0 tabular-nums">
            <span className="sr-only">Price </span>
            {formatPrice(product.price)}
          </p>
        </div>
      </div>

      {/* line chip */}
      <div className="order-1 flex px-(--pad) pt-[clamp(0.85rem,1.25vw,2rem)]">
        <Tag
          variant="solid"
          className="h-[clamp(1.65rem,1.82vw,2.8rem)]! px-[clamp(0.9rem,1.66vw,2.5rem)]! text-[clamp(0.6875rem,0.71vw,1.1rem)]! tracking-normal! whitespace-nowrap"
        >
          {tag}
        </Tag>
      </div>
    </article>
  );
}
