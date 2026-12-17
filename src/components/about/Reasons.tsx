"use client";

import { useRef } from "react";
import { BadgeCheck, FlaskConical, ShieldCheck, Tag, Target, type LucideIcon } from "lucide-react";
import DrawLine from "@/components/anim/DrawLine";
import SplitReveal from "@/components/anim/SplitReveal";
import { aboutStat, aboutWhy, type ReasonIcon } from "@/lib/about";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";
import { EXACT_LEADING, Sparkle } from "./shared";

const icons: Record<ReasonIcon, LucideIcon> = {
  badge: BadgeCheck,
  shield: ShieldCheck,
  price: Tag,
  target: Target,
  flask: FlaskConical,
};

/**
 * Dark band. On the left the five reasons to choose the brand, as white square
 * cards in staggered columns (two, three on tablets) that on desktop scroll past
 * at different speeds; on the right, held in place while they pass, a sparkle,
 * a statement, a diagonal hairline and a figure counted from the catalogue.
 */
export default function Reasons() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const mm = gsap.matchMedia();

      mm.add(
        {
          wide: "(min-width: 1024px)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { wide = false, reduce = false } = ctx.conditions ?? {};
          if (reduce) return;
          const cards = gsap.utils.toArray<HTMLElement>("[data-card]", section);

          // every card rises into place as it enters
          cards.forEach((card, i) => {
            gsap.from(card.querySelector("[data-rise]"), {
              y: 70,
              autoAlpha: 0,
              duration: 1.3,
              delay: (i % 2) * 0.08,
              scrollTrigger: { trigger: card, start: "top 95%", toggleActions: "play none none none" },
            });
          });

          if (wide) {
            // the second column overtakes the first while the band scrolls by
            const lead = cards.filter((_, i) => i % 2 === 1);
            gsap.fromTo(
              lead,
              { y: () => window.innerHeight * 0.12 },
              {
                y: () => -window.innerHeight * 0.12,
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
          }

          const stat = section.querySelector("[data-stat]");
          if (stat) {
            gsap.from(stat.children, {
              y: 40,
              autoAlpha: 0,
              duration: 1.3,
              stagger: 0.1,
              scrollTrigger: { trigger: stat, start: "top 92%", toggleActions: "play none none none" },
            });
          }
        },
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="about-reasons"
      aria-labelledby="reasons-title"
      className={cn("relative overflow-clip bg-night text-paper", EXACT_LEADING)}
    >
      <div className="px-page grid lg:grid-cols-2 lg:gap-x-[2vw]">
        {/* ------------------------------------------------ statement and figure */}
        <div className="lg:order-2">
          <div
            className={cn(
              "flex flex-col items-center pb-14 pt-[clamp(5rem,20vw,7rem)] text-center md:pb-[6vw] md:pt-[9vw]",
              "lg:sticky lg:top-0 lg:min-h-svh lg:justify-center lg:py-[6vw]",
            )}
          >
            <Sparkle className="size-[clamp(1rem,1.15vw,1.6rem)]" />
            <SplitReveal
              as="h2"
              id="reasons-title"
              className={cn(
                "mt-[clamp(1.25rem,1.6vw,2.25rem)] max-w-[12em] text-balance font-sans tracking-[-0.025em]",
                "text-[clamp(2rem,9vw,3rem)] leading-[1.06] md:text-[5.4vw] lg:text-[3.6vw]",
              )}
            >
              {aboutWhy.statement.lead}{" "}
              <span className="serif-i text-[1.08em]">{aboutWhy.statement.accent}</span>
            </SplitReveal>

            <DrawLine
              d="M100 0 0 100"
              viewBox="0 0 100 100"
              scrub={false}
              start="top 90%"
              duration={1.2}
              className="mt-[clamp(2rem,3.4vw,4.5rem)] size-[clamp(5rem,11vw,13rem)] text-paper/45!"
            />

            <p data-stat className="mt-[clamp(1.5rem,2.6vw,3.5rem)] flex flex-col items-center">
              <span className="font-sans text-[clamp(4.5rem,22vw,7rem)] font-medium leading-[0.9] tracking-[-0.04em] md:text-[12vw] lg:text-[6.6vw]">
                {aboutStat.value}
              </span>
              <span className="mt-[0.35em] font-sans text-[clamp(1.125rem,5vw,1.5rem)] tracking-[-0.02em] md:text-[2.6vw] lg:text-[1.75vw]">
                {aboutStat.lead} {aboutStat.from}{" "}
                <span className="serif-i text-[1.1em]">to {aboutStat.to}</span>
              </span>
            </p>
          </div>
        </div>

        {/* ---------------------------------------------------------- the five reasons */}
        <ul
          aria-label="Why choose Ultra Skin Revive"
          className={cn(
            "grid grid-cols-2 gap-3 pb-[clamp(5rem,20vw,7rem)] sm:gap-4",
            "md:grid-cols-3 md:pb-[calc(9vw+14vw)] lg:order-1 lg:w-[38.2vw] lg:grid-cols-2 lg:gap-[1.6vw] lg:py-[7vw]",
          )}
        >
          {aboutWhy.points.map((point, i) => {
            const Icon = icons[point.icon];
            return (
              // GSAP moves the item (scroll) and [data-rise] (entrance); the offset and
              // the hover lift sit on elements of their own so nothing overrides them
              <li key={point.label} data-card>
                {/* the middle (tablets) or second column (phones, desktop) sits lower */}
                <div
                  className={cn(
                    i % 2 === 1 && "translate-y-[42%]",
                    i % 3 === 1 ? "md:translate-y-[42%]" : "md:translate-y-0",
                    i % 2 === 1 ? "lg:translate-y-[42%]" : "lg:translate-y-0",
                  )}
                >
                  <div data-rise>
                    <div
                      className={cn(
                        "group/card flex aspect-[9/10] flex-col justify-between rounded-[10px] bg-paper p-4 text-ink sm:p-5",
                        "transition-[translate] duration-700 ease-out-expo hover:-translate-y-1.5",
                        "lg:p-[max(1rem,1.3vw)]",
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "grid size-12 place-items-center rounded-full bg-card text-ink sm:size-14 lg:size-[max(3.25rem,4.4vw)]",
                          "transition-[background-color,color,scale] duration-500 ease-out-expo",
                          "group-hover/card:scale-105 group-hover/card:bg-ink group-hover/card:text-paper",
                        )}
                      >
                        <Icon
                          strokeWidth={1}
                          className="size-[42%] transition-transform duration-700 ease-out-expo group-hover/card:-rotate-[8deg]"
                        />
                      </span>
                      <span className="max-w-[11em] text-balance text-[clamp(0.9375rem,3.9vw,1.0625rem)] leading-[1.15] tracking-[-0.01em] md:text-[max(0.9375rem,1.8vw)] lg:text-[max(0.9375rem,1.05vw)]">
                        {point.label}
                      </span>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
