"use client";

import { useRef, type Ref } from "react";
import SmartLink from "@/components/ui/SmartLink";
import { useMagnetic } from "@/components/ui/ArrowButton";
import { cn } from "@/lib/cn";

/** Long, thin diagonal arrow with a small head. */
function Arrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 17 17"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.1}
      aria-hidden
      className={cn(
        "col-start-1 row-start-1 size-[clamp(14px,0.885vw,22px)]",
        "transition-[translate,opacity] duration-700 ease-out-expo",
        className,
      )}
    >
      <path d="M.6 16.4 16 1M11.4 1H16v4.6" />
    </svg>
  );
}

/**
 * The big grey disc on the dark cards, with its underlined label: one control.
 * With `href` it is a link, without it the submit button of its form.
 * Hover (anywhere on the disc or its label): the disc turns white and grows,
 * the label brightens, the arrow slides through, and the whole group leans
 * towards the cursor.
 */
export default function RoundButton({ href, children }: { href?: string; children: string }) {
  const ref = useRef<HTMLElement>(null);
  useMagnetic(ref, true, 0.22);

  const className = cn(
    "group/round flex flex-col items-center gap-[clamp(0.75rem,0.83vw,1.25rem)] px-[clamp(1rem,1.25vw,2rem)]",
    "outline-hidden",
  );
  const inner = (
    <>
      <span
        aria-hidden
        className={cn(
          "grid size-[clamp(4.75rem,5.42vw,8rem)] place-items-center overflow-hidden rounded-full bg-[#787878] text-paper",
          "transition-[background-color,color,scale] duration-500 ease-out-expo",
          "group-hover/round:scale-110 group-hover/round:bg-paper group-hover/round:text-ink group-active/round:scale-100",
          "group-focus-visible/round:bg-paper group-focus-visible/round:text-ink",
          "group-focus-visible/round:outline-2 group-focus-visible/round:outline-offset-4 group-focus-visible/round:outline-paper",
        )}
      >
        <Arrow className="group-hover/round:translate-x-[320%] group-hover/round:-translate-y-[320%] group-hover/round:opacity-0" />
        <Arrow className="-translate-x-[320%] translate-y-[320%] opacity-0 group-hover/round:translate-x-0 group-hover/round:translate-y-0 group-hover/round:opacity-100" />
      </span>
      <span
        className={cn(
          "eyebrow text-[clamp(0.875rem,0.9vw,1.3rem)] tracking-normal text-paper/65",
          "underline decoration-1 underline-offset-[3px]",
          "transition-colors duration-300 group-hover/round:text-paper group-focus-visible/round:text-paper",
        )}
      >
        {children}
      </span>
    </>
  );

  if (href)
    return (
      <SmartLink ref={ref as Ref<HTMLAnchorElement>} href={href} className={className}>
        {inner}
      </SmartLink>
    );
  return (
    <button ref={ref as Ref<HTMLButtonElement>} type="submit" className={className}>
      {inner}
    </button>
  );
}
