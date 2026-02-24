"use client";

import { Slide, SlideTemplate } from "@/lib/types";
import SlidePreview from "./SlidePreview";
import { Plus } from "lucide-react";

interface SlidePanelProps {
  slides: Slide[];
  activeIndex: number;
  onSelectSlide: (index: number) => void;
  onAddSlide: () => void;
  globalTemplate: SlideTemplate;
}

export default function SlidePanel({
  slides,
  activeIndex,
  onSelectSlide,
  onAddSlide,
  globalTemplate,
}: SlidePanelProps) {
  return (
    <aside className="flex w-52 shrink-0 flex-col border-r border-gray-200 bg-gray-50/80">
      <div className="flex items-center justify-between px-4 py-2.5">
        <span className="text-xs font-medium tracking-wide text-gray-400 uppercase">
          Slides
        </span>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto px-3 pb-3 scrollbar-thin">
        {slides.map((slide, index) => (
          <SlidePreview
            key={slide.id}
            slide={slide}
            isActive={index === activeIndex}
            isThumbnail
            onClick={() => onSelectSlide(index)}
            slideNumber={index + 1}
            globalTemplate={globalTemplate}
          />
        ))}
        <button
          onClick={onAddSlide}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-gray-200 py-3 text-xs text-gray-400 transition-all hover:border-gray-300 hover:text-gray-500"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Slide
        </button>
      </div>
    </aside>
  );
}
