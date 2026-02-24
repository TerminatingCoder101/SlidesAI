"use client";

import { cn } from "@/lib/utils";
import { Slide, SlideTemplate, getTemplate } from "@/lib/types";
import { Loader2 } from "lucide-react";

interface SlidePreviewProps {
  slide: Slide;
  isActive?: boolean;
  isThumbnail?: boolean;
  onClick?: () => void;
  slideNumber?: number;
  globalTemplate: SlideTemplate;
}

function Decorations({ template, isThumbnail }: { template: SlideTemplate; isThumbnail: boolean }) {
  if (!template.decorations || template.decorations === "none") return null;
  const opacity = isThumbnail ? "0.15" : "0.12";

  if (template.decorations === "geometric") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-[20%] -right-[15%] h-[60%] w-[60%] rounded-full"
          style={{ background: template.accentColor, opacity }}
        />
        <div
          className="absolute -bottom-[10%] -left-[10%] h-[40%] w-[40%] rounded-full"
          style={{ background: template.accentColor, opacity }}
        />
      </div>
    );
  }

  if (template.decorations === "waves") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg className="absolute bottom-0 left-0 w-full" viewBox="0 0 1200 120" preserveAspectRatio="none" style={{ opacity: Number(opacity) * 2 }}>
          <path d="M0,60 C300,120 600,0 900,60 C1050,90 1150,30 1200,60 L1200,120 L0,120 Z" fill={template.accentColor} />
        </svg>
      </div>
    );
  }

  if (template.decorations === "dots") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ opacity: Number(opacity) * 1.5 }}>
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={`dots-${template.id}`} x="0" y="0" width={isThumbnail ? "12" : "30"} height={isThumbnail ? "12" : "30"} patternUnits="userSpaceOnUse">
              <circle cx={isThumbnail ? "1.5" : "3"} cy={isThumbnail ? "1.5" : "3"} r={isThumbnail ? "0.8" : "2"} fill={template.accentColor} />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#dots-${template.id})`} />
        </svg>
      </div>
    );
  }

  if (template.decorations === "stripe") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className={cn("absolute top-0 left-0 w-full", isThumbnail ? "h-1" : "h-2")}
          style={{ background: template.accentColor, opacity: 0.7 }}
        />
      </div>
    );
  }

  if (template.decorations === "corner") {
    const size = isThumbnail ? 20 : 80;
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute bottom-0 right-0"
          style={{
            width: 0,
            height: 0,
            borderLeft: `${size}px solid transparent`,
            borderBottom: `${size}px solid ${template.accentColor}`,
            opacity: 0.2,
          }}
        />
      </div>
    );
  }

  return null;
}

export default function SlidePreview({
  slide,
  isActive = false,
  isThumbnail = false,
  onClick,
  slideNumber,
  globalTemplate,
}: SlidePreviewProps) {
  const isLoading = slide.isGeneratingText || slide.isGeneratingImage;
  const hasContent = !!(slide.title || slide.content || slide.bulletPoints.length > 0);
  const template = getTemplate(slide.templateId, globalTemplate.id);

  const bgStyle: React.CSSProperties = template.bg.startsWith("linear-gradient")
    ? { background: template.bg }
    : { backgroundColor: template.bg };

  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative overflow-hidden rounded-lg transition-all duration-200",
        isThumbnail
          ? cn(
              "cursor-pointer border-2",
              isActive
                ? "border-blue-500 shadow-md shadow-blue-500/15"
                : "border-gray-200 hover:border-gray-300"
            )
          : "border border-gray-200 shadow-sm"
      )}
    >
      {isThumbnail && slideNumber !== undefined && (
        <div className="absolute top-1 left-1 z-10 flex h-4 w-4 items-center justify-center rounded bg-black/50 text-[8px] font-medium text-white">
          {slideNumber}
        </div>
      )}

      <div
        className={cn(isThumbnail ? "aspect-video" : "aspect-video w-full")}
        style={bgStyle}
      >
        <Decorations template={template} isThumbnail={isThumbnail} />

        {isLoading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className={cn("animate-spin", isThumbnail ? "h-4 w-4" : "h-8 w-8")} style={{ color: template.titleColor }} />
              {!isThumbnail && (
                <span className="text-sm" style={{ color: template.bodyColor }}>
                  {slide.isGeneratingText ? "Generating text..." : "Generating image..."}
                </span>
              )}
            </div>
          </div>
        )}

        <div className={cn("relative z-10 flex h-full flex-col", isThumbnail ? "p-2.5" : "p-10")}>
          {slide.layout === "title" && <TitleLayout slide={slide} isThumbnail={isThumbnail} hasContent={hasContent} template={template} />}
          {slide.layout === "content" && <ContentLayout slide={slide} isThumbnail={isThumbnail} hasContent={hasContent} template={template} />}
          {(slide.layout === "image-left" || slide.layout === "image-right") && <ImageSideLayout slide={slide} isThumbnail={isThumbnail} hasContent={hasContent} template={template} />}
          {slide.layout === "full-image" && <FullImageLayout slide={slide} isThumbnail={isThumbnail} hasContent={hasContent} template={template} />}
        </div>

        {/* Custom elements */}
        {slide.elements.length > 0 && (
          <div className="absolute inset-0 z-20 pointer-events-none">
            {slide.elements.map((el) => {
              const clipPath = el.shape === "triangle"
                ? "polygon(50% 0%, 100% 100%, 0% 100%)"
                : el.shape === "diamond"
                ? "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)"
                : el.shape === "arrow-right"
                ? "polygon(0% 20%, 60% 20%, 60% 0%, 100% 50%, 60% 100%, 60% 80%, 0% 80%)"
                : el.shape === "star"
                ? "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)"
                : undefined;
              const borderRadius = el.shape === "circle" ? "50%" : el.shape === "rounded-rectangle" ? "12px" : undefined;
              const scale = isThumbnail ? 0.45 : 1;

              return (
                <div
                  key={el.id}
                  className="absolute overflow-hidden"
                  style={{
                    left: `${el.x}%`,
                    top: `${el.y}%`,
                    width: `${el.width}%`,
                    height: el.shape === "line" ? "3px" : `${el.height}%`,
                    backgroundColor: el.backgroundColor || "transparent",
                    borderRadius,
                    clipPath,
                    border: el.borderWidth && el.borderColor
                      ? `${el.borderWidth}px solid ${el.borderColor}`
                      : el.shape === "line"
                      ? `2px solid ${el.backgroundColor || "#4285f4"}`
                      : undefined,
                    zIndex: el.zIndex || 0,
                  }}
                >
                  {el.text && (
                    <div
                      className="flex h-full w-full items-center p-1"
                      style={{
                        fontSize: (el.fontSize || 14) * scale,
                        fontFamily: el.fontFamily,
                        fontWeight: el.bold ? "bold" : "normal",
                        fontStyle: el.italic ? "italic" : "normal",
                        textDecoration: el.underline ? "underline" : "none",
                        textAlign: el.textAlign || "left",
                        color: el.color,
                        lineHeight: 1.3,
                      }}
                    >
                      <span className="w-full whitespace-pre-wrap break-words">{el.text}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

interface LayoutProps {
  slide: Slide;
  isThumbnail: boolean;
  hasContent: boolean;
  template: SlideTemplate;
}

function PlaceholderContent({ isThumbnail, template }: { isThumbnail: boolean; template: SlideTemplate }) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <p className={cn("font-medium", isThumbnail ? "text-[7px]" : "text-base")} style={{ color: template.placeholderColor }}>
        Enter a prompt to generate content
      </p>
    </div>
  );
}

function TitleLayout({ slide, isThumbnail, hasContent, template }: LayoutProps) {
  if (!hasContent) return <PlaceholderContent isThumbnail={isThumbnail} template={template} />;
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      {slide.imageUrl && (
        <div className="absolute inset-0 z-0">
          <img src={slide.imageUrl} alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-black/10" />
        </div>
      )}
      <div className="relative z-10">
        <h2 className={cn("font-bold leading-tight", isThumbnail ? "text-[9px]" : "text-5xl")} style={{ color: template.titleColor }}>
          {slide.title}
        </h2>
        {slide.subtitle && (
          <p className={cn(isThumbnail ? "text-[6px] mt-0.5" : "text-xl mt-4")} style={{ color: template.bodyColor }}>
            {slide.subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

function ContentLayout({ slide, isThumbnail, hasContent, template }: LayoutProps) {
  if (!hasContent) return <PlaceholderContent isThumbnail={isThumbnail} template={template} />;
  return (
    <div className="flex h-full flex-col justify-center">
      <h2 className={cn("font-bold", isThumbnail ? "text-[8px]" : "text-3xl")} style={{ color: template.titleColor }}>
        {slide.title}
      </h2>
      {slide.bulletPoints.length > 0 && (
        <ul className={cn("mt-2 space-y-0.5", isThumbnail ? "mt-1" : "mt-6 space-y-3")}>
          {slide.bulletPoints.map((point, i) => (
            <li
              key={i}
              className={cn("flex items-start gap-2", isThumbnail ? "text-[5px] gap-1" : "text-lg gap-3")}
              style={{ color: template.bodyColor }}
            >
              <span
                className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", isThumbnail && "mt-0.5 h-0.5 w-0.5")}
                style={{ backgroundColor: template.bulletColor }}
              />
              {point}
            </li>
          ))}
        </ul>
      )}
      {!slide.bulletPoints.length && slide.content && (
        <p className={cn(isThumbnail ? "text-[5px] mt-0.5" : "text-lg mt-4")} style={{ color: template.bodyColor }}>
          {slide.content}
        </p>
      )}
    </div>
  );
}

function ImageSideLayout({ slide, isThumbnail, hasContent, template }: LayoutProps) {
  if (!hasContent) return <PlaceholderContent isThumbnail={isThumbnail} template={template} />;
  const imageOnLeft = slide.layout === "image-left";
  return (
    <div className={cn("flex h-full gap-3", imageOnLeft ? "flex-row" : "flex-row-reverse", isThumbnail && "gap-1")}>
      <div className="flex w-1/2 items-center justify-center overflow-hidden rounded-md">
        {slide.imageUrl ? (
          <img src={slide.imageUrl} alt="" className="h-full w-full rounded-md object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-md" style={{ backgroundColor: `${template.bulletColor}22`, border: `1px solid ${template.bulletColor}33` }}>
            <span className={cn(isThumbnail ? "text-[5px]" : "text-sm")} style={{ color: template.placeholderColor }}>Image</span>
          </div>
        )}
      </div>
      <div className="flex w-1/2 flex-col justify-center">
        <h2 className={cn("font-bold", isThumbnail ? "text-[7px]" : "text-2xl")} style={{ color: template.titleColor }}>
          {slide.title}
        </h2>
        {slide.bulletPoints.length > 0 && (
          <ul className={cn("mt-1 space-y-0.5", isThumbnail ? "mt-0.5" : "mt-4 space-y-2")}>
            {slide.bulletPoints.slice(0, 4).map((point, i) => (
              <li
                key={i}
                className={cn("flex items-start gap-1.5", isThumbnail ? "text-[4px] gap-0.5" : "text-base gap-2")}
                style={{ color: template.bodyColor }}
              >
                <span
                  className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", isThumbnail && "mt-0.5 h-0.5 w-0.5")}
                  style={{ backgroundColor: template.bulletColor }}
                />
                {point}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function FullImageLayout({ slide, isThumbnail, hasContent, template }: LayoutProps) {
  if (!hasContent) return <PlaceholderContent isThumbnail={isThumbnail} template={template} />;
  return (
    <div className="relative flex h-full flex-col justify-end">
      {slide.imageUrl && (
        <div className={cn("absolute inset-0", isThumbnail ? "-m-2.5" : "-m-10")}>
          <img src={slide.imageUrl} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        </div>
      )}
      <div className="relative z-10">
        <h2
          className={cn("font-bold", isThumbnail ? "text-[8px]" : "text-3xl")}
          style={{ color: slide.imageUrl ? "#ffffff" : template.titleColor }}
        >
          {slide.title}
        </h2>
        {slide.subtitle && (
          <p
            className={cn(isThumbnail ? "text-[5px]" : "text-lg mt-2")}
            style={{ color: slide.imageUrl ? "rgba(255,255,255,0.8)" : template.bodyColor }}
          >
            {slide.subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
