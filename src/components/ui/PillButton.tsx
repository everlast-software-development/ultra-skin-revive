import SmartLink from "@/components/ui/SmartLink";
import { cn } from "@/lib/cn";

type Size = "md" | "lg";

type Props = {
  href: string;
  children: React.ReactNode;
  /** icon shown inside the dark disc on the right (defaults to an arrow) */
  icon?: React.ReactNode;
  /** "md" = outlined white pill (INSTAGRAM), "lg" = the hero's frosted pill */
  size?: Size;
  className?: string;
  external?: boolean;
};

// px at a 1920 viewport, as measured in the reference — md: 70 tall, disc 48 · lg: 77 tall, disc 57
const sizes: Record<Size, string> = {
  md: cn(
    "h-[clamp(3.5rem,3.65vw,5rem)] border border-ink/15 bg-paper pl-8 pr-12",
    "[--disc:clamp(2.6rem,2.5vw,3.5rem)] [--inset:clamp(0.4rem,0.42vw,0.6rem)]",
  ),
  lg: cn(
    "h-[clamp(3.5rem,4vw,5.5rem)] bg-[#f6f5f3]/95 px-14",
    "[--disc:clamp(2.6rem,2.97vw,4.1rem)] [--inset:clamp(0.45rem,0.75vw,1rem)]",
  ),
};

/** Long shaft, small head — the arrow used in the reference's pills. */
function ThinArrow() {
  return (
    <svg
      viewBox="0 0 17 10"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-[clamp(15px,0.88vw,20px)]"
    >
      <path d="M1 5h15M12.2 1.2 16 5l-3.8 3.8" />
    </svg>
  );
}

/**
 * Long white pill with a centred underlined label and a dark disc on the
 * right — "EXPLORE ALL PRODUCTS →" / "INSTAGRAM ◎" in the reference.
 * Hover: the disc grows to fill the pill and the label inverts.
 */
export default function PillButton({
  href,
  children,
  icon,
  size = "md",
  className,
  external,
}: Props) {
  return (
    <SmartLink
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cn(
        "group/pill relative isolate flex items-center justify-center overflow-hidden rounded-full text-ink",
        // once the fill has landed the base turns dark too, so no pale edge shows around it
        "transition-[background-color] duration-0 hover:bg-ink hover:delay-500 hover:duration-200",
        "focus-visible:bg-ink focus-visible:delay-500 focus-visible:duration-200",
        sizes[size],
        className,
      )}
    >
      {/* dark disc that grows to fill the pill (clip-path keeps its edge crisp at any size) */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10 bg-ink transition-[clip-path] duration-700 ease-out-expo",
          "[--at:calc(100%-var(--inset)-var(--disc)/2)_50%]",
          "[clip-path:circle(calc(var(--disc)/2)_at_var(--at))]",
          "group-hover/pill:[clip-path:circle(145%_at_var(--at))]",
          "group-focus-visible/pill:[clip-path:circle(145%_at_var(--at))]",
        )}
      />
      <span
        className={cn(
          "eyebrow text-[clamp(0.8125rem,0.885vw,1.2rem)] tracking-normal underline decoration-1 underline-offset-[0.18em]",
          "transition-colors duration-500 group-hover/pill:text-paper group-focus-visible/pill:text-paper",
        )}
      >
        {children}
      </span>
      <span
        aria-hidden
        className="absolute right-[var(--inset)] top-1/2 grid size-[var(--disc)] -translate-y-1/2 place-items-center overflow-hidden rounded-full text-paper"
      >
        <span className="grid place-items-center transition-transform duration-500 ease-out-expo group-hover/pill:translate-x-1">
          {icon ?? <ThinArrow />}
        </span>
      </span>
    </SmartLink>
  );
}
