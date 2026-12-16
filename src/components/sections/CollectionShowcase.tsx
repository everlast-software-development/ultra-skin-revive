"use client";

import { useRef } from "react";
import Image from "next/image";
import ArrowButton from "@/components/ui/ArrowButton";
import SplitReveal from "@/components/anim/SplitReveal";
import ProductCarousel, { type ProductCarouselHandle } from "@/components/collection/ProductCarousel";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import type { Collection } from "@/lib/data";
import { cn } from "@/lib/cn";

export type CollectionShowcaseProps = {
  collection: Collection;
  /** which half holds the lifestyle photo on desktop */
  imageSide: "left" | "right";
};

/**
 * SplitText puts every line in a padded mask. Stacked masks collapse their
 * negative margins, which would add 0.16em to each line; carrying the whole
 * offset on the bottom margin keeps the line pitch equal to the line-height.
 */
const evenLines =
  "[&_.split-line-mask]:top-[-0.16em]! [&_.split-line-mask]:mt-0! [&_.split-line-mask]:mb-[-0.38em]!";

/**
 * Collection block: full-bleed 50/50 split whose halves share one height
 * (61vw, i.e. 1174px at 1920) and scroll away together.
 * - One half: lifestyle portrait that drifts a little slower than the page
 *   (a 70svh block above the content on mobile).
 * - Other half: "Glow / Ritual" title + arrow button that advances the
 *   draggable product rail, then a short caption.
 */
export default function CollectionShowcase({ collection, imageSide }: CollectionShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const carouselRef = useRef<ProductCarouselHandle>(null);
  const headingId = `${collection.id}-heading`;
  const carouselId = `${collection.id}-carousel`;

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion()) return;

      // lifestyle photo: it is taller than its frame, and travels through the
      // spare height while the frame crosses the viewport
      const photo = section.querySelector<HTMLElement>("[data-lifestyle]");
      const frame = photo?.parentElement;
      if (photo && frame) {
        const half = () => (photo.offsetHeight - frame.offsetHeight) / 2;
        gsap.fromTo(
          photo,
          { y: () => -half() },
          {
            y: half,
            ease: "none",
            scrollTrigger: {
              trigger: frame,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      // arrow button pops in, turning a quarter
      const arrow = section.querySelector<HTMLElement>("[data-arrow]");
      if (arrow) {
        gsap.from(arrow, {
          scale: 0.4,
          rotation: -90,
          autoAlpha: 0,
          duration: 1,
          ease: "revive",
          scrollTrigger: { trigger: arrow, start: "top 97%", toggleActions: "play none none none" },
        });
      }
    },
    { scope: sectionRef, dependencies: [collection.id] },
  );

  return (
    <section
      ref={sectionRef}
      id={collection.id}
      aria-labelledby={headingId}
      className="relative grid grid-cols-1 bg-paper md:grid-cols-2"
    >
      {/* lifestyle photo — on desktop it simply fills the height of the content half */}
      <div
        className={cn(
          "relative h-[70svh] min-h-[24rem] overflow-hidden md:h-auto md:min-h-0",
          imageSide === "right" && "md:order-2",
        )}
      >
        {/* spare height = drift speed × distance travelled (frame + viewport), split
            evenly above and below (no CSS translate here: GSAP owns the transform) */}
        <div
          data-lifestyle
          className="absolute inset-x-0 top-[calc(-5%-5svh)] h-[calc(110%+10svh)] will-change-transform lg:top-[calc(-9.5%-9.5svh)] lg:h-[calc(119%+19svh)]"
        >
          <Image
            src={collection.lifestyle.src}
            alt={collection.lifestyle.alt}
            fill
            sizes="(min-width: 1024px) 56vw, (min-width: 768px) 75vw, 150vw"
            className="object-cover"
          />
        </div>
      </div>

      {/* content — clips the rail where it bleeds past the column edge.
          `overflow: clip` (not hidden) so focusing a card can never scroll the column. */}
      <div
        className={cn(
          "min-w-0 overflow-hidden px-page py-16 supports-[overflow:clip]:overflow-clip",
          "md:pt-[clamp(3.5rem,8.55vw,15rem)] md:pb-[clamp(3.5rem,8.95vw,15rem)]",
          imageSide === "right" && "md:order-1",
        )}
      >
        <div className="flex items-end justify-between gap-6">
          <SplitReveal
            as="h2"
            id={headingId}
            start="top 95%"
            className={cn("text-[clamp(2.5rem,3.34vw,5.75rem)] leading-[1.015em] text-ink", evenLines)}
          >
            <span className="title leading-[inherit] tracking-normal">{collection.titleTop}</span>
            <br />
            <span className="serif-i text-[1.02em] leading-[inherit] tracking-normal">
              {collection.titleAccent}
            </span>
          </SplitReveal>

          <div data-arrow className="relative top-[0.26vw] flex shrink-0">
            <ArrowButton
              label={`Next ${collection.tag} product`}
              variant="dark"
              size="md"
              aria-controls={carouselId}
              onClick={() => carouselRef.current?.next()}
            />
          </div>
        </div>

        <ProductCarousel
          ref={carouselRef}
          id={carouselId}
          collection={collection}
          className="mt-[clamp(1.75rem,2.92vw,5rem)]"
        />

        <SplitReveal
          as="p"
          delay={0.1}
          start="top 97%"
          className={cn(
            "mt-[clamp(1.5rem,2.65vw,4.5rem)] max-w-[22em] text-[clamp(0.8125rem,0.845vw,1.3rem)] leading-[1.2] tracking-[0.012em] text-ink uppercase",
            evenLines,
          )}
        >
          Stay radiant every day without overthinking your routine.
        </SplitReveal>
      </div>
    </section>
  );
}
