"use client";

import { useCallback, useEffect, useState } from "react";
import { Slide, SlideTemplate } from "@/lib/types";
import SlidePreview from "./SlidePreview";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

interface PresentationViewProps {
  slides: Slide[];
  initialSlide?: number;
  onClose: () => void;
  globalTemplate: SlideTemplate;
}

export default function PresentationView({
  slides,
  initialSlide = 0,
  onClose,
  globalTemplate,
}: PresentationViewProps) {
  const [currentIndex, setCurrentIndex] = useState(initialSlide);

  const goNext = useCallback(() => {
    setCurrentIndex((i) => Math.min(i + 1, slides.length - 1));
  }, [slides.length]);

  const goPrev = useCallback(() => {
    setCurrentIndex((i) => Math.max(i - 1, 0));
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === " ") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <button
        onClick={onClose}
        className="absolute top-6 right-6 z-50 rounded-full bg-white/10 p-2 text-white/70 backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white"
      >
        <X className="h-5 w-5" />
      </button>

      <div className="absolute bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-white/10 px-4 py-1.5 text-sm text-white/60 backdrop-blur-sm">
        {currentIndex + 1} / {slides.length}
      </div>

      {currentIndex > 0 && (
        <button
          onClick={goPrev}
          className="absolute left-6 z-50 rounded-full bg-white/10 p-3 text-white/70 backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}
      {currentIndex < slides.length - 1 && (
        <button
          onClick={goNext}
          className="absolute right-6 z-50 rounded-full bg-white/10 p-3 text-white/70 backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      )}

      <div className="w-full max-w-6xl px-12">
        <SlidePreview slide={slides[currentIndex]} globalTemplate={globalTemplate} />
      </div>
    </div>
  );
}
