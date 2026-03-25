import { GoogleGenerativeAI } from "@google/generative-ai";

import { GEMINI_API_KEY } from "@env";

/** Default chat model; change here if your key or region requires another ID. */
export const GEMINI_DEFAULT_MODEL = "gemini-2.0-flash";

let client: GoogleGenerativeAI | null = null;

/**
 * Returns a singleton Google Generative AI client using `GEMINI_API_KEY` from `.env`.
 * Call only after the key is set; otherwise throws a clear configuration error.
 */
export function getGeminiClient(): GoogleGenerativeAI {
  const key = GEMINI_API_KEY?.trim();
  if (!key) {
    throw new Error(
      "GEMINI_API_KEY is missing. Add it to .env, then restart Expo (npx expo start -c if env vars do not apply).",
    );
  }
  if (!client) {
    client = new GoogleGenerativeAI(key);
  }
  return client;
}
