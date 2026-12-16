"use client";

import { useRef } from "react";
import Image from "next/image";
import { FlaskConical, HandHeart, Leaf, Search, type LucideIcon } from "lucide-react";
import DrawLine from "@/components/anim/DrawLine";
import SplitReveal from "@/components/anim/SplitReveal";
import { gsap, useGSAP } from "@/lib/gsap";
import { values, type ValueIcon } from "@/lib/data";
import { cn } from "@/lib/cn";

const icons: Record<ValueIcon, LucideIcon> = {
  search: Search,
  leaf: Leaf,
  heart: HandHeart,
  flask: FlaskConical,
};

/**
 * The oval composition is laid out in "u" units (1u = 1vw on desktop) measured
 * from the centre of the oval, so the oval, the portrait inside it, the arc and
 * the botanicals scale as one piece on every breakpoint. `--u` is set on the
 * section.
 */
const u = (n: number) => `calc(var(--u) * ${n})`;
const fromCentre = (n: number) => `calc(50% + var(--u) * ${n})`;

/** The reference shape is a true ellipse: 37.53 × 75.65u, tilted clockwise. */
const OVAL = { width: 37.53, height: 75.65, tilt: 51.12 };
/** Bounding box of the tilted oval. */
const STAGE = { width: 63.42, height: 55.74 };

/** Portrait frame (2:3), placed so the face sits where it does in the reference. */
const PORTRAIT = { left: -21.49, top: -30, width: 41.33, height: 62 };

/** Hairline arc (top-right) sweeping over and down onto the oval, ending in a tiny arrowhead. */
const ARC = "M0.5 13.6C192.3 -34.5 330 52.5 330 196.2C330 245.1 309 293.9 270 339.5";
const ARC_HEAD = "M269.4 334.6L270 339.5L275 339.1";

/** Outline of the leaf: cuts it out of its white studio background (and drops its shadow). */
const LEAF_OUTLINE =
  "polygon(89.2% 15.2%,89.7% 15.5%,89.7% 16.7%,87.4% 21.4%,86.1% 25.6%,85.8% 29.1%,86% 30.6%,85.4% 35.2%,83.6% 40.5%,83.6% 41.2%,82.3% 44.7%,80% 48.6%,78.1% 50.9%,75.6% 53%,74.3% 55.1%,73.1% 56.1%,71.4% 59.2%,69.1% 62.7%,64.4% 68.3%,61.2% 71%,58.4% 72.8%,57.3% 73.5%,51.7% 75.9%,48.7% 76.9%,41.9% 78.1%,35.6% 78.2%,29% 77.4%,25.2% 77.6%,23% 78.1%,21.4% 78.8%,16.2% 82.8%,15.7% 82.8%,15% 82.2%,14.8% 81.2%,19.5% 77.8%,20.7% 76.6%,21.4% 75.3%,22.3% 73.1%,22.8% 70.8%,23.6% 60.1%,24.6% 55.3%,26.6% 50%,28.8% 45.9%,31.6% 41.6%,33.2% 40%,36.1% 36.3%,39.8% 33.1%,43.2% 30.6%,47.2% 28.1%,51.7% 25.8%,55.2% 24.6%,59.4% 23.4%,63.6% 22.5%,68.1% 21.7%,72.1% 21.2%,78.6% 20.5%,82.7% 19.1%,86.5% 17.1%)";

/**
 * Scroll parallax, measured from the reference. Each value is the extra
 * distance an element travels per scrolled pixel: 0.4 = 1.4× the scroll speed,
 * negative = lags behind. Every element crosses its layout position exactly
 * when it is centred in the viewport.
 */
const RATE = { portrait: -0.128, leaf: 0.467, peel: 0.48, cards: [0.256, 0.4, 0.4, 0.534] };

/** Desktop (lg+) card positions; the outer/inner pairs are anchored to each other through --cw. */
const slots = [
  "lg:left-[calc(var(--pp)_+_var(--cw)_+_1.51vw)] lg:top-[27.72vw]",
  "lg:left-(--pp) lg:top-[40.89vw]",
  "lg:right-(--pp) lg:top-[54vw]",
  "lg:right-[calc(var(--pp)_+_var(--cw)_+_1.51vw)] lg:bottom-[-0.1vw]",
];

/** Keeps hyphenated words ("barrier-repair") on one line in the narrow cards. */
const unbroken = (text: string) =>
  text.split(/(\w+-\w+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );

/**
 * SplitReveal's line masks are padded for the italic overhangs, with equal
 * negative margins; between stacked lines those margins collapse and add 0.16em
 * to the leading. A clip-path gives the same overhang without touching layout.
 */
const EXACT_LEADING =
  "[&_.split-line-mask]:m-0! [&_.split-line-mask]:p-0! [&_.split-line-mask]:overflow-visible! [&_.split-line-mask]:[clip-path:inset(-0.16em_-0.18em_-0.08em)]";

/**
 * Section 3 — "Clean, conscious, performance skincare."
 * A wide grotesk heading with an italic serif accent, a hairline arc that
 * points at a big tilted oval portrait with floating botanicals, and four value
 * cards scattered around it that all travel at their own speed while scrolling.
 */
export default function Values() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;

      const one = (sel: string) => section.querySelector<HTMLElement>(sel);
      const all = (sel: string) => Array.from(section.querySelectorAll<HTMLElement>(sel));

      const mm = gsap.matchMedia();

      mm.add(
        {
          wide: "(min-width: 1024px)",
          narrow: "(max-width: 1023.98px)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { wide = false, reduce = false } = ctx.conditions ?? {};
          if (reduce) return; // everything already sits in its final, static state

          // The composition is sized by the viewport width but the travel by its
          // height: calm it down on tall windows so nothing runs into its neighbours.
          const calm = () => {
            const fit = Math.min(1, (0.64 * window.innerWidth) / window.innerHeight);
            return wide ? fit * fit : 0.35;
          };

          /** Moves `el` at (1 + rate)× the scroll speed while its static `frame` crosses the viewport. */
          const parallax = (el: HTMLElement | null, frame: HTMLElement | null, rate: number) => {
            if (!el || !frame) return;
            const reach = () => (rate * calm() * (window.innerHeight + frame.offsetHeight)) / 2;
            gsap.fromTo(
              el,
              { y: () => reach() },
              {
                y: () => -reach(),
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
          };

          parallax(one("[data-portrait]"), one("[data-oval-stage]"), RATE.portrait);
          parallax(one("[data-leaf]"), one("[data-leaf-frame]"), RATE.leaf);
          parallax(one("[data-peel]"), one("[data-peel-frame]"), RATE.peel);

          all("[data-slot]").forEach((slot, i) => {
            if (wide) {
              parallax(slot.querySelector<HTMLElement>("[data-drift]"), slot, RATE.cards[i] ?? 0.4);
              return;
            }
            // stacked layouts: no scatter to drift through, so the cards rise in instead
            const drifter = slot.querySelector<HTMLElement>("[data-drift]");
            if (!drifter) return;
            gsap.from(drifter, {
              autoAlpha: 0,
              y: 40,
              duration: 1.4,
              delay: (i % 2) * 0.08,
              ease: "revive",
              scrollTrigger: { trigger: slot, start: "top 90%", toggleActions: "play none none none" },
            });
          });

          /* ---------------- "skincare." underline draws in after the word ---------------- */
          const underline = one("[data-underline]");
          if (underline) {
            gsap.fromTo(
              underline,
              { scaleX: 0 },
              {
                scaleX: 1,
                duration: 1.2,
                delay: 0.35,
                ease: "reviveInOut",
                scrollTrigger: { trigger: underline, start: "top 92%", toggleActions: "play none none none" },
              },
            );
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
      id="values"
      aria-labelledby="values-heading"
      className={cn(
        // the last card hangs over the next section while it catches up, so only x is clipped
        "relative isolate overflow-x-clip bg-paper pb-16 md:pb-20 lg:pb-0",
        "[--pp:var(--page-x)] [--cw:max(11.25rem,16.667vw)]",
        "[--u:1.42vw] md:[--u:1.2vw] lg:[--u:1vw]",
        EXACT_LEADING,
      )}
    >
      <div className="relative lg:h-[89.56vw]">
        {/* ------------------------------ heading ------------------------------ */}
        <div className="relative z-30 px-page pt-[clamp(5rem,7.3vw,9rem)] lg:pt-[7.2vw]">
          <h2
            id="values-heading"
            className="display text-[length:clamp(2rem,8.4vw,3.6rem)] text-ink lg:text-[length:3.8vw] lg:leading-[4.115vw] lg:tracking-[0.005em]"
          >
            <SplitReveal as="span" className="block">
              Clean, conscious,
              <br />
              <span className="tracking-[0.034em]">performance</span>
            </SplitReveal>
            <span className="sr-only normal-case"> skincare</span>
          </h2>

          <div
            className={cn(
              "mt-5 flex flex-col gap-6",
              "lg:mt-0 lg:grid lg:grid-cols-[calc(28.385vw_-_var(--pp))_auto] lg:items-start lg:justify-start lg:gap-0",
            )}
          >
            <SplitReveal
              as="p"
              delay={0.15}
              className={cn(
                "order-2 max-w-[21rem] text-pretty md:max-w-[24rem] text-[length:clamp(0.9375rem,3.8vw,1.0625rem)] font-light leading-[1.35] text-ink",
                "lg:order-none lg:mt-[1.62vw] lg:max-w-[22vw] lg:text-[length:clamp(0.8125rem,0.885vw,1.25rem)] lg:leading-[max(1.13em,0.98rem)]",
              )}
            >
              Honest products that truly work, kind to your skin and the planet — nothing left unsaid.
            </SplitReveal>

            <div
              aria-hidden
              className={cn(
                "relative order-1 ml-[14%] w-fit text-[length:clamp(3rem,13vw,5rem)] sm:ml-[24%]",
                "lg:order-none lg:ml-0 lg:mt-[0.16vw] lg:text-[length:5.45vw]",
              )}
            >
              <SplitReveal delay={0.3} className="serif-i leading-none tracking-[0.015em] text-ink">
                skincare.
              </SplitReveal>
              <span
                data-underline
                className="absolute inset-x-0 bottom-[-0.015em] h-[max(2px,0.034em)] origin-left bg-ink"
              />
            </div>
          </div>
        </div>

        {/* ------------------------------ oval portrait ------------------------------ */}
        <div
          data-oval-stage
          className={cn(
            "group/oval relative mx-auto mt-12 md:mt-14",
            "lg:absolute lg:left-1/2 lg:top-[26.47vw] lg:mt-0 lg:-translate-x-1/2",
          )}
          style={{ width: u(STAGE.width), height: u(STAGE.height) }}
        >
          <div
            className="absolute overflow-hidden rounded-[50%] bg-[#f4ecda]"
            style={{
              left: fromCentre(-OVAL.width / 2),
              top: fromCentre(-OVAL.height / 2),
              width: u(OVAL.width),
              height: u(OVAL.height),
              transform: `rotate(${OVAL.tilt}deg)`,
            }}
          >
            {/* counter-rotated so the face stays upright */}
            <div className="absolute left-1/2 top-1/2 size-0" style={{ transform: `rotate(${-OVAL.tilt}deg)` }}>
              <div
                data-portrait
                className="absolute will-change-transform"
                style={{
                  left: u(PORTRAIT.left),
                  top: u(PORTRAIT.top),
                  width: u(PORTRAIT.width),
                  height: u(PORTRAIT.height),
                }}
              >
                {/* turned a touch so the face sits as upright as in the reference */}
                <div
                  className="relative size-full origin-[50%_42%] transition-[scale] duration-[1600ms] ease-out-expo group-hover/oval:scale-[1.03]"
                  style={{ transform: "rotate(-4deg)" }}
                >
                  {/* rounds off the shoulder where the photo ends, in the photo's own pixel space */}
                  <svg
                    aria-hidden
                    viewBox="-220 1100 300 436"
                    className="absolute left-[-21.48%] top-[71.61%] h-[28.39%] w-[29.3%]"
                  >
                    <defs>
                      <linearGradient id="values-skin" gradientUnits="userSpaceOnUse" x1="0" y1="1170" x2="0" y2="1536">
                        <stop offset="0" stopColor="#db9261" />
                        <stop offset="0.1" stopColor="#eca26c" />
                        <stop offset="0.28" stopColor="#f2a86e" />
                        <stop offset="0.4" stopColor="#f7b47e" />
                        <stop offset="0.52" stopColor="#f9bd8b" />
                        <stop offset="0.7" stopColor="#f6b884" />
                        <stop offset="1" stopColor="#f9be8e" />
                      </linearGradient>
                      <linearGradient id="values-skin-shade" gradientUnits="userSpaceOnUse" x1="-180" y1="0" x2="10" y2="0">
                        <stop offset="0" stopColor="#b96f3f" stopOpacity="0.75" />
                        <stop offset="0.45" stopColor="#cf8552" stopOpacity="0.3" />
                        <stop offset="1" stopColor="#db9261" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {["url(#values-skin)", "url(#values-skin-shade)"].map((fill) => (
                      <path
                        key={fill}
                        fill={fill}
                        d="M80 1144L40 1158L0 1170C-50 1184 -103 1206 -134 1262C-160 1312 -172 1400 -174 1536H80Z"
                      />
                    ))}
                  </svg>

                  <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,#000_5%)]">
                    <Image
                      src="/images/values/values-portrait.webp"
                      alt="Smiling woman with freckles and glowing skin, cradling her face in her hands"
                      fill
                      sizes="(min-width: 1024px) 42vw, (min-width: 768px) 50vw, 60vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* grades photo + backdrop together, from ivory to the cream of the reference */}
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[#fcf9ff] mix-blend-multiply" />
          </div>

          {/* hairline arc, landing on the oval */}
          <DrawLine
            d={ARC}
            head={ARC_HEAD}
            viewBox="0 0 330 340"
            scrub={false}
            start="top 92%"
            className="absolute left-[calc(50%_+_var(--u)*14.48)] top-[calc(50%_-_var(--u)*41.21)] z-10 hidden h-[calc(var(--u)*17.71)] w-[calc(var(--u)*17.19)] md:block"
          />

          {/* leaf — hangs stem-up inside the right edge */}
          <div
            data-leaf-frame
            aria-hidden
            className="pointer-events-none absolute z-10"
            style={{ left: fromCentre(20.16), top: fromCentre(-19.19), width: u(13.44), height: u(13.44) }}
          >
            <div data-leaf className="relative size-full will-change-transform">
              <div className="relative size-full" style={{ transform: "rotate(105.4deg) scaleY(0.85) rotate(42deg)" }}>
                <Image
                  src="/images/values/deco-leaf.webp"
                  alt=""
                  fill
                  sizes="(min-width: 768px) 16vw, 20vw"
                  className="object-contain"
                  style={{ clipPath: LEAF_OUTLINE }}
                />
              </div>
            </div>
          </div>

          {/* citrus peel — lower left, inside the oval */}
          <div
            data-peel-frame
            aria-hidden
            className="pointer-events-none absolute z-10"
            style={{ left: fromCentre(-31.08), top: fromCentre(7), width: u(15.6), height: u(15.6) }}
          >
            <div data-peel className="relative size-full will-change-transform">
              <div className="relative size-full" style={{ transform: "rotate(23deg)" }}>
                <Image
                  src="/images/values/deco-peel.webp"
                  alt=""
                  fill
                  sizes="(min-width: 768px) 17vw, 20vw"
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ------------------------------ value cards ------------------------------ */}
        <ul
          className={cn(
            "relative z-20 mt-12 grid gap-3 px-page sm:grid-cols-2 md:mt-14",
            "lg:static lg:mt-0 lg:block lg:px-0",
          )}
        >
          {values.map((value, i) => {
            const Icon = icons[value.icon];
            return (
              <li
                key={value.title}
                data-slot
                className={cn("lg:absolute lg:z-20 lg:w-(--cw)", slots[i])}
              >
                <div data-drift className="h-full lg:will-change-transform">
                  <div
                    className={cn(
                      "group/card flex h-full flex-col items-center rounded-[10px] bg-card px-6 pb-9 pt-10 text-center",
                      "transition-[translate,background-color,box-shadow] duration-700 ease-out-expo",
                      "hover:-translate-y-1.5 hover:bg-[#efefef] hover:shadow-[0_30px_60px_-40px_rgba(0,0,0,0.35)]",
                      "lg:px-[max(0.75rem,1.85vw)] lg:pb-[max(1.5rem,2.55vw)] lg:pt-[max(1.75rem,3.31vw)]",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-20 shrink-0 place-items-center rounded-full bg-paper text-ink",
                        "transition-[background-color,color,scale] duration-500 ease-out-expo",
                        "group-hover/card:scale-105 group-hover/card:bg-ink group-hover/card:text-paper",
                        "lg:size-[max(4rem,5.86vw)]",
                      )}
                    >
                      <Icon
                        strokeWidth={0.95}
                        className="size-[36%] transition-transform duration-700 ease-out-expo group-hover/card:-rotate-[8deg]"
                      />
                    </span>
                    <h3
                      className={cn(
                        "mt-6 max-w-[6.5em] text-balance text-[length:1.125rem] font-medium leading-[1.1] text-ink",
                        "lg:mt-[max(1.1rem,1.56vw)] lg:text-[length:clamp(0.9375rem,1.042vw,1.5rem)] lg:leading-[1.05]",
                      )}
                    >
                      {value.title}
                    </h3>
                    <p
                      className={cn(
                        "mt-5 max-w-[19rem] text-pretty text-[length:0.9375rem] font-light leading-[1.3] text-ink",
                        "lg:mt-[max(0.875rem,1.69vw)] lg:max-w-none lg:text-[length:clamp(0.8125rem,0.885vw,1.25rem)] lg:leading-[max(1.13em,0.98rem)]",
                      )}
                    >
                      {unbroken(value.body)}
                    </p>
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
