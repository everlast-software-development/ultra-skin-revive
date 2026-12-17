"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import SplitReveal from "@/components/anim/SplitReveal";
import PillButton from "@/components/ui/PillButton";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/cn";

type Slide = {
  src: string;
  alt: string;
  /** object-position — keeps the focal point in frame on tall/portrait screens */
  position: string;
  /** short name used by the slide picker */
  label: string;
};

const SLIDES: readonly Slide[] = [
  {
    src: "/images/hero/hero-freckles.webp",
    alt: "Close-up of a closed eye and soft, freckled skin",
    position: "55% 50%",
    label: "Freckled skin",
  },
  {
    src: "/images/hero/hero-cream.webp",
    alt: "Soft swirls of whipped sage-green cream",
    position: "50% 50%",
    label: "Whipped cream",
  },
  {
    src: "/images/hero/hero-portrait.webp",
    alt: "Close-up of luminous deep-brown skin and softly glossed lips against a sage backdrop",
    position: "47% 55%",
    label: "Luminous skin",
  },
];

/** seconds between the start of one slide change and the next */
const INTERVAL = 5.4;
/*
 * The slide change, as in the reference: the next photo pops in as a centred
 * column over the current one, holds there for a beat, then opens to full width.
 */
const POP = 0.45;
const COLUMN_HOLD = 0.55;
const OPEN = 1.15;
const TRANSITION = POP + COLUMN_HOLD + OPEN;

const clip = (inset: number) => `inset(0% ${inset}% 0% ${inset}%)`;
/** side inset (%) of the centred column: ≈ 35% of the width, wider on phones */
const columnInset = () => (window.innerWidth < 768 ? 26 : 32.3);

type SlideshowApi = {
  go: (index: number) => void;
  setPaused: (paused: boolean) => void;
};

/**
 * Full-viewport hero.
 * - Background: three photos; each change pops in as a centre column, holds,
 *   then opens to full width, over a slow Ken Burns settle. Pausable; the slide
 *   picker shows up on hover / keyboard focus of the pause control.
 * - Scroll (scrubbed): the photo sinks at ~70% of the page speed while the copy
 *   travels with the page.
 * - Load: masked line reveal of the h1, then copy, CTA and controls.
 * - The content column is in normal flow and spaced in svh, so headline and CTA
 *   always fit the viewport; on very low screens the hero grows instead of
 *   letting them overlap.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const api = useRef<SlideshowApi | null>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const reduce = prefersReducedMotion();

      const slides = gsap.utils.toArray<HTMLElement>("[data-slide]", section);
      const imgs = gsap.utils.toArray<HTMLElement>("[data-slide-img]", section);
      const fills = gsap.utils.toArray<HTMLElement>("[data-progress-fill]", section);
      const total = slides.length;

      /* ---------------------------------------------------------------- */
      /*  Background slideshow                                             */
      /* ---------------------------------------------------------------- */
      let current = 0;
      let userPaused = reduce; // no autoplay when the OS asks for less motion
      let inView = true;
      let timer: gsap.core.Tween | null = null;
      let curtain: gsap.core.Animation | null = null;
      let alive = true;
      const kenBurns: Array<gsap.core.Tween | null> = slides.map(() => null);

      // (re)sync React state — matters after Fast Refresh / StrictMode remounts
      setActive(0);
      setPaused(reduce);

      gsap.set(slides, { zIndex: 0, opacity: 0, clipPath: clip(0) });
      gsap.set(slides[0], { zIndex: 2, opacity: 1 });
      gsap.set(fills, { scaleX: 0, transformOrigin: "0% 50%" });

      const sync = () => {
        const run = !userPaused && inView;
        timer?.paused(!run);
        kenBurns.forEach((t) => t?.paused(!run));
      };

      const cycle = (i: number) => {
        timer?.kill();
        // completed slides read as full lines, upcoming ones as empty
        fills.forEach((f, j) => gsap.set(f, { scaleX: j < i ? 1 : 0 }));
        if (!reduce) {
          kenBurns[i]?.kill();
          kenBurns[i] = gsap.fromTo(
            imgs[i],
            { scale: 1.12 },
            { scale: 1, duration: INTERVAL + TRANSITION, ease: "none" },
          );
        }
        timer = gsap.fromTo(
          fills[i],
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: INTERVAL,
            ease: "none",
            onComplete: () => advance(i),
          },
        );
        sync();
      };

      // never open an empty column: wait for the next photo on slow connections
      const advance = (from: number) => {
        const next = (from + 1) % total;
        const photo = imgs[next].querySelector("img");
        if (!photo || photo.complete) return go(next);
        photo.addEventListener("load", () => alive && current === from && go(next), {
          once: true,
        });
      };

      const go = (next: number) => {
        if (next === current || next < 0 || next >= total) return;
        const prev = current;
        current = next;
        setActive(next);

        curtain?.kill();
        slides.forEach((s, j) =>
          gsap.set(s, {
            zIndex: j === next ? 2 : j === prev ? 1 : 0,
            opacity: j === next || j === prev ? 1 : 0,
            clipPath: clip(0),
          }),
        );
        const hidePrev = () => {
          gsap.set(slides[prev], { opacity: 0 });
        };
        const inset = columnInset();
        curtain = reduce
          ? gsap.fromTo(
              slides[next],
              { opacity: 0 },
              { opacity: 1, duration: 0.5, ease: "none", onComplete: hidePrev },
            )
          : gsap
              .timeline({ onComplete: hidePrev })
              .fromTo(
                slides[next],
                { clipPath: clip(50) },
                { clipPath: clip(inset), duration: POP, ease: "revive" },
              )
              // explicit start: browsers report inset(a b a b) as inset(a b), which
              // GSAP can't pair with a four-value end and would open lopsided
              .fromTo(
                slides[next],
                { clipPath: clip(inset) },
                { clipPath: clip(0), duration: OPEN, ease: "reviveInOut", immediateRender: false },
                POP + COLUMN_HOLD,
              );
        cycle(next);
      };

      cycle(0);
      api.current = {
        go,
        setPaused: (p) => {
          userPaused = p;
          sync();
        },
      };

      // don't burn frames while the hero is off screen
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          inView = self.isActive;
          sync();
        },
      });

      if (!reduce) {
        /* -------------------------------------------------------------- */
        /*  Intro                                                          */
        /* -------------------------------------------------------------- */
        gsap
          .timeline({ defaults: { ease: "revive" } })
          .fromTo("[data-hero-intro]", { scale: 1.18 }, { scale: 1, duration: 2.6 }, 0)
          .fromTo(
            "[data-hero-sub]",
            { y: 22, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1.2 },
            1.0,
          )
          .fromTo(
            "[data-hero-cta]",
            { y: 36, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1.3 },
            1.15,
          )
          .fromTo(
            "[data-hero-progress]",
            { y: 14, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1.1 },
            1.35,
          );

        /* -------------------------------------------------------------- */
        /*  Scroll parallax: the photo drifts, the copy follows the page   */
        /* -------------------------------------------------------------- */
        gsap.to("[data-hero-media]", {
          yPercent: 30,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      return () => {
        alive = false;
        api.current = null;
        timer?.kill();
        curtain?.kill();
        kenBurns.forEach((t) => t?.kill());
      };
    },
    { scope: root },
  );

  const togglePaused = () => {
    const next = !paused;
    setPaused(next);
    api.current?.setPaused(next);
  };

  return (
    <section
      ref={root}
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden bg-night text-paper"
    >
      {/* ------------------------------------------------------------ media */}
      <div data-hero-media className="absolute inset-0 will-change-transform">
        <div
          data-hero-intro
          className="absolute inset-0 motion-safe:[.js_&]:[transform:scale(1.18)]"
        >
          {SLIDES.map((s, i) => (
            <div
              key={s.src}
              data-slide
              aria-hidden={i !== active}
              className="absolute inset-0 overflow-hidden"
              style={{ zIndex: i === 0 ? 2 : 0, opacity: i === 0 ? 1 : 0 }}
            >
              <div
                data-slide-img
                className="absolute inset-0 will-change-transform motion-safe:[.js_&]:[transform:scale(1.12)]"
              >
                <Image
                  src={s.src}
                  alt={s.alt}
                  fill
                  sizes="100vw"
                  className="object-cover"
                  style={{ objectPosition: s.position }}
                  {...(i === 0 ? { preload: true, fetchPriority: "high" as const } : {})}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* --------------------------------------------------------- overlays */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] bg-linear-to-b from-black/30 via-black/10 to-black/25"
      />
      {/* soft shade behind the copy; phones stack it deeper over brighter skin, so more of it there */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 z-[1]",
          "bg-[radial-gradient(110%_38%_at_50%_38%,rgb(0_0_0/0.46),transparent)]",
          "md:bg-[radial-gradient(62%_46%_at_50%_37%,rgb(0_0_0/0.4),transparent)]",
        )}
      />

      {/* ---------------------------------------------------------- content */}
      <div className="px-page relative z-10 flex flex-1 flex-col items-center text-center">
        <div
          className={cn(
            "flex flex-col items-center",
            // 23.6svh puts the headline where the reference has it, but never under the header
            "pt-[max(5.25rem,23.6svh)] lg:pt-[max(5rem,5.6vw,23.6svh)]",
          )}
        >
          <SplitReveal
            as="h1"
            id="hero-title"
            trigger="load"
            delay={0.45}
            stagger={0.12}
            duration={1.5}
            className={cn(
              "font-sans font-semibold leading-[0.87] tracking-[-0.015em]",
              // phones: three lines, the first one fills the width; from md up: two lines
              "text-[min(10.4vw,4.25rem)] md:text-[min(7.9vw,max(4.25rem,5.73vw),17svh,9rem)]",
              // the masks' negative margins collapse between lines; keep the true line pitch
              "[&_.split-line-mask:not(:last-child)]:mb-[-0.38em]!",
              // taller lines (cancelled by the margin) start fully below the mask, so no
              // sliver of the italic caps peeks out before the reveal
              "[&_.split-line]:mb-[-0.3em] [&_.split-line]:pb-[0.3em]",
            )}
          >
            <span className="serif-i leading-[0.7]">Natural</span> confidence, <br />
            <span className="whitespace-nowrap">science-driven</span>{" "}
            <span className="serif-i whitespace-nowrap leading-[0.7]">beauty care</span>
          </SplitReveal>

          <p
            data-hero-sub
            data-reveal="fade"
            className={cn(
              "mt-[clamp(1rem,1.35vw,2rem)] max-w-[31em] text-balance",
              "text-[clamp(0.875rem,0.86vw,1.2rem)] leading-[1.25] md:leading-[1.15]",
              "[text-shadow:0_0_12px_rgb(0_0_0/0.4)]",
            )}
          >
            Carefully selected treatments and professional expertise to enhance your natural beauty
            and restore your skin’s healthy glow.
          </p>
        </div>

        <div className="mt-auto w-full pb-[max(1.25rem,5.9svh)] pt-8">
          <div className="relative flex flex-col items-center gap-3">
            <div data-hero-cta data-reveal="fade" className="w-full sm:w-[max(20rem,48vw)] sm:max-w-[72rem]">
              <PillButton href="/#lines" size="lg" className="w-full">
                Explore treatments
              </PillButton>
            </div>

            {/* slideshow controls: a bare pause icon; the slide picker appears on hover / focus */}
            <div
              data-hero-progress
              data-reveal="fade"
              role="group"
              aria-label="Background slideshow"
              className="group/ctl order-first flex items-center [filter:drop-shadow(0_0_5px_rgb(0_0_0/0.35))] sm:absolute sm:inset-y-0 sm:left-0 sm:order-none"
            >
              <button
                type="button"
                onClick={togglePaused}
                aria-label={paused ? "Play background slideshow" : "Pause background slideshow"}
                className={cn(
                  "grid size-10 place-items-center rounded-full text-paper opacity-65 sm:-ml-3.5",
                  "transition-opacity duration-500 ease-out-expo hover:opacity-100 focus-visible:opacity-100",
                )}
              >
                <svg
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.25}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                  className="size-3"
                >
                  <path d={paused ? "M2.5 1.2v9.6L10.5 6Z" : "M3 1v10M9 1v10"} />
                </svg>
              </button>

              <ol
                className={cn(
                  "hidden items-center gap-1 opacity-0 md:flex",
                  "transition-opacity duration-500 ease-out-expo",
                  "group-focus-within/ctl:opacity-100 group-hover/ctl:opacity-100",
                )}
              >
                {SLIDES.map((s, i) => (
                  <li key={s.src}>
                    <button
                      type="button"
                      onClick={() => api.current?.go(i)}
                      aria-label={`Show slide ${i + 1} of ${SLIDES.length}: ${s.label}`}
                      aria-current={i === active ? "true" : undefined}
                      className="group/dot relative block h-6 w-5 xl:w-7"
                    >
                      <span
                        aria-hidden
                        className="absolute inset-x-0 top-1/2 h-px overflow-hidden bg-paper/40 transition-colors duration-500 group-hover/dot:bg-paper/75"
                      >
                        <span
                          data-progress-fill
                          className="absolute inset-0 bg-paper"
                          style={{ transform: "scaleX(0)", transformOrigin: "0% 50%" }}
                        />
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
