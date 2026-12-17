"use client";

import { useRef } from "react";
import {
  ArrowDisc,
  useMagnetic,
  type ArrowDirection,
  type ArrowSize,
  type ArrowVariant,
} from "./ArrowButton";
import SmartLink from "./SmartLink";
import { cn } from "@/lib/cn";

type Props = {
  href: string;
  /** visible underlined label, e.g. "Our philosophy" */
  children: React.ReactNode;
  variant?: ArrowVariant;
  size?: ArrowSize;
  direction?: ArrowDirection;
  /** label to the right of the disc (row) or below it (stack) */
  layout?: "row" | "stack";
  className?: string;
  labelClassName?: string;
};

/**
 * Circle arrow + underlined uppercase label, as one link: hovering either part
 * plays the arrow swap, and disc and label lean towards the pointer together.
 * Used for "Our philosophy", "Shop now", "See all".
 */
export default function CircleLink({
  href,
  children,
  variant = "dark",
  size = "lg",
  direction = "up-right",
  layout = "row",
  className,
  labelClassName,
}: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  useMagnetic(ref, true, 0.2);

  return (
    <SmartLink
      ref={ref}
      href={href}
      className={cn(
        "group/arrow inline-flex items-center gap-[clamp(0.7rem,0.83vw,1.2rem)]",
        layout === "stack" && "flex-col",
        className,
      )}
    >
      <ArrowDisc variant={variant} size={size} direction={direction} />
      <span
        className={cn(
          "eyebrow max-w-[7.5em] text-[clamp(0.8rem,0.86vw,1.2rem)] leading-[1.16] underline decoration-1 underline-offset-[0.14em]",
          labelClassName,
        )}
      >
        {children}
      </span>
    </SmartLink>
  );
}
