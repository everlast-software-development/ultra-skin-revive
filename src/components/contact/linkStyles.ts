import { cn } from "@/lib/cn";

/** Invisible padding around a text link: a full 44px to tap on touch screens, without moving anything. */
export const HIT_AREA =
  "relative before:absolute before:-inset-x-2 before:-inset-y-3.5 before:content-[''] lg:pointer-fine:before:-inset-y-1.5";

/** Hairline underline that wipes in from the left on hover and exits to the right. */
export const SLIDE_UNDERLINE = cn(
  "bg-[image:linear-gradient(currentColor,currentColor)] bg-no-repeat pb-[0.12em]",
  "bg-[length:0%_1px] bg-[position:100%_100%]",
  "transition-[background-size] duration-500 ease-out-expo",
  "hover:bg-[length:100%_1px] hover:bg-[position:0%_100%]",
  "focus-visible:bg-[length:100%_1px] focus-visible:bg-[position:0%_100%]",
);
