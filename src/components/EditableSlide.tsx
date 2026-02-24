"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { Slide, SlideElement, SlideTemplate, getTemplate } from "@/lib/types";
import { cn } from "@/lib/utils";
import SlidePreview from "./SlidePreview";
import { EditorTool } from "./EditorToolbar";

interface EditableSlideProps {
  slide: Slide;
  globalTemplate: SlideTemplate;
  activeTool: EditorTool;
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, updates: Partial<SlideElement>) => void;
  onAddTextbox: (x: number, y: number) => void;
  onToolReset: () => void;
}

const HANDLE_SIZE = 8;
const MIN_SIZE = 3;

function getShapeClipPath(shape: string | undefined): string | undefined {
  switch (shape) {
    case "triangle":
      return "polygon(50% 0%, 100% 100%, 0% 100%)";
    case "diamond":
      return "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)";
    case "arrow-right":
      return "polygon(0% 20%, 60% 20%, 60% 0%, 100% 50%, 60% 100%, 60% 80%, 0% 80%)";
    case "star":
      return "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)";
    default:
      return undefined;
  }
}

function ElementRenderer({
  el,
  isSelected,
  containerRect,
  onSelect,
  onUpdate,
  onDoubleClick,
  isEditing,
}: {
  el: SlideElement;
  isSelected: boolean;
  containerRect: DOMRect | null;
  onSelect: () => void;
  onUpdate: (updates: Partial<SlideElement>) => void;
  onDoubleClick: () => void;
  isEditing: boolean;
}) {
  const elRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [resizing, setResizing] = useState<string | null>(null);
  const dragStart = useRef({ mx: 0, my: 0, x: 0, y: 0, w: 0, h: 0 });

  const onMouseDownMove = useCallback(
    (e: React.MouseEvent) => {
      if (isEditing) return;
      e.stopPropagation();
      onSelect();
      setDragging(true);
      dragStart.current = { mx: e.clientX, my: e.clientY, x: el.x, y: el.y, w: el.width, h: el.height };
    },
    [el.x, el.y, el.width, el.height, onSelect, isEditing]
  );

  const onMouseDownResize = useCallback(
    (e: React.MouseEvent, handle: string) => {
      e.stopPropagation();
      e.preventDefault();
      setResizing(handle);
      dragStart.current = { mx: e.clientX, my: e.clientY, x: el.x, y: el.y, w: el.width, h: el.height };
    },
    [el.x, el.y, el.width, el.height]
  );

  useEffect(() => {
    if (!dragging && !resizing) return;
    if (!containerRect) return;

    function onMouseMove(e: MouseEvent) {
      const dx = ((e.clientX - dragStart.current.mx) / containerRect!.width) * 100;
      const dy = ((e.clientY - dragStart.current.my) / containerRect!.height) * 100;

      if (dragging) {
        onUpdate({
          x: Math.max(0, Math.min(100 - dragStart.current.w, dragStart.current.x + dx)),
          y: Math.max(0, Math.min(100 - dragStart.current.h, dragStart.current.y + dy)),
        });
      } else if (resizing) {
        const { x, y, w, h } = dragStart.current;
        let nx = x, ny = y, nw = w, nh = h;

        if (resizing.includes("e")) nw = Math.max(MIN_SIZE, w + dx);
        if (resizing.includes("w")) { nw = Math.max(MIN_SIZE, w - dx); nx = x + dx; }
        if (resizing.includes("s")) nh = Math.max(MIN_SIZE, h + dy);
        if (resizing.includes("n")) { nh = Math.max(MIN_SIZE, h - dy); ny = y + dy; }

        onUpdate({ x: nx, y: ny, width: nw, height: nh });
      }
    }

    function onMouseUp() {
      setDragging(false);
      setResizing(null);
    }

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [dragging, resizing, containerRect, onUpdate]);

  const isShape = el.type === "shape";
  const borderRadius =
    el.shape === "circle" ? "50%" : el.shape === "rounded-rectangle" ? "12px" : undefined;
  const clipPath = getShapeClipPath(el.shape);

  const textStyle: React.CSSProperties = {
    fontSize: el.fontSize,
    fontFamily: el.fontFamily,
    fontWeight: el.bold ? "bold" : "normal",
    fontStyle: el.italic ? "italic" : "normal",
    textDecoration: el.underline ? "underline" : "none",
    textAlign: el.textAlign || "left",
    color: el.color,
    lineHeight: 1.4,
  };

  return (
    <div
      ref={elRef}
      className={cn("absolute", dragging || resizing ? "cursor-grabbing" : "cursor-grab")}
      style={{
        left: `${el.x}%`,
        top: `${el.y}%`,
        width: `${el.width}%`,
        height: el.shape === "line" ? "3px" : `${el.height}%`,
        zIndex: el.zIndex || 0,
      }}
      onMouseDown={onMouseDownMove}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onDoubleClick();
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Element body */}
      <div
        className="h-full w-full overflow-hidden"
        style={{
          backgroundColor: el.backgroundColor || "transparent",
          borderRadius,
          clipPath,
          border:
            el.borderWidth && el.borderColor
              ? `${el.borderWidth}px solid ${el.borderColor}`
              : el.shape === "line"
              ? `2px solid ${el.backgroundColor || "#4285f4"}`
              : undefined,
        }}
      >
        {(el.type === "textbox" || (isShape && el.text)) && (
          <div
            className="flex h-full w-full items-center p-2"
            style={textStyle}
          >
            {isEditing ? (
              <div
                contentEditable
                suppressContentEditableWarning
                className="h-full w-full outline-none"
                style={textStyle}
                onBlur={(e) =>
                  onUpdate({ text: e.currentTarget.textContent || "" })
                }
                dangerouslySetInnerHTML={{ __html: el.text || "" }}
              />
            ) : (
              <span className="pointer-events-none w-full whitespace-pre-wrap break-words">
                {el.text}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Selection outline + handles */}
      {isSelected && (
        <>
          <div className="pointer-events-none absolute inset-0 border-2 border-blue-500" style={{ borderRadius }} />
          {["nw", "ne", "sw", "se", "n", "s", "e", "w"].map((handle) => {
            const style: React.CSSProperties = {
              position: "absolute",
              width: HANDLE_SIZE,
              height: HANDLE_SIZE,
              backgroundColor: "white",
              border: "2px solid #4285f4",
              borderRadius: 2,
              zIndex: 10,
              cursor: `${handle}-resize`,
            };
            if (handle.includes("n")) style.top = -HANDLE_SIZE / 2;
            if (handle.includes("s")) style.bottom = -HANDLE_SIZE / 2;
            if (handle.includes("w")) style.left = -HANDLE_SIZE / 2;
            if (handle.includes("e")) style.right = -HANDLE_SIZE / 2;
            if (handle === "n" || handle === "s") { style.left = "50%"; style.marginLeft = -HANDLE_SIZE / 2; }
            if (handle === "e" || handle === "w") { style.top = "50%"; style.marginTop = -HANDLE_SIZE / 2; }

            return (
              <div
                key={handle}
                style={style}
                onMouseDown={(e) => onMouseDownResize(e, handle)}
              />
            );
          })}
        </>
      )}
    </div>
  );
}

export default function EditableSlide({
  slide,
  globalTemplate,
  activeTool,
  selectedElementId,
  onSelectElement,
  onUpdateElement,
  onAddTextbox,
  onToolReset,
}: EditableSlideProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerRect, setContainerRect] = useState<DOMRect | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    function measure() {
      if (containerRef.current) setContainerRect(containerRef.current.getBoundingClientRect());
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if (activeTool === "textbox" && containerRect) {
        const rect = containerRef.current!.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        onAddTextbox(x, y);
        onToolReset();
      } else {
        onSelectElement(null);
        setEditingId(null);
      }
    },
    [activeTool, containerRect, onAddTextbox, onSelectElement, onToolReset]
  );

  return (
    <div className="w-full max-w-4xl slide-transition">
      <div
        ref={containerRef}
        className={cn(
          "relative overflow-hidden rounded-lg border border-gray-200 shadow-sm",
          activeTool === "textbox" && "cursor-crosshair"
        )}
        onClick={handleCanvasClick}
      >
        <SlidePreview slide={slide} globalTemplate={globalTemplate} />

        {/* Overlay for custom elements */}
        <div className="absolute inset-0 z-20">
          {slide.elements.map((el) => (
            <ElementRenderer
              key={el.id}
              el={el}
              isSelected={selectedElementId === el.id}
              containerRect={containerRect}
              onSelect={() => {
                onSelectElement(el.id);
                if (editingId !== el.id) setEditingId(null);
              }}
              onUpdate={(updates) => onUpdateElement(el.id, updates)}
              onDoubleClick={() => {
                onSelectElement(el.id);
                if (el.type === "textbox" || el.text !== undefined) setEditingId(el.id);
              }}
              isEditing={editingId === el.id}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
