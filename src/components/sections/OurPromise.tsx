"use client";

import { useRef } from "react";
import Image from "next/image";
import DrawLine from "@/components/anim/DrawLine";
import ImageReveal from "@/components/anim/ImageReveal";
import Reveal from "@/components/anim/Reveal";
import SplitReveal from "@/components/anim/SplitReveal";
import CircleLink from "@/components/ui/CircleLink";
import Tag from "@/components/ui/Tag";
import { promise } from "@/lib/data";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/*
 * Geometry measured on the 1920-wide reference (19.2px = 1vw), from the top of
 * the section: photo 89/246 · 273×356, tag 698, heading 752, and the same 246px
 * of air above the photo and below the text.
 */

/* Hairline arc: comes in from the left edge, passes BEHIND the photo's top edge
   and ends in a tiny arrowhead. Fitted on the reference, in px from the
   section's top-left corner. */
const ARC_PATH = "M0 163C123.4 259.6 352.3 292.3 465.5 213.4";
const ARC_HEAD = "M460.4 212.6 465.8 213.2 464.4 218.4";

/* SplitText wraps each line in a padded mask whose negative margins collapse
   between lines and loosen the leading: keep the line pitch exact here. */
const exactLeading =
  "[&_.split-line-mask]:top-[-0.16em]! [&_.split-line-mask]:m-[0_-0.18em_-0.38em]!";

const bodyText = "text-[0.9375rem] leading-[1.35] md:text-[clamp(0.875rem,0.94vw,1.4rem)]";

/* The promise, word for word: its first sentence is the headline (ending in the
   italic serif), the second one the text below it. */
const [pledge, detail] = promise.body.split(/(?<=\.)\s+/);
const ACCENT = "without excess.";
const pledgeStart = pledge.endsWith(ACCENT) ? pledge.slice(0, -ACCENT.length) : null;

/**
 * Split band: on the left, the brand's promise with a small product photo in
 * front of a hand-drawn arc; on the right, "Affordable excellence" above a still
 * life whose own backdrop is the colour of the panel, so both are one picture.
 */
export default function OurPromise() {
  const panel = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = panel.current;
      if (!el || prefersReducedMotion()) return;
      const still = el.querySelector<HTMLElement>("[data-still]");
      if (!still) return;

      // The still life lags behind the page, as in the reference. `rest` is the
      // scroll offset where it sits at y = 0: the panel's top reaching the top
      // of the screen or, when the screen is taller than the panel, the moment
      // its bottom edge shows (so the photo never uncovers it).
      const tall = () => window.innerHeight > el.offsetHeight;
      const lag = () => (tall() ? 0.1 : 0.15);
      const rest = () => (tall() ? el.offsetHeight - window.innerHeight : 0);
      gsap.fromTo(
        still,
        { y: () => lag() * (-window.innerHeight - rest()) },
        {
          y: () => lag() * (el.offsetHeight - rest()),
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
    },
    { scope: panel },
  );

  return (
    <section
      id="promise"
      aria-labelledby="promise-heading"
      className="relative grid overflow-hidden bg-paper text-ink md:grid-cols-2"
    >
      {/* ---------------------------------------------------------------- */}
      {/* Left — our promise                                                */}
      {/* ---------------------------------------------------------------- */}
      <div className="relative px-page py-[clamp(5rem,12.8vw,20rem)]">
        <DrawLine
          d={ARC_PATH}
          head={ARC_HEAD}
          viewBox="0 0 480 300"
          start="top 95%"
          end="top 62%"
          className="absolute left-0 top-0 hidden h-[15.625vw] w-[25vw] md:block"
        />

        <ImageReveal
          src="/images/promise/peeling-dropper.webp"
          alt="UltraSkinRevive Premium Peeling Solution: a clear dropper bottle beside a sweep of gel, on warm beige"
          sizes="(min-width: 768px) 15vw, 60vw"
          from="bottom"
          start="top 98%"
          className="z-[1] aspect-[273/356] w-[min(58vw,17rem)] bg-[#e8d6bd] md:w-[14.22vw]"
        />

        <Reveal className="mt-[clamp(2.5rem,4.6vw,7.5rem)] flex" y={20} start="top 96%">
          <Tag className="h-[clamp(1.35rem,1.5625vw,2.4rem)]! w-[clamp(6.5rem,7.6vw,12rem)] px-0! text-[clamp(0.75rem,0.7vw,1.05rem)]! [--tw-border-style:solid] border-ink/15!">
            {promise.title}
          </Tag>
        </Reveal>

        <SplitReveal
          as="h2"
          id="promise-heading"
          start="top 92%"
          className={`title mt-[clamp(0.9rem,0.95vw,1.5rem)] text-[clamp(1.6rem,6.6vw,2.2rem)] leading-[1.08] tracking-[-0.015em] md:max-w-[17.4em] md:text-[clamp(1.35rem,2.1875vw,3.5rem)] ${exactLeading}`}
        >
          {pledgeStart === null ? (
            pledge
          ) : (
            <>
              {pledgeStart}
              <span className="serif-i text-[1.1em] leading-none">{ACCENT}</span>
            </>
          )}
        </SplitReveal>

        {detail && (
          <Reveal className="mt-[clamp(1rem,1.15vw,1.8rem)]" y={20} delay={0.1} start="top 98%">
            <p className={`max-w-[31em] text-pretty text-[#5c5c5c] ${bodyText}`}>{detail}</p>
          </Reveal>
        )}
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Right — affordable excellence                                     */}
      {/* ---------------------------------------------------------------- */}
      <div
        ref={panel}
        className="relative overflow-hidden bg-[#ddcdbb] px-page pb-[78vw] pt-16 md:pb-0 md:pl-[3.62vw] md:pr-0 md:pt-[3.885vw]"
      >
        {/* Still life: the product photo with its backdrop carried on upwards until
            it is the panel's own colour. As wide as the panel, a little below the fold. */}
        <div data-still className="absolute inset-x-0 bottom-[-6vw] aspect-[3/4] will-change-transform">
          <Image
            src="/images/promise/nightrepair-tall.webp"
            alt="White-lidded jar of UltraSkinRevive NightRepair Cream in soft daylight, between beige silk and ivory fur"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>

        <div className="relative z-[1]">
          {/* keeps the folds of the silk quiet behind the words, at any width */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-[50vw] -top-[10vw] h-[calc(128%+10vw)] lg:h-[calc(165%+10vw)] bg-[linear-gradient(180deg,#ddcdbb_64%,rgb(221_205_187/0.84)_78%,rgb(221_205_187/0.4)_90%,transparent)] lg:bg-[linear-gradient(180deg,#ddcdbb_57%,rgb(221_205_187/0.84)_70%,rgb(221_205_187/0.4)_85%,transparent)]"
          />
          <div className="relative">
            <h2>
              <SplitReveal
                as="span"
                start="top 92%"
                className={`display block text-[clamp(2.6rem,12.4vw,4.25rem)] leading-[0.9] tracking-normal md:text-[4.3vw] ${exactLeading}`}
              >
                Affordable
                <br />
                <span className="serif-i text-[1.16em] leading-[0.86]">excellence</span>
              </SplitReveal>{" "}
              <SplitReveal
                as="span"
                delay={0.12}
                start="top 94%"
                className={`title mt-[clamp(1rem,1.15vw,1.8rem)] block text-[clamp(1.15rem,1.5vw,2.4rem)] leading-[1.12] tracking-[-0.01em] ${exactLeading}`}
              >
                in skincare &amp; aesthetic treatments.
              </SplitReveal>
            </h2>
            <Reveal className="mt-[clamp(0.6rem,0.62vw,1rem)]" y={16} delay={0.15} start="top 96%">
              <p className={`max-w-[22rem] text-pretty text-ink md:max-w-[26em] ${bodyText}`}>
                Ultra Skin Revive delivers high-quality aesthetic solutions at accessible prices.
              </p>
            </Reveal>
          </div>

          <Reveal
            className="mt-7 flex md:mt-5 lg:absolute lg:right-[4.17vw] lg:top-[0.36vw] lg:mt-0"
            y={20}
            delay={0.15}
            start="top 96%"
          >
            <CircleLink
              href="/#lines"
              layout="stack"
              className="max-lg:flex-row"
              labelClassName="lg:text-center"
            >
              Explore our&nbsp;lines
            </CircleLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
