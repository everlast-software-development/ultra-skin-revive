"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Reveal for blocks with links or buttons in them. It only fades the opacity:
 * Reveal also sets visibility, which takes everything inside out of the tab
 * order until the block has been scrolled to.
 */
export default function RiseIn({
  children,
  className,
  y = 40,
  start = "top 90%",
}: {
  children: ReactNode;
  className?: string;
  y?: number;
  start?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ref.current || prefersReducedMotion()) return;
      gsap.from(ref.current, {
        y,
        opacity: 0,
        duration: 1.2,
        ease: "revive",
        scrollTrigger: { trigger: ref.current, start, toggleActions: "play none none none" },
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
