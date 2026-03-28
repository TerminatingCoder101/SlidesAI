import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const LAYOUT_PROMPTS: Record<string, string> = {
  title: `Return a JSON object with:
- "title": A bold, impactful presentation title (max 8 words)
- "subtitle": A supporting subtitle (max 12 words)
- "imagePrompt": A prompt to generate a background image for a title slide (describe visual, style, colors)`,

  content: `Return a JSON object with:
- "title": A concise slide heading (max 8 words)
- "bulletPoints": An array of 3-5 concise, informative bullet points
- "imagePrompt": A prompt to generate a relevant image (describe visual, style, colors)`,

  "image-left": `Return a JSON object with:
- "title": A concise slide heading (max 8 words)
- "bulletPoints": An array of 3-4 short bullet points (keep brief, space is shared with image)
- "imagePrompt": A detailed prompt to generate the left-side image (describe visual, style, colors)`,

  "image-right": `Return a JSON object with:
- "title": A concise slide heading (max 8 words)
- "bulletPoints": An array of 3-4 short bullet points (keep brief, space is shared with image)
- "imagePrompt": A detailed prompt to generate the right-side image (describe visual, style, colors)`,

  "full-image": `Return a JSON object with:
- "title": A short, punchy overlay title (max 6 words)
- "subtitle": A brief subtitle for the overlay (max 10 words, can be empty)
- "imagePrompt": A detailed prompt to generate a full-bleed background image (describe visual, style, colors, mood)`,
};

export async function POST(req: NextRequest) {
  try {
    const { prompt, slideIndex, totalSlides, layout, context } =
      await req.json();

    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json",
      },
    });

//42056

    const layoutInstruction =
      LAYOUT_PROMPTS[layout] || LAYOUT_PROMPTS["content"];

    const systemInstruction = `You are a professional presentation designer. Generate content for slide ${slideIndex + 1} of ${totalSlides}.
Layout: "${layout}".

${layoutInstruction}

Keep text concise and punchy — this is for slides, not a document.
Return ONLY valid JSON, no extra fields.`;

    const userPrompt = context
      ? `Slide prompt: ${prompt}\n\nPresentation context: ${context}`
      : `Slide prompt: ${prompt}`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      systemInstruction: systemInstruction,
    });

    const content = result.response.text();
    if (!content) {
      return NextResponse.json(
        { error: "No content generated" },
        { status: 500 }
      );
    }

    const parsed = JSON.parse(content);
    return NextResponse.json(parsed);
  } catch (error) {
    console.error("Text generation error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to generate text";
    const isRateLimit = message.includes("429") || message.includes("quota");
    return NextResponse.json(
      {
        error: isRateLimit
          ? "Gemini API rate limit exceeded. Please wait a minute and try again."
          : message,
      },
      { status: isRateLimit ? 429 : 500 }
    );
  }
}
