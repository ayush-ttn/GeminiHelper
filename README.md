# GeminiHelper — AI Scavenger Hunt

Cross-platform **Expo** app where you photograph real-world objects to match clues. **Google Gemini** invents each round’s target and judges your photos.

## Features

- **Live camera** capture (`expo-camera`) with base64 upload to Gemini
- **Dynamic targets** — new clues generated each round (and after each success)
- **AI referee** — multimodal check with JSON verdict (`success`, `reasoning`, `points`)
- **Score** tracking and haptic feedback on success
- **TypeScript**, **Expo Router** (tabs), environment-based API key

## Requirements

- Node.js (LTS recommended)
- [Expo Go](https://expo.dev/go) on a **physical device** for the full game (camera + judging)
- A [Google AI Studio](https://aistudio.google.com/apikey) API key for the Gemini API

## Quick start

```bash
npm install
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_key (no quotes needed)
npx expo start
```

Then open the project in Expo Go (scan the QR code) or press `i` / `a` for simulator **(simulators may not support camera the same way as a real device)**.

If you change `.env`, restart Metro; use `npx expo start -c` if variables still look stale.

## Scripts

| Command            | Description              |
| ------------------ | ------------------------ |
| `npm start`        | Start Expo dev server    |
| `npm run ios`      | Open iOS simulator       |
| `npm run android`  | Open Android emulator    |
| `npm run web`      | Web build (camera limited) |

## Project layout (high level)

| Path                 | Role                                      |
| -------------------- | ----------------------------------------- |
| `app/`               | Expo Router screens and layouts           |
| `app/(tabs)/`        | Tab navigation; main game is `index.tsx`  |
| `config/gemini.ts`   | Gemini client singleton + default model   |
| `src/services/`      | `GeminiService.ts` — targets + judging   |
| `src/utils/`         | Helpers (e.g. JSON parsing for replies)   |
| `components/`        | Shared UI (themed text/views, etc.)       |
| `constants/`         | Theme colors                              |
| `types/env.d.ts`     | Typings for `@env` (dotenv)               |

## Documentation (wiki)

Detailed docs live under **`docs/`**:

- [Documentation home](docs/README.md) — table of contents
- [Architecture](docs/architecture.md) — navigation, folders, data flow
- [Game & Gemini](docs/game-and-gemini.md) — rounds, prompts, API shapes
- [Setup & configuration](docs/setup-and-configuration.md) — env, Babel, native plugins
- [Troubleshooting](docs/troubleshooting.md) — common errors and fixes

## Security

- **Never commit** `.env` or API keys (`.env` is gitignored).
- Rotate a key if it was ever committed or leaked.

## License

Private project (`"private": true` in `package.json`). Adjust as needed.
