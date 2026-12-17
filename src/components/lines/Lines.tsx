import LinesDeck from "@/components/lines/LinesDeck";
import PicksSlider from "@/components/lines/PicksSlider";
import CollectionShowcase from "@/components/sections/CollectionShowcase";
import { lines } from "@/lib/data";

/** The four lines: split showcases from tablets up, two swipe sliders on phones. */
export default function Lines() {
  return (
    <div id="lines">
      <div className="md:hidden">
        <LinesDeck />
        <PicksSlider />
      </div>
      <div className="hidden md:block">
        {lines.map((line, i) => (
          <CollectionShowcase key={line.slug} line={line} imageSide={i % 2 === 0 ? "left" : "right"} />
        ))}
      </div>
    </div>
  );
}
