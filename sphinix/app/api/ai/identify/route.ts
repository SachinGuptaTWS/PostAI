import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { fetchByPincode, fetchByPostOfficeName, formatPostOfficeAddress } from "@/lib/postal-api";
import type { AiIdentifyResult } from "@/types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const PYTHON_FALLBACK_TIMEOUT_MS = 30_000;

async function runPythonOcrFallback(
  imageBase64: string,
  mimeType: string,
  userList: { id: number; name: string; rollNumber: string | null; department: string | null }[]
): Promise<AiIdentifyResult | null> {
  const scriptPath = path.join(process.cwd(), "scripts", "ocr_match.py");
  const input = JSON.stringify({
    image_base64: imageBase64,
    mime_type: mimeType,
    users: userList.map((u) => ({ id: u.id, name: u.name, rollNumber: u.rollNumber, department: u.department })),
  });

  return new Promise<AiIdentifyResult | null>((resolve) => {
    const pyCmd = process.platform === "win32" ? "python" : "python3";
    const py = spawn(pyCmd, [scriptPath], { stdio: ["pipe", "pipe", "pipe"] });
    const timeout = setTimeout(() => {
      py.kill("SIGTERM");
      resolve(null);
    }, PYTHON_FALLBACK_TIMEOUT_MS);

    let stdout = "";
    let stderr = "";
    py.stdout?.on("data", (chunk: Buffer) => { stdout += chunk.toString(); });
    py.stderr?.on("data", (chunk: Buffer) => { stderr += chunk.toString(); });
    py.on("error", () => { clearTimeout(timeout); resolve(null); });
    py.on("close", (code) => {
      clearTimeout(timeout);
      if (code !== 0) {
        if (stderr) console.warn("[Python OCR fallback stderr]", stderr);
        resolve(null);
        return;
      }
      try {
        const parsed = JSON.parse(stdout.trim()) as AiIdentifyResult;
        const validConfidences = ["high", "medium", "low", "none"];
        if (!validConfidences.includes(parsed.confidence)) parsed.confidence = "none";
        if (!Array.isArray(parsed.suggestions)) parsed.suggestions = [];
        resolve(parsed);
      } catch {
        resolve(null);
      }
    });
    py.stdin?.write(input, () => py.stdin?.end());
  });
}

/** Enrich result with Indian Postal PIN Code API: pincode → address, address → pincode (see https://www.postalpincode.in/Api-Details) */
async function enrichWithPostalApi(parsed: AiIdentifyResult): Promise<AiIdentifyResult> {
  const pincode = parsed.extractedPincode?.replace(/\D/g, "").slice(0, 6);
  const hasPincode = pincode?.length === 6;
  const hasAddress = !!parsed.extractedAddress?.trim();

  if (hasPincode) {
    const res = await fetchByPincode(pincode!);
    if (res?.PostOffice?.[0]) {
      parsed.resolvedAddressFromPincode = formatPostOfficeAddress(res.PostOffice[0]);
    }
  }

  if (hasAddress && !hasPincode) {
    const searchTerm = parsed.extractedAddress!.trim().split(/[\n,]+/)[0]?.slice(0, 50) || parsed.extractedDepartment?.slice(0, 50);
    if (searchTerm) {
      const res = await fetchByPostOfficeName(searchTerm);
      const first = res?.PostOffice?.[0];
      if (first?.PINCode) {
        parsed.resolvedPincodeFromAddress = first.PINCode;
      }
    }
  }

  return parsed;
}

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
      console.warn("[AI identify] Gemini unavailable, using Python OCR fallback");
      const fallback = await runPythonOcrFallback(imageBase64, imageFile.type, allUsers);
      if (fallback) {
        const enriched = await enrichWithPostalApi(fallback);
        return NextResponse.json(enriched);
      }
      console.error("[AI identify] All models exhausted and Python fallback failed:", lastError);
      return NextResponse.json(
        { error: "AI identification unavailable (quota exceeded and fallback failed). Try again later or check API key at aistudio.google.com." },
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

    const enriched = await enrichWithPostalApi(parsed);
    return NextResponse.json(enriched);
  } catch (err) {
    console.error("[POST /api/ai/identify]", err);
    return NextResponse.json({ error: "Internal server error during AI identification." }, { status: 500 });
  }
}
