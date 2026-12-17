"use client";

import { useRef } from "react";
import ImageReveal from "@/components/anim/ImageReveal";
import Reveal from "@/components/anim/Reveal";
import SplitReveal from "@/components/anim/SplitReveal";
import { useMagnetic } from "@/components/ui/ArrowButton";
import PillButton from "@/components/ui/PillButton";
import { InstagramIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { brand } from "@/lib/data";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/*
 * Desktop geometry, px measured on the 1920 reference and written as vw so the
 * scatter scales as one piece. Positions count from the top of the portrait
 * (the "stage"):
 *   portrait     1065 × 731, centred
 *   left photo    290 × 194, at 0
 *   right photo   290 × 386, at 512
 * Both side photos rise faster than the page: 1.146× and 1.371× the scroll,
 * and sit exactly on those positions when they cross the middle of the screen.
 */
const TOUCH_LEAD = 0.146;
const DUO_LEAD = 0.371;

/** Photos are there as soon as they enter: the curtain drops from their top edge. */
const photoReveal = { from: "top", start: "top 98%", duration: 1.2, ease: "revive", zoom: 1.14 } as const;

/** The pill opens Instagram once data.ts has its address; until then it leads to the contact page. */
const instagram = brand.socials.find((s) => s.label === "Instagram")?.href ?? null;

/** One SplitReveal per line; flow-root keeps its mask margins from collapsing into ours. */
const line = "flow-root";

/**
 * "CONNECT WITH US … on instagram" — centred portrait with the heading
 * overlapping its top edge, the script line overlapping its bottom edge,
 * and two smaller photos rising past it at different speeds.
 *
 * The portrait was framed for this: pale wall behind the heading, sunlit neck
 * behind "on", so the dark type stays readable on both edges. Keep its
 * 1065/731 crop (no inner parallax) or the type will slide onto the hair.
 */
export default function Connect() {
  const section = useRef<HTMLElement>(null);
  const touch = useRef<HTMLDivElement>(null);
  const duo = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);

  useMagnetic(pill, true, 0.066);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const mm = gsap.matchMedia();

      // Only on desktop, where the photos are placed freely; on mobile they
      // sit in a grid and stay put.
      mm.add("(min-width: 768px)", () => {
        const rise = (el: HTMLElement | null, lead: number) => {
          const slot = el?.parentElement;
          if (!el || !slot) return;
          const half = () => (lead * (window.innerHeight + slot.offsetHeight)) / 2;
          gsap.fromTo(
            el,
            { y: half },
            {
              y: () => -half(),
              ease: "none",
              scrollTrigger: {
                trigger: slot,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        };
        rise(touch.current, TOUCH_LEAD);
        rise(duo.current, DUO_LEAD);
      });

      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section
      ref={section}
      aria-labelledby="connect-heading"
      className="relative overflow-hidden bg-paper pb-[clamp(5rem,10.94vw,14.5rem)] pt-[clamp(5rem,9.85vw,13rem)] text-ink"
    >
      {/* heading — the foot of its last line stands on the portrait */}
      <h2
        id="connect-heading"
        className="display relative z-10 -mb-[0.313em] px-page text-center text-[clamp(2.5rem,3.83vw,5.2rem)] leading-[0.83]"
      >
        <SplitReveal as="span" start="top 98%" className={line}>
          Connect
        </SplitReveal>{" "}
        <SplitReveal as="span" start="top 98%" delay={0.09} className={line}>
          with us
        </SplitReveal>
      </h2>

      <div className="relative">
        {/* main portrait */}
        <div className="px-page">
          <ImageReveal
            src="/images/connect/connect-sunlight.webp"
            alt="Woman with damp, shoulder-length hair resting in the sunlight, eyes closed"
            sizes="(min-width: 768px) 56vw, 92vw"
            className="mx-auto aspect-[1065/731] w-full bg-[#ddc6b6] md:w-[55.47vw]"
            {...photoReveal}
          />
        </div>

        {/* script line — "on" straddles the bottom edge of the portrait */}
        <p className="relative z-10 -mt-[0.72em] text-center text-[clamp(3.5rem,5.42vw,7.4rem)] tracking-[0.012em]">
          <SplitReveal
            as="span"
            by="chars"
            stagger={0.04}
            start="top 98%"
            className={cn(
              "serif-i leading-[1.2] tracking-[inherit]!",
              "max-md:relative max-md:right-[0.12em]", // relatively wider on phones: keeps the "n" on the lit neck
              line,
            )}
          >
            on
          </SplitReveal>{" "}
          <SplitReveal
            as="span"
            by="chars"
            stagger={0.03}
            delay={0.08}
            start="top 98%"
            className={cn("serif-i -mt-[0.57em] leading-[1.2] tracking-[inherit]!", line)}
          >
            instagram
          </SplitReveal>
        </p>

        {/* side photos + note: 2-col grid on mobile, free scatter on desktop */}
        <div className="mt-12 grid grid-cols-2 grid-rows-[auto_1fr] items-start gap-x-4 gap-y-6 px-page md:contents">
          <div className="md:absolute md:left-[var(--page-x)] md:top-0 md:w-[15.1vw]">
            <div ref={touch} className="md:will-change-transform">
              <ImageReveal
                src="/images/connect/connect-cream.webp"
                alt="Laughing woman with eyes closed and a swipe of cream on her cheek"
                sizes="(min-width: 768px) 16vw, 50vw"
                className="aspect-[290/194] w-full bg-[#d8d4cf]"
                {...photoReveal}
              />
            </div>
          </div>

          <div className="row-span-2 mt-10 md:absolute md:right-[var(--page-x)] md:top-[26.67vw] md:mt-0 md:w-[15.1vw]">
            <div ref={duo} className="md:will-change-transform">
              <ImageReveal
                src="/images/connect/connect-pair.webp"
                alt="Two women side by side with glowing, dewy skin and pearl earrings"
                sizes="(min-width: 768px) 16vw, 50vw"
                className="aspect-[290/386] w-full bg-[#a4552f]"
                {...photoReveal}
              />
            </div>
          </div>

          {/* stands on the portrait's bottom line on desktop */}
          <Reveal
            y={16}
            start="top 98%"
            className="md:absolute md:left-[var(--page-x)] md:top-[38.07vw] md:w-[15.1vw] md:-translate-y-full"
          >
            <p className="text-[0.9375rem] leading-[1.3] text-ink-soft md:max-w-[16em] md:text-[clamp(0.8125rem,0.872vw,1.1rem)] md:leading-[1.15]">
              Achieve natural beauty with <span className="whitespace-nowrap">{brand.name}.</span>
            </p>
            <p className="mt-[0.7em] text-[0.9375rem] font-medium leading-[1.3] text-ink md:text-[clamp(0.8125rem,0.872vw,1.1rem)] md:leading-[1.15]">
              @{brand.name}
            </p>
          </Reveal>
        </div>
      </div>

      <Reveal
        y={20}
        start="top 98%"
        className="mt-12 flex justify-center px-page md:mt-[max(1.5rem,2.69vw)]"
      >
        <div ref={pill} className="w-full max-w-[20rem] md:w-[max(16rem,16.67vw)] md:max-w-none">
          {instagram ? (
            <PillButton
              href={instagram}
              external
              icon={<InstagramIcon className="size-[clamp(18px,1.05vw,24px)]" />}
            >
              Instagram
            </PillButton>
          ) : (
            <PillButton href="/contact">Get in touch</PillButton>
          )}
        </div>
      </Reveal>
    </section>
  );
}
