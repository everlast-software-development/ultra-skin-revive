"use client";

import { useRef } from "react";
import Image from "next/image";
import SplitReveal from "@/components/anim/SplitReveal";
import PillButton from "@/components/ui/PillButton";
import { aboutHero } from "@/lib/about";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/**
 * Opening of the About page: a full-bleed still life under a soft shade, the
 * brand name in grotesk and italic serif, one line of intro and the long white
 * pill at the foot of the screen. The photo settles from a slight zoom on load
 * and lags behind the page as it scrolls away.
 */
export default function AboutHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section || prefersReducedMotion()) return;
      const one = (sel: string) => section.querySelector<HTMLElement>(sel);

      gsap.fromTo(one("[data-hero-zoom]"), { scale: 1.16 }, { scale: 1, duration: 2.6, ease: "revive" });
      gsap.fromTo(
        section.querySelectorAll("[data-hero-fade]"),
        { y: 24, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 1.3, stagger: 0.12, delay: 0.75 },
      );

      // the photo drifts down at a third of the scroll speed while the hero leaves
      gsap.to(one("[data-hero-drift]"), {
        yPercent: 18,
        ease: "none",
        scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="about-title"
      className="relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden bg-night text-paper"
    >
      {/* ------------------------------------------------------------ photo */}
      <div data-hero-drift className="absolute inset-0 will-change-transform">
        <div data-hero-zoom className="absolute inset-0 motion-safe:[.js_&]:[transform:scale(1.16)]">
          <Image
            src={aboutHero.photo.src}
            alt={aboutHero.photo.alt}
            fill
            preload
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-[50%_45%]"
          />
        </div>
      </div>

      {/* grades the lilac still life to a dusky mauve so the white type reads on every crop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] bg-[#2a2230]/45" />
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 z-[1]",
          "bg-[radial-gradient(120%_46%_at_50%_42%,rgb(20_14_24/0.5),transparent)]",
          "md:bg-[radial-gradient(60%_48%_at_50%_42%,rgb(20_14_24/0.42),transparent)]",
        )}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-40 bg-linear-to-b from-black/30 to-transparent"
      />

      {/* ---------------------------------------------------------- content */}
      <div className="px-page relative z-10 flex flex-1 flex-col items-center text-center">
        <div className="flex flex-col items-center pt-[max(6.5rem,25svh)] lg:pt-[max(6rem,26svh)]">
          <h1 id="about-title" className="flex flex-col items-center">
            <span
              data-hero-fade
              data-reveal="fade"
              className="eyebrow mb-[clamp(1.25rem,1.6vw,2.25rem)] inline-flex h-8 items-center rounded-full border border-paper/40 px-5 text-[clamp(0.75rem,0.68vw,1rem)] tracking-[0.06em] backdrop-blur-[2px]"
            >
              {aboutHero.eyebrow}
            </span>
            <SplitReveal
              as="span"
              trigger="load"
              delay={0.3}
              stagger={0.12}
              duration={1.5}
              className={cn(
                "block font-sans font-semibold leading-[0.9] tracking-[-0.02em]",
                "text-[min(15vw,4.75rem)] md:text-[min(9.5vw,max(4.75rem,6.4vw),18svh,10rem)]",
                // keep the true line pitch between the two lines
                "[&_.split-line-mask:not(:last-child)]:mb-[-0.38em]!",
                "[&_.split-line]:mb-[-0.3em] [&_.split-line]:pb-[0.3em]",
              )}
            >
              {aboutHero.title.top}
              <br />
              <span className="serif-i text-[1.12em] leading-[0.7]">{aboutHero.title.accent}</span>
            </SplitReveal>
          </h1>

          <p
            data-hero-fade
            data-reveal="fade"
            className={cn(
              "mt-[clamp(1.25rem,1.6vw,2.25rem)] max-w-[25em] text-balance md:max-w-[31em]",
              "text-[clamp(0.9375rem,0.9vw,1.25rem)] leading-[1.3] md:leading-[1.2]",
              "[text-shadow:0_0_14px_rgb(0_0_0/0.35)]",
            )}
          >
            {aboutHero.intro}
          </p>
        </div>

        <div className="mt-auto w-full pb-[max(1.25rem,5.9svh)] pt-10">
          <div
            data-hero-fade
            data-reveal="fade"
            className="mx-auto w-full sm:w-[max(20rem,48vw)] sm:max-w-[72rem]"
          >
            <PillButton href={aboutHero.cta.href} size="lg" className="w-full">
              {aboutHero.cta.label}
            </PillButton>
          </div>
        </div>
      </div>
    </section>
  );
}
