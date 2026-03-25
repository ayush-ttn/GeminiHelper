import { GEMINI_DEFAULT_MODEL, getGeminiClient } from "@/config/gemini";

import { parseJsonFromGeminiText } from "@/src/utils/parseGeminiJson";
// You are a witty scavenger hunt host. Generate ONE random item or object found specifically in a home office, on a work desk, or in a living room (e.g., a coffee mug, a remote control, a charging cable, something blue, a houseplant). Return the item as a short, catchy string."
const REFEREE_SYSTEM_INSTRUCTION =
  'You are an enthusiastic game referee. The user is on a scavenger hunt. Check if the image contains the \'targetItem\'. Respond ONLY in JSON format: { "success": boolean, "reasoning": "short funny explanation", "points": number }.';

export type CaptureJudgment = {
  success: boolean;
  reasoning: string;
  points: number;
};

export type NextItemPayload = {
  item: string;
};

function getRefereeModel() {
  return getGeminiClient().getGenerativeModel({
    model: GEMINI_DEFAULT_MODEL,
    systemInstruction: REFEREE_SYSTEM_INSTRUCTION,
  });
}

function getCreativeModel() {
  return getGeminiClient().getGenerativeModel({
    model: GEMINI_DEFAULT_MODEL,
  });
}

/**
 * Judges whether the captured photo satisfies the scavenger hunt target.
 * @param base64Image Raw base64 (no data: prefix). Assumes JPEG unless mimeType is set.
 */
export async function judgeCapture(
  targetItem: string,
  base64Image: string,
  mimeType: "image/jpeg" | "image/png" = "image/jpeg",
): Promise<CaptureJudgment> {
  const model = getRefereeModel();
  const prompt = `The scavenger hunt target is: "${targetItem}". Does this photo show that target (or something that clearly matches the clue)?`;

  const result = await model.generateContent([
    prompt,
    {
      inlineData: {
        mimeType,
        data: base64Image,
      },
    },
  ]);

  let text: string;
  try {
    text = result.response.text();
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(`Gemini refused or blocked the response: ${detail}`);
  }

  if (!text?.trim()) {
    throw new Error(
      "Gemini returned an empty reply. The image may have been blocked by safety filters.",
    );
  }

  let parsed: Partial<CaptureJudgment>;
  try {
    parsed = parseJsonFromGeminiText<Partial<CaptureJudgment>>(text);
  } catch {
    const preview = text.length > 300 ? `${text.slice(0, 300)}…` : text;
    throw new Error(
      `Could not parse referee JSON. Check the model reply: ${preview}`,
    );
  }

  return {
    success: Boolean(parsed.success),
    reasoning:
      typeof parsed.reasoning === "string"
        ? parsed.reasoning
        : "The referee was at a loss for words.",
    points:
      typeof parsed.points === "number" && Number.isFinite(parsed.points)
        ? Math.max(0, Math.round(parsed.points))
        : 0,
  };
}

/**
 * Asks Gemini for a new findable scavenger-hunt clue (keeps rounds varied).
 */
export async function generateNextScavengerTarget(
  previousTarget?: string,
): Promise<string> {
  const model = getCreativeModel();
  const avoid = previousTarget?.trim()
    ? `The previous round was: "${previousTarget.trim()}". Invent something clearly different.`
    : "";

  const result = await model.generateContent(
    `${avoid} You invent ONE short, fun scavenger-hunt item someone can photograph at home, or office. Reply ONLY with JSON (no markdown): {"item":"the clue only, e.g. Something that reflects light"}. Keep under 12 words.`,
  );

  const text = result.response.text();
  const parsed = parseJsonFromGeminiText<NextItemPayload>(text);
  const item = parsed.item?.trim();
  if (!item) {
    throw new Error("Gemini did not return an item.");
  }
  return item;
}
