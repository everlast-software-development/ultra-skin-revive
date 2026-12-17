"use client";

import type { ComponentProps } from "react";
import Link from "next/link";

type Props = Omit<ComponentProps<"a">, "href"> & { href: string };

/**
 * The link to use everywhere.
 * - "/contact", "/lines/makeup": client-side navigation (next/link).
 * - "/#about" from another page: goes home, then to the section. On the home
 *   page itself the router stays out of it and Lenis glides to the section
 *   (see `anchors` in SmoothScroll).
 * - "#id", "mailto:", "tel:", "https://": a plain anchor.
 */
export default function SmartLink({ href, onClick, ...rest }: Props) {
  if (!href.startsWith("/")) return <a href={href} onClick={onClick} {...rest} />;
  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e);
        const { pathname, hash } = e.currentTarget;
        if (e.defaultPrevented || !hash || pathname !== window.location.pathname) return;
        if (document.getElementById(hash.slice(1))) e.preventDefault();
      }}
      {...rest}
    />
  );
}
