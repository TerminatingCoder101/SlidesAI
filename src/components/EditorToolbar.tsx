"use client";

import { SlideElement, ShapeType } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  Type,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Square,
  Circle,
  Triangle,
  Diamond,
  ArrowRight,
  Star,
  Minus,
  ChevronDown,
  MousePointer2,
  Pipette,
  PaintBucket,
  Copy,
  Trash2,
} from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";

export type EditorTool = "select" | "textbox" | "shape";

interface EditorToolbarProps {
  activeTool: EditorTool;
  onSetTool: (tool: EditorTool) => void;
  selectedElement: SlideElement | null;
  onUpdateElement: (updates: Partial<SlideElement>) => void;
  onDeleteElement: () => void;
  onDuplicateElement: () => void;
  onInsertShape: (shape: ShapeType) => void;
}

const FONTS = [
  "sans-serif",
  "serif",
  "monospace",
  "Georgia",
  "Times New Roman",
  "Arial",
  "Helvetica",
  "Verdana",
  "Trebuchet MS",
  "Courier New",
  "Impact",
  "Comic Sans MS",
];

const FONT_SIZES = [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 96];

const SHAPES: { shape: ShapeType; icon: typeof Square; label: string }[] = [
  { shape: "rectangle", icon: Square, label: "Rectangle" },
  { shape: "rounded-rectangle", icon: Square, label: "Rounded" },
  { shape: "circle", icon: Circle, label: "Circle" },
  { shape: "triangle", icon: Triangle, label: "Triangle" },
  { shape: "diamond", icon: Diamond, label: "Diamond" },
  { shape: "arrow-right", icon: ArrowRight, label: "Arrow" },
  { shape: "star", icon: Star, label: "Star" },
  { shape: "line", icon: Minus, label: "Line" },
];

function ColorPicker({
  value,
  onChange,
  label,
  icon: Icon,
}: {
  value: string;
  onChange: (color: string) => void;
  label: string;
  icon: typeof Pipette;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const displayColor = value === "transparent" ? "#ffffff" : value;

  return (
    <button
      className="group relative flex h-7 items-center gap-1 rounded border border-gray-200 px-1.5 transition-colors hover:bg-gray-50"
      title={label}
      onClick={() => inputRef.current?.click()}
    >
      <Icon className="h-3.5 w-3.5 text-gray-500" />
      <div
        className="h-3.5 w-3.5 rounded-sm border border-gray-300"
        style={{ backgroundColor: displayColor }}
      />
      <input
        ref={inputRef}
        type="color"
        value={displayColor}
        onChange={(e) => onChange(e.target.value)}
        className="invisible absolute h-0 w-0"
      />
    </button>
  );
}

function Dropdown({
  trigger,
  children,
}: {
  trigger: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  const updatePosition = useCallback(() => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPos({ top: rect.bottom + 4, left: rect.left });
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        triggerRef.current && !triggerRef.current.contains(target) &&
        menuRef.current && !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, updatePosition]);

  return (
    <div ref={triggerRef}>
      <div onClick={() => { updatePosition(); setOpen(!open); }}>{trigger}</div>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-[9999] rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
            style={{ top: pos.top, left: pos.left }}
            onClick={() => setOpen(false)}
          >
            {children}
          </div>,
          document.body
        )}
    </div>
  );
}

export default function EditorToolbar({
  activeTool,
  onSetTool,
  selectedElement,
  onUpdateElement,
  onDeleteElement,
  onDuplicateElement,
  onInsertShape,
}: EditorToolbarProps) {
  const el = selectedElement;

  return (
    <div className="flex h-10 shrink-0 items-center gap-0.5 border-b border-gray-200 bg-gray-50 px-3">
      {/* Cursor Tool */}
      <button
        onClick={() => onSetTool("select")}
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded transition-colors",
          activeTool === "select" ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
        )}
        title="Select"
      >
        <MousePointer2 className="h-4 w-4" />
      </button>

      {/* Text Box Tool */}
      <button
        onClick={() => onSetTool("textbox")}
        className={cn(
          "flex h-7 items-center gap-1 rounded px-1.5 text-xs transition-colors",
          activeTool === "textbox" ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
        )}
        title="Insert Text Box"
      >
        <Type className="h-4 w-4" />
      </button>

      {/* Shape Dropdown */}
      <Dropdown
        trigger={
          <button
            className="flex h-7 items-center gap-0.5 rounded px-1.5 text-gray-500 transition-colors hover:bg-gray-100"
            title="Insert Shape"
          >
            <Square className="h-4 w-4" />
            <ChevronDown className="h-3 w-3" />
          </button>
        }
      >
        <div className="grid grid-cols-4 gap-1 p-2" style={{ width: 180 }}>
          {SHAPES.map(({ shape, icon: ShapeIcon, label }) => (
            <button
              key={shape}
              onClick={() => onInsertShape(shape)}
              className="flex flex-col items-center gap-1 rounded-md p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
              title={label}
            >
              <ShapeIcon className="h-5 w-5" />
              <span className="text-[9px]">{label}</span>
            </button>
          ))}
        </div>
      </Dropdown>

      <div className="mx-1 h-5 w-px bg-gray-200" />

      {/* Font Family */}
      <Dropdown
        trigger={
          <button className="flex h-7 min-w-[100px] items-center justify-between rounded border border-gray-200 bg-white px-2 text-xs text-gray-700 hover:border-gray-300">
            <span className="truncate">{el?.fontFamily || "sans-serif"}</span>
            <ChevronDown className="ml-1 h-3 w-3 shrink-0 text-gray-400" />
          </button>
        }
      >
        <div className="max-h-60 overflow-y-auto" style={{ width: 180 }}>
          {FONTS.map((font) => (
            <button
              key={font}
              onClick={() => el && onUpdateElement({ fontFamily: font })}
              className={cn(
                "flex w-full items-center px-3 py-1.5 text-sm transition-colors",
                el?.fontFamily === font ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-50"
              )}
              style={{ fontFamily: font }}
            >
              {font}
            </button>
          ))}
        </div>
      </Dropdown>

      {/* Font Size */}
      <Dropdown
        trigger={
          <button className="flex h-7 w-14 items-center justify-between rounded border border-gray-200 bg-white px-2 text-xs text-gray-700 hover:border-gray-300">
            <span>{el?.fontSize || 18}</span>
            <ChevronDown className="h-3 w-3 text-gray-400" />
          </button>
        }
      >
        <div className="max-h-60 overflow-y-auto" style={{ width: 70 }}>
          {FONT_SIZES.map((size) => (
            <button
              key={size}
              onClick={() => el && onUpdateElement({ fontSize: size })}
              className={cn(
                "flex w-full items-center justify-center py-1 text-sm transition-colors",
                el?.fontSize === size ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-50"
              )}
            >
              {size}
            </button>
          ))}
        </div>
      </Dropdown>

      <div className="mx-1 h-5 w-px bg-gray-200" />

      {/* Bold / Italic / Underline */}
      <button
        onClick={() => el && onUpdateElement({ bold: !el.bold })}
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded transition-colors",
          el?.bold ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
        )}
        title="Bold"
      >
        <Bold className="h-4 w-4" />
      </button>
      <button
        onClick={() => el && onUpdateElement({ italic: !el.italic })}
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded transition-colors",
          el?.italic ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
        )}
        title="Italic"
      >
        <Italic className="h-4 w-4" />
      </button>
      <button
        onClick={() => el && onUpdateElement({ underline: !el.underline })}
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded transition-colors",
          el?.underline ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
        )}
        title="Underline"
      >
        <Underline className="h-4 w-4" />
      </button>

      <div className="mx-1 h-5 w-px bg-gray-200" />

      {/* Text Alignment */}
      <button
        onClick={() => el && onUpdateElement({ textAlign: "left" })}
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded transition-colors",
          el?.textAlign === "left" ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
        )}
        title="Align Left"
      >
        <AlignLeft className="h-4 w-4" />
      </button>
      <button
        onClick={() => el && onUpdateElement({ textAlign: "center" })}
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded transition-colors",
          el?.textAlign === "center" ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
        )}
        title="Align Center"
      >
        <AlignCenter className="h-4 w-4" />
      </button>
      <button
        onClick={() => el && onUpdateElement({ textAlign: "right" })}
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded transition-colors",
          el?.textAlign === "right" ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
        )}
        title="Align Right"
      >
        <AlignRight className="h-4 w-4" />
      </button>

      <div className="mx-1 h-5 w-px bg-gray-200" />

      {/* Colors */}
      <ColorPicker
        value={el?.color || "#333333"}
        onChange={(color) => el && onUpdateElement({ color })}
        label="Text Color"
        icon={Pipette}
      />
      <ColorPicker
        value={el?.backgroundColor || "transparent"}
        onChange={(color) => el && onUpdateElement({ backgroundColor: color })}
        label="Fill Color"
        icon={PaintBucket}
      />

      {/* Spacer */}
      <div className="flex-1" />

      {/* Duplicate & Delete (only when element selected) */}
      {el && (
        <>
          <button
            onClick={onDuplicateElement}
            className="flex h-7 w-7 items-center justify-center rounded text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            title="Duplicate"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onDeleteElement}
            className="flex h-7 w-7 items-center justify-center rounded text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
            title="Delete"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </>
      )}
    </div>
  );
}
