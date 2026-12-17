"use client";

import { useRef } from "react";
import Image from "next/image";
import ArrowButton from "@/components/ui/ArrowButton";
import CircleLink from "@/components/ui/CircleLink";
import SplitReveal from "@/components/anim/SplitReveal";
import ProductCarousel, { type ProductCarouselHandle } from "@/components/collection/ProductCarousel";
import { gsap, useGSAP } from "@/lib/gsap";
import { lineHref, productsOf, type Line } from "@/lib/data";
import { cn } from "@/lib/cn";

export type CollectionShowcaseProps = {
  line: Line;
  /** which half holds the lifestyle photo */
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
 * One line, from tablets up (phones get LinesDeck and PicksSlider): full-bleed
 * 50/50 split whose halves share one height and scroll away together.
 * - One half: lifestyle portrait that drifts a little slower than the page.
 * - Other half: "Aesthetic / Injectables" title + arrow button that advances
 *   the draggable product rail, then a short caption and the way to the whole line.
 */
export default function CollectionShowcase({ line, imageSide }: CollectionShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const carouselRef = useRef<ProductCarouselHandle>(null);
  const headingId = `${line.slug}-heading`;
  const carouselId = `${line.slug}-carousel`;
  const products = productsOf(line.slug);
  // injectables and devices: say who they are for, in the catalogue's own words
  const note = products.every((p) => p.professional) ? products[0]?.usage.body : undefined;

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 48rem) and (prefers-reduced-motion: no-preference)", () => {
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
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [line.slug] },
  );

  return (
    <section
      ref={sectionRef}
      id={line.slug}
      aria-labelledby={headingId}
      className="relative grid grid-cols-2 bg-paper"
    >
      {/* lifestyle photo — simply fills the height of the content half */}
      <div className={cn("relative overflow-hidden", imageSide === "right" && "order-2")}>
        {/* spare height = drift speed × distance travelled (frame + viewport), split
            evenly above and below (no CSS translate here: GSAP owns the transform) */}
        <div
          data-lifestyle
          className="absolute inset-x-0 top-[calc(-5%-5svh)] h-[calc(110%+10svh)] will-change-transform lg:top-[calc(-9.5%-9.5svh)] lg:h-[calc(119%+19svh)]"
        >
          <Image
            src={line.photo.src}
            alt={line.photo.alt}
            fill
            sizes="(min-width: 1024px) 56vw, (min-width: 768px) 75vw, 1px"
            className="object-cover"
            style={{ objectPosition: line.photo.position }}
          />
        </div>
      </div>

      {/* content — clips the rail where it bleeds past the column edge.
          `overflow: clip` (not hidden) so focusing a card can never scroll the column. */}
      <div
        className={cn(
          "min-w-0 overflow-hidden px-page supports-[overflow:clip]:overflow-clip",
          "pt-[clamp(3.5rem,8.55vw,15rem)] pb-[clamp(3.5rem,8.95vw,15rem)]",
          imageSide === "right" && "order-1",
        )}
      >
        <div className="flex items-end justify-between gap-6">
          <SplitReveal
            as="h2"
            id={headingId}
            start="top 95%"
            className={cn("text-[clamp(2.5rem,3.34vw,5.75rem)] leading-[1.015em] text-ink", evenLines)}
          >
            <span className="title leading-[inherit] tracking-normal">{line.titleTop}</span>{" "}
            <br />
            <span className="serif-i text-[1.02em] leading-[inherit] tracking-normal">
              {line.titleAccent}
            </span>
          </SplitReveal>

          <div data-arrow className="relative top-[0.26vw] flex shrink-0">
            <ArrowButton
              label={`Next ${line.name} product`}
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
          line={line}
          className="mt-[clamp(1.75rem,2.92vw,5rem)]"
        />

        <div className="mt-[clamp(1.5rem,2.65vw,4.5rem)] flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
          <div className="min-w-0">
            <SplitReveal
              as="p"
              delay={0.1}
              start="top 97%"
              className={cn(
                "max-w-[22em] text-[clamp(0.8125rem,0.845vw,1.3rem)] leading-[1.2] tracking-[0.012em] text-ink uppercase",
                evenLines,
              )}
            >
              {line.caption}
            </SplitReveal>
            {note && (
              <p className="mt-[clamp(0.6rem,0.73vw,1.1rem)] max-w-[25em] text-[clamp(0.8125rem,0.8vw,1.2rem)] leading-[1.35] text-pretty text-ink-soft">
                {note}
              </p>
            )}
          </div>
          <CircleLink
            href={lineHref(line.slug)}
            size="sm"
            className="-mt-[0.7rem] min-h-11 shrink-0"
            labelClassName="whitespace-nowrap"
          >
            View all {products.length}
            <span className="sr-only"> {line.name} products</span>
          </CircleLink>
        </div>
      </div>
    </section>
  );
}
