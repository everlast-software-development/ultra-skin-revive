"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/cn";

type Props = {
  children: ReactNode;
  className?: string;
  /** distance in px the content travels up */
  y?: number;
  delay?: number;
  duration?: number;
  /** stagger direct children instead of animating the wrapper as one */
  stagger?: number;
  start?: string;
};

/**
 * Fade + rise on scroll. With `stagger`, each direct child animates in turn.
 */
export default function Reveal({
  children,
  className,
  y = 40,
  delay = 0,
  duration = 1.2,
  stagger,
  start = "top 88%",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const targets = stagger ? Array.from(el.children) : el;
      gsap.from(targets, {
        y,
        autoAlpha: 0,
        duration,
        delay,
        stagger: stagger ?? 0,
        ease: "revive",
        scrollTrigger: { trigger: el, start, toggleActions: "play none none none" },
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  );
}
