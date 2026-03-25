# Setup and configuration

## Environment variables

1. Copy the example file:

   ```bash
   cp .env.example .env
   ```

2. Set your key (typically **no quotes**):

   ```env
   GEMINI_API_KEY=your_key_here
   ```

3. **Restart** the Expo dev server after edits. If values look cached:

   ```bash
   npx expo start -c
   ```

**Typing:** `types/env.d.ts` declares `@env` for TypeScript. `GEMINI_API_KEY` may be `undefined` if missing.

## Babel — `react-native-dotenv`

`babel.config.js` registers `module:react-native-dotenv` with `moduleName: '@env'` and `path: '.env'`. Variables are **inlined at build/bundle time**, not read at runtime from the filesystem on device.

## Gemini client — `config/gemini.ts`

- Reads `GEMINI_API_KEY` from `@env`.
- Exposes `getGeminiClient()` (singleton `GoogleGenerativeAI` instance).
- Throws a clear error if the key is missing or blank.
- **`GEMINI_DEFAULT_MODEL`** — single place to change the model id for all Gemini calls.

## Native configuration — `app.json`

- **`expo-camera` plugin** — camera permission strings and `recordAudioAndroid: false` for picture-focused use.
- After plugin changes, a **new dev client / prebuild** may be required if you are not using Expo Go’s prebuilt native modules.

## Expo Router

- Entry: `package.json` → `"main": "expo-router/entry"`.
- Typed routes experiment is enabled in `app.json` (`experiments.typedRoutes`).

## Optional: EAS / production builds

For standalone builds, ensure:

- Environment variables are supplied the way your pipeline expects (EAS secrets, `eas.json` env, etc.). `react-native-dotenv` still bakes values in at bundle time unless you migrate to another pattern.
- Camera usage strings match store guidelines.

This repo documents the **local dev** path; adjust for your CI/CD provider.
