import Image from "next/image";
import { ArrowDisc } from "@/components/ui/ArrowButton";
import SmartLink from "@/components/ui/SmartLink";
import Tag from "@/components/ui/Tag";
import { formatPrice, productHref, type Product } from "@/lib/data";
import { cn } from "@/lib/cn";

type Props = {
  product: Product;
  /** tailwind bg-* class behind the photo (line.cardClass) */
  cardClass: string;
  className?: string;
};

/** "Superfine BB Cushion SPF 30 PA+++" → Superfine BB / Cushion / SPF 30 PA+++ */
function splitName(name: string) {
  const [, base = name, spf = ""] = name.match(/^(.*?)(?:\s+(SPF.*))?$/) ?? [];
  const cut = base.lastIndexOf(" ") + 1;
  return { first: base.slice(0, cut).trim(), accent: base.slice(cut), spf };
}

/**
 * A product given the width of two cards: its whole photo with the product
 * right of the centre, and the name set large on the empty backdrop beside it.
 * On phones the text stands under the photo. The whole cell is one link.
 *
 * Square photos are shorter than the cell is wide: they sit at the right edge.
 * The backdrop of every photo fades into the card colour on the left.
 */
export default function LinePageFeature({ product, cardClass, className }: Props) {
  const { first, accent, spf } = splitName(product.shortName);
  const square = product.wide.width < product.wide.height * 1.4;

  return (
    <article
      className={cn(
        "group/arrow relative isolate flex flex-col overflow-hidden rounded-[clamp(8px,0.52vw,12px)] text-ink",
        "md:aspect-[1.4] lg:aspect-auto lg:h-full",
        "[--pad:clamp(0.75rem,0.833vw,1.25rem)]",
        "outline-offset-4 outline-ink has-[a:focus-visible]:outline-2",
        cardClass,
        className,
      )}
    >
      <div
        aria-hidden
        className={cn(
          "relative -z-10 aspect-[6/5] overflow-hidden max-md:[mask-image:linear-gradient(#000_82%,transparent)] md:absolute md:inset-y-0 md:right-0",
          square
            ? "md:aspect-square md:[mask-image:linear-gradient(90deg,transparent,#000_42%)]"
            : "md:left-[5%] md:aspect-auto md:[mask-image:linear-gradient(90deg,transparent,#000_26%)]",
        )}
      >
        <Image
          src={product.wide.src}
          alt=""
          fill
          sizes={
            square
              ? "(min-width: 1024px) 34vw, (min-width: 768px) 66vw, 92vw"
              : "(min-width: 1024px) 60vw, (min-width: 768px) 120vw, 150vw"
          }
          draggable={false}
          className={cn(
            "object-cover transition-[scale] duration-[1400ms] ease-out-expo group-hover/arrow:scale-[1.035]",
            !square && "md:object-left",
          )}
        />
      </div>

      <div className="absolute inset-x-0 top-0 flex px-(--pad) pt-[clamp(0.85rem,1.25vw,2rem)]">
        <Tag
          variant="solid"
          className="h-[clamp(1.65rem,1.82vw,2.8rem)]! px-[clamp(0.9rem,1.66vw,2.5rem)]! text-[clamp(0.6875rem,0.71vw,1.1rem)]! tracking-normal!"
        >
          {product.sku}
        </Tag>
      </div>

      <div className="flex flex-1 flex-col justify-end p-(--pad) pt-1 md:w-[43%] md:p-[clamp(1.25rem,1.6vw,2.5rem)] md:pr-0!">
        <h3 className="text-[clamp(1.75rem,7.6vw,2.25rem)] leading-[0.98] md:text-[clamp(2.5rem,6vw,3.5rem)] lg:text-[clamp(1.5rem,2.5vw,4rem)]">
          <SmartLink
            href={productHref(product.id)}
            draggable={false}
            className="focus-visible:outline-none after:absolute after:inset-0 after:content-['']"
          >
            {first && <span className="title leading-[inherit]">{first} </span>}
            <span className={cn(first ? "serif-i text-[1.08em]" : "title")}>{accent}</span>
            {spf && <span className="ml-2 whitespace-nowrap text-[0.875rem] tracking-normal">{spf}</span>}
          </SmartLink>
        </h3>
        <p className="mt-3 max-w-[22em] text-pretty text-[0.9375rem] leading-[1.35] md:mt-[1.1vw] md:text-[clamp(0.8125rem,0.86vw,1.15rem)]">
          {product.short}
        </p>
        <div className="mt-4 flex items-center gap-4 md:mt-[1.5vw]">
          <ArrowDisc size="md" variant="dark" direction="up-right" />
          <p className="text-[clamp(1rem,1.1vw,1.5rem)] tabular-nums">
            <span className="sr-only">Price </span>
            {formatPrice(product.price)}
          </p>
        </div>
      </div>

    </article>
  );
}
