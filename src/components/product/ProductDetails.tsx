"use client";

import { useState, type ReactNode } from "react";
import ImageReveal from "@/components/anim/ImageReveal";
import Reveal from "@/components/anim/Reveal";
import SplitReveal from "@/components/anim/SplitReveal";
import SmartLink from "@/components/ui/SmartLink";
import { closeupsOf, cropSizes, cropStyle } from "@/components/product/look";
import { ScrollTrigger } from "@/lib/gsap";
import { lineHref, type Line, type Product } from "@/lib/data";
import { cn } from "@/lib/cn";

const DETAIL_RATIO = 4 / 5;

/** One row of the accordion; the panel opens by animating its grid row. */
function Row({
  id,
  title,
  open,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="border-b border-paper/15">
      <h3>
        <button
          type="button"
          id={`${id}-button`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className="group/row eyebrow flex min-h-[clamp(3.75rem,4.3vw,6rem)] w-full cursor-pointer items-center justify-between gap-6 text-left text-[clamp(1rem,1vw,1.4rem)] tracking-normal outline-offset-0"
        >
          <span className="transition-[translate] duration-500 ease-out-expo group-hover/row:translate-x-1.5">
            {title}
          </span>
          <svg
            viewBox="0 0 10 12"
            fill="currentColor"
            aria-hidden
            className={cn(
              "mr-1 h-3 w-2.5 shrink-0 transition-[rotate] duration-500 ease-out-expo lg:h-[clamp(12px,0.8vw,17px)] lg:w-auto",
              open && "rotate-90",
            )}
          >
            <path d="M0 0l10 6L0 12z" />
          </svg>
        </button>
      </h3>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-button`}
        inert={!open}
        onTransitionEnd={(e) => {
          // the page just changed height: later animations need new positions
          if (e.target === e.currentTarget && e.propertyName === "grid-template-rows") ScrollTrigger.refresh();
        }}
        className={cn(
          "grid transition-[grid-template-rows] duration-700 ease-out-expo",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={cn(
              "max-w-[34em] pb-7 pt-1 text-[0.9375rem] leading-[1.45] text-paper/75 transition-opacity duration-500 lg:pb-[clamp(1.75rem,2.2vw,3rem)] lg:text-[clamp(0.875rem,0.94vw,1.25rem)]",
              !open && "opacity-0",
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Dark band: the whole photo and two close-ups of it beside the details, which
 * stay in view while the photos scroll past on desktop.
 */
export default function ProductDetails({ product, line }: { product: Product; line: Line }) {
  const [open, setOpen] = useState<string | null>("features");
  const { whole, details } = closeupsOf(product);
  const photo = product.wide;

  const rows: { id: string; title: string; body: ReactNode }[] = [
    {
      id: "features",
      title: product.features.title,
      body: (
        <ul className="space-y-1.5">
          {product.features.items.map((item) => (
            <li key={item} className="flex gap-3">
              <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-current" />
              {item}
            </li>
          ))}
        </ul>
      ),
    },
    { id: "usage", title: product.usage.title, body: <p>{product.usage.body}</p> },
    {
      id: "line",
      title: "Line",
      body: (
        <>
          <p>{line.caption}</p>
          <SmartLink
            href={lineHref(line.slug)}
            className="mt-2 inline-flex min-h-11 items-center text-paper underline decoration-1 underline-offset-[0.25em]"
          >
            {line.name}
          </SmartLink>
        </>
      ),
    },
    { id: "sku", title: "SKU", body: <p className="tabular-nums">{product.sku}</p> },
  ];

  return (
    <section aria-labelledby="details-heading" className="bg-night text-paper">
      <div className="px-page grid gap-x-[clamp(2rem,6.5vw,8rem)] gap-y-16 py-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.86fr)] lg:py-[clamp(5rem,6.5vw,9rem)]">
        <div className="grid grid-cols-2 gap-2 lg:gap-[clamp(0.5rem,0.6vw,1rem)]">
          <ImageReveal
            src={photo.src}
            alt={`${product.name}, the whole photo`}
            sizes={cropSizes(photo, whole[2], 1, { desktop: 45, phone: 92 })}
            style={cropStyle(photo, whole, 1)}
            className="col-span-2 aspect-square bg-[#dcc9b2]"
          />
          {details.map((spot, i) => (
            <ImageReveal
              key={i}
              src={photo.src}
              alt={`Close-up of ${product.name}`}
              sizes={cropSizes(photo, spot[2], DETAIL_RATIO, { desktop: 23, phone: 46 })}
              style={cropStyle(photo, spot, DETAIL_RATIO)}
              start="top 92%"
              className="aspect-[4/5] bg-[#dcc9b2]"
            />
          ))}
        </div>

        <div>
          <div className="lg:sticky lg:top-[clamp(6rem,8vw,10rem)]">
            <SplitReveal
              as="h2"
              id="details-heading"
              className="text-[clamp(2.25rem,10vw,3.25rem)] leading-none lg:text-[clamp(2.5rem,3.8vw,5.75rem)]"
            >
              <span className="title">Product</span>{" "}
              <span className="serif-i text-[1.04em] leading-none">details</span>
            </SplitReveal>
            <Reveal y={24} className="mt-6 lg:mt-[clamp(1.5rem,2.6vw,4rem)]">
              {rows.map((row) => (
                <Row
                  key={row.id}
                  id={row.id}
                  title={row.title}
                  open={open === row.id}
                  onToggle={() => setOpen((now) => (now === row.id ? null : row.id))}
                >
                  {row.body}
                </Row>
              ))}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
