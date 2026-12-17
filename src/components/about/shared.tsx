import { cn } from "@/lib/cn";

/**
 * SplitReveal pads each line mask for italic overhangs and cancels the padding
 * with negative margins; between stacked lines those margins collapse and loosen
 * the leading. A clip-path gives the same overhang without touching the layout.
 */
export const EXACT_LEADING =
  "[&_.split-line-mask]:m-0! [&_.split-line-mask]:p-0! [&_.split-line-mask]:overflow-visible! [&_.split-line-mask]:[clip-path:inset(-0.16em_-0.18em_-0.1em)]";

/** Body copy: 16.5px at 1920, never below 15px. */
export const BODY =
  "text-[0.9375rem] leading-[1.4] md:text-[clamp(0.9375rem,0.86vw,1.25rem)] md:leading-[1.32]";

/** Display heading in the page's sentence-case grotesk. */
export const HEADING = "font-sans font-normal tracking-[-0.025em] leading-[1.02]";

/** Four-pointed sparkle, the small glyph that opens a statement. */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("block size-5 fill-current", className)}>
      <path d="M12 0c.5 6.4 5.1 11.3 12 12-6.9.7-11.5 5.6-12 12-.5-6.4-5.1-11.3-12-12C6.9 11.3 11.5 6.4 12 0Z" />
    </svg>
  );
}

/** Thin downward arrow for the round "scroll on" buttons. */
export function DownArrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.1}
      aria-hidden
      className={cn("size-(--icon)", className)}
    >
      <path d="M12 2.6v18.8M6.2 15.6l5.8 5.8 5.8-5.8" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
