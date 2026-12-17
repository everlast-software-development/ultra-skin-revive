import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * One photo cut into a mosaic of grid cells.
 *
 * The composition is laid out in grid units on a fixed aspect ratio, so one
 * unit is the same length across and down and every rounded corner stays a true
 * quarter circle. Each piece is a rounded rectangle on the grid (a radius of
 * about half the cell, on one or two corners) that shows its own slice of the
 * shared photo; thin white gutters part the pieces, and hairlines run along
 * every grid line: faint grey ones out across the whole section behind the
 * photo, and light ones over the photo itself.
 *
 * Every piece repeats the same <Image> (same src and sizes, so the browser
 * fetches and decodes it once) inside a layer the size of the whole
 * composition, shifted back by the piece's own offset. Moving or scaling those
 * layers together keeps the photo continuous across the gutters.
 */

/** Corner radii in grid units: top-left, top-right, bottom-right, bottom-left. */
type Radii = [number, number, number, number];
export type MosaicPiece = { x: number; y: number; w: number; h: number; r?: Radii };
export type MosaicLayout = {
  /** composition size in grid units */
  w: number;
  h: number;
  /** grid lines inside the composition (its edges are drawn too) */
  cols: number[];
  rows: number[];
  pieces: MosaicPiece[];
  /** object-position of the photo for this crop */
  position: string;
};

/**
 * Desktop and tablet: a wide 2:1 band. The top left and bottom right are left
 * open for the two halves of the headline; the face sits whole in the middle
 * piece, between the gutters.
 */
export const WIDE: MosaicLayout = {
  w: 16,
  h: 8,
  cols: [2.5, 6.5, 13.5],
  rows: [1.4, 6.4],
  position: "50% 15%",
  pieces: [
    { x: 6.5, y: 0, w: 7, h: 1.4, r: [1.4, 0, 0, 0] },
    { x: 13.5, y: 0, w: 2.5, h: 6.4, r: [0, 1.25, 0, 1.25] },
    { x: 0, y: 1.4, w: 6.5, h: 5, r: [2.25, 0, 2.25, 0] },
    { x: 6.5, y: 1.4, w: 7, h: 5 },
    { x: 2.5, y: 6.4, w: 11, h: 1.6, r: [0, 0, 1.6, 0.8] },
  ],
};

/** Phones: a squarer crop with fewer, larger cells. */
export const NARROW: MosaicLayout = {
  w: 8,
  h: 9,
  cols: [2, 5.5],
  rows: [2.5, 6.5],
  position: "74% 10%",
  pieces: [
    { x: 2, y: 0, w: 6, h: 2.5, r: [2.5, 0, 0, 0] },
    { x: 0, y: 2.5, w: 5.5, h: 4, r: [1.75, 0, 0, 0] },
    { x: 5.5, y: 2.5, w: 2.5, h: 4, r: [0, 0, 0, 1.25] },
    { x: 0, y: 6.5, w: 5.5, h: 2.5, r: [0, 0, 2.5, 1.25] },
  ],
};

/** Grid units → container-query width units (1 unit is the same length across and down). */
const unit = (layout: MosaicLayout) => (n: number) => `${+((n * 100) / layout.w).toFixed(4)}cqw`;

type Props = {
  layout: MosaicLayout;
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  /** name of the layout, for the animation to pick the visible one */
  name: string;
};

export default function Mosaic({ layout, src, alt, sizes, className, name }: Props) {
  const u = unit(layout);
  const { w: W, h: H } = layout;
  // half a gutter, taken off every side of a piece that meets another one
  const half = (outer: boolean) => (outer ? "0px" : "var(--half-gap)");
  const cols = [0, ...layout.cols, W];
  const rows = [0, ...layout.rows, H];

  return (
    <div
      data-mosaic={name}
      role="img"
      aria-label={alt}
      className={cn("@container relative [--half-gap:max(1px,0.2cqw)]", className)}
      style={{ aspectRatio: `${W} / ${H}` }}
    >
      {/* faint grid behind the photo, out across the whole section */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {rows.map((y) => (
          <span
            key={`r${y}`}
            data-line="x"
            className="absolute -inset-x-[100vw] h-px -translate-y-1/2 bg-ink/[0.09]"
            style={{ top: u(y) }}
          />
        ))}
        {cols.map((x) => (
          <span
            key={`c${x}`}
            data-line="y"
            className="absolute -inset-y-[100vh] w-px -translate-x-1/2 bg-ink/[0.09]"
            style={{ left: u(x) }}
          />
        ))}
      </div>

      {layout.pieces.map((p, i) => {
        const l = half(p.x === 0);
        const t = half(p.y === 0);
        const r = half(p.x + p.w === W);
        const b = half(p.y + p.h === H);
        return (
          <div
            key={i}
            data-piece
            className="absolute overflow-hidden bg-cream"
            style={{
              left: `calc(${u(p.x)} + ${l})`,
              top: `calc(${u(p.y)} + ${t})`,
              width: `calc(${u(p.w)} - ${l} - ${r})`,
              height: `calc(${u(p.h)} - ${t} - ${b})`,
              borderRadius: (p.r ?? [0, 0, 0, 0]).map(u).join(" "),
            }}
          >
            {/* the whole composition, shifted back so this piece shows its own slice */}
            <div
              className="absolute"
              style={{
                left: `calc(${u(-p.x)} - ${l})`,
                top: `calc(${u(-p.y)} - ${t})`,
                width: u(W),
                height: u(H),
              }}
            >
              {/* taller than the composition: room for the drift */}
              <div data-photo className="absolute inset-x-0 -inset-y-[7%] will-change-transform">
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes={sizes}
                  className="object-cover"
                  style={{ objectPosition: layout.position }}
                />
              </div>
            </div>
          </div>
        );
      })}

      {/* light hairlines over the photo */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {rows.slice(1, -1).map((y) => (
          <span
            key={`r${y}`}
            data-line="x"
            className="absolute inset-x-0 h-px -translate-y-1/2 bg-paper/35"
            style={{ top: u(y) }}
          />
        ))}
        {cols.slice(1, -1).map((x) => (
          <span
            key={`c${x}`}
            data-line="y"
            className="absolute inset-y-0 w-px -translate-x-1/2 bg-paper/35"
            style={{ left: u(x) }}
          />
        ))}
      </div>
    </div>
  );
}
