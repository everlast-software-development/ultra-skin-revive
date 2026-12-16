"use client";

import { useRef } from "react";
import Image from "next/image";
import DrawLine from "@/components/anim/DrawLine";
import ImageReveal from "@/components/anim/ImageReveal";
import Reveal from "@/components/anim/Reveal";
import SplitReveal from "@/components/anim/SplitReveal";
import CircleLink from "@/components/ui/CircleLink";
import Tag from "@/components/ui/Tag";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/*
 * Geometry measured on the 1920-wide reference (19.2px = 1vw), from the top of
 * the section: photo 89/246 · 273×356, tag 698, heading 752, text 894, and the
 * same 246px of air above the photo and below the text.
 */

/* Hairline arc: comes in from the left edge, passes BEHIND the photo's top edge
   and ends in a tiny arrowhead. Fitted on the reference, in px from the
   section's top-left corner. */
const ARC_PATH = "M0 163C123.4 259.6 352.3 292.3 465.5 213.4";
const ARC_HEAD = "M460.4 212.6 465.8 213.2 464.4 218.4";

/* The product photo (1024 units wide). Its lilac sheet really does curve down
   to the right; SHEET follows that edge and continues it over a crest to the
   left, so everything above the sheet is cut away and the panel's own sand
   becomes the wall behind it: one picture instead of a photo under a colour. */
const CREST = "M0 224C80 186 180 160 300 160C520 160 700 198 868 338";
const EDGE = `${CREST}C920 381 970 412 1024 441`;
const SHEET = `${EDGE}V1024H0Z`;
const sheetMask = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1024 1024'><path d='${SHEET}'/></svg>`,
)}")`;

/* SplitText wraps each line in a padded mask whose negative margins collapse
   between lines and loosen the leading: keep the line pitch exact here. */
const exactLeading =
  "[&_.split-line-mask]:top-[-0.16em]! [&_.split-line-mask]:m-[0_-0.18em_-0.38em]!";

const bodyText = "text-[clamp(0.8125rem,0.865vw,1.3rem)] leading-[1.16] text-ink-soft";

/**
 * Split offer band: on the left, the "Quality" promise with a small dropper
 * photo in front of a hand-drawn arc; on the right, a sand panel announcing the
 * seasonal offer above a product still life that belongs to the same wall.
 */
export default function Offer() {
  const panel = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = panel.current;
      if (!el || prefersReducedMotion()) return;
      const still = el.querySelector<HTMLElement>("[data-still]");
      if (!still) return;

      // The still life lags 19% behind the page, as in the reference. `rest` is
      // the scroll offset where it sits at y = 0: the panel's top reaching the
      // top of the screen or, when the screen is taller than the panel, the
      // moment its bottom edge shows (so the photo never uncovers it).
      const tall = () => window.innerHeight > el.offsetHeight;
      const lag = () => (tall() ? 0.1 : 0.19);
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
      id="offers"
      aria-labelledby="offers-heading"
      className="relative grid overflow-hidden bg-paper text-ink md:grid-cols-2"
    >
      {/* ---------------------------------------------------------------- */}
      {/* Left — quality promise                                            */}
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
          src="/images/offer/offer-dropper.webp"
          alt="Glass pipette releasing a drop of golden serum above the neck of an amber bottle"
          sizes="(min-width: 768px) 26vw, 100vw"
          from="bottom"
          start="top 98%"
          className="z-[1] aspect-[273/356] w-[min(58vw,17rem)] bg-[#f6cfb0] md:w-[14.22vw]"
          imgClassName="origin-[56%_4%] scale-[1.72]"
        />

        <Reveal className="mt-[clamp(2.5rem,5vw,8rem)] flex" y={20} start="top 96%">
          <Tag className="h-[clamp(1.35rem,1.5625vw,2.4rem)]! w-[clamp(5.5rem,6.25vw,10rem)] px-0! text-[clamp(0.6875rem,0.7vw,1.05rem)]! [--tw-border-style:solid] border-ink/15!">
            Quality
          </Tag>
        </Reveal>

        <SplitReveal
          as="h2"
          id="quality-heading"
          start="top 92%"
          className={`title mt-[clamp(0.8rem,0.81vw,1.3rem)] max-w-[11.6em] text-[clamp(1.6rem,6.4vw,2.2rem)] leading-[1.048] tracking-[-0.01em] md:text-[clamp(1.35rem,2.1875vw,3.5rem)] ${exactLeading}`}
        >
          Only proven ingredients, quality over quantity — always.
        </SplitReveal>

        <Reveal className="mt-[clamp(0.8rem,0.8vw,1.25rem)]" y={20} delay={0.1} start="top 98%">
          <p className={`max-w-[28em] ${bodyText}`}>
            It&rsquo;s about what we leave out, too. Squeaky-clean formulas made without 1,800+
            questionable ingredients.
          </p>
        </Reveal>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Right — seasonal offer                                            */}
      {/* ---------------------------------------------------------------- */}
      <div
        ref={panel}
        className="relative overflow-hidden bg-[linear-gradient(100deg,#eee2d8_0%,#e6dbcf_55%,#d9cdc0_100%)] px-page pb-[86vw] pt-16 md:pb-0 md:pl-[3.62vw] md:pr-0 md:pt-[3.885vw]"
      >
        <div className="relative z-[1]">
          <SplitReveal
            as="h2"
            id="offers-heading"
            start="top 92%"
            className={`display text-[clamp(2.4rem,11vw,3.75rem)] leading-[0.878] tracking-normal md:text-[3.855vw] ${exactLeading}`}
          >
            Seasonal
            <br />
            Offers <span className="serif-i text-[1.12em] leading-[0.6]">await</span>
          </SplitReveal>
          <Reveal className="mt-[clamp(0.85rem,0.875vw,1.4rem)]" y={16} delay={0.1} start="top 96%">
            <p className={`max-w-[24rem] text-pretty md:max-w-[29vw] lg:max-w-none ${bodyText}`}>
              Pick any two products and get a travel-size cleanser free.
              <br className="hidden lg:inline" /> Only while the season lasts.
            </p>
          </Reveal>

          <Reveal
            className="mt-7 flex md:absolute md:right-[4.17vw] md:top-[4.24vw] md:mt-0"
            y={20}
            delay={0.15}
            start="top 96%"
          >
            <CircleLink href="#shop" layout="stack">
              Shop now
            </CircleLink>
          </Reveal>
        </div>

        {/* Still life: square, as wide as the panel, a little of it below the fold */}
        <div data-still className="absolute inset-x-0 bottom-[-1.82vw] aspect-square will-change-transform">
          {/* the sheet's shadow on the wall */}
          <svg viewBox="0 0 1024 1024" aria-hidden className="absolute inset-0 size-full overflow-visible">
            <defs>
              <linearGradient id="offer-shade" x1="0" x2="1" y1="0" y2="0.5">
                <stop offset="0" stopColor="#bfc0c1" />
                <stop offset="1" stopColor="#c6c8ca" stopOpacity="0.75" />
              </linearGradient>
              <filter id="offer-soft" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="4" />
              </filter>
            </defs>
            <path
              d="M500 168C680 206 880 280 1070 368V480L800 330Z"
              fill="url(#offer-shade)"
              filter="url(#offer-soft)"
            />
          </svg>

          <div
            className="absolute inset-0"
            style={{ maskImage: sheetMask, WebkitMaskImage: sheetMask, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
          >
            <Image
              src="/images/offer/offer-product.webp"
              alt="Amber jar of Ultra cream on white stone plinths beside a lilac box, under a lilac sheet that curves against a sand wall"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover [filter:saturate(1.3)_brightness(1.12)]"
            />
            {/* the wall's warm light falls on the photo too */}
            <div aria-hidden className="absolute inset-0 bg-[#f7e6da] mix-blend-multiply" />
          </div>

          {/* lit rim: strong on the crest we added, then handing over to the photo's own */}
          <svg viewBox="0 0 1024 1024" aria-hidden className="absolute inset-0 size-full">
            <defs>
              <linearGradient id="offer-rim">
                <stop offset="0.55" stopColor="#eadcf0" stopOpacity="0.8" />
                <stop offset="0.9" stopColor="#d9c4df" stopOpacity="0.35" />
              </linearGradient>
            </defs>
            <path d={EDGE} fill="none" stroke="url(#offer-rim)" strokeWidth="3" />
          </svg>
        </div>
      </div>
    </section>
  );
}
