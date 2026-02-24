export type SlideLayout =
  | "title"
  | "content"
  | "image-left"
  | "image-right"
  | "full-image";

export interface SlideTemplate {
  id: string;
  name: string;
  bg: string;
  titleColor: string;
  bodyColor: string;
  bulletColor: string;
  placeholderColor: string;
  accentColor: string;
  decorations?: "geometric" | "waves" | "dots" | "stripe" | "corner" | "none";
}

export const SLIDE_TEMPLATES: SlideTemplate[] = [
  {
    id: "simple-light",
    name: "Simple Light",
    bg: "#ffffff",
    titleColor: "#1a1a1a",
    bodyColor: "#444444",
    bulletColor: "#888888",
    placeholderColor: "#cccccc",
    accentColor: "#4285f4",
    decorations: "none",
  },
  {
    id: "simple-dark",
    name: "Simple Dark",
    bg: "#202124",
    titleColor: "#ffffff",
    bodyColor: "#dadce0",
    bulletColor: "#9aa0a6",
    placeholderColor: "#5f6368",
    accentColor: "#8ab4f8",
    decorations: "none",
  },
  {
    id: "streamline",
    name: "Streamline",
    bg: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    titleColor: "#ffffff",
    bodyColor: "rgba(255,255,255,0.85)",
    bulletColor: "rgba(255,255,255,0.6)",
    placeholderColor: "rgba(255,255,255,0.3)",
    accentColor: "#ffd700",
    decorations: "geometric",
  },
  {
    id: "coral",
    name: "Coral",
    bg: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    titleColor: "#ffffff",
    bodyColor: "rgba(255,255,255,0.9)",
    bulletColor: "rgba(255,255,255,0.65)",
    placeholderColor: "rgba(255,255,255,0.3)",
    accentColor: "#fff176",
    decorations: "waves",
  },
  {
    id: "ocean",
    name: "Ocean",
    bg: "linear-gradient(135deg, #0c3547 0%, #1a6b8a 50%, #11998e 100%)",
    titleColor: "#ffffff",
    bodyColor: "rgba(255,255,255,0.85)",
    bulletColor: "rgba(255,255,255,0.6)",
    placeholderColor: "rgba(255,255,255,0.3)",
    accentColor: "#64ffda",
    decorations: "waves",
  },
  {
    id: "slate",
    name: "Slate",
    bg: "#37474f",
    titleColor: "#eceff1",
    bodyColor: "#b0bec5",
    bulletColor: "#78909c",
    placeholderColor: "#546e7a",
    accentColor: "#80cbc4",
    decorations: "stripe",
  },
  {
    id: "focus",
    name: "Focus",
    bg: "linear-gradient(135deg, #f5af19 0%, #f12711 100%)",
    titleColor: "#ffffff",
    bodyColor: "rgba(255,255,255,0.9)",
    bulletColor: "rgba(255,255,255,0.65)",
    placeholderColor: "rgba(255,255,255,0.3)",
    accentColor: "#ffffff",
    decorations: "corner",
  },
  {
    id: "mint",
    name: "Mint",
    bg: "#e8f5e9",
    titleColor: "#1b5e20",
    bodyColor: "#33691e",
    bulletColor: "#558b2f",
    placeholderColor: "#a5d6a7",
    accentColor: "#2e7d32",
    decorations: "dots",
  },
  {
    id: "luxe",
    name: "Luxe",
    bg: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
    titleColor: "#e0c97f",
    bodyColor: "rgba(224,201,127,0.8)",
    bulletColor: "rgba(224,201,127,0.5)",
    placeholderColor: "rgba(224,201,127,0.25)",
    accentColor: "#e0c97f",
    decorations: "corner",
  },
  {
    id: "lavender",
    name: "Lavender",
    bg: "#ede7f6",
    titleColor: "#4527a0",
    bodyColor: "#5e35b1",
    bulletColor: "#7e57c2",
    placeholderColor: "#b39ddb",
    accentColor: "#6200ea",
    decorations: "dots",
  },
  {
    id: "sky",
    name: "Sky",
    bg: "linear-gradient(180deg, #e3f2fd 0%, #bbdefb 100%)",
    titleColor: "#0d47a1",
    bodyColor: "#1565c0",
    bulletColor: "#1976d2",
    placeholderColor: "#90caf9",
    accentColor: "#0d47a1",
    decorations: "none",
  },
  {
    id: "charcoal",
    name: "Charcoal",
    bg: "#263238",
    titleColor: "#ffffff",
    bodyColor: "#cfd8dc",
    bulletColor: "#90a4ae",
    placeholderColor: "#546e7a",
    accentColor: "#ff7043",
    decorations: "stripe",
  },
  {
    id: "paper",
    name: "Paper",
    bg: "#fafaf6",
    titleColor: "#3e2723",
    bodyColor: "#4e342e",
    bulletColor: "#6d4c41",
    placeholderColor: "#bcaaa4",
    accentColor: "#d84315",
    decorations: "none",
  },
  {
    id: "midnight",
    name: "Midnight",
    bg: "linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)",
    titleColor: "#ffffff",
    bodyColor: "rgba(255,255,255,0.8)",
    bulletColor: "rgba(255,255,255,0.5)",
    placeholderColor: "rgba(255,255,255,0.25)",
    accentColor: "#82b1ff",
    decorations: "geometric",
  },
  {
    id: "sunrise",
    name: "Sunrise",
    bg: "linear-gradient(135deg, #fceabb 0%, #f8b500 100%)",
    titleColor: "#3e2723",
    bodyColor: "#4e342e",
    bulletColor: "#5d4037",
    placeholderColor: "rgba(62,39,35,0.3)",
    accentColor: "#bf360c",
    decorations: "corner",
  },
  {
    id: "forest",
    name: "Forest",
    bg: "linear-gradient(135deg, #134e5e 0%, #71b280 100%)",
    titleColor: "#ffffff",
    bodyColor: "rgba(255,255,255,0.9)",
    bulletColor: "rgba(255,255,255,0.65)",
    placeholderColor: "rgba(255,255,255,0.3)",
    accentColor: "#c8e6c9",
    decorations: "waves",
  },
];

export type ShapeType =
  | "rectangle"
  | "rounded-rectangle"
  | "circle"
  | "triangle"
  | "diamond"
  | "arrow-right"
  | "star"
  | "line";

export interface SlideElement {
  id: string;
  type: "textbox" | "shape";
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  textAlign?: "left" | "center" | "right";
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  shape?: ShapeType;
  rotation?: number;
  zIndex?: number;
}

export interface Slide {
  id: string;
  prompt: string;
  title: string;
  subtitle: string;
  content: string;
  bulletPoints: string[];
  imageUrl: string | null;
  imagePrompt: string;
  layout: SlideLayout;
  templateId: string | null;
  elements: SlideElement[];
  isGeneratingText: boolean;
  isGeneratingImage: boolean;
}

export interface GenerateTextRequest {
  prompt: string;
  slideIndex: number;
  totalSlides: number;
  context?: string;
}

export interface GenerateTextResponse {
  title: string;
  subtitle: string;
  content: string;
  bulletPoints: string[];
  imagePrompt: string;
  suggestedLayout: SlideLayout;
}

export interface GenerateImageRequest {
  prompt: string;
}

export interface GenerateImageResponse {
  imageUrl: string;
}

export function getTemplate(
  templateId: string | null,
  globalTemplateId: string
): SlideTemplate {
  const id = templateId ?? globalTemplateId;
  return (
    SLIDE_TEMPLATES.find((t) => t.id === id) ?? SLIDE_TEMPLATES[0]
  );
}

export function createEmptySlide(): Slide {
  return {
    id: crypto.randomUUID(),
    prompt: "",
    title: "",
    subtitle: "",
    content: "",
    bulletPoints: [],
    imageUrl: null,
    imagePrompt: "",
    layout: "title",
    templateId: null,
    elements: [],
    isGeneratingText: false,
    isGeneratingImage: false,
  };
}

export function createTextbox(x = 10, y = 10): SlideElement {
  return {
    id: crypto.randomUUID(),
    type: "textbox",
    x,
    y,
    width: 30,
    height: 10,
    text: "Text",
    fontSize: 18,
    fontFamily: "sans-serif",
    bold: false,
    italic: false,
    underline: false,
    textAlign: "left",
    color: "#333333",
    backgroundColor: "transparent",
    borderColor: "transparent",
    borderWidth: 0,
    zIndex: 1,
  };
}

export function createShape(shape: ShapeType, x = 10, y = 10): SlideElement {
  return {
    id: crypto.randomUUID(),
    type: "shape",
    x,
    y,
    width: 15,
    height: shape === "line" ? 1 : 15,
    shape,
    backgroundColor: "#4285f4",
    borderColor: "#3367d6",
    borderWidth: 2,
    color: "#ffffff",
    fontSize: 14,
    fontFamily: "sans-serif",
    text: "",
    zIndex: 0,
  };
}
