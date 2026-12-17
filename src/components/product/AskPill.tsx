import SmartLink from "@/components/ui/SmartLink";
import type { Product } from "@/lib/data";
import { cn } from "@/lib/cn";

/**
 * Wide dark pill with a white disc: PillButton with its colours swapped. It
 * opens the contact form with the product as its subject.
 */
export default function AskPill({ product, className }: { product: Product; className?: string }) {
  return (
    <SmartLink
      href={`/contact?product=${product.id}`}
      className={cn(
        "group/pill relative isolate flex h-[clamp(3.5rem,3.65vw,5rem)] items-center justify-center overflow-hidden rounded-full bg-ink text-paper outline-ink",
        "[--disc:clamp(2.7rem,2.6vw,3.6rem)] [--inset:calc((clamp(3.5rem,3.65vw,5rem)-var(--disc))/2)]",
        // the label is centred in the space beside the disc
        "pl-4 pr-[calc(var(--disc)+var(--inset)+0.5rem)]",
        "transition-[background-color] duration-0 hover:bg-paper hover:delay-500 hover:duration-200",
        className,
      )}
    >
      {/* the white disc, which grows to fill the pill */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10 bg-paper transition-[clip-path] duration-700 ease-out-expo",
          "[--at:calc(100%-var(--inset)-var(--disc)/2)_50%] [clip-path:circle(calc(var(--disc)/2)_at_var(--at))]",
          "group-hover/pill:[clip-path:circle(145%_at_var(--at))]",
        )}
      />
      <span className="eyebrow whitespace-nowrap text-[clamp(0.8125rem,0.885vw,1.2rem)] tracking-normal underline decoration-1 underline-offset-[0.2em] transition-colors duration-500 group-hover/pill:text-ink">
        Ask about this product
      </span>
      <span
        aria-hidden
        className="absolute right-[var(--inset)] top-1/2 grid size-[var(--disc)] -translate-y-1/2 place-items-center text-ink"
      >
        <svg
          viewBox="0 0 17 10"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.25}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-[clamp(15px,0.88vw,20px)] transition-transform duration-500 ease-out-expo group-hover/pill:translate-x-1"
        >
          <path d="M1 5h15M12.2 1.2 16 5l-3.8 3.8" />
        </svg>
      </span>
    </SmartLink>
  );
}
