import { Leaf, Stethoscope } from "lucide-react";
import DrawLine from "@/components/anim/DrawLine";
import Reveal from "@/components/anim/Reveal";
import SplitReveal from "@/components/anim/SplitReveal";
import Tag from "@/components/ui/Tag";
import type { Product } from "@/lib/data";

/**
 * The description: body copy under the buttons on phones, a large statement on
 * desktop. Phones also get the note here (desktop shows it beside the product).
 */
export default function ProductStory({ product }: { product: Product }) {
  const NoteIcon = product.professional ? Stethoscope : Leaf;
  return (
    <section
      aria-labelledby="description-heading"
      className="bg-paper px-page py-14 md:py-20 lg:grid lg:grid-cols-12 lg:gap-x-[clamp(0.75rem,1.25vw,2rem)] lg:py-[clamp(6rem,9.5vw,13rem)]"
    >
      <div className="relative max-lg:sr-only lg:col-span-4 lg:pt-[0.4vw]">
        <h2 id="description-heading">
          <Tag>Description</Tag>
        </h2>
        {/* hairline from the label down to the text */}
        <DrawLine
          d="M0 14C62 -14 150 6 166 112"
          head="M159.5 105.5L166 112L171 104.5"
          viewBox="0 0 172 112"
          scrub={false}
          start="top 80%"
          className="absolute left-[11vw] top-[1.1vw] hidden w-[12vw] lg:block"
        />
      </div>
      <SplitReveal
        as="p"
        className="text-pretty text-[1.0625rem] leading-[1.4] md:text-[1.25rem] lg:col-span-8 lg:text-[clamp(1.35rem,1.98vw,3.2rem)] lg:leading-[1.24] lg:tracking-[-0.012em]"
      >
        {product.description}
      </SplitReveal>

      <Reveal y={20} className="mt-10 lg:hidden">
        <span aria-hidden className="grid size-14 place-items-center rounded-full bg-ink text-paper">
          <NoteIcon strokeWidth={1.3} className="size-6" />
        </span>
        <p className="serif-i mt-4 max-w-[22em] text-pretty text-[1.375rem] leading-[1.18] text-ink-soft">
          {product.professional ? product.usage.body : product.short}
        </p>
      </Reveal>
    </section>
  );
}
