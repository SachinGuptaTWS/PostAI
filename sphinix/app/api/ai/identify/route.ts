import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import type { AiIdentifyResult, AiSuggestion } from "@/types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const formData = await req.formData();
    const imageFile = formData.get("image") as File | null;

    if (!imageFile) {
      return NextResponse.json({ error: "No image provided." }, { status: 400 });
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(imageFile.type)) {
      return NextResponse.json({ error: "Unsupported image format. Use JPG, PNG, or WEBP." }, { status: 400 });
    }

    if (imageFile.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Image size must not exceed 10MB." }, { status: 400 });
    }

    const imageBuffer = await imageFile.arrayBuffer();
    const imageBase64 = Buffer.from(imageBuffer).toString("base64");

    const allUsers = await db.select({
      id: users.id,
      name: users.name,
      rollNumber: users.rollNumber,
      department: users.department,
    }).from(users).where(eq(users.role, "user"));

    const userListText = allUsers.length > 0
      ? allUsers.map((u) => `ID:${u.id} | Name: ${u.name} | Roll: ${u.rollNumber || "N/A"} | Dept: ${u.department || "N/A"}`).join("\n")
      : "No users registered yet.";

    const prompt = `You are an AI assistant for a postal delivery system. Analyze this parcel or postal label image.

Your tasks:
1. Extract the recipient name, address, department, and PIN code visible on the label.
2. Match the extracted recipient to the most likely user from the registered user list below.
3. If no exact match, suggest up to 3 probable recipients with reasons.

Registered users:
${userListText}

Return ONLY a valid JSON object with this exact structure (no markdown, no explanation, no code fences):
{
  "extractedName": "string or null",
  "extractedAddress": "string or null",
  "extractedDepartment": "string or null",
  "extractedPincode": "string or null",
  "matchedUser": { "id": number, "name": "string", "rollNumber": "string or null", "department": "string or null" } or null,
  "confidence": "high" or "medium" or "low" or "none",
  "suggestions": [{ "userId": number, "name": "string", "rollNumber": "string or null", "department": "string or null", "reason": "string" }]
}

Rules:
- confidence "high" = name closely matches a registered user
- confidence "medium" = partial name or department match
- confidence "low" = very loose match
- confidence "none" = no match at all
- suggestions must be different from matchedUser
- suggestions array can be empty []`;

    const MODELS = ["gemini-2.5-flash-lite", "gemini-1.5-flash", "gemini-2.0-flash-lite"];
    const contents = [
      {
        parts: [
          { inlineData: { mimeType: imageFile.type, data: imageBase64 } },
          { text: prompt },
        ],
      },
    ];

    let response;
    let lastError: unknown;
    for (const model of MODELS) {
      try {
        response = await ai.models.generateContent({ model, contents });
        break;
      } catch (modelErr: unknown) {
        const status = (modelErr as { status?: number })?.status;
        if (status === 429 || status === 404) {
          lastError = modelErr;
          console.warn(`[AI identify] Model ${model} unavailable (${status}), trying next...`);
          continue;
        }
        throw modelErr;
      }
    }

    if (!response) {
      console.error("[AI identify] All models exhausted:", lastError);
      return NextResponse.json(
        { error: "Gemini quota exceeded on all available models. Please try again later or check your API key at aistudio.google.com." },
        { status: 503 }
      );
    }

    const raw = response.text?.trim() ?? "";

    let parsed: AiIdentifyResult;
    try {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON in response");
      parsed = JSON.parse(jsonMatch[0]);
    } catch {
      console.error("[Gemini parse error] Raw response:", raw);
      return NextResponse.json(
        { error: "AI could not process the image. Please ensure the label is clear and try again." },
        { status: 422 }
      );
    }

    const validConfidences = ["high", "medium", "low", "none"];
    if (!validConfidences.includes(parsed.confidence)) parsed.confidence = "none";
    if (!Array.isArray(parsed.suggestions)) parsed.suggestions = [];

    return NextResponse.json(parsed);
  } catch (err) {
    console.error("[POST /api/ai/identify]", err);
    return NextResponse.json({ error: "Internal server error during AI identification." }, { status: 500 });
  }
}
