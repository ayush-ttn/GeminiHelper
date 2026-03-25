# GeminiHelper documentation

Welcome to the in-repo wiki for **GeminiHelper**. These pages describe how the app is structured, how the scavenger hunt uses Gemini, and how to configure and debug it.

## Pages


| Topic                     | File                                                       | What you’ll find                                                        |
| ------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Architecture**          | [architecture.md](./architecture.md)                       | Router layout, `src/` vs `app/`, imports, high-level data flow          |
| **Game & Gemini**         | [game-and-gemini.md](./game-and-gemini.md)                 | Target generation, capture → judge loop, JSON contracts, model config   |
| **Setup & configuration** | [setup-and-configuration.md](./setup-and-configuration.md) | `.env`, `babel.config.js`, `app.json` / camera plugin, TypeScript paths |
| **Troubleshooting**       | [troubleshooting.md](./troubleshooting.md)                 | Metro/env issues, camera, empty or blocked Gemini responses             |


## Audience

- **Developers** extending the game or swapping models / prompts  
- **Contributors** onboarding to the repo  
- **You** when something breaks and you need a checklist

## Related entry points

- Root **[README.md](../README.md)** — install, run, and links back here

