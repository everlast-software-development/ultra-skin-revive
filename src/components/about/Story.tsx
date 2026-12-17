"use client";

import { useRef } from "react";
import ImageReveal from "@/components/anim/ImageReveal";
import SplitReveal from "@/components/anim/SplitReveal";
import { aboutStory } from "@/lib/about";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";
import { BODY, EXACT_LEADING, Sparkle } from "./shared";

/**
 * Split band: a pale grey half with the sparkle, a pull quote, a small product
 * photo and the text, beside a tall close-up portrait running edge to edge.
 * On wide screens the contents of the grey half travel at their own pace while
 * the band scrolls by: the quote lags, the photo and text rise to meet it.
 */
export default function Story() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const travel = (sel: string, rate: number) => {
          const el = section.querySelector<HTMLElement>(sel);
          if (!el) return;
          const reach = () => rate * window.innerHeight;
          gsap.fromTo(
            el,
            { y: () => reach() },
            {
              y: () => -reach(),
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        };
        travel("[data-travel-head]", -0.04);
        travel("[data-travel-body]", 0.06);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="about-story"
      aria-labelledby="story-title"
      className={cn("relative grid overflow-clip bg-mist md:grid-cols-2", EXACT_LEADING)}
    >
      {/* ------------------------------------------------------------ grey half */}
      <div
        className={cn(
          "px-page flex flex-col items-center py-[clamp(4.5rem,18vw,6rem)] text-center",
          "md:px-[5vw] md:py-[8vw] lg:min-h-[61vw] lg:px-[6vw] lg:pb-[7vw] lg:pt-[9vw]",
        )}
      >
        <div data-travel-head className="flex flex-col items-center md:will-change-transform">
          <Sparkle className="size-[clamp(1rem,1.15vw,1.6rem)] text-ink" />
          <h2
            id="story-title"
            className="eyebrow mt-[clamp(1.25rem,1.6vw,2.25rem)] text-[clamp(0.75rem,0.68vw,1rem)] tracking-[0.06em] text-ink-soft"
          >
            {aboutStory.title}
          </h2>
          <SplitReveal
            as="p"
            className={cn(
              "mt-[clamp(0.9rem,1.1vw,1.6rem)] max-w-[10.5em] text-balance font-sans tracking-[-0.025em] text-ink",
              "text-[clamp(1.875rem,8vw,2.5rem)] leading-[1.06] md:text-[clamp(1.75rem,3.1vw,2.5rem)] lg:text-[2.45vw]",
            )}
          >
            {aboutStory.quote.lead} <span className="serif-i text-[1.08em]">{aboutStory.quote.accent}</span>
          </SplitReveal>
        </div>

        <div data-travel-body className="flex flex-col items-center md:will-change-transform">
          <ImageReveal
            src={aboutStory.product.src}
            alt={aboutStory.product.alt}
            sizes="(min-width: 1024px) 11vw, (min-width: 768px) 16vw, 9rem"
            ease="revive"
            zoom={1.18}
            className="mt-12 aspect-[5/7] w-36 md:mt-[7vw] md:w-[16vw] lg:mt-[8vw] lg:w-[10.9vw]"
          />

          <div
            className={cn(
              BODY,
              "mt-10 flex max-w-[24rem] flex-col gap-[0.8em] text-pretty text-ink md:mt-[4vw] md:max-w-[22rem] lg:mt-[3vw] lg:max-w-[max(25vw,21rem)]",
            )}
          >
            {aboutStory.paragraphs.map((p) => (
              <SplitReveal key={p} as="p" start="top 92%">
                {p}
              </SplitReveal>
            ))}
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------ portrait */}
      <ImageReveal
        src={aboutStory.portrait.src}
        alt={aboutStory.portrait.alt}
        sizes="(min-width: 768px) 50vw, 100vw"
        parallax
        ease="revive"
        zoom={1.15}
        start="top 75%"
        imgClassName="object-[50%_28%]"
        className="aspect-[4/5] w-full md:aspect-auto md:h-full"
      />
    </section>
  );
}
