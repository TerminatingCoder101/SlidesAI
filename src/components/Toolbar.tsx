"use client";

import { Presentation, Download, Plus, Sparkles, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToolbarProps {
  onAddSlide: () => void;
  onGenerateAll: () => void;
  onPresent: () => void;
  onExport: () => void;
  onClearAll: () => void;
  slideCount: number;
  isGenerating: boolean;
}

export default function Toolbar({
  onAddSlide,
  onGenerateAll,
  onPresent,
  onExport,
  onClearAll,
  slideCount,
  isGenerating,
}: ToolbarProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-5">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-800">
            <Presentation className="h-4 w-4 text-white" />
          </div>
          <h1 className="text-base font-semibold text-gray-900">SlidesAI</h1>
        </div>
        <div className="ml-2 h-5 w-px bg-gray-200" />
        <span className="text-sm text-gray-400">
          {slideCount} {slideCount === 1 ? "slide" : "slides"}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={onAddSlide}
          className="flex h-8 items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 text-sm text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Slide
        </button>

        <button
          onClick={onGenerateAll}
          disabled={isGenerating}
          className={cn(
            "flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
            isGenerating
              ? "cursor-not-allowed bg-gray-100 text-gray-400"
              : "bg-gray-800 text-white hover:bg-gray-700"
          )}
        >
          <Sparkles className={cn("h-3.5 w-3.5", isGenerating && "animate-spin")} />
          {isGenerating ? "Generating..." : "Generate All"}
        </button>

        <div className="mx-0.5 h-5 w-px bg-gray-200" />

        <button
          onClick={onPresent}
          className="flex h-8 items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 text-sm text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
        >
          <Presentation className="h-3.5 w-3.5" />
          Present
        </button>

        <button
          onClick={onExport}
          className="flex h-8 items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 text-sm text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
        >
          <Download className="h-3.5 w-3.5" />
          Export
        </button>

        <button
          onClick={onClearAll}
          className="flex h-8 items-center rounded-md border border-gray-200 bg-white px-2 text-sm text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 hover:border-red-200"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
