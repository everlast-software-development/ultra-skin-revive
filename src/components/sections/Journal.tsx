import ImageReveal from "@/components/anim/ImageReveal";
import Reveal from "@/components/anim/Reveal";
import SplitReveal from "@/components/anim/SplitReveal";
import CircleLink from "@/components/ui/CircleLink";
import Tag from "@/components/ui/Tag";
import { cn } from "@/lib/cn";
import { featuredPost, journalPosts, type JournalPost } from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  helpers                                                            */
/* ------------------------------------------------------------------ */

const MONTHS: Record<string, string> = {
  Jan: "01",
  Feb: "02",
  Mar: "03",
  Apr: "04",
  May: "05",
  Jun: "06",
  Jul: "07",
  Aug: "08",
  Sep: "09",
  Oct: "10",
  Nov: "11",
  Dec: "12",
};

/** "8 Feb 2026" → "2026-02-08" (deterministic, no timezone drift). */
function toISODate(label: string): string | undefined {
  const [day, month, year] = label.split(" ");
  const mm = month ? MONTHS[month] : undefined;
  if (!day || !mm || !year) return undefined;
  return `${year}-${mm}-${day.padStart(2, "0")}`;
}

/** whole card is clickable through the title link's stretched ::after */
const stretchedLink =
  "focus-visible:outline-none after:absolute after:inset-0 after:z-[1] after:content-['']";

/** keyboard focus ring drawn around the whole card */
const cardFocus =
  "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-paper";

/**
 * Photos rest slightly zoomed in and ease back to their full framing on hover
 * (reference: 1.08 → 1). Only the CSS `scale` property transitions, so it
 * never fights the GSAP transforms used by ImageReveal.
 */
const photoHover =
  "scale-[1.08] transition-[scale] duration-[1.1s] ease-out-expo group-hover:scale-100";

/** Cards slide in as solid blocks; only their photo unveils, straight away. */
const photoReveal = { from: "top", start: "top 98%", duration: 1.2, ease: "revive", zoom: 1.18 } as const;

/** Body copy: 16.75px on a 19px pitch at 1920, never below 13px; roomier on phones and tablets. */
const BODY =
  "text-[0.9375rem] leading-[1.3] lg:text-[clamp(0.8125rem,0.872vw,1.1rem)] lg:leading-[1.15]";

/*
 * Desktop geometry (lg and up): px measured on the 1920 reference, written as
 * vw so the composition scales as one piece.
 */

/* ------------------------------------------------------------------ */
/*  pieces                                                             */
/* ------------------------------------------------------------------ */

function PostMeta({ date, className }: { date: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex items-end justify-between gap-4 text-[clamp(0.8125rem,0.7vw,1rem)] leading-none text-ink",
        className,
      )}
    >
      <time dateTime={toISODate(date)}>{date}</time>
      {/* visual affordance only — the card itself is the link */}
      <span
        aria-hidden
        className={cn(
          "underline decoration-1 underline-offset-[2px]",
          "transition-[text-underline-offset] duration-500 ease-out-expo group-hover:underline-offset-[5px]",
        )}
      >
        Read more
      </span>
    </div>
  );
}

function FeaturedCard({ post, className }: { post: JournalPost; className?: string }) {
  return (
    <article
      id={post.id}
      className={cn("group relative flex flex-col bg-paper text-ink", cardFocus, className)}
    >
      <div className="relative">
        <ImageReveal
          src={post.image}
          alt={post.alt}
          sizes="(min-width: 1024px) 47vw, 100vw"
          className="aspect-[823/592] w-full bg-[#e9dfcb]"
          imgClassName={cn(photoHover, "origin-top object-top")}
          {...photoReveal}
        />
        <Tag
          variant="solid"
          className={cn(
            "pointer-events-none absolute left-[clamp(1rem,2.24vw,3rem)] top-[clamp(1rem,1.67vw,2.2rem)] z-[2]",
            "h-[clamp(1.6rem,1.62vw,2.15rem)]! px-[clamp(1rem,1.22vw,1.7rem)]! text-[clamp(0.75rem,0.86vw,1.15rem)]! font-medium tracking-normal!",
          )}
        >
          Featured
        </Tag>
      </div>

      <div className="flex grow flex-col px-[clamp(1.25rem,1.667vw,2.2rem)] pb-[clamp(1.5rem,3.47vw,4.6rem)] pt-[clamp(1.25rem,1.55vw,2rem)] lg:min-h-[14.8vw]">
        <h3 className="title max-w-[21em] max-lg:text-balance text-[clamp(1.3rem,1.55vw,2rem)] leading-[1.124]">
          <a href={`#${post.id}`} className={stretchedLink}>
            {post.title}
          </a>
        </h3>
        {post.excerpt && (
          <p className={cn("mt-[clamp(0.75rem,0.89vw,1.2rem)] text-pretty text-ink-soft", BODY)}>
            {post.excerpt}
          </p>
        )}
        <PostMeta date={post.date} className="mt-auto pt-[clamp(1.5rem,1.7vw,2.25rem)]" />
      </div>
    </article>
  );
}

function PostCard({ post }: { post: JournalPost }) {
  return (
    <article
      id={post.id}
      className={cn("group relative flex flex-col bg-paper text-ink", cardFocus)}
    >
      <ImageReveal
        src={post.image}
        alt={post.alt}
        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
        className="aspect-[424/240] w-full bg-[#dcb79c]"
        imgClassName={photoHover}
        {...photoReveal}
      />
      <div className="flex grow flex-col px-[clamp(1.1rem,1.667vw,2.2rem)] pb-[clamp(1.1rem,1.75vw,2.3rem)] pt-[clamp(1.1rem,1.6vw,2.1rem)]">
        <h3 className="title max-w-[17.2em] max-lg:text-balance text-[clamp(0.95rem,0.94vw,1.25rem)] leading-[1.2] tracking-[-0.01em]">
          <a href={`#${post.id}`} className={stretchedLink}>
            {post.title}
          </a>
        </h3>
        <PostMeta date={post.date} className="mt-auto pt-[clamp(1.5rem,1.75vw,2.3rem)]" />
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  section                                                            */
/* ------------------------------------------------------------------ */

/**
 * "honest JOURNAL" — dark editorial block: featured story on the left,
 * centred heading + two latest stories + "See all" on the right.
 * Below lg: heading, featured, stories, see all (natural DOM order).
 */
export default function Journal() {
  return (
    <section
      id="journal"
      aria-labelledby="journal-heading"
      className="relative bg-night py-[clamp(4.5rem,6.67vw,8.75rem)] text-paper"
    >
      <div
        className={cn(
          "px-page grid grid-cols-1 gap-y-12",
          "lg:grid-cols-[minmax(0,823fr)_minmax(0,871fr)] lg:grid-rows-[auto_auto_1fr] lg:gap-x-[2.5vw] lg:gap-y-0",
        )}
      >
        {/* heading — right column, row 1 */}
        <header className="text-center lg:col-start-2 lg:row-start-1 lg:pt-[3.1vw]">
          <h2 id="journal-heading">
            <SplitReveal
              as="span"
              by="chars"
              stagger={0.025}
              start="top 96%"
              className="serif-i flow-root text-[clamp(4rem,5.42vw,7.25rem)] leading-none"
            >
              honest
            </SplitReveal>{" "}
            <SplitReveal
              as="span"
              delay={0.08}
              start="top 98%"
              className="display -mt-[0.08em] flow-root text-[clamp(2.85rem,3.87vw,5.2rem)]"
            >
              Journal
            </SplitReveal>
          </h2>
          <Reveal y={16} delay={0.15} start="top 98%">
            <p
              className={cn(
                "mx-auto mt-[clamp(0.75rem,0.71vw,1rem)] max-w-[21.6em] text-paper",
                BODY,
              )}
            >
              Healthy tips on skincare, routines and a more conscious way of living.
            </p>
          </Reveal>
        </header>

        {/* featured story — left column, spans all rows */}
        <FeaturedCard
          post={featuredPost}
          className="lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:self-start"
        />

        {/* latest stories — right column, row 2 */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-start-2 lg:row-start-2 lg:mt-[5.05vw] lg:gap-[1.22vw]">
          {journalPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>

        {/* see all — right column, row 3 */}
        <Reveal
          y={24}
          start="top 98%"
          className="flex justify-center lg:col-start-2 lg:row-start-3 lg:self-start lg:pt-[2.76vw]"
        >
          <CircleLink href="#journal" variant="light" layout="stack" size="lg">
            See all
          </CircleLink>
        </Reveal>
      </div>
    </section>
  );
}
