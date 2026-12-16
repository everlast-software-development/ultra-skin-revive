"use client";

import { useRef } from "react";
import Image, { type ImageProps } from "next/image";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/cn";

type Props = Omit<ImageProps, "className" | "fill"> & {
  /** classes for the outer frame (give it a size / aspect ratio) */
  className?: string;
  imgClassName?: string;
  /** direction the curtain opens from */
  from?: "bottom" | "top" | "left" | "right";
  /** add a gentle scrubbed parallax to the inner image after the reveal */
  parallax?: boolean;
  /** ScrollTrigger start of the unveil */
  start?: string;
  /** seconds the curtain takes to open */
  duration?: number;
  /**
   * Curtain ease. The default holds back, then sweeps. "revive" opens at once,
   * for photos that should read as already there when they enter the screen.
   */
  ease?: string;
  /** scale the photo settles from while the curtain opens */
  zoom?: number;
};

const clipFrom = {
  bottom: "inset(100% 0% 0% 0%)",
  top: "inset(0% 0% 100% 0%)",
  left: "inset(0% 100% 0% 0%)",
  right: "inset(0% 0% 0% 100%)",
};

/**
 * Image that unveils with a clip-path curtain while the photo settles from a
 * slight zoom. Uses next/image with `fill`, so give the wrapper dimensions.
 */
export default function ImageReveal({
  className,
  imgClassName,
  from = "bottom",
  parallax = false,
  start = "top 85%",
  duration = 1.5,
  ease = "reviveInOut",
  zoom = 1.3,
  sizes = "(min-width: 768px) 50vw, 100vw",
  alt,
  ...img
}: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!frame.current || !inner.current || prefersReducedMotion()) return;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: frame.current, start, toggleActions: "play none none none" },
      });
      tl.fromTo(
        frame.current,
        { clipPath: clipFrom[from] },
        { clipPath: "inset(0% 0% 0% 0%)", duration, ease },
      ).fromTo(inner.current, { scale: zoom }, { scale: 1, duration: duration * 1.2, ease: "revive" }, 0);

      if (parallax) {
        gsap.fromTo(
          inner.current.querySelector("img"),
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: frame.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      }
    },
    { scope: frame },
  );

  return (
    <div ref={frame} className={cn("relative overflow-hidden", className)}>
      <div ref={inner} className="absolute inset-0 will-change-transform">
        <Image
          {...img}
          alt={alt}
          fill
          sizes={sizes}
          className={cn("object-cover", parallax && "scale-[1.14]", imgClassName)}
        />
      </div>
    </div>
  );
}
