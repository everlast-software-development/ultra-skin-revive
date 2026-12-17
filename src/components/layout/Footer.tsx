"use client";

import { useRef } from "react";
import Image from "next/image";
import { HIT_AREA, SLIDE_UNDERLINE } from "@/components/contact/linkStyles";
import RoundButton from "@/components/contact/RoundButton";
import SocialLinks, { hasSocials } from "@/components/contact/SocialLinks";
import Logo from "@/components/ui/Logo";
import SmartLink from "@/components/ui/SmartLink";
import { brand, lines, lineHref, navLinks } from "@/lib/data";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/** Muted grey that still passes WCAG AA on white (ink-mute #9a9a9a is only 2.8:1). */
const MUTED = "text-[#767676]";

/** Small print: 14px at 1920, never below 13px. */
const SMALL = "text-[clamp(0.8125rem,0.73vw,1.05rem)] leading-[1.13]";

/** Photo band: how much slower than the page the picture moves (measured: 0.78×). */
const BAND_DRIFT = 0.22;
/** Dark card: how much faster than the page it rises (measured: 1.233×). */
const CARD_LEAD = 0.233;

const columns = [
  { title: "Explore", links: navLinks.map(({ label, href }) => ({ label, href })) },
  { title: "Lines", links: lines.map((l) => ({ label: l.name, href: lineHref(l.slug) })) },
  {
    title: "Contact us",
    links: [
      { label: brand.email, href: `mailto:${brand.email}` },
      ...brand.phones,
      { label: brand.location, href: brand.mapLink },
    ],
  },
];

const isExternal = (href: string) => /^https?:\/\//.test(href);

/* ------------------------------------------------------------------ */
/*  Parts                                                              */
/* ------------------------------------------------------------------ */

/** "Send your question": the dark card that overtakes the photo band. */
function QuestionCard() {
  return (
    <section
      aria-labelledby="question-title"
      className={cn(
        "flex flex-col items-center bg-[#232323] text-center text-paper",
        "px-6 pb-10 pt-14 sm:px-10 sm:pb-12 sm:pt-20",
        "lg:px-[3.33vw] lg:pb-[2.5vw] lg:pt-[4.69vw]",
      )}
    >
      <h2
        id="question-title"
        data-card-item
        className="display text-[clamp(2.4rem,10.5vw,3.75rem)] leading-[0.838] tracking-[0.008em] lg:text-[3.86vw]"
      >
        Send your
        <br />
        <span className="serif-i text-[1.2em] leading-[0.82] tracking-normal">question</span>
      </h2>

      <p
        data-card-item
        className="mt-[clamp(1.1rem,1.82vw,2.75rem)] max-w-[17em] text-balance text-[clamp(0.875rem,0.885vw,1.3rem)] leading-[1.2] text-paper/65 lg:leading-[1.12]"
      >
        Ask us about any product or treatment.
      </p>

      <div data-card-item className="mt-[clamp(2rem,3.4vw,5rem)] w-full max-w-[26rem] lg:max-w-none">
        <a
          href={`mailto:${brand.email}`}
          className={cn(
            "group/mail flex h-[clamp(3rem,3.18vw,4.75rem)] w-full items-center justify-between gap-3 rounded-full border border-paper/50",
            "px-[clamp(1.1rem,1.1vw,1.75rem)] text-[clamp(0.8125rem,0.86vw,1.3rem)] font-medium uppercase text-paper/75",
            "transition-[border-color,background-color,color] duration-500 ease-out-expo",
            "hover:border-paper hover:bg-paper hover:text-ink focus-visible:border-paper focus-visible:text-paper",
          )}
        >
          <span className="min-w-0 truncate">{brand.email}</span>
          {/* envelope, its flap lifts on hover */}
          <svg
            viewBox="0 0 20 14"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.1}
            strokeLinejoin="round"
            aria-hidden
            className="w-[clamp(18px,1.05vw,26px)] shrink-0 overflow-visible"
          >
            <rect x=".6" y=".6" width="18.8" height="12.8" rx="1.4" />
            <path
              d="m1 1.2 9 7 9-7"
              className="origin-top transition-transform duration-500 ease-out-expo group-hover/mail:scale-y-[0.35]"
            />
          </svg>
        </a>
      </div>

      <div data-card-item className="mt-[clamp(2.5rem,3.36vw,5rem)]">
        <RoundButton href="/contact">Write to us</RoundButton>
      </div>

      <hr
        data-card-item
        className="mt-[clamp(2.5rem,5.16vw,7.5rem)] w-full max-w-[26rem] border-paper/45 lg:max-w-none"
      />

      <p data-card-item className={cn("mt-[clamp(1.75rem,3.28vw,4.75rem)] text-paper/60", SMALL)}>
        {brand.location}
      </p>
    </section>
  );
}

function LinkColumns({ className }: { className?: string }) {
  return (
    <nav aria-label="Footer" className={cn("grid grid-cols-[1fr_minmax(calc(50%-0.75rem),max-content)] content-start gap-x-6 gap-y-10 sm:grid-cols-3", className)}>
      {columns.map((col, i) => {
        const last = i === columns.length - 1;
        return (
          <div key={col.title} className={cn(last && "col-span-2 sm:col-span-1")}>
            <h2 className={cn("eyebrow text-[clamp(0.8125rem,0.7vw,1.05rem)] tracking-normal", MUTED)}>{col.title}</h2>
            <ul className="mt-[clamp(1rem,0.82vw,1.25rem)] space-y-[1.4rem] text-[clamp(1rem,0.98vw,1.4rem)] leading-[1.35] lg:mt-[clamp(0.75rem,0.82vw,1.25rem)] lg:space-y-[clamp(0.6rem,0.625vw,0.95rem)]">
              {col.links.map(({ label, href }) => {
                const external = isExternal(href);
                return (
                  <li key={href}>
                    <SmartLink
                      href={href}
                      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                      className={cn("text-ink", HIT_AREA, SLIDE_UNDERLINE)}
                    >
                      {label}
                      {external && <span className="sr-only"> (map, opens in a new tab)</span>}
                    </SmartLink>
                  </li>
                );
              })}
            </ul>
            {last && hasSocials && <SocialLinks className="mt-6 lg:mt-[1.25vw]" />}
          </div>
        );
      })}
    </nav>
  );
}

/** Logo and the two brand lines; links home. */
function Signature({ className }: { className?: string }) {
  return (
    <div className={className}>
      <SmartLink
        href="/"
        aria-label={`${brand.name}, home`}
        className="inline-block transition-opacity duration-300 hover:opacity-70"
      >
        <Logo className="h-[clamp(3.25rem,3.4vw,5rem)]" />
      </SmartLink>
      <p className={cn("mt-4 max-w-[34em] text-pretty leading-[1.35]! lg:mt-[1vw]", SMALL, MUTED)}>
        <span className="text-ink">{brand.tagline}</span>
        <br />
        {brand.statement}
      </p>
    </div>
  );
}

function Legal({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-x-8 gap-y-4", SMALL, className)}>
      <p>© 2026 {brand.name}. All rights reserved.</p>
      <a
        href="#top"
        className={cn(
          "relative underline decoration-1 underline-offset-[3px] transition-colors duration-300 hover:text-ink",
          "before:absolute before:-inset-x-2 before:-inset-y-4 before:content-['']",
          MUTED,
        )}
      >
        Back to top
      </a>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Footer                                                             */
/* ------------------------------------------------------------------ */

/**
 * Site footer:
 * - full-bleed product band that drifts slower than the page,
 * - dark "Send your question" card overlapping the band
 *   (desktop: rises faster than the page, like the reference),
 * - link columns, logo, tagline and legal row.
 *
 * `card={false}` is the calm version for the contact page, which already has
 * the form: no band and no card, only the links under a hairline.
 */
export default function Footer({ card = true }: { card?: boolean }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || !card) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: "(min-width: 1024px)",
          motion: "(prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const c = ctx.conditions;
          if (!c?.motion) return;

          // 1 — photo band: the picture moves at 0.78× page speed. Centred when the
          //     band is, so the layer (see --photo-h) covers it all the way through.
          const band = q<HTMLElement>("[data-band]")[0];
          const drift = () => ((window.innerHeight + band.offsetHeight) * BAND_DRIFT) / 2;
          gsap.fromTo(
            q("[data-band-img]"),
            { y: () => -drift() },
            {
              y: drift,
              ease: "none",
              scrollTrigger: {
                trigger: band,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );

          if (c.desktop) {
            // 2 — desktop: the card is a solid panel that overtakes the page (1.233×)
            //     and lands exactly in its layout position when the page bottoms out
            gsap.fromTo(
              q("[data-card-wrap]"),
              { y: () => el.offsetHeight * CARD_LEAD },
              {
                y: 0,
                ease: "none",
                scrollTrigger: {
                  trigger: el,
                  start: "top bottom",
                  end: "bottom bottom",
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              },
            );
          } else {
            // 3 — stacked layouts have no overtaking card: its contents cascade in instead
            //     (opacity, not autoAlpha: the links stay reachable by keyboard)
            gsap.from(q("[data-card-item]"), {
              y: 28,
              opacity: 0,
              duration: 1.2,
              stagger: 0.09,
              scrollTrigger: { trigger: q("[data-card-wrap]")[0], start: "top 80%", once: true },
            });
          }
        },
      );

      return () => mm.revert();
    },
    { scope: root, dependencies: [card] },
  );

  if (!card)
    return (
      <footer ref={root} className="px-page relative bg-paper text-ink">
        <div
          className={cn(
            "grid gap-y-14 border-t border-line pb-8 pt-12 sm:pt-16",
            "lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-[4vw] lg:gap-y-[5vw] lg:pb-[3.05vw] lg:pt-[4.2vw]",
          )}
        >
          <Signature className="max-lg:order-2" />
          <LinkColumns className="lg:grid-cols-[12.36vw_max(12.36vw,11.25rem)_auto] lg:gap-x-0" />
          <Legal className="max-lg:order-3 lg:col-span-2" />
        </div>
      </footer>
    );

  return (
    <footer
      ref={root}
      className={cn(
        "relative overflow-clip bg-paper text-ink",
        "[--band-h:clamp(22rem,45.85vw,90svh)]",
        // tall enough to cover the band at both ends of its drift
        "[--photo-h:max(calc(var(--band-h)*1.3),calc(var(--band-h)*0.78+22lvh+2.5rem))]",
      )}
    >
      {/* ---------------- photo band ---------------- */}
      <div data-band className="relative h-(--band-h) overflow-hidden bg-[#d9b48f]">
        <div
          data-band-img
          className="absolute inset-x-0 top-[calc((var(--band-h)-var(--photo-h))/2)] h-(--photo-h) will-change-transform"
        >
          <Image
            src="/images/newsletter/newsletter-cushion.webp"
            alt="UltraSkinRevive Nude Skin Glowing Cushion lying open beside its puff and a swatch of foundation, on folds of warm beige cream"
            fill
            sizes="(min-width: 1024px) 110vw, (min-width: 640px) 130vw, 220vw"
            // keeps the compact, not the plain backdrop, in the narrow crop of a phone
            className="object-cover object-[36%_50%]"
          />
        </div>
      </div>

      <div className="px-page relative">
        <div className="grid gap-y-14 sm:gap-y-16 lg:grid-cols-[minmax(0,1fr)_37.09vw] lg:gap-x-[3vw] lg:gap-y-0">
          <div
            data-card-wrap
            className="relative z-10 -mt-16 sm:-mt-24 lg:col-start-2 lg:row-start-1 lg:mt-[calc(var(--band-h)*-0.627)] lg:self-start lg:will-change-transform"
          >
            <QuestionCard />
          </div>
          <LinkColumns className="lg:col-start-1 lg:row-start-1 lg:grid-cols-[12.36vw_max(12.36vw,11.25rem)_auto] lg:gap-x-0 lg:pt-[3.33vw]" />
        </div>

        {/* ---------------- logo + legal ---------------- */}
        <div className="mt-20 pb-8 sm:mt-24 lg:mt-[5.4vw] lg:pb-[3.05vw]">
          <Signature />
          <Legal className="mt-8 lg:mt-[1.65vw]" />
        </div>
      </div>
    </footer>
  );
}
