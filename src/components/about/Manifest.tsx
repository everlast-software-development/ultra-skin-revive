"use client";

import type { ReactNode } from "react";
import Reveal from "@/components/anim/Reveal";
import SplitReveal from "@/components/anim/SplitReveal";
import ArrowButton from "@/components/ui/ArrowButton";
import { cn } from "@/lib/cn";
import { BODY, EXACT_LEADING, HEADING } from "./shared";

type Props = {
  id: string;
  /** heading lines: first line grotesk, second line grotesk + italic serif accent */
  heading: { top: string; lead: string; accent: string };
  /** one paragraph, or one paragraph per column */
  body: string | string[];
  /** "left": heading left, text bottom right. "right": mirrored */
  align?: "left" | "right";
  button: { href: string; label: string; icon?: ReactNode; direction?: "right" | "up-right" };
  className?: string;
};

/**
 * A big two-line heading in a lot of white space, a round dark button in one
 * bottom corner and the text (in two narrow columns when there are two
 * paragraphs) in the other.
 */
export default function Manifest({ id, heading, body, align = "left", button, className }: Props) {
  const right = align === "right";
  const columns = Array.isArray(body) ? body : null;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        "px-page relative bg-paper py-[clamp(5rem,20vw,7.5rem)] md:py-[9vw] lg:py-[7.8vw]",
        EXACT_LEADING,
        className,
      )}
    >
      <h2 id={`${id}-title`} className={cn("relative", right && "text-right")}>
        <SplitReveal
          as="span"
          className={cn(
            HEADING,
            "block text-ink",
            "text-[clamp(2.4rem,10.4vw,3.5rem)] md:text-[6.4vw] lg:text-[4.2vw]",
          )}
        >
          {heading.top}
          <br />
          {heading.lead} <span className="serif-i text-[1.1em]">{heading.accent}</span>
        </SplitReveal>
      </h2>

      <div
        className={cn(
          "mt-12 flex flex-col gap-10 md:mt-[14vw] md:flex-row md:items-end md:justify-between lg:mt-[13.5vw]",
          right && "md:flex-row-reverse",
        )}
      >
        <Reveal y={30} className={cn("order-last md:order-none", right && "self-end md:self-auto")}>
          <ArrowButton
            href={button.href}
            label={button.label}
            size="lg"
            direction={button.direction}
            icon={button.icon}
          />
        </Reveal>

        <Reveal
          y={40}
          stagger={columns ? 0.12 : undefined}
          className={cn(
            BODY,
            "text-pretty text-ink",
            columns
              ? "grid max-w-[26rem] gap-[0.8em] md:max-w-none md:w-[60vw] md:grid-cols-2 md:gap-x-[2.2vw] lg:w-[max(40vw,32rem)]"
              : "max-w-[26rem] md:max-w-none md:w-[38vw] lg:w-[max(25vw,20rem)]",
          )}
        >
          {columns ? columns.map((p) => <p key={p}>{p}</p>) : <p>{body}</p>}
        </Reveal>
      </div>
    </section>
  );
}
