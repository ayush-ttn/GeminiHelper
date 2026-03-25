# Architecture

## Stack

- **Expo SDK 55** with **Expo Router** (file-based routing)
- **React Native** + **TypeScript**
- **@google/generative-ai** for Gemini (text + vision)
- **expo-camera** for preview and still capture (base64 JPEG/PNG)
- **react-native-dotenv** (Babel) to inject `GEMINI_API_KEY` at bundle time

## Navigation

```
app/
  _layout.tsx          # Root stack (tabs + modal)
  (tabs)/
    _layout.tsx        # Bottom tabs
    index.tsx          # AI Scavenger Hunt (main game)
    two.tsx            # Template second tab (optional to repurpose)
  modal.tsx
```

The **main game** is `app/(tabs)/index.tsx`. Tab titles and icons are configured in `app/(tabs)/_layout.tsx`.

## Folder responsibilities

| Area | Purpose |
| ---- | ------- |
| **`app/`** | Screens only; keeps routing obvious. Heavy logic should call into `src/`. |
| **`config/`** | App-wide singletons and constants that are not “screens” — e.g. `gemini.ts` for the Gemini client. |
| **`src/services/`** | API-facing logic (`GeminiService.ts`: targets + judging). |
| **`src/hooks/`** | Reserved for reusable hooks (empty placeholder until needed). |
| **`src/components/`** | Feature or domain components when you outgrow `components/`. |
| **`src/utils/`** | Pure helpers (`parseGeminiJson.ts`). |
| **`components/`** | Template/shared UI (Themed, links, etc.). |
| **`constants/`** | Shared theme tokens (e.g. `Colors.ts`). |

## Path aliases

`tsconfig.json` maps `@/*` to the project root, so imports like `@/config/gemini` and `@/src/services/GeminiService` resolve from the repository root.

## Runtime flow (game screen)

1. **Mount** → request camera permission → `loadNewTarget()` → `generateNextScavengerTarget()` (Gemini).
2. **User captures** → `takePictureAsync({ base64: true })` → `judgeCapture(target, base64, mimeType)` (Gemini vision).
3. **If `success`** → haptics, score += `points`, `loadNewTarget(previousTarget)` for a fresh clue.
4. **Errors** → state on screen + `Alert` for visibility (see [troubleshooting](./troubleshooting.md)).

See [game-and-gemini.md](./game-and-gemini.md) for prompt and JSON details.
