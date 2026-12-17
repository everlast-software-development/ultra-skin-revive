"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Link2 } from "lucide-react";
import ArrowButton from "@/components/ui/ArrowButton";
import { cn } from "@/lib/cn";

const COPIED = "Link copied";
const FAILED = "Couldn’t copy the link";

/** Round button that opens the phone's share sheet, or copies the link where there is none. */
export default function ShareButton({ name, className }: { name: string; className?: string }) {
  // the text stays while the note fades out
  const [note, setNote] = useState({ text: "", show: false });
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const say = (text: string) => {
    setNote({ text, show: true });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNote({ text, show: false }), 2200);
  };

  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    // desktop browsers have a share sheet too, but copying is what people expect there
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: name, url });
      } catch {
        // closed without sharing
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      say(COPIED);
    } catch {
      say(FAILED);
    }
  };

  const Icon = note.show && note.text === COPIED ? Check : Link2;

  return (
    <div className="relative flex shrink-0">
      <ArrowButton
        label={`Share ${name}`}
        onClick={share}
        icon={<Icon strokeWidth={1.35} className="size-[36%]" />}
        className={className}
      />
      <span
        role="status"
        className={cn(
          "pointer-events-none absolute bottom-[calc(100%+0.6rem)] left-0 whitespace-nowrap rounded-full bg-ink px-4 py-2 text-[0.8125rem] leading-none text-paper",
          "transition-[opacity,translate] duration-500 ease-out-expo",
          !note.show && "translate-y-2 opacity-0",
        )}
      >
        {note.text}
      </span>
    </div>
  );
}
