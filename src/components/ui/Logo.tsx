import { cn } from "@/lib/cn";

/**
 * Wordmark: grotesk "ultra" + italic serif "revive", one word in two voices.
 * The serif is set slightly smaller so both halves share the same x-height
 * (Figtree .50em, Libre Caslon Condensed .547em) as well as the baseline, and
 * gets a hair of stroke so its thin strokes hold up next to the semibold.
 * Width ≈ 4.4em — 23px gives the 101px wordmark of the reference header.
 */
export default function Logo({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Ultra Skin Revive"
      className={cn("inline-flex items-baseline whitespace-nowrap leading-none", className)}
    >
      <span aria-hidden className="font-sans font-semibold leading-none tracking-[-0.03em]">
        ultra
      </span>
      <span
        aria-hidden
        className="serif-i ml-[0.08em] text-[0.94em] leading-none [-webkit-text-stroke:0.012em_currentColor]"
      >
        revive
      </span>
      <span aria-hidden className="ml-[0.01em] font-sans font-semibold leading-none">
        .
      </span>
    </span>
  );
}
