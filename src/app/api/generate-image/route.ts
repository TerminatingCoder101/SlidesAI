import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    const enhancedPrompt = `Professional presentation slide illustration: ${prompt}. Clean, modern, high quality, suitable for a business or educational presentation. No text in the image.`;

    const response = await ai.models.generateImages({
      model: "gemini-2.5-flash",
      prompt: enhancedPrompt,
      config: {
        numberOfImages: 1,
        aspectRatio: "16:9",
      },
    });

    const image = response.generatedImages?.[0]?.image;
    if (!image?.imageBytes) {
      return NextResponse.json(
        { error: "No image generated" },
        { status: 500 }
      );
    }

    const imageUrl = `data:image/png;base64,${image.imageBytes}`;
    return NextResponse.json({ imageUrl });
  } catch (error) {
    console.error("Image generation error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to generate image";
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
