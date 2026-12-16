"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/cn";

type Props = {
  children: ReactNode;
  className?: string;
  /**
   * Relative speed. Positive values move slower than scroll (lag behind,
   * drift down), negative values move faster (drift up). ~0.1–0.4 is subtle.
   */
  speed?: number;
  /** optional extra rotation (deg) applied across the scroll range */
  rotate?: number;
  /** horizontal drift in px across the scroll range */
  x?: number;
};

/**
 * Scrubbed scroll parallax. The element is translated while its wrapper
 * passes through the viewport.
 */
export default function Parallax({ children, className, speed = 0.2, rotate = 0, x = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const dist = () => window.innerHeight * speed;
      gsap.fromTo(
        el,
        { y: () => -dist(), rotate: -rotate / 2, x: -x / 2 },
        {
          y: () => dist(),
          rotate: rotate / 2,
          x: x / 2,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    },
    { scope: ref, dependencies: [speed, rotate, x] },
  );

  return (
    <div ref={ref} className={cn("will-change-transform", className)}>
      {children}
    </div>
  );
}
