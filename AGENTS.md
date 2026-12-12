# Dino Dostlar — AI Agent Engineering Guide

> **Mission**: Build, verify, and deploy **Dino Dostlar** — a Turkish-language dinosaur-learning Progressive Web App (PWA) designed specifically for **3–4-year-old toddlers** on mobile web browsers (**iOS Safari 15.4+** and **Android Chrome 100+**), hosted on GitHub Pages at `https://gokayyilmaz.github.io/toddlers-dinosaur/` (`gokayyilmaz/toddlers-dinosaur`).

---

## 1. Source-of-Truth Documents

Read the relevant documents before acting; never invent copy, routes, or visual rules that contradict them:

| File | Purpose |
| :--- | :--- |
| [docs/SPEC.md](./docs/SPEC.md) | Full product, UX, audio engine, visual theme, PWA, and screen-by-screen architecture |
| [docs/CONTENT_TR.json](./docs/CONTENT_TR.json) | Complete, verified Turkish text catalog (12 dinosaurs, 5 facts each, Dino mascot & game lines, `aria-label`s, roar profiles) |
| [.agents/skills/asset-pipeline/SKILL.md](./.agents/skills/asset-pipeline/SKILL.md) | Step-by-step scripts & prompts for AI illustrations, Fluent Emoji 3D icons, Turkish TTS MP3s, and synthesized roars |
| [.agents/skills/toddler-ux-mobile/SKILL.md](./.agents/skills/toddler-ux-mobile/SKILL.md) | Mobile Safari/Chrome compatibility, tap ergonomics, 320px layout rules, audio unlock, and offline PWA rules |
| [.agents/skills/verification-and-deploy/SKILL.md](./.agents/skills/verification-and-deploy/SKILL.md) | Vitest, Testing Library, Playwright multi-device E2E, axe-core, offline PWA tests, and GitHub Actions deployment |
| [.agents/skills/frontend-design/SKILL.md](./.agents/skills/frontend-design/SKILL.md) | Visual craft & intentional design principles |
| [.agents/skills/vercel-react-best-practices/SKILL.md](./.agents/skills/vercel-react-best-practices/SKILL.md) | React client performance rules (apply client, re-render, rendering, and bundle rules; skip Next.js `server-*` / `next/*` rules) |
| [.agents/agents/asset-producer.md](./.agents/agents/asset-producer.md) | Subagent spec for visual & audio asset generation |
| [.agents/agents/qa-verifier.md](./.agents/agents/qa-verifier.md) | Subagent spec for automated testing & screenshot inspection |
| [.agents/agents/content-auditor.md](./.agents/agents/content-auditor.md) | Subagent spec for Turkish content, toddler safety & asset-parity audit |

---

## 2. Non-Negotiable Invariants

### Toddler UX & Content Rules (MUST / MUST NOT)
1. **3–4-Year-Old Non-Readers**:
   - **MUST** show **only** dinosaur `displayName` values as visible on-screen text (in Gallery cards, Detail stage, and "Ne yer?" card).
   - **MUST NOT** show visible fact paragraphs, game instructions, button text labels, timers, scores, or failure messages. All buttons are icon-only with Turkish `aria-label`s from `docs/CONTENT_TR.json`.
   - **MUST** use Turkish content **verbatim** from `docs/CONTENT_TR.json` (zero violence, zero death/extinction themes, `"et yer"` instead of `"avlanır"`, friendly tone).
2. **Audio-First & Consistent Across Devices**:
   - **MUST** pre-generate all 132 Turkish TTS clips as static `.mp3` files via `edge-tts` (`tr-TR-EmelNeural`, `-10%` rate) and commit them to `public/assets/audio/tts/`.
   - **MUST** use Web Speech API (`tr-TR`, `rate: 0.9`) **only** as an error fallback when an MP3 fails to load/play.
   - **MUST** unlock `AudioContext` and prime a shared `HTMLAudioElement` synchronously inside the user's first tap on the Welcome gate (`Dino` / `Play`).
   - **MUST** interrupt any currently playing speech/roar immediately on a new speech tap (single-channel audio, with a `150ms` duplicate-tap debounce).
   - **MUST** use synthesized, friendly, non-scary `.wav` roars (`public/assets/audio/roars/*.wav`) and Web Audio API procedural UI SFX (`pop`, `ding`, `boop`, `fanfare`).
   - **MUST NOT** add background music, parent settings screens, or screen-time lockouts.
3. **Visual Consistency Across iOS & Android**:
   - **MUST NOT** render raw OS Unicode emojis (`🦕`, `🏠`, `🌿`) in UI controls. Use the locally committed Microsoft Fluent Emoji 3D PNG assets in `public/assets/icons/`.
   - **MUST** create consistent cute cartoon dinosaur illustrations (`public/assets/dinos/*.webp`) and 3 Dino mascot poses (`public/assets/mascot/*.webp`) using the `image-generator` subagent + `sharp` optimization.
   - **MUST** bundle `@fontsource/baloo-2` locally (`600`, `700`, `800`, `latin` + `latin-ext`) for Turkish characters (`ğ, ü, ş, ı, İ, ö, ç`).
4. **Tap-Only Mobile Ergonomics**:
   - **MUST** rely solely on single taps (`onClick`). **MUST NOT** require swipe, drag-and-drop, long-press, or double-tap.
   - **MUST** ensure every interactive button/card is at least `64×64px` (food buttons `>= 72×72px`, welcome Play button `>= 96×96px`).
   - **MUST** disable vertical/horizontal page scrolling (`100dvh` with `100vh` fallback) on **every screen except Gallery (`#/galeri`)**, which allows vertical scrolling (`overscroll-behavior-y: contain`) for the 12-card grid.
   - **MUST** support both **portrait and landscape** from `320px`-wide phones (iPhone SE) up to iPads, respecting `env(safe-area-inset-*)`.
   - **MUST** keep a fixed/pinned top-left `🏠` Home button on all non-home routes and support browser Back via hash routing (`#/`, `#/galeri`, `#/dino/:id`, `#/oyun/hangisi`, `#/oyun/ne-yer`).
5. **PWA & GitHub Pages Deployment**:
   - **MUST** configure Vite `base` via `process.env.VITE_BASE_PATH ?? '/toddlers-dinosaur/'` and resolve all `public/` asset URLs through `import.meta.env.BASE_URL`.
   - **MUST** configure `vite-plugin-pwa` (`registerType: 'autoUpdate'`) to precache all JS, CSS, HTML, fonts, icons, WebP images, MP3s, and WAVs for 100% offline playback after first load.

---

## 3. Pinned Tech Stack & Known Environment Pitfalls

Verify installed host tools before running scripts. On this macOS workspace:
- **Node.js & npm** are installed.
- **Python 3** (`python3`) is installed; create a project-local venv `.venv-tts` for `edge-tts` (never pollute system Python, and add `.venv-tts/` to `.gitignore`).
- **`ffmpeg`, `cwebp`, and ImageMagick (`magick`/`convert`) are NOT installed** on this host. Use **`sharp`** (npm package) for all image resizing, alpha flood-fill background removal, WebP conversion, and PWA icon generation, and pure Node.js (`Buffer`) for PCM WAV synthesis.
- **CRITICAL TypeScript Version Pin**: `latest` on npm resolves to `typescript@7.x`, which breaks `typescript-eslint@8.x` peer dependencies (`>=4.8.4 <6.1.0`). **Pin `"typescript": "~6.0.3"`** in `package.json`.

Required dependencies:
- **Runtime**: `react`, `react-dom`, `@fontsource/baloo-2`
- **Dev / Build**: `vite`, `@vitejs/plugin-react`, `vite-plugin-pwa`, `typescript@~6.0.3`, `@types/react`, `@types/react-dom`, `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `sharp`
- **Test**: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `@playwright/test`, `@axe-core/playwright`

---

## 4. Target Directory Layout

```text
toddlers-dinosaur/
├── .github/workflows/deploy.yml
├── .agents/
│   ├── agents/{asset-producer.md,qa-verifier.md,content-auditor.md}
│   └── skills/{asset-pipeline,toddler-ux-mobile,verification-and-deploy,frontend-design,vercel-react-best-practices}/
├── docs/
│   ├── SPEC.md
│   ├── CONTENT_TR.json
│   └── MANUEL_TEST_LISTESI.md
├── public/
│   └── assets/
│       ├── audio/
│       │   ├── roars/          # 12 synthesized friendly .wav roars
│       │   └── tts/            # 132 edge-tts .mp3 Turkish voice clips
│       ├── dinos/              # 12 transparent 512x512 .webp illustrations
│       ├── icons/              # 22 Fluent Emoji 3D 128x128 .png + LICENSE + PWA icons
│       └── mascot/             # dino-wave.webp, dino-happy.webp, dino-curious.webp
├── scripts/
│   ├── fetch-icons.mjs
│   ├── generate-roars.mjs
│   ├── generate-tts.py
│   └── optimize-images.mjs
├── src/
│   ├── audio/
│   │   ├── audioManager.ts     # Single-channel audio + Web Speech fallback + unlock
│   │   └── sfx.ts              # Web Audio procedural pop, ding, boop, fanfare
│   ├── components/             # ChunkyButton, TopNav, EggProgress, Confetti, JungleBackdrop
│   ├── data/
│   │   └── content.ts          # Typed wrappers & BASE_URL asset helpers over CONTENT_TR.json
│   ├── games/
│   │   └── gameLogic.ts        # Pure round sampling & validation for Hangisi & Ne yer
│   ├── pages/                  # HomePage, GalleryPage, DinoDetailPage, WhichOneGame, WhatEatGame
│   ├── styles/                 # tokens.css, global.css, animations.css
│   ├── App.tsx                 # Hash router + session audio-unlock state
│   └── main.tsx                # Imports @fontsource/baloo-2 + PWA registration
└── tests/
    ├── unit/                   # contentIntegrity.test.ts, gameLogic.test.ts
    ├── components/             # AppScreens.test.tsx
    └── e2e/                    # app.spec.ts (mobile devices, axe, offline PWA)
```

---

## 5. Subagent Workflow

Three specialized subagent definitions exist in `.agents/agents/`:
- **`asset-producer`**: Generates/downloads/optimizes icons, TTS MP3s, and roar WAVs (note: built-in `image-generator` must be invoked by the parent agent for AI images, then passed to `optimize-images.mjs`).
- **`qa-verifier`**: Authors and runs Vitest, Testing Library, Playwright multi-device tests, axe-core checks, and inspects E2E screenshots.
- **`content-auditor`**: Audits Turkish copy, toddler safety, `aria-label`s, and asset parity.

If custom subagents from `.agents/agents/` are not pre-registered in your runtime, register them with `define_subagent` using the exact system prompt body from each `.md` file, or follow their instructions directly. Always invoke the built-in **`image-generator`** subagent for AI illustrations.

---

## 6. Milestone Execution Roadmap (M0 → M8)

Execute milestones strictly in order. Do not skip verification gates before committing.

| Milestone | Scope | Verification Gate (Must Pass Before Commit) | Commit & Push |
| :--- | :--- | :--- | :--- |
| **M0: Scaffold** | Init `package.json` (`typescript@~6.0.3`), `vite.config.ts` (`VITE_BASE_PATH` + `vite-plugin-pwa`), `tsconfig.json`, `eslint.config.js`, `.gitignore` (include `.venv-tts/`, `node_modules/`, `dist/`, `test-results/`, `playwright-report/`), `@fontsource/baloo-2`, `src/styles/`, hash router shell in `App.tsx`. | `npm run lint && npm run typecheck && npm run build` pass. | `git commit -m "chore: scaffold Vite React TS PWA project"` + `git push origin main` |
| **M1: Data & Icons** | Implement `src/data/content.ts` importing `docs/CONTENT_TR.json`. Write & run `scripts/fetch-icons.mjs` to download all 22 Fluent Emoji 3D PNGs + `LICENSE-FLUENT-EMOJI.txt`. | All 22 PNGs exist (>0 bytes), `npm run typecheck` passes. | `git commit -m "feat: add Turkish content layer and Fluent Emoji icons"` + `git push origin main` |
| **M2: Assets** | Generate 12 dino WebPs + 3 mascot WebPs + PWA icon via `image-generator` + `scripts/optimize-images.mjs`. Generate 132 TTS MP3s via `scripts/generate-tts.py`. Generate 12 roar WAVs via `scripts/generate-roars.mjs`. | Inspect sample dino & mascot WebPs with `read_file` (verify cute style, transparency, no text, distinct silhouettes). Verify file counts: 12 WebPs, 3 mascot WebPs, 4 PWA PNGs, 132 MP3s, 12 WAVs. | `git commit -m "assets: add dino illustrations, mascot poses, TTS MP3s, and roars"` + `git push origin main` |
| **M3: Audio & Shell** | Implement `src/audio/audioManager.ts`, `src/audio/sfx.ts`, `JungleBackdrop`, `ChunkyButton`, `TopNav`, Welcome audio-unlock gate, and Home Hub (`#/`). | `npm run lint && npm run typecheck && npm run build` pass. | `git commit -m "feat: implement audio engine, welcome gate, and home hub"` + `git push origin main` |
| **M4: Gallery & Detail** | Implement `GalleryPage` (`#/galeri`) and `DinoDetailPage` (`#/dino/:id`) with 320px 3+2 fact dock, listened checkmarks, roar+jump, prev/next cycling. | `npm run lint && npm run typecheck && npm run build` pass. | `git commit -m "feat: implement dinosaur gallery and detail screens"` + `git push origin main` |
| **M5: Games** | Implement `src/games/gameLogic.ts`, `WhichOneGame` (`#/oyun/hangisi`), `WhatEatGame` (`#/oyun/ne-yer`), `EggProgress`, `CelebrationView` + `Confetti`. | `npm run lint && npm run typecheck && npm run build` pass. | `git commit -m "feat: implement Hangisi and Ne Yer games with celebration"` + `git push origin main` |
| **M6: Unit & Component Tests** | Implement `tests/unit/contentIntegrity.test.ts`, `tests/unit/gameLogic.test.ts`, and `tests/components/AppScreens.test.tsx`. | `npm run test` passes 100% (0 skipped/failed). | `git commit -m "test: add unit and component tests for content, logic, and UI"` + `git push origin main` |
| **M7: E2E, Axe & PWA** | Install Playwright (`webkit`, `chromium`), write & run `tests/e2e/app.spec.ts` across iPhone SE (320×568 & 375×667), iPhone 15, Pixel 7, iPad (portrait & landscape), axe-core, and offline PWA reload. Inspect screenshots with `read_file`. Fix any UI/layout issues. | `npm run test:e2e` passes 100% across all devices/orientations; screenshots visually clean. | `git commit -m "test: add multi-device Playwright E2E, a11y, and offline PWA tests"` + `git push origin main` |
| **M8: CI/CD & Final Audit** | Create `.github/workflows/deploy.yml`, run full verification (`lint`, `typecheck`, `test`, `build`, `test:e2e`) and `content-auditor` check. Clean up any temporary files. | All checks pass after final edit; `git status` clean. | `git commit -m "ci: add GitHub Pages build, test, and deploy workflow"` + `git push origin main` |

---

## 7. Git & Quality Guardrails

- Commit at the end of every milestone (`M0`..`M8`) with descriptive messages, and push to `origin main` only after the milestone's verification gate passes cleanly.
- Never commit `node_modules/`, `.venv-tts/`, `dist/`, `.playwright/`, or temporary scratch files.
- Never bypass failing tests, relax assertions, or suppress TypeScript/ESLint errors to pass a gate.
- Keep functions modular, avoid duplicated audio/button logic, and clean up all `AudioContext` / `HTMLAudioElement` / timer listeners on React component unmount.
