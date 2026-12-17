"use client";

import { useRef } from "react";
import SplitReveal from "@/components/anim/SplitReveal";
import ArrowButton from "@/components/ui/ArrowButton";
import { aboutBelief } from "@/lib/about";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";
import Mosaic, { NARROW, WIDE } from "./Mosaic";
import { BODY, DownArrow, EXACT_LEADING } from "./shared";

const SIZES = "(min-width: 1024px) 68vw, (min-width: 768px) 86vw, 100vw";

/** The two halves of the headline: italic serif word, then the grotesk. */
const WORDS = cn(
  "whitespace-nowrap font-sans font-medium leading-[0.95] tracking-[-0.03em] text-ink",
  "text-[12.4vw] md:text-[5.8vw] lg:text-[6.25vw]",
);
const ACCENT = "serif-i mr-[0.06em] text-[1.08em] tracking-[-0.01em]";

/**
 * "Effective, Safe … and Attainable": a huge headline cut in two around a
 * portrait shown through a mosaic of rounded grid cells. The cells open one by
 * one while the photo settles inside them, then the photo drifts gently behind
 * the cells as the page scrolls; the grid lines draw out across the section.
 */
export default function Belief() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const mm = gsap.matchMedia();

      mm.add(
        {
          wide: "(min-width: 768px)",
          narrow: "(max-width: 767.98px)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { wide = false, reduce = false } = ctx.conditions ?? {};
          if (reduce) return;
          const mosaic = section.querySelector<HTMLElement>(`[data-mosaic="${wide ? "wide" : "narrow"}"]`);
          if (!mosaic) return;
          const pieces = gsap.utils.toArray<HTMLElement>("[data-piece]", mosaic);
          const photos = gsap.utils.toArray<HTMLElement>("[data-photo]", mosaic);
          const across = gsap.utils.toArray<HTMLElement>('[data-line="x"]', mosaic);
          const down = gsap.utils.toArray<HTMLElement>('[data-line="y"]', mosaic);

          // cells open from the top-left corner outwards, nearest first
          const order = [...pieces].sort(
            (a, b) => a.offsetLeft + a.offsetTop * 1.4 - (b.offsetLeft + b.offsetTop * 1.4),
          );

          const tl = gsap.timeline({
            scrollTrigger: { trigger: mosaic, start: "top 82%", toggleActions: "play none none none" },
          });
          tl.fromTo(
            across,
            { scaleX: 0 },
            { scaleX: 1, duration: 1.8, stagger: 0.06, ease: "reviveInOut" },
            0,
          )
            .fromTo(
              down,
              { scaleY: 0 },
              { scaleY: 1, duration: 1.8, stagger: 0.06, ease: "reviveInOut" },
              0.1,
            )
            .fromTo(
              order,
              { clipPath: "inset(100% 0% 0% 0%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1.25,
                stagger: 0.11,
                ease: "reviveInOut",
                clearProps: "clipPath",
              },
              0.2,
            )
            .fromTo(photos, { scale: 1.22 }, { scale: 1, duration: 2.4, ease: "revive" }, 0.2);

          // afterwards the photo drifts inside its cells while the section passes
          gsap.fromTo(
            photos,
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: "none",
              scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        },
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="about-belief"
      aria-labelledby="belief-heading"
      className={cn(
        "relative isolate overflow-clip bg-paper",
        "pb-[clamp(4.5rem,10vw,7rem)] pt-[clamp(4.5rem,12vw,7rem)] md:pt-[8vw] lg:pb-[6.5vw] lg:pt-[7vw]",
        EXACT_LEADING,
      )}
    >
      <div className="px-page relative">
        {/* ---------------------------------------------- headline, first half */}
        <h2 id="belief-heading" className="relative z-20">
          <SplitReveal as="span" className={cn(WORDS, "block")}>
            <span className={ACCENT}>{aboutBelief.top.accent}</span> {aboutBelief.top.rest}
          </SplitReveal>
          <span className="sr-only">
            {" "}
            {aboutBelief.bottom.accent} {aboutBelief.bottom.rest}
          </span>
        </h2>

        {/* ------------------------------------------------------------ mosaic */}
        <div className="relative z-10 mt-6 md:-mt-[5.2vw] lg:-mt-[5.6vw]">
          <Mosaic
            name="narrow"
            layout={NARROW}
            src={aboutBelief.photo.src}
            alt={aboutBelief.photo.alt}
            sizes={SIZES}
            className="w-full md:hidden"
          />
          <Mosaic
            name="wide"
            layout={WIDE}
            src={aboutBelief.photo.src}
            alt={aboutBelief.photo.alt}
            sizes={SIZES}
            className="mx-auto hidden w-[86vw] md:block lg:w-[68vw]"
          />

          {/* round "scroll on" button, by the right edge of the photo */}
          <div className="absolute right-0 top-[3%] z-20 hidden md:block lg:right-[calc(16vw_-_var(--page-x)_-_1.6vw)] lg:top-[23%]">
            <ArrowButton
              href="#about-story"
              label="Continue to our story"
              size="md"
              icon={
                <DownArrow className="transition-transform duration-500 ease-out-expo group-hover/arrow:translate-y-0.5" />
              }
            />
          </div>
        </div>

        {/* ---------------------------------------- text and headline, second half */}
        <div
          className={cn(
            "relative z-20 mt-5 flex flex-col-reverse gap-8",
            "md:mt-[2.5vw] md:flex-row md:items-end md:justify-between md:gap-10 lg:-mt-[4.6vw]",
          )}
        >
          <SplitReveal
            as="p"
            delay={0.1}
            className={cn(
              BODY,
              "max-w-[20rem] text-pretty text-ink md:mb-[0.6vw] md:max-w-[26vw] lg:max-w-[15.5vw]",
            )}
          >
            {aboutBelief.text}
          </SplitReveal>
          <div aria-hidden className="self-end">
            <SplitReveal delay={0.15} className={WORDS}>
              <span className={ACCENT}>{aboutBelief.bottom.accent}</span> {aboutBelief.bottom.rest}
            </SplitReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
