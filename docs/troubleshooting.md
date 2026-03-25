# Troubleshooting

## `GEMINI_API_KEY` missing or not updating

- Confirm `.env` exists at the **project root** next to `package.json`.
- **Restart Metro** after changing `.env`.
- Run with a clean cache: `npx expo start -c`.
- Remember: dotenv values are **embedded at bundle time**; they are not loaded from disk on the phone like a server `.env`.

## Capture button seems to do nothing

Earlier versions gated capture on `onCameraReady`, which **sometimes never fires** on certain devices. The current app enables capture when a target is loaded and allows errors to surface via **Alerts** and on-screen messages.

If capture still fails:

- Check the **Alert** title/body (`Capture / Gemini`, `Camera error`, etc.).
- Ensure you are on a **physical device** with Expo Go (or a dev build) and camera permission granted.

## “Empty reply” or “blocked” from Gemini

Vision + safety filters can yield **no candidate text** or errors when calling `response.text()`. The service maps those to readable errors.

**Mitigations**

- Try a different photo (clearer subject, better lighting).
- Try another **`GEMINI_DEFAULT_MODEL`** in `config/gemini.ts` if your key or region requires it.
- Ensure billing / API access matches [Google AI Studio](https://aistudio.google.com/) expectations for your key.

## JSON parse errors from the referee

The model must return **parseable JSON** for both:

- Target generation: `{ "item": "..." }`
- Judging: `{ "success": bool, "reasoning": "...", "points": number }`

If the model wraps JSON in markdown or adds prose, `parseJsonFromGeminiText` tries to strip common fences; if parsing still fails, the error may include a **truncated raw snippet** for debugging.

**Mitigations**

- Tighten prompts / system instruction in `GeminiService.ts`.
- Consider `generationConfig` (e.g. `responseMimeType: "application/json"`) if you adopt a SDK version and model that support it consistently.

## Camera mount errors

`CameraView` `onMountError` surfaces native messages via **Alert** (`Camera error`). Typical causes:

- Simulator limitations
- Permission denied at OS level
- Another app using the camera exclusively

## Web

Full camera + capture flow is **not** the primary target. Use **iOS/Android** with Expo Go or a dev client for the real game.

## TypeScript: `ExternalLink` / typed routes

If `tsc` reports issues with `href` types in `components/ExternalLink.tsx`, that comes from **typed routes** in Expo Router. Fix by narrowing `href` to a valid route type or adjusting the component signature — unrelated to Gemini, but it blocks a clean `tsc` run until addressed.
