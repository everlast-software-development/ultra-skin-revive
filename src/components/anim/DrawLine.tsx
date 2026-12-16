"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/cn";

type Props = {
  /** SVG path data, drawn inside the given viewBox */
  d: string;
  viewBox: string;
  className?: string;
  strokeWidth?: number;
  /** optional arrowhead path drawn after the line completes */
  head?: string;
  /** scrub with scroll (default) or play once */
  scrub?: boolean;
  start?: string;
  end?: string;
  /** seconds, only used when `scrub` is off */
  duration?: number;
};

/**
 * Hairline SVG curve that draws itself on scroll (GSAP DrawSVGPlugin), either
 * scrubbed with the scroll position or played once when it enters the viewport.
 * Used for the decorative arcs/arrows in the reference.
 */
export default function DrawLine({
  d,
  viewBox,
  className,
  strokeWidth = 1,
  head,
  scrub = true,
  start = "top 85%",
  end = "bottom 40%",
  duration = 1.5,
}: Props) {
  const ref = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const svg = ref.current;
      if (!svg || prefersReducedMotion()) return;
      const line = svg.querySelector("[data-line]");
      const arrow = svg.querySelector("[data-head]");
      const tl = gsap.timeline({
        scrollTrigger: scrub
          ? { trigger: svg, start, end, scrub: 1 }
          : { trigger: svg, start, toggleActions: "play none none none" },
      });
      const ease = scrub ? "none" : "power2.inOut";
      const length = scrub ? 1 : duration;
      tl.fromTo(line, { drawSVG: "0%" }, { drawSVG: "100%", ease, duration: length });
      if (arrow) tl.fromTo(arrow, { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", duration: 0.15 });
    },
    { scope: ref },
  );

  return (
    <svg
      ref={ref}
      viewBox={viewBox}
      fill="none"
      aria-hidden
      className={cn("pointer-events-none overflow-visible text-ink", className)}
    >
      <path
        data-line
        d={d}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
      />
      {head && (
        <path
          data-head
          d={head}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
