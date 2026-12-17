"use client";

import { useRef, type ComponentPropsWithoutRef, type ReactNode, type RefObject } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import SmartLink from "./SmartLink";
import { cn } from "@/lib/cn";

export type ArrowVariant = "dark" | "light" | "muted";
export type ArrowSize = "sm" | "md" | "lg" | "xl";
export type ArrowDirection = "right" | "up-right";

type CommonProps = {
  /** accessible label — the button only shows an icon */
  label: string;
  variant?: ArrowVariant;
  size?: ArrowSize;
  direction?: ArrowDirection;
  /** subtle cursor-follow (magnetic) effect */
  magnetic?: boolean;
  className?: string;
  /** render a custom icon instead of the arrow */
  icon?: ReactNode;
};

type ArrowButtonProps = CommonProps &
  (
    | ({ href: string } & Omit<ComponentPropsWithoutRef<"a">, "className">)
    | ({ href?: undefined } & Omit<ComponentPropsWithoutRef<"button">, "className">)
  );

const variants: Record<ArrowVariant, string> = {
  dark: "bg-ink text-paper",
  light: "bg-paper text-ink",
  muted: "bg-[#6f6f6f] text-paper group-hover/arrow:bg-paper group-hover/arrow:text-ink",
};

const sizes: Record<ArrowSize, string> = {
  // px at a 1920 viewport, as measured in the reference: 64 (carousel) · 80 (links) · 108 (subscribe)
  sm: "size-10 [--icon:16px]",
  md: "size-[clamp(3rem,3.34vw,5rem)] [--icon:clamp(17px,1.05vw,24px)]",
  lg: "size-[clamp(3.5rem,4.17vw,6rem)] [--icon:clamp(19px,1.2vw,28px)]",
  xl: "size-[clamp(4.5rem,5.63vw,8rem)] [--icon:clamp(21px,1.35vw,32px)]",
};

/** Long, hairline arrows with a small head (24-unit box), as in the reference. */
const arrows: Record<ArrowDirection, string> = {
  right: "M2.6 12H21.4M15.6 6.2 21.4 12l-5.8 5.8",
  "up-right": "M3.6 20.4 20.4 3.6M15.4 3.6h5v5",
};

/*
 * Hover swap. Both arrows sit in full-size layers, so the offsets below are
 * percentages of the disc: the resting arrow leaves through the rim while a
 * fresh one follows it in from the opposite side, cross-fading on the way.
 * They are plain CSS transitions on purpose: when the pointer leaves mid-way
 * each arrow turns round from wherever it is.
 */
const layer =
  "absolute inset-0 grid place-items-center transition-[translate,opacity] duration-700 ease-out-expo";
const leaving: Record<ArrowDirection, string> = {
  right: "group-hover/arrow:translate-x-1/2 group-hover/arrow:opacity-0",
  "up-right":
    "group-hover/arrow:translate-x-[38%] group-hover/arrow:-translate-y-[38%] group-hover/arrow:opacity-0",
};
const entering: Record<ArrowDirection, string> = {
  right: "-translate-x-1/2 opacity-0 group-hover/arrow:translate-x-0 group-hover/arrow:opacity-100",
  "up-right":
    "-translate-x-[38%] translate-y-[38%] opacity-0 group-hover/arrow:translate-x-0 group-hover/arrow:translate-y-0 group-hover/arrow:opacity-100",
};

/** Footprint: never changes, so neither the growth nor the magnetic lean moves the layout. */
const boxClass = (size: ArrowSize, className?: string) =>
  cn("relative inline-block shrink-0 rounded-full", sizes[size], className);

type DiscProps = {
  variant?: ArrowVariant;
  direction?: ArrowDirection;
  icon?: ReactNode;
};

/**
 * The visible disc. It fills its box and grows from inside it: the box itself
 * may be moved by GSAP, which would cancel a CSS `scale` on the same element.
 */
function Disc({ variant = "dark", direction = "right", icon }: DiscProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute inset-0 overflow-hidden rounded-full",
        "[transition:background-color_.08s_linear,color_.08s_linear,scale_.7s_var(--ease-out-expo)]",
        "group-hover/arrow:scale-[1.09] group-active/arrow:scale-100",
        variants[variant],
      )}
    >
      <Glyphs direction={direction} icon={icon} />
    </span>
  );
}

function Glyphs({ direction, icon }: { direction: ArrowDirection; icon?: ReactNode }) {
  if (icon) {
    return (
      <span aria-hidden className="absolute inset-0 grid place-items-center">
        {icon}
      </span>
    );
  }
  const arrow = (
    <svg viewBox="0 0 24 24" fill="none" className="size-(--icon)">
      <path
        d={arrows[direction]}
        stroke="currentColor"
        strokeWidth={1.1}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
  return (
    <>
      <span aria-hidden className={cn(layer, leaving[direction])}>
        {arrow}
      </span>
      <span aria-hidden className={cn(layer, entering[direction])}>
        {arrow}
      </span>
    </>
  );
}

/**
 * Cursor-follow: the element leans towards the pointer and springs back when it
 * leaves. Only transforms are touched, so the layout never moves.
 * GSAP owns every transform of this element: put CSS scale/translate on a child.
 */
export function useMagnetic(ref: RefObject<HTMLElement | null>, enabled = true, strength = 0.26) {
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !enabled || prefersReducedMotion()) return;
      const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3" });
      const move = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        // centre of the box at rest: take the current lean back out, otherwise
        // the element would chase its own movement
        const cx = r.left + r.width / 2 - Number(gsap.getProperty(el, "x"));
        const cy = r.top + r.height / 2 - Number(gsap.getProperty(el, "y"));
        xTo((e.clientX - cx) * strength);
        yTo((e.clientY - cy) * strength);
      };
      const leave = () => {
        xTo(0);
        yTo(0);
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    },
    { scope: ref, dependencies: [enabled, strength] },
  );
}

/**
 * The disc alone, not interactive: put it inside a link or button that has the
 * `group/arrow` class and it plays the same hover as ArrowButton.
 */
export function ArrowDisc({
  size = "md",
  className,
  ...disc
}: DiscProps & { size?: ArrowSize; className?: string }) {
  return (
    <span aria-hidden className={boxClass(size, className)}>
      <Disc {...disc} />
    </span>
  );
}

/**
 * Circular arrow button.
 * Hover: the arrow slides out and a fresh one slides in (as in the reference),
 * the disc grows a little, and (optionally) the whole button is magnetic.
 */
export default function ArrowButton({
  label,
  variant = "dark",
  size = "md",
  direction = "right",
  magnetic = true,
  className,
  icon,
  ...rest
}: ArrowButtonProps) {
  const ref = useRef<HTMLElement>(null);
  useMagnetic(ref, magnetic);

  const classes = cn("group/arrow", boxClass(size, className));
  const inner = (
    <>
      <span className="sr-only">{label}</span>
      <Disc variant={variant} direction={direction} icon={icon} />
    </>
  );

  if ("href" in rest && rest.href !== undefined) {
    const { href, ...anchorRest } = rest as { href: string } & ComponentPropsWithoutRef<"a">;
    return (
      <SmartLink
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        className={classes}
        {...anchorRest}
      >
        {inner}
      </SmartLink>
    );
  }
  const buttonRest = rest as ComponentPropsWithoutRef<"button">;
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={buttonRest.type ?? "button"}
      className={classes}
      {...buttonRest}
    >
      {inner}
    </button>
  );
}
