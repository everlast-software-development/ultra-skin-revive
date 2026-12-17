import type { ComponentType, SVGProps } from "react";
import { FacebookIcon, InstagramIcon } from "@/components/ui/icons";
import { brand } from "@/lib/data";
import { cn } from "@/lib/cn";

const XIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
    <path d="M17.2 3.5h3.1l-6.8 7.8 8 10.6h-6.3l-4.9-6.4-5.6 6.4H1.6l7.3-8.3L1.2 3.5h6.4l4.4 5.9 5.2-5.9Zm-1.1 16.5h1.7L6.7 5.2H4.9L16.1 20Z" />
  </svg>
);

const YouTubeIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" aria-hidden {...props}>
    <rect x="2.5" y="5" width="19" height="14" rx="4.5" />
    <path d="m10.2 9.2 5 2.8-5 2.8V9.2Z" fill="currentColor" />
  </svg>
);

const icons: Record<(typeof brand.socials)[number]["label"], ComponentType<SVGProps<SVGSVGElement>>> = {
  Facebook: FacebookIcon,
  Instagram: InstagramIcon,
  "X (Twitter)": XIcon,
  YouTube: YouTubeIcon,
};

const linked = brand.socials.flatMap(({ label, href }) => (href ? [{ label, href }] : []));

/** True once at least one network has an address in src/lib/data.ts. */
export const hasSocials = linked.length > 0;

/** Round icon links, only for the networks that have an address; nothing at all until one does. */
export default function SocialLinks({ className }: { className?: string }) {
  if (!hasSocials) return null;
  return (
    <ul className={cn("flex flex-wrap gap-2.5", className)}>
      {linked.map(({ label, href }) => {
        const Icon = icons[label];
        return (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${label} (opens in a new tab)`}
              className="grid size-11 place-items-center rounded-full border border-current/25 transition-colors duration-500 ease-out-expo hover:border-ink hover:bg-ink hover:text-paper"
            >
              <Icon className="size-[1.15rem]" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
