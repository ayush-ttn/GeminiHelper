/**
 * Parses JSON from a Gemini reply, including optional ```json fences.
 */
export function parseJsonFromGeminiText<T = unknown>(text: string): T {
  const trimmed = text.trim();
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const payload = fence ? fence[1].trim() : trimmed;
  return JSON.parse(payload) as T;
}
