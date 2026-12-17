"use client";

import { useRef } from "react";
import Image from "next/image";
import { aboutWide } from "@/lib/about";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Full-bleed still life. The photo is taller than its band and slides inside it
 * while the band crosses the screen, so it seems to sit further back than the page.
 */
export default function WidePhoto() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const band = root.current;
      if (!band || prefersReducedMotion()) return;
      gsap.fromTo(
        band.querySelector("[data-wide-photo]"),
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: "none",
          scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="relative aspect-[5/4] w-full overflow-hidden bg-cream sm:aspect-[3/2] lg:aspect-[2/1]"
    >
      <div data-wide-photo className="absolute inset-x-0 -inset-y-[12%] will-change-transform">
        <Image
          src={aboutWide.src}
          alt={aboutWide.alt}
          fill
          sizes="100vw"
          className="object-cover object-[46%_60%]"
        />
      </div>
    </div>
  );
}
