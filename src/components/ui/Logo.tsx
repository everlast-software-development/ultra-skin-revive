import { cn } from "@/lib/cn";

const MASK = 'url("/images/brand-logo.webp") center / contain no-repeat';

/**
 * The brand logo (public/images/brand.webp, trimmed), painted in the current
 * text colour so one file works on light and dark. Give it a height: the width
 * follows from the artwork.
 */
export default function Logo({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Ultra Skin Revive"
      className={cn("block aspect-[3289/1369] h-12 bg-current", className)}
      style={{ mask: MASK, WebkitMask: MASK }}
    />
  );
}
