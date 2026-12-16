"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(
    useGSAP,
    ScrollTrigger,
    SplitText,
    DrawSVGPlugin,
    Draggable,
    InertiaPlugin,
    CustomEase,
  );

  // House eases
  CustomEase.create("revive", "0.16, 1, 0.3, 1"); // expo-out feel
  CustomEase.create("reviveInOut", "0.76, 0, 0.24, 1");

  gsap.defaults({ ease: "revive", duration: 1.1 });
}

/** True when the user asked the OS to minimise motion. */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export {
  gsap,
  ScrollTrigger,
  SplitText,
  DrawSVGPlugin,
  Draggable,
  InertiaPlugin,
  CustomEase,
  useGSAP,
};
