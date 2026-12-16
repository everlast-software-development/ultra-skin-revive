"use client";

import { useRef } from "react";
import { CornerRightDown } from "lucide-react";
import SplitReveal from "@/components/anim/SplitReveal";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/**
 * Same as in Values: takes the line masks' padding and collapsing margins out of
 * the layout, so the overlap of the two lines is identical with and without the
 * split (reduced motion, no JS).
 */
const EXACT_LEADING =
  "[&_.split-line-mask]:m-0! [&_.split-line-mask]:p-0! [&_.split-line-mask]:overflow-visible! [&_.split-line-mask]:[clip-path:inset(-0.16em_-0.18em_-0.08em)]";

/**
 * "EXPLORE / the revival edit" — the centred stacked heading that introduces
 * the collections. Wide grotesk caps with an italic serif line tucked up
 * against their baseline, a hairline rule above and a small bobbing corner
 * arrow at the far right that skips down to the shop.
 *
 * Sizes are measured from the reference (caps 3.8vw, serif 5.45vw at desktop) and
 * exposed as --e / --s so the cue can align to the serif baseline. The section
 * has no background of its own: the last value card hangs over this boundary
 * while it catches up, and the hairline has to pass in front of it.
 */
export default function ExploreIntro() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;

      // hairline draws out from the centre
      gsap.fromTo(
        "[data-explore-rule]",
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.6,
          ease: "reviveInOut",
          scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none none" },
        },
      );

      // bobbing corner arrow — only while the section is on screen
      const bob = gsap.to("[data-explore-cue]", {
        y: 6,
        duration: 1.3,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        paused: true,
      });
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          if (self.isActive) bob.play();
          else bob.pause();
        },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="explore-title" className="relative">
      <div className="px-page">
        <div
          className={cn(
            "relative pb-[clamp(4rem,5.75vw,9rem)] pt-[clamp(4.5rem,6.8vw,10rem)]",
            "[--e:clamp(1.75rem,9.4vw,3rem)] [--s:calc(var(--e)*1.434)]",
            "md:[--e:max(2.75rem,3.8vw)]",
            EXACT_LEADING,
          )}
        >
          {/* hairline separating the section from Values */}
          <span
            data-explore-rule
            aria-hidden
            className="absolute inset-x-0 top-0 h-px origin-center bg-line"
          />

          <div className="relative">
            <h2 id="explore-title" className="text-center text-ink">
              <span className="sr-only">Explore the revival edit</span>
              <span aria-hidden className="block">
                <span className="display block text-(length:--e) tracking-[0.025em]">
                  <SplitReveal as="span" by="chars" stagger={0.035} className="block">
                    Explore
                  </SplitReveal>
                </span>
                {/* tucked up until its ascenders almost touch the caps */}
                <span className="serif-i relative block -mt-[0.11em] text-(length:--s) leading-none tracking-[0.006em]">
                  <SplitReveal as="span" by="words" delay={0.12} stagger={0.07} className="block">
                    the revival edit
                  </SplitReveal>
                </span>
              </span>
            </h2>

            {/* corner cue — on the serif baseline, flush with the page edge (below the line on phones) */}
            <a
              href="#shop"
              aria-label="Skip to the collections"
              className={cn(
                "group/cue absolute -bottom-11 right-[-0.6rem] grid size-11 place-items-center rounded-full md:bottom-[calc(0.34*var(--s)_-_1.375rem)]",
                "text-ink",
              )}
            >
              <span
                aria-hidden
                className="absolute inset-0 scale-75 rounded-full border border-ink/15 opacity-0 transition-[scale,opacity] duration-500 ease-out-expo group-hover/cue:scale-100 group-hover/cue:opacity-100"
              />
              <span data-explore-cue className="grid place-items-center">
                <CornerRightDown
                  aria-hidden
                  strokeWidth={1}
                  className="size-[clamp(1.1rem,1.15vw,1.6rem)] transition-transform duration-500 ease-out-expo group-hover/cue:translate-y-0.5"
                />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
