"use client";

import { useState, useCallback } from "react";
import {
  Slide,
  SlideLayout,
  SlideElement,
  ShapeType,
  SLIDE_TEMPLATES,
  SlideTemplate,
  createEmptySlide,
  createTextbox,
  createShape,
} from "@/lib/types";
import Toolbar from "@/components/Toolbar";
import SlidePanel from "@/components/SlidePanel";
import EditableSlide from "@/components/EditableSlide";
import PromptPanel from "@/components/PromptPanel";
import PresentationView from "@/components/PresentationView";
import EditorToolbar, { EditorTool } from "@/components/EditorToolbar";

export default function Home() {
  const [slides, setSlides] = useState<Slide[]>([createEmptySlide()]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [globalTemplateId, setGlobalTemplateId] = useState("simple-light");
  const [isPresenting, setIsPresenting] = useState(false);
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeTool, setActiveTool] = useState<EditorTool>("select");
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  const showError = useCallback((msg: string) => {
    setError(msg);
    setTimeout(() => setError(null), 6000);
  }, []);

  const globalTemplate: SlideTemplate =
    SLIDE_TEMPLATES.find((t) => t.id === globalTemplateId) ?? SLIDE_TEMPLATES[0];

  const activeSlide = slides[activeIndex];
  const selectedElement =
    activeSlide?.elements.find((e) => e.id === selectedElementId) ?? null;

  const updateSlide = useCallback(
    (index: number, updates: Partial<Slide>) => {
      setSlides((prev) =>
        prev.map((s, i) => (i === index ? { ...s, ...updates } : s))
      );
    },
    []
  );

  const addSlide = useCallback(() => {
    const newSlide = createEmptySlide();
    newSlide.layout = "content";
    setSlides((prev) => [...prev, newSlide]);
    setActiveIndex(slides.length);
    setSelectedElementId(null);
  }, [slides.length]);

  const deleteSlide = useCallback(
    (index: number) => {
      if (slides.length <= 1) return;
      setSlides((prev) => prev.filter((_, i) => i !== index));
      setActiveIndex((prev) => Math.min(prev, slides.length - 2));
      setSelectedElementId(null);
    },
    [slides.length]
  );

  // --- Element operations ---

  const updateElement = useCallback(
    (elementId: string, updates: Partial<SlideElement>) => {
      setSlides((prev) =>
        prev.map((s, i) =>
          i === activeIndex
            ? {
                ...s,
                elements: s.elements.map((el) =>
                  el.id === elementId ? { ...el, ...updates } : el
                ),
              }
            : s
        )
      );
    },
    [activeIndex]
  );

  const addElement = useCallback(
    (element: SlideElement) => {
      setSlides((prev) =>
        prev.map((s, i) =>
          i === activeIndex ? { ...s, elements: [...s.elements, element] } : s
        )
      );
      setSelectedElementId(element.id);
    },
    [activeIndex]
  );

  const deleteElement = useCallback(() => {
    if (!selectedElementId) return;
    setSlides((prev) =>
      prev.map((s, i) =>
        i === activeIndex
          ? { ...s, elements: s.elements.filter((el) => el.id !== selectedElementId) }
          : s
      )
    );
    setSelectedElementId(null);
  }, [activeIndex, selectedElementId]);

  const duplicateElement = useCallback(() => {
    if (!selectedElement) return;
    const copy: SlideElement = {
      ...selectedElement,
      id: crypto.randomUUID(),
      x: selectedElement.x + 3,
      y: selectedElement.y + 3,
    };
    addElement(copy);
  }, [selectedElement, addElement]);

  const handleUpdateSelectedElement = useCallback(
    (updates: Partial<SlideElement>) => {
      if (selectedElementId) updateElement(selectedElementId, updates);
    },
    [selectedElementId, updateElement]
  );

  const handleAddTextbox = useCallback(
    (x: number, y: number) => {
      addElement(createTextbox(x, y));
    },
    [addElement]
  );

  const handleInsertShape = useCallback(
    (shape: ShapeType) => {
      addElement(createShape(shape, 35, 35));
      setActiveTool("select");
    },
    [addElement]
  );

  // --- AI generation ---

  const generateText = useCallback(
    async (index: number) => {
      const slide = slides[index];
      if (!slide.prompt) return;

      updateSlide(index, { isGeneratingText: true });

      try {
        const res = await fetch("/api/generate-text", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: slide.prompt,
            slideIndex: index,
            totalSlides: slides.length,
            layout: slide.layout,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to generate text");

        updateSlide(index, {
          title: data.title ?? slide.title,
          subtitle: data.subtitle ?? "",
          content: data.content ?? "",
          bulletPoints: data.bulletPoints ?? [],
          imagePrompt: data.imagePrompt ?? "",
          isGeneratingText: false,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Text generation failed";
        console.error("Text generation failed:", err);
        showError(msg);
        updateSlide(index, { isGeneratingText: false });
      }
    },
    [slides, updateSlide, showError]
  );

  const generateImage = useCallback(
    async (index: number) => {
      const slide = slides[index];
      const prompt = slide.imagePrompt || slide.prompt;
      if (!prompt) return;

      updateSlide(index, { isGeneratingImage: true });

      try {
        const res = await fetch("/api/generate-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to generate image");

        updateSlide(index, {
          imageUrl: data.imageUrl,
          isGeneratingImage: false,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Image generation failed";
        console.error("Image generation failed:", err);
        showError(msg);
        updateSlide(index, { isGeneratingImage: false });
      }
    },
    [slides, updateSlide, showError]
  );

  const generateAll = useCallback(async () => {
    setIsGeneratingAll(true);
    const slidesWithPrompts = slides
      .map((s, i) => ({ slide: s, index: i }))
      .filter(({ slide }) => slide.prompt);
    for (const { index } of slidesWithPrompts) {
      await generateText(index);
    }
    setIsGeneratingAll(false);
  }, [slides, generateText]);

  const clearAll = useCallback(() => {
    setSlides([createEmptySlide()]);
    setActiveIndex(0);
    setSelectedElementId(null);
  }, []);

  const exportSlides = useCallback(() => {
    const data = JSON.stringify(slides, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "slides-ai-presentation.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [slides]);

  // Keyboard shortcut for delete
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.key === "Delete" || e.key === "Backspace") && selectedElementId) {
        const activeEl = document.activeElement;
        if (activeEl && (activeEl as HTMLElement).contentEditable === "true") return;
        e.preventDefault();
        deleteElement();
      }
    },
    [selectedElementId, deleteElement]
  );

  return (
    <div
      className="flex h-screen flex-col overflow-hidden bg-white"
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      <Toolbar
        onAddSlide={addSlide}
        onGenerateAll={generateAll}
        onPresent={() => setIsPresenting(true)}
        onExport={exportSlides}
        onClearAll={clearAll}
        slideCount={slides.length}
        isGenerating={isGeneratingAll}
      />

      <EditorToolbar
        activeTool={activeTool}
        onSetTool={setActiveTool}
        selectedElement={selectedElement}
        onUpdateElement={handleUpdateSelectedElement}
        onDeleteElement={deleteElement}
        onDuplicateElement={duplicateElement}
        onInsertShape={handleInsertShape}
      />

      <div className="flex flex-1 overflow-hidden">
        <SlidePanel
          slides={slides}
          activeIndex={activeIndex}
          onSelectSlide={(i) => {
            setActiveIndex(i);
            setSelectedElementId(null);
          }}
          onAddSlide={addSlide}
          globalTemplate={globalTemplate}
        />

        <main className="flex flex-1 items-center justify-center bg-gray-100 p-8">
          <EditableSlide
            slide={activeSlide}
            globalTemplate={globalTemplate}
            activeTool={activeTool}
            selectedElementId={selectedElementId}
            onSelectElement={setSelectedElementId}
            onUpdateElement={updateElement}
            onAddTextbox={handleAddTextbox}
            onToolReset={() => setActiveTool("select")}
          />
        </main>

        <PromptPanel
          slide={activeSlide}
          slideIndex={activeIndex}
          onUpdatePrompt={(prompt) => updateSlide(activeIndex, { prompt })}
          onGenerateText={() => generateText(activeIndex)}
          onGenerateImage={() => generateImage(activeIndex)}
          onChangeLayout={(layout: SlideLayout) =>
            updateSlide(activeIndex, { layout })
          }
          onChangeSlideTemplate={(templateId: string | null) =>
            updateSlide(activeIndex, { templateId })
          }
          onChangeGlobalTemplate={setGlobalTemplateId}
          onDeleteSlide={() => deleteSlide(activeIndex)}
          canDelete={slides.length > 1}
          globalTemplate={globalTemplate}
        />
      </div>

      {isPresenting && (
        <PresentationView
          slides={slides}
          initialSlide={activeIndex}
          onClose={() => setIsPresenting(false)}
          globalTemplate={globalTemplate}
        />
      )}

      {error && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
          <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 shadow-lg">
            <div className="h-2 w-2 shrink-0 rounded-full bg-red-400" />
            <p className="text-sm text-red-700">{error}</p>
            <button
              onClick={() => setError(null)}
              className="ml-2 text-red-400 transition-colors hover:text-red-600"
            >
              &times;
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
