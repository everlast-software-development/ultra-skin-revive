"use client";

import { useRef } from "react";
import Image from "next/image";
import DrawLine from "@/components/anim/DrawLine";
import SplitReveal from "@/components/anim/SplitReveal";
import { brand } from "@/lib/data";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";
import { HIT_AREA, SLIDE_UNDERLINE } from "./linkStyles";
import SocialLinks, { hasSocials } from "./SocialLinks";

/**
 * The oval is laid out in "u" units measured from its own centre (1u = 1vw on
 * desktop, see `--u` on the section), so the shape, the portrait inside it and
 * the arc scale as one piece on every breakpoint.
 */
const u = (n: number) => `calc(var(--u) * ${n})`;
const fromCentre = (n: number) => `calc(50% + var(--u) * ${n})`;

/** True ellipse leaning towards the headline, along the line of her head and shoulder. */
const OVAL = { width: 27, height: 47, tilt: -21 };
/** Bounding box of the tilted oval. */
const STAGE = { width: 30.4, height: 45 };
/** Portrait frame (1860 × 1920 photo), with room for the parallax above and below. */
const PORTRAIT = { left: -26.2, top: -29.5, width: 56.2, height: 58 };
/** How much slower than the page the portrait moves inside the oval. */
const PORTRAIT_LAG = 0.12;

/** Hairline that runs along the lower left of the oval, a little outside it, and points at the form. Units: u / 10. */
const ARC = "M-162.5 5.1A157 257 -21 0 0 -80.9 168.7";
const ARC_HEAD = "M-80.9 162.2L-80.9 168.7L-87.3 167.6";

const rows: { label: string; links: { label: string; href: string }[] }[] = [
  { label: "Email", links: [{ label: brand.email, href: `mailto:${brand.email}` }] },
  { label: "Phones", links: brand.phones },
  { label: "Address", links: [{ label: brand.location, href: "#map" }] },
];

const ROW = "relative grid gap-x-6 gap-y-3 py-6 sm:grid-cols-[9rem_1fr] lg:grid-cols-[9.4vw_1fr] lg:gap-x-0";
const LABEL = "eyebrow text-[clamp(0.8125rem,0.73vw,1.05rem)] tracking-normal text-ink-soft";

/** The line above a row; it draws itself before the row rises. */
const Rule = () => <span data-rule aria-hidden className="absolute inset-x-0 top-0 h-px origin-left bg-ink/20" />;

/**
 * Opening of the contact page: giant title with an italic line running onto a
 * leaning oval portrait, and the contact details as big links between hairlines.
 */
export default function Opening() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section || prefersReducedMotion()) return;
      const one = (sel: string) => section.querySelector<HTMLElement>(sel);

      /* ---- on load: the oval opens from its centre while the portrait settles ---- */
      gsap.fromTo(
        one("[data-oval]"),
        { clipPath: "ellipse(0% 0% at 50% 62%)" },
        {
          clipPath: "ellipse(50.5% 50.5% at 50% 50%)",
          duration: 1.7,
          delay: 0.15,
          ease: "reviveInOut",
          clearProps: "clipPath",
        },
      );
      gsap.fromTo(one("[data-portrait-zoom]"), { scale: 1.22 }, { scale: 1, duration: 2.4, delay: 0.15 });

      /* ---- details: each hairline draws, then its row rises (opacity, not autoAlpha: the links
         must stay reachable by keyboard before they have been scrolled to) ---- */
      gsap.utils.toArray<HTMLElement>("[data-row]", section).forEach((row, i) => {
        gsap
          .timeline({
            delay: i * 0.1,
            scrollTrigger: { trigger: row, start: "top 98%", toggleActions: "play none none none" },
          })
          .from(row.querySelector("[data-rule]"), { scaleX: 0, duration: 1.4, ease: "reviveInOut" }, 0.3)
          .from(row.querySelectorAll("[data-cell]"), { y: 26, opacity: 0, duration: 1.2, stagger: 0.06 }, 0.65);
      });

      /* ---- scroll: the portrait lags behind its frame ---- */
      const stage = one("[data-stage]");
      if (!stage) return;
      const reach = () => (PORTRAIT_LAG * (window.innerHeight + stage.offsetHeight)) / 2;
      gsap.fromTo(
        one("[data-portrait]"),
        { y: () => -reach() },
        {
          y: reach,
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="contact-title"
      className={cn(
        "px-page relative overflow-x-clip pt-[clamp(6.5rem,24vw,9rem)] lg:pt-[8.9vw]",
        "[--u:1.92vw] sm:[--u:1.5vw] lg:[--u:1vw]",
      )}
    >
      {/* ------------------------------ title ------------------------------ */}
      <h1 id="contact-title" className="relative z-10 text-ink">
        <SplitReveal
          as="span"
          trigger="load"
          by="chars"
          delay={0.1}
          stagger={0.035}
          duration={1.4}
          className="display -ml-[0.045em] flow-root whitespace-nowrap text-[18.4vw] leading-[0.8] tracking-[-0.02em] sm:text-[17vw] lg:text-[11.9vw]"
        >
          Contact
        </SplitReveal>{" "}
        <SplitReveal
          as="span"
          trigger="load"
          delay={0.5}
          duration={1.4}
          className="serif-i ml-[4.5vw] mt-[0.06em] flow-root whitespace-nowrap text-[11.9vw] leading-[0.95] sm:ml-[14vw] sm:text-[10.5vw] lg:ml-[11.6vw] lg:text-[7.1vw]"
        >
          Send your question
        </SplitReveal>
      </h1>

      {/* ------------------------------ oval portrait ------------------------------ */}
      <div
        data-stage
        className={cn(
          "relative mx-auto mt-[-3vw] translate-x-[8vw] sm:mt-[-4vw] sm:translate-x-[14vw]",
          "lg:absolute lg:left-[77.4vw] lg:top-[28.4vw] lg:m-0 lg:-translate-x-1/2 lg:-translate-y-1/2",
        )}
        style={{ width: u(STAGE.width), height: u(STAGE.height) }}
      >
        <div
          data-oval
          className="absolute overflow-hidden rounded-[50%] bg-[#e3dacb]"
          style={{
            left: fromCentre(-OVAL.width / 2),
            top: fromCentre(-OVAL.height / 2),
            width: u(OVAL.width),
            height: u(OVAL.height),
            rotate: `${OVAL.tilt}deg`,
          }}
        >
          {/* counter-rotated so she stays upright */}
          <div className="absolute left-1/2 top-1/2 size-0" style={{ rotate: `${-OVAL.tilt}deg` }}>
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
              <div data-portrait-zoom className="relative size-full origin-[40%_45%]">
                <Image
                  src="/images/contact/contact-laughing.webp"
                  alt="Laughing woman with eyes closed and a swipe of cream on her cheek"
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 57vw, (min-width: 640px) 85vw, 108vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        <DrawLine
          d={ARC}
          head={ARC_HEAD}
          viewBox="-180 -240 360 480"
          scrub={false}
          start="top 98%"
          duration={1.9}
          className="absolute left-[calc(50%_-_var(--u)*18)] top-[calc(50%_-_var(--u)*24)] h-[calc(var(--u)*48)] w-[calc(var(--u)*36)]"
        />
      </div>

      {/* ------------------------------ contact details ------------------------------ */}
      <dl className="relative z-10 mt-12 sm:mt-16 lg:mt-[5.1vw] lg:w-[46vw]">
        {rows.map(({ label, links }) => (
          <div key={label} data-row className={cn(ROW, "sm:items-baseline lg:py-[1.55vw]")}>
            <Rule />
            <dt data-cell className={LABEL}>
              {label}
            </dt>
            {links.map((link) => (
              <dd
                key={link.href}
                data-cell
                className="title text-[clamp(1.375rem,6.1vw,1.75rem)] sm:col-start-2 sm:text-[2rem] lg:text-[2.05vw]"
              >
                <a href={link.href} className={cn(HIT_AREA, SLIDE_UNDERLINE)}>
                  {link.label}
                </a>
              </dd>
            ))}
          </div>
        ))}
        {hasSocials && (
          <div data-row className={cn(ROW, "sm:items-center lg:py-[1.2vw]")}>
            <Rule />
            <dt data-cell className={LABEL}>
              Social
            </dt>
            <dd data-cell>
              <SocialLinks />
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}
