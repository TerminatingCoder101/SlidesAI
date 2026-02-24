"use client";

import { Slide, SlideLayout, SlideTemplate, SLIDE_TEMPLATES, getTemplate } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  Sparkles,
  Image as ImageIcon,
  ChevronDown,
  Type,
  Layout,
  Palette,
  Trash2,
  Globe,
  Check,
} from "lucide-react";
import { useState } from "react";

interface PromptPanelProps {
  slide: Slide;
  slideIndex: number;
  onUpdatePrompt: (prompt: string) => void;
  onGenerateText: () => void;
  onGenerateImage: () => void;
  onChangeLayout: (layout: SlideLayout) => void;
  onChangeSlideTemplate: (templateId: string | null) => void;
  onChangeGlobalTemplate: (templateId: string) => void;
  onDeleteSlide: () => void;
  canDelete: boolean;
  globalTemplate: SlideTemplate;
}

const LAYOUTS: { value: SlideLayout; label: string; desc: string }[] = [
  { value: "title", label: "Title", desc: "Centered title & subtitle" },
  { value: "content", label: "Content", desc: "Title with bullet points" },
  { value: "image-left", label: "Image Left", desc: "Image on the left side" },
  { value: "image-right", label: "Image Right", desc: "Image on the right side" },
  { value: "full-image", label: "Full Image", desc: "Full background image" },
];

function TemplateSwatch({ template, isSelected, onClick, size = "normal" }: {
  template: SlideTemplate;
  isSelected: boolean;
  onClick: () => void;
  size?: "normal" | "small";
}) {
  const bgStyle: React.CSSProperties = template.bg.startsWith("linear-gradient")
    ? { background: template.bg }
    : { backgroundColor: template.bg };

  return (
    <button
      onClick={onClick}
      className={cn(
        "relative overflow-hidden rounded-md border-2 transition-all",
        size === "small" ? "h-10 w-full" : "aspect-video w-full",
        isSelected
          ? "border-blue-500 shadow-sm"
          : "border-gray-200 hover:border-gray-300"
      )}
      style={bgStyle}
      title={template.name}
    >
      <div className={cn("flex h-full flex-col justify-center px-2", size === "small" ? "gap-0" : "gap-0.5 px-3")}>
        <div
          className={cn("rounded-sm", size === "small" ? "h-1 w-8" : "h-1.5 w-12")}
          style={{ backgroundColor: template.titleColor, opacity: 0.8 }}
        />
        <div
          className={cn("rounded-sm", size === "small" ? "h-0.5 w-6" : "h-1 w-8")}
          style={{ backgroundColor: template.bodyColor, opacity: 0.5 }}
        />
        <div
          className={cn("rounded-sm", size === "small" ? "h-0.5 w-5" : "h-1 w-6")}
          style={{ backgroundColor: template.bodyColor, opacity: 0.3 }}
        />
      </div>
      {isSelected && (
        <div className="absolute top-0.5 right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-blue-500">
          <Check className="h-2 w-2 text-white" />
        </div>
      )}
    </button>
  );
}

export default function PromptPanel({
  slide,
  slideIndex,
  onUpdatePrompt,
  onGenerateText,
  onGenerateImage,
  onChangeLayout,
  onChangeSlideTemplate,
  onChangeGlobalTemplate,
  onDeleteSlide,
  canDelete,
  globalTemplate,
}: PromptPanelProps) {
  const [showLayouts, setShowLayouts] = useState(false);
  const [templateTab, setTemplateTab] = useState<"global" | "slide">("global");

  const activeTemplate = getTemplate(slide.templateId, globalTemplate.id);

  return (
    <aside className="flex w-80 shrink-0 flex-col border-l border-gray-200 bg-white">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-2.5">
        <span className="text-xs font-medium tracking-wide text-gray-400 uppercase">
          Slide {slideIndex + 1}
        </span>
        {canDelete && (
          <button
            onClick={onDeleteSlide}
            className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-5 scrollbar-thin">
        {/* Prompt Input */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-500">
            <Type className="h-3.5 w-3.5" />
            Slide Prompt
          </label>
          <textarea
            value={slide.prompt}
            onChange={(e) => onUpdatePrompt(e.target.value)}
            placeholder="Describe what this slide should contain..."
            className="h-24 w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-800 placeholder:text-gray-300 transition-colors focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-400/30"
          />
        </div>

        {/* Generate Buttons */}
        <div className="flex gap-2">
          <button
            onClick={onGenerateText}
            disabled={!slide.prompt || slide.isGeneratingText}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors",
              !slide.prompt || slide.isGeneratingText
                ? "cursor-not-allowed bg-gray-50 text-gray-300 border border-gray-100"
                : "bg-gray-800 text-white hover:bg-gray-700"
            )}
          >
            <Sparkles className={cn("h-3.5 w-3.5", slide.isGeneratingText && "animate-spin")} />
            {slide.isGeneratingText ? "..." : "Text"}
          </button>
          <button
            onClick={onGenerateImage}
            disabled={(!slide.imagePrompt && !slide.prompt) || slide.isGeneratingImage}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors",
              (!slide.imagePrompt && !slide.prompt) || slide.isGeneratingImage
                ? "cursor-not-allowed bg-gray-50 text-gray-300 border border-gray-100"
                : "bg-emerald-600 text-white hover:bg-emerald-500"
            )}
          >
            <ImageIcon className={cn("h-3.5 w-3.5", slide.isGeneratingImage && "animate-spin")} />
            {slide.isGeneratingImage ? "..." : "Image"}
          </button>
        </div>

        {/* Layout Selector */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-500">
            <Layout className="h-3.5 w-3.5" />
            Layout
          </label>
          <button
            onClick={() => setShowLayouts(!showLayouts)}
            className="flex w-full items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 transition-colors hover:border-gray-300"
          >
            {LAYOUTS.find((l) => l.value === slide.layout)?.label}
            <ChevronDown className={cn("h-4 w-4 text-gray-400 transition-transform", showLayouts && "rotate-180")} />
          </button>
          {showLayouts && (
            <div className="mt-1.5 space-y-0.5 rounded-lg border border-gray-200 bg-white p-1.5 shadow-sm">
              {LAYOUTS.map((layout) => (
                <button
                  key={layout.value}
                  onClick={() => {
                    onChangeLayout(layout.value);
                    setShowLayouts(false);
                  }}
                  className={cn(
                    "flex w-full flex-col rounded-md px-3 py-1.5 text-left transition-colors",
                    slide.layout === layout.value
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-600 hover:bg-gray-50"
                  )}
                >
                  <span className="text-sm font-medium">{layout.label}</span>
                  <span className={cn("text-xs", slide.layout === layout.value ? "text-blue-400" : "text-gray-400")}>{layout.desc}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Theme / Background */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-500">
            <Palette className="h-3.5 w-3.5" />
            Theme
          </label>

          {/* Tabs: Global vs This Slide */}
          <div className="mb-3 flex rounded-lg bg-gray-100 p-0.5">
            <button
              onClick={() => setTemplateTab("global")}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors",
                templateTab === "global"
                  ? "bg-white text-gray-800 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              <Globe className="h-3 w-3" />
              All Slides
            </button>
            <button
              onClick={() => setTemplateTab("slide")}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors",
                templateTab === "slide"
                  ? "bg-white text-gray-800 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              <Palette className="h-3 w-3" />
              This Slide
            </button>
          </div>

          {templateTab === "global" ? (
            <div className="grid grid-cols-3 gap-2">
              {SLIDE_TEMPLATES.map((t) => (
                <TemplateSwatch
                  key={t.id}
                  template={t}
                  isSelected={globalTemplate.id === t.id}
                  onClick={() => onChangeGlobalTemplate(t.id)}
                />
              ))}
            </div>
          ) : (
            <div>
              <button
                onClick={() => onChangeSlideTemplate(null)}
                className={cn(
                  "mb-2 flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                  slide.templateId === null
                    ? "border-blue-200 bg-blue-50 text-blue-700"
                    : "border-gray-200 text-gray-500 hover:bg-gray-50"
                )}
              >
                <Globe className="h-3 w-3" />
                Use global theme ({globalTemplate.name})
              </button>
              <div className="grid grid-cols-3 gap-2">
                {SLIDE_TEMPLATES.map((t) => (
                  <TemplateSwatch
                    key={t.id}
                    template={t}
                    isSelected={slide.templateId === t.id}
                    onClick={() => onChangeSlideTemplate(t.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Image Prompt */}
        {slide.imagePrompt && (
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <ImageIcon className="h-3.5 w-3.5" />
              Image Prompt
            </label>
            <p className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2.5 text-xs leading-relaxed text-gray-400">
              {slide.imagePrompt}
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
