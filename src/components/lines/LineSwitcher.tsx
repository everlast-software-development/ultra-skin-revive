"use client";

import { useRef } from "react";
import Image from "next/image";
import SplitReveal from "@/components/anim/SplitReveal";
import { ArrowDisc } from "@/components/ui/ArrowButton";
import SmartLink from "@/components/ui/SmartLink";
import { lineHref, lines, productsOf, type LineSlug } from "@/lib/data";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/**
 * "Explore other lines": the three others as large links on the dark ground.
 * With a mouse (or the keyboard) the photo of the line in question opens beside
 * its name and leans after the pointer; on touch screens each row carries its
 * own small photo.
 */
export default function LineSwitcher({ current }: { current: LineSlug }) {
  const root = useRef<HTMLElement>(null);
  const others = lines.filter((l) => l.slug !== current);

  useGSAP(
    () => {
      const el = root.current;
      const list = el?.querySelector<HTMLElement>("[data-list]");
      const frame = el?.querySelector<HTMLElement>("[data-frame]");
      if (!el || !list || !frame) return;
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]", list);
      const photos = gsap.utils.toArray<HTMLElement>("[data-photo]", frame);
      const still = prefersReducedMotion();

      if (!still) {
        rows.forEach((row) => {
          gsap.fromTo(
            row.querySelector("[data-rule]"),
            { scaleX: 0 },
            { scaleX: 1, duration: 1.4, ease: "reviveInOut", scrollTrigger: { trigger: row, start: "top 98%" } },
          );
          gsap.from(row.querySelector("[data-name]"), {
            yPercent: 115,
            duration: 1.2,
            delay: 0.1,
            scrollTrigger: { trigger: row, start: "top 96%" },
          });
        });
      }

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (hover: hover)", () => {
        const speed = still ? 0 : 0.9;
        gsap.set(frame, { xPercent: -50, yPercent: -50, rotation: -5 });
        const x = gsap.quickTo(frame, "x", { duration: speed, ease: "power3" });
        const y = gsap.quickTo(frame, "y", { duration: speed, ease: "power3" });
        const tilt = gsap.quickTo(frame, "rotation", { duration: speed, ease: "power3" });
        let active = -1;
        let top = 1;

        /** centre of the photo: beside the names, on the row, nudged by the pointer (-0.5…0.5) */
        const place = (row: HTMLElement, px = 0) => {
          const box = list.getBoundingClientRect();
          const r = row.getBoundingClientRect();
          x(box.width * 0.735 + px * box.width * 0.07);
          y(r.top - box.top + r.height / 2);
          tilt(-5 + px * 14);
        };
        const open = (i: number) => {
          if (active === i) return;
          const first = active === -1;
          active = i;
          gsap.set(photos[i], { zIndex: ++top });
          gsap.fromTo(
            photos[i],
            { clipPath: first ? "inset(50% 50% 50% 50%)" : "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: speed, ease: "revive", overwrite: true },
          );
          gsap.fromTo(
            photos[i].firstElementChild,
            { scale: 1.35 },
            { scale: 1, duration: speed * 1.4, ease: "revive", overwrite: true },
          );
          gsap.to(frame, { autoAlpha: 1, duration: 0.2, overwrite: "auto" });
        };
        const close = () => {
          if (active === -1) return;
          gsap.to(photos[active], {
            clipPath: "inset(50% 50% 50% 50%)",
            duration: speed * 0.6,
            ease: "revive",
            overwrite: true,
          });
          gsap.to(frame, { autoAlpha: 0, duration: 0.2, delay: speed * 0.35, overwrite: "auto" });
          active = -1;
        };

        const onMove = (e: PointerEvent) => {
          const i = rows.findIndex((row) => row.contains(e.target as Node));
          if (i < 0) return;
          if (active === -1) {
            // first time: appear in place instead of flying in
            const box = list.getBoundingClientRect();
            const r = rows[i].getBoundingClientRect();
            gsap.set(frame, { x: box.width * 0.735, y: r.top - box.top + r.height / 2 });
          }
          place(rows[i], e.clientX / window.innerWidth - 0.5);
          open(i);
        };
        const onFocus = (e: FocusEvent) => {
          const target = e.target as HTMLElement;
          const i = rows.findIndex((row) => row.contains(target));
          if (i < 0 || !target.matches(":focus-visible")) return;
          place(rows[i]);
          open(i);
        };
        const onBlur = (e: FocusEvent) => {
          if (!list.contains(e.relatedTarget as Node | null)) close();
        };
        // "over" as well: scrolling moves the rows under a resting pointer
        list.addEventListener("pointerover", onMove);
        list.addEventListener("pointermove", onMove);
        list.addEventListener("pointerleave", close);
        list.addEventListener("focusin", onFocus);
        list.addEventListener("focusout", onBlur);
        return () => {
          list.removeEventListener("pointerover", onMove);
          list.removeEventListener("pointermove", onMove);
          list.removeEventListener("pointerleave", close);
          list.removeEventListener("focusin", onFocus);
          list.removeEventListener("focusout", onBlur);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="other-lines"
      className="relative overflow-hidden bg-night px-page pb-[clamp(4rem,7vw,10rem)] pt-[clamp(4.5rem,7.6vw,11rem)] text-paper"
    >
      <h2 id="other-lines" className="text-[clamp(1.75rem,2.1vw,3.5rem)] leading-none">
        <SplitReveal as="span" start="top 95%" className="block">
          <span className="title">Explore </span>
          <span className="serif-i text-[1.08em]">other lines</span>
        </SplitReveal>
      </h2>

      <div className="relative mt-[clamp(2rem,3.4vw,5rem)]">
        <ul data-list className="group/list">
          {others.map((line) => {
            const count = productsOf(line.slug).length;
            return (
              <li key={line.slug} data-row className="relative">
                <span
                  data-rule
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-px origin-left bg-paper/25"
                />
                <SmartLink
                  href={lineHref(line.slug)}
                  className={cn(
                    "group/arrow flex items-center justify-between gap-4 py-[clamp(1.1rem,2vw,3rem)]",
                    "transition-opacity duration-500",
                    "lg:group-has-[a:hover]/list:opacity-35 lg:hover:opacity-100! lg:focus-visible:opacity-100!",
                  )}
                >
                  <span className="min-w-0 overflow-hidden pb-[0.22em] pt-[0.1em] text-[clamp(2.25rem,10.6vw,4.5rem)] leading-[0.98] lg:pr-[3vw] lg:text-[5.6vw]">
                    <span data-name className="block">
                      <span className="block transition-[translate] duration-1000 ease-out-expo lg:group-hover/arrow:translate-x-[1.6vw]">
                        <span className="title leading-[inherit] max-lg:block">{line.titleTop} </span>
                        <span className="serif-i text-[1.08em]">{line.titleAccent}</span>
                      </span>
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-[clamp(1rem,1.7vw,2.5rem)]">
                    <span className="hidden text-[clamp(0.8125rem,0.86vw,1.2rem)] tabular-nums text-paper/75 lg:block">
                      {count} products
                    </span>
                    <span className="relative size-[clamp(4.5rem,21vw,7rem)] overflow-hidden rounded-full lg:hidden">
                      <Image src={line.card.src} alt="" fill sizes="7rem" className="object-cover" style={{ objectPosition: line.card.position }} />
                    </span>
                    <ArrowDisc
                      variant="light"
                      size="md"
                      direction="up-right"
                      className="max-lg:hidden!"
                    />
                  </span>
                </SmartLink>
              </li>
            );
          })}
        </ul>

        {/* hover photo (desktop): one frame, the three photos stacked in it */}
        <div
          data-frame
          aria-hidden
          className="pointer-events-none invisible absolute left-0 top-0 hidden aspect-[4/5] w-[14.5vw] opacity-0 lg:block"
        >
          {others.map((line) => (
            <span
              key={line.slug}
              data-photo
              className="absolute inset-0 block overflow-hidden rounded-[clamp(8px,0.52vw,12px)]"
              style={{ clipPath: "inset(50% 50% 50% 50%)" }}
            >
              <span className="absolute inset-0 block">
                <Image src={line.card.src} alt="" fill sizes="15vw" className="object-cover" style={{ objectPosition: line.card.position }} />
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
