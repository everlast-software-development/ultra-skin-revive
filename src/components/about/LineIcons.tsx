import { Brush, Droplet, ScanFace, Syringe, type LucideIcon } from "lucide-react";
import Reveal from "@/components/anim/Reveal";
import SmartLink from "@/components/ui/SmartLink";
import { aboutLines, type LineGlyph } from "@/lib/about";
import { cn } from "@/lib/cn";

const glyphs: Record<LineGlyph, LucideIcon> = {
  drop: Droplet,
  brush: Brush,
  syringe: Syringe,
  device: ScanFace,
};

/** The four lines as a row of round light-grey icons, each a link to its page. */
export default function LineIcons() {
  return (
    <section
      aria-labelledby="about-lines-title"
      className="px-page bg-paper py-[clamp(4.5rem,18vw,6.5rem)] md:py-[8.5vw] lg:py-[7.3vw]"
    >
      <h2 id="about-lines-title" className="sr-only">
        Our lines
      </h2>
      <Reveal
        stagger={0.08}
        y={36}
        start="top 92%"
        className="mx-auto grid max-w-[30rem] grid-cols-2 gap-x-4 gap-y-12 md:max-w-none md:grid-cols-4 lg:w-[76vw]"
      >
        {aboutLines.map((line) => {
          const Icon = glyphs[line.glyph];
          return (
            <SmartLink
              key={line.slug}
              href={line.href}
              className="group/line flex flex-col items-center text-center outline-offset-8"
            >
              <span
                aria-hidden
                className={cn(
                  "grid size-[6.25rem] place-items-center rounded-full bg-card text-ink md:size-[max(6rem,10vw)] lg:size-[max(6rem,7vw)]",
                  "transition-[background-color,color,scale] duration-500 ease-out-expo",
                  "group-hover/line:scale-105 group-hover/line:bg-ink group-hover/line:text-paper",
                  "group-focus-visible/line:bg-ink group-focus-visible/line:text-paper",
                )}
              >
                <Icon
                  strokeWidth={1}
                  className="size-[32%] transition-transform duration-700 ease-out-expo group-hover/line:-rotate-[8deg]"
                />
              </span>
              <span
                className={cn(
                  "mt-[clamp(1rem,1.25vw,1.75rem)] text-[clamp(0.875rem,0.84vw,1.2rem)] leading-[1.2] text-ink",
                  "underline decoration-transparent decoration-1 underline-offset-[0.2em] transition-[text-decoration-color] duration-300",
                  "group-hover/line:decoration-current group-focus-visible/line:decoration-current",
                )}
              >
                {line.top}
                <br />
                {line.accent}
              </span>
            </SmartLink>
          );
        })}
      </Reveal>
    </section>
  );
}
