---
name: verification-and-deploy
description: >-
  Use this skill during Milestones 6, 7, and 8 to author and run Vitest unit/component tests,
  Playwright multi-device mobile E2E + axe-core + offline PWA tests, inspect screenshots,
  and configure the GitHub Actions deployment workflow for GitHub Pages.
---

# Verification & GitHub Pages Deployment Runbook

## 1. Three-Layer Automated Test Suite

### Layer 1: Unit Tests (`tests/unit/`)
1. `tests/unit/contentIntegrity.test.ts`:
   - Parses `docs/CONTENT_TR.json` and verifies:
     - Exactly 12 dinosaurs, unique `id`s, exact expected Turkish `displayName`s.
     - All 5 fact categories (`diet`, `size`, `feature`, `movement`, `funFact`) exist per dinosaur with non-empty Turkish text.
     - Every `diet` is `'plant' | 'meat' | 'fish'`, with at least one of each across the 12 dinosaurs.
     - **Disk Asset Verification**: Checks `fs.existsSync` and `stat.size > 0` for:
       - All 12 `public/assets/dinos/<id>.webp`
       - All 3 `public/assets/mascot/dino-{wave,happy,curious}.webp`
       - All 22 Fluent Emoji PNGs + `LICENSE-FLUENT-EMOJI.txt` + 4 PWA icons in `public/assets/icons/`
       - All 132 `public/assets/audio/tts/<audioId>.mp3` (each `> 1024` bytes)
       - All 12 `public/assets/audio/roars/<id>.wav` (valid `RIFF` header, `> 10 KB`)
2. `tests/unit/gameLogic.test.ts`:
   - `"Hangisi?"` generator produces 5 rounds with 5 distinct target dinosaurs, 3 unique options per round, and target included in options.
   - `"Ne yer?"` generator produces 5 distinct dinosaurs and **always includes at least 1 `plant`, 1 `meat`, and 1 `fish`** dinosaur across 50 seeded/randomized runs.

### Layer 2: Component Tests (`tests/components/AppScreens.test.tsx`)
- Uses `@testing-library/react` + `@testing-library/user-event` + `jsdom`.
- Mocks `HTMLMediaElement.prototype.play` (resolving & firing `ended` cleanly) and `AudioContext` / `speechSynthesis`.
- Verifies:
  - Welcome Gate renders Play button → tap unlocks & renders Home Hub (3 activity cards).
  - Gallery renders all 12 dinosaur cards with `displayName`s; clicking a card opens Detail screen.
  - Detail screen shows 5 fact buttons; clicking each marks it listened (`aria-pressed` or checkmark indicator); prev/next buttons wrap around all 12 dinosaurs; clicking dinosaur triggers roar + name audio.
  - `"Hangisi?"` full 5-round playthrough: wrong tap dims & disables wrong option without ending game; right tap hatches egg; 5th right tap opens Celebration view with Play Again & Home buttons.
  - `"Ne yer?"` full 5-round playthrough: wrong food dims; right food advances; 5th round opens Celebration view.

### Layer 3: Playwright Mobile E2E, Axe & Offline PWA (`tests/e2e/app.spec.ts`)
Configure `playwright.config.ts` to run `npm run build` and serve `dist/` via `npx vite preview --port 4173 --strictPort` at base URL `http://localhost:4173/toddlers-dinosaur/`.

#### Required Device & Orientation Matrix
Run core layout, touch-target, overflow, and gameplay flows across:
1. `iPhone SE Narrow` (`320×568` portrait & `568×320` landscape, WebKit)
2. `iPhone SE` (`devices['iPhone SE']`, portrait & landscape, WebKit)
3. `iPhone 15` (`devices['iPhone 15']`, portrait & landscape, WebKit)
4. `Pixel 7` (`devices['Pixel 7']`, portrait & landscape, Chromium)
5. `iPad` (`devices['iPad (gen 7)']`, portrait & landscape, WebKit)

#### Mandatory E2E Assertions
- **Zero Errors**: No `pageerror`, no `console.error`, and zero HTTP `>= 400` responses for any asset/font/audio/manifest request.
- **Touch Target Size**: Every visible `<button>` / `[role="button"]` across Welcome, Home, Gallery, Detail, Hangisi?, Ne yer?, and Celebration has `boundingBox().width >= 63.5` and `boundingBox().height >= 63.5`.
- **Zero Unintended Scroll / Overflow**:
  - Every route has `document.documentElement.scrollWidth <= document.documentElement.clientWidth`.
  - Every non-gallery route (`#/`, `#/dino/:id`, `#/oyun/hangisi`, `#/oyun/ne-yer`, Celebration) has `document.documentElement.scrollHeight <= document.documentElement.clientHeight + 2`.
- **No Text Clutter**: Verify fact sentences do not appear as visible DOM text nodes on Detail or game screens.
- **Accessibility (`@axe-core/playwright`)**: Zero `serious` or `critical` violations on Home, Gallery, Detail, Hangisi?, and Ne yer?.
- **Browser Back Button**: Navigating Home → Gallery → Detail → `page.goBack()` returns to Gallery, `page.goBack()` returns to Home.
- **Offline PWA Verification (Chromium)**:
  - Visit `/toddlers-dinosaur/`, wait until `navigator.serviceWorker.ready` resolves and controller is active.
  - Set `context.setOffline(true)` and `page.reload()`.
  - Verify Home, Gallery, Detail (including image `naturalWidth > 0`), and a game screen render offline with zero failed requests.
- **Visual Screenshot Audit**: Capture screenshots of Welcome, Home, Gallery, Detail (`320×568` & `568×320`), Hangisi?, Ne yer?, and Celebration into a temporary folder (or `test-results/`) and inspect them using `read_file` to verify alignment, contrast, and non-overlapping buttons before deleting temporary screenshot files if outside `test-results/`.

---

## 2. GitHub Actions Workflow (`.github/workflows/deploy.yml`)

Create `.github/workflows/deploy.yml` for `gokayyilmaz/toddlers-dinosaur`:
- Triggers: `push` to `main`, plus `workflow_dispatch`.
- Permissions: `contents: read`, `pages: write`, `id-token: write`.
- Concurrency: group `"pages"`, `cancel-in-progress: false`.
- **Job 1 (`test-and-build`)**:
  1. `actions/checkout@v4`
  2. `actions/setup-node@v4` (`node-version: '22'`, `cache: 'npm'`)
  3. `npm ci`
  4. `npm run lint`
  5. `npm run typecheck`
  6. `npm run test` (Vitest unit + component)
  7. `npm run build` (with `VITE_BASE_PATH=/toddlers-dinosaur/`)
  8. `npx playwright install --with-deps chromium webkit`
  9. `npm run test:e2e`
  10. `actions/upload-pages-artifact@v3` (`path: dist`)
- **Job 2 (`deploy`)**:
  - `needs: test-and-build`
  - `environment: name: github-pages, url: ${{ steps.deployment.outputs.page_url }}`
  - `actions/deploy-pages@v4`
