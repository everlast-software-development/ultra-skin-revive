"use client";

import { useRef } from "react";
import PillButton from "@/components/ui/PillButton";
import { brand } from "@/lib/data";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";
import ContactForm from "./ContactForm";

/** The dark card rises faster than the page and overtakes the oval, like the footer's card over its photo. */
const CARD_LEAD = 0.233;

const [city, secondCity] = brand.location.split(", ");

/** Second half of the contact page: the form on the dark card, the map beside it. */
export default function WriteToUs() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const one = (sel: string) => section.querySelector<HTMLElement>(sel);
      const mm = gsap.matchMedia();

      mm.add(
        { desktop: "(min-width: 1024px)", motion: "(prefers-reduced-motion: no-preference)" },
        (ctx) => {
          const c = ctx.conditions;
          if (!c?.motion) return;

          if (c.desktop) {
            // lands when its top nears the header, then stays with the page while the visitor types
            gsap.fromTo(
              one("[data-card]"),
              { y: () => window.innerHeight * 0.75 * CARD_LEAD },
              {
                y: 0,
                ease: "none",
                scrollTrigger: {
                  trigger: one("[data-card-slot]"),
                  start: "top bottom",
                  end: "top 25%",
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              },
            );
          } else {
            gsap.from(one("[data-card]"), {
              y: 48,
              duration: 1.4,
              scrollTrigger: { trigger: one("[data-card-slot]"), start: "top 92%", once: true },
            });
          }

          // the map unrolls from its top edge
          gsap.fromTo(
            one("[data-map]"),
            { clipPath: "inset(0% 0% 100% 0% round 20px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 20px)",
              duration: 1.5,
              ease: "reviveInOut",
              clearProps: "clipPath",
              scrollTrigger: { trigger: one("[data-map]"), start: "top 88%", once: true },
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
      aria-labelledby="form-title"
      className={cn(
        "relative z-10 mt-10 grid gap-y-20 pb-20 sm:mt-14 sm:px-(--page-x) sm:pb-24",
        "lg:mt-[-3vw] lg:grid-cols-[minmax(0,1fr)_37.09vw] lg:gap-x-[3vw] lg:gap-y-0 lg:pb-[7.3vw]",
      )}
    >
      {/* ------------------------------ form ------------------------------ */}
      <div data-card-slot className="min-w-0 lg:col-start-2 lg:row-start-1">
        <div
          data-card
          id="form"
          className={cn(
            "flex scroll-mt-28 flex-col items-center bg-[#232323] text-center text-paper lg:will-change-transform",
            "px-(--page-x) pb-12 pt-14 sm:px-12 sm:pb-14 sm:pt-20",
            "lg:px-[3.33vw] lg:pb-[2.6vw] lg:pt-[4.2vw]",
          )}
        >
          <h2
            id="form-title"
            className="display text-[clamp(2.4rem,10.5vw,3.75rem)] leading-[0.838] tracking-[0.008em] lg:text-[3.86vw]"
          >
            Write
            <br />
            <span className="serif-i text-[1.2em] leading-[0.82] tracking-normal">to us</span>
          </h2>
          <div className="mt-[clamp(2.25rem,3vw,4.5rem)] w-full max-w-[34rem] lg:max-w-none">
            <ContactForm />
          </div>
          <hr className="mt-[clamp(2.25rem,2.9vw,4.5rem)] w-full max-w-[34rem] border-paper/45 lg:max-w-none" />
          <p className="mt-[clamp(1.5rem,2vw,3rem)] max-w-[24em] text-balance text-[clamp(0.8125rem,0.73vw,1.05rem)] leading-[1.3] text-paper/60">
            Submit opens your own email app with your question filled in, addressed to us.
          </p>
        </div>
      </div>

      {/* ------------------------------ map ------------------------------ */}
      <div id="map" className="min-w-0 scroll-mt-28 max-sm:px-page lg:col-start-1 lg:row-start-1 lg:self-end">
        <h2 className="title text-[clamp(2rem,8.6vw,2.75rem)] lg:text-[3.1vw]">
          {city}, <span className="serif-i text-[1.22em] leading-[0.9]">{secondCity}</span>
        </h2>
        {/* tinted, not blank, until the map has arrived */}
        <div
          data-map
          className="relative mt-6 h-[min(100vw,30rem)] overflow-hidden rounded-[20px] bg-[#dedede] lg:mt-[1.6vw] lg:h-[31vw]"
        >
          <iframe
            src={brand.mapEmbed}
            title="Map of Dubai and Abu Dhabi, United Arab Emirates"
            loading="lazy"
            allowFullScreen
            className="absolute inset-0 size-full border-0 grayscale"
          />
        </div>
        <div className="mt-5 lg:mt-[1.5vw]">
          <PillButton href={brand.mapLink} external className="w-full sm:w-[max(17rem,18vw)]">
            Open in Google Maps
          </PillButton>
        </div>
      </div>
    </section>
  );
}
