"use client";

import { useRef, type SVGProps } from "react";
import Image from "next/image";
import SplitReveal from "@/components/anim/SplitReveal";
import CircleLink from "@/components/ui/CircleLink";
import Tag from "@/components/ui/Tag";
import { about } from "@/lib/data";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/*
 * Desktop geometry, from the 1920-wide reference and kept in vw so the
 * composition scales 1:1 (19.2px = 1vw). Everything absolutely placed is
 * measured from the top of the <h2>:
 *   giant type   207px (10.8vw), one line = 176px (.85em)
 *   line starts  321 · 155 · 794 · 798 px (ink); line 1 ends on the page margin
 *   section      246px above the type
 *
 * On phones the first line is exactly as wide as the page: it is 7.29em of ink,
 * so its size is the content width divided by that (plus a hair of slack).
 */

type Line = {
  text: string;
  className: string;
  serif?: boolean;
};

/* The pl-* values are the ink edges minus each glyph's side bearing. */
const lines: Line[] = [
  { text: "Personalized", className: "md:pl-[15.85vw]" },
  { text: "Care.", className: "md:pl-[7.75vw]" },
  { text: "Visible", className: "pl-[17vw] md:mt-[0.015em] md:pl-[39.65vw]", serif: true },
  { text: "Results.", className: "pl-[33vw] md:mt-[0.015em] md:pl-[40.7vw]" },
];

/** Droplet that closes with a tick: safe, gentle care. */
function DropCheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 26 24" fill="none" stroke="currentColor" aria-hidden {...props}>
      <path d="M16.4 6.1C15.1 4.1 13.6 2.4 12.4 1.3 8.6 4.7 4.4 10 4.4 14.5a8 8 0 0 0 16 .4c.1-1.1-.1-2.2-.4-3.3" />
      <path d="m8.6 12.2 3.8 3.8 8.6-8.8" />
    </svg>
  );
}

/** Two flasks: the professional solutions. */
function FlasksIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 26 24" fill="none" stroke="currentColor" aria-hidden {...props}>
      <path d="M12.6 1.5h5.2M13.6 1.5v7.6L7.4 19.4a2 2 0 0 0 1.7 3.1h12.4a2 2 0 0 0 1.7-3.1L16.9 9.1V1.5" />
      <path d="M10 16.4h10.8" />
      <path d="M4 4.6h4.4M4.9 4.6V10A6.6 6.6 0 0 0 5 22.3M7.5 4.6V10c.8.3 1.5.7 2.1 1.3" />
      <path d="M1 15.6h4.6" />
    </svg>
  );
}

/* The About text, word for word: the first paragraph is set large, with one
   phrase in the italic serif; the second becomes two notes, one per sentence. */
const [lead, rest] = about.paragraphs;
const ACCENT = "effective, safe, and accessible";
const [beforeAccent, afterAccent] = lead.split(ACCENT);
const icons = [DropCheckIcon, FlasksIcon];
const notes = rest.split(/(?<=\.)\s+/).map((text, i) => ({ text, Icon: icons[i % icons.length] }));

/** id of the SVG filter that turns the smear photo's white backdrop transparent */
const KNOCKOUT_ID = "about-smear-knockout";

/**
 * "PERSONALIZED CARE. VISIBLE RESULTS." — giant staggered type on mist grey with
 * two cosmetic smears that travel up faster than the page (the beige one
 * passes in front of the last line), and the About text on the right.
 */
export default function About() {
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const text = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      const h2 = heading.current;
      const copy = text.current;
      if (!el || !h2 || !copy) return;

      // the heading starts hidden (.split-hide) to avoid a flash before GSAP
      gsap.set(h2, { autoAlpha: 1 });
      if (prefersReducedMotion()) return;

      const all = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = el): T[] =>
        Array.from(scope.querySelectorAll<T>(sel));

      // 1 — each line rises into place as soon as it scrolls in
      all("[data-line]").forEach((line) => {
        gsap.from(line, {
          yPercent: 125,
          duration: 1.1,
          ease: "revive",
          scrollTrigger: { trigger: line.parentElement, start: "top 99%" },
        });
      });

      // 2 — tag + "Get in touch" fade up with their line
      all("[data-about-fade]").forEach((item) => {
        gsap.from(item, {
          autoAlpha: 0,
          y: 24,
          duration: 1,
          delay: 0.1,
          ease: "revive",
          scrollTrigger: { trigger: item, start: "top 98%" },
        });
      });

      // 3 — smears: a constant extra 43% of the scroll speed. At rest (y = 0)
      //     when the section has been scrolled by 12.7vw, the reference frame
      //     the positions below were measured on.
      const desktop = () => window.innerWidth >= 768;
      const rate = () => (desktop() ? 0.43 : 0.16);
      const rest = () => window.innerWidth * (desktop() ? 0.127 : 0);
      gsap.fromTo(
        all("[data-drift]"),
        { y: () => rate() * (window.innerHeight + rest()) },
        {
          y: () => -rate() * (el.offsetHeight - rest()),
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );

      // 4 — the hairline draws across, then the notes rise and their thin icons
      //     draw themselves
      gsap.from(all("[data-rule]", copy), {
        scaleX: 0,
        duration: 1.4,
        ease: "reviveInOut",
        scrollTrigger: { trigger: "[data-rule]", start: "top 97%" },
      });
      all("[data-note]", copy).forEach((note, i) => {
        const scrollTrigger = { trigger: note, start: "top 97%" };
        const delay = 0.12 * i;
        gsap.from(note, { y: 30, autoAlpha: 0, duration: 1, delay, ease: "revive", scrollTrigger });
        gsap.fromTo(
          all<SVGElement>("[data-note-icon] > *", note),
          { drawSVG: "0%" },
          {
            drawSVG: "100%",
            duration: 1.4,
            delay: delay + 0.15,
            stagger: 0.1,
            ease: "reviveInOut",
            scrollTrigger: { ...scrollTrigger },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-hidden bg-mist pb-[clamp(6rem,16vw,26rem)] pt-[clamp(5.5rem,12.84vw,20rem)] text-ink"
    >
      {/* Luminance knockout: white → transparent, colour → opaque (alpha is
          scaled by the source alpha so empty pixels stay empty), then a little
          contrast for the glossy look. The smears are shot on pure white; this
          lets the beige one sit IN FRONT of the type and hide it, which
          mix-blend-multiply cannot do. Kept out of layout, not display:none
          (Firefox drops filters defined inside display:none SVGs). */}
      <svg aria-hidden focusable="false" className="pointer-events-none absolute size-0 overflow-hidden">
        <defs>
          <filter id={KNOCKOUT_ID} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -3.6 -3.6 -3.6 10.5 0"
            />
          </filter>
        </defs>
      </svg>

      {/* ---------------------------------------------------------------- */}
      {/* Stage: heading + its satellites (origin = top of the <h2> on md)  */}
      {/* ---------------------------------------------------------------- */}
      <div className="relative">
        {/* About tag — left of line 1 (desktop) */}
        <div
          data-about-fade
          className="relative z-[3] mb-6 flex px-page md:absolute md:left-(--page-x) md:top-[4.7vw] md:mb-0 md:px-0"
        >
          <Tag className="h-[clamp(1.35rem,1.61vw,2.5rem)]! w-22 px-0! md:w-[8.2vw] text-[clamp(0.75rem,0.7vw,1.05rem)]! text-ink-soft">
            About
          </Tag>
        </div>

        {/* Coral smear — behind the type */}
        <div
          aria-hidden
          className="pointer-events-none absolute right-[1%] top-[2%] w-[34vw] md:left-[21.9vw] md:right-auto md:top-[21.8vw] md:w-[19.27vw] xl:left-[19.14vw]"
        >
          <div data-drift className="will-change-transform">
            <div className="relative aspect-[2/3] -rotate-[6deg]">
              <Image
                src="/images/ethos/smear-coral.webp"
                alt=""
                fill
                sizes="(min-width: 768px) 20vw, 34vw"
                className="object-contain"
                style={{ filter: `url(#${KNOCKOUT_ID}) contrast(1.14) saturate(0.88) brightness(0.96)` }}
              />
            </div>
          </div>
        </div>

        <h2
          ref={heading}
          id="about-heading"
          className="split-hide display relative z-[1] ml-[-0.07em] px-page text-[calc((100vw-2*var(--page-x))/7.42)] leading-[0.94] tracking-[0.008em] md:ml-0 md:px-0 md:text-[10.8vw] md:leading-[0.85]"
        >
          {lines.map((line) => (
            <span key={line.text} className={cn("block", line.className)}>
              {/* Reveal mask. A clip-path with negative insets leaves room for
                  the italic overhang and the round letters, and unlike padding
                  it cannot change the line pitch. */}
              <span className="block [clip-path:inset(-0.1em_-0.3em_-0.14em)]">
                <span
                  data-line
                  className={cn(
                    "block will-change-transform",
                    line.serif && "serif-i text-[1.04em] uppercase! leading-[0.9] md:leading-[0.817]",
                  )}
                >
                  {line.text}
                </span>
              </span>
            </span>
          ))}
        </h2>

        {/* Beige smear — larger, crosses IN FRONT of "RESULTS." on desktop,
            tucked behind the type on mobile */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-[-6%] top-[46%] z-0 w-[38vw] md:left-[27.2vw] md:top-[39.6vw] lg:left-[29.43vw] md:z-[2] md:w-[24.17vw]"
        >
          <div data-drift className="will-change-transform">
            <div className="relative aspect-[2/3]">
              <Image
                src="/images/ethos/smear-beige.webp"
                alt=""
                fill
                sizes="(min-width: 768px) 25vw, 38vw"
                className="object-contain"
                style={{ filter: `url(#${KNOCKOUT_ID}) contrast(1.1) saturate(0.9)` }}
              />
            </div>
          </div>
        </div>

        {/* "Get in touch" — centred on line 3 (desktop), under the R of line 4 on phones */}
        <div
          data-about-fade
          className="relative z-[3] mt-9 flex pl-[calc(33vw+var(--page-x))] md:absolute md:left-(--page-x) md:top-[21vw] md:mt-0 md:pl-0 lg:left-[8.1vw]"
        >
          <CircleLink href="/contact" labelClassName="w-min">
            Get&nbsp;in touch
          </CircleLink>
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* The About text                                                    */}
      {/* ---------------------------------------------------------------- */}
      <div
        ref={text}
        className="relative z-[3] mt-14 px-page md:ml-[53vw] md:mt-[5.2vw] md:pl-0 lg:ml-[56.5vw]"
      >
        <SplitReveal
          as="p"
          start="top 94%"
          className={cn(
            "title text-pretty text-[clamp(1.375rem,1.85vw,2.9rem)] leading-[1.2] tracking-[-0.012em] text-ink",
            // SplitText's padded line masks would otherwise loosen the leading
            "[&_.split-line-mask]:top-[-0.16em]! [&_.split-line-mask]:m-[0_-0.18em_-0.38em]!",
          )}
        >
          {afterAccent === undefined ? (
            lead
          ) : (
            <>
              {beforeAccent}
              <span className="serif-i text-[1.1em] leading-none">{ACCENT}</span>
              {afterAccent}
            </>
          )}
        </SplitReveal>

        <span
          data-rule
          aria-hidden
          className="mt-[clamp(1.75rem,2.35vw,3.5rem)] block h-px origin-left bg-ink/15"
        />

        <ul className="mt-[clamp(1.5rem,1.75vw,2.75rem)] grid gap-7 lg:grid-cols-2 lg:gap-[2.2vw]">
          {notes.map(({ text: note, Icon }) => (
            <li key={note} data-note className="flex gap-4 lg:block">
              <Icon
                data-note-icon
                strokeWidth={1.1}
                className="h-[clamp(1.5rem,1.65vw,2.5rem)] w-auto shrink-0"
              />
              <p className="max-w-[26rem] text-pretty text-[0.9375rem] leading-[1.35] text-[#5c5c5c] lg:mt-[clamp(0.75rem,0.85vw,1.35rem)] lg:max-w-none lg:text-[clamp(0.875rem,1vw,1.55rem)]">
                {note}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
