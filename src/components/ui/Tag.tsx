import { cn } from "@/lib/cn";

/**
 * Small pill label. "outline" = thin border (ETHOS, QUALITY),
 * "solid" = white chip (GLOW RITUAL on product cards, FEATURED).
 */
export default function Tag({
  children,
  variant = "outline",
  className,
}: {
  children: React.ReactNode;
  variant?: "outline" | "solid";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "eyebrow inline-flex h-7 items-center justify-center rounded-full px-5 text-[0.7rem]",
        variant === "outline" ? "border border-current/25" : "bg-paper text-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}
