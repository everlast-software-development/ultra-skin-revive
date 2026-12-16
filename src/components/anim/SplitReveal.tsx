"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/cn";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** "lines" (default) slides each line up from a mask; "words" staggers words; "chars" staggers characters */
  by?: "lines" | "words" | "chars";
  /** start on scroll (default) or immediately on mount (hero) */
  trigger?: "scroll" | "load";
  delay?: number;
  stagger?: number;
  duration?: number;
  /** ScrollTrigger start, default "top 85%" */
  start?: string;
  id?: string;
};

/**
 * Masked text reveal powered by GSAP SplitText.
 * Nested inline elements (e.g. <span className="serif-i">) are preserved.
 * Re-splits automatically on resize/font load (autoSplit).
 */
export default function SplitReveal({
  as: Tag = "div",
  children,
  className,
  by = "lines",
  trigger = "scroll",
  delay = 0,
  stagger,
  duration = 1.2,
  start = "top 85%",
  id,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (prefersReducedMotion()) {
        gsap.set(el, { autoAlpha: 1 });
        return;
      }

      const split = SplitText.create(el, {
        type: by === "lines" ? "lines" : by === "words" ? "lines,words" : "lines,words,chars",
        mask: "lines",
        linesClass: "split-line",
        autoSplit: true,
        onSplit(self) {
          gsap.set(el, { autoAlpha: 1 });
          const targets = by === "lines" ? self.lines : by === "words" ? self.words : self.chars;
          return gsap.from(targets, {
            yPercent: 115,
            rotate: by === "lines" ? 2.5 : 0,
            transformOrigin: "0% 100%",
            duration,
            delay,
            stagger: stagger ?? (by === "lines" ? 0.09 : by === "words" ? 0.035 : 0.018),
            ease: "revive",
            scrollTrigger:
              trigger === "scroll"
                ? { trigger: el, start, toggleActions: "play none none none" }
                : undefined,
          });
        },
      });

      return () => split.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={cn("split-hide", className)}>
      {children}
    </Tag>
  );
}
