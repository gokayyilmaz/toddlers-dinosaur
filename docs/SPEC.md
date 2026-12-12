# Dino Dostlar — Product & Technical Specification

## 1. Product Overview

**Dino Dostlar** is an interactive, audio-first Turkish web application that teaches **3–4-year-old toddlers** about 12 dinosaurs (10 dinosaurs plus 2 prehistoric flying/ocean "dinozor arkadaşları": Pteranodon and Mozasor) through exploration and two gentle, frustration-free mini-games.

- **App Name**: `Dino Dostlar`
- **Primary Language**: Turkish (`tr`)
- **Target Deployment**: `https://gokayyilmaz.github.io/toddlers-dinosaur/` (GitHub Pages via GitHub Actions)
- **Target Devices**:
  - Smartphones down to `320px` CSS width (e.g., iPhone SE) and modern phones (iPhone 15, Pixel 7)
  - Tablets (iPad) in both **portrait and landscape**
  - Minimum browsers: **iOS Safari 15.4+** and **Android Chrome 100+**
- **Explicit Non-Goals**:
  - No background music
  - No parent settings / parent gate menu
  - No screen-time limit or sleep timer
  - No user accounts, analytics, ads, external links, or server backend

---

## 2. Information Architecture & Routing

Use **hash-based routing** (`window.location.hash`) so GitHub Pages static hosting and the browser Back button work seamlessly without 404 errors or server rewrites.

| Route | Screen | Vertical Scroll |
| :--- | :--- | :--- |
| `#/` | **Welcome Gate** (first visit in session) → **Home Hub** (after audio unlock) | Disabled (`100dvh`) |
| `#/galeri` | **Dinosaur Gallery** (12-card scrollable grid) | Enabled vertically (`overscroll-behavior-y: contain`) |
| `#/dino/:id` | **Dinosaur Detail** (interactive roar + 5 audio facts + prev/next) | Disabled (`100dvh`) |
| `#/oyun/hangisi` | **"Hangisi?"** (5-round audio-identification game) | Disabled (`100dvh`) |
| `#/oyun/ne-yer` | **"Ne yer?"** (5-round diet-matching game) | Disabled (`100dvh`) |
| Any unknown hash | Redirect/fallback to `#/` | — |

### Session State vs Persistent State
- **Audio Unlock Flag (`isAudioUnlocked`)**: In-memory React state (defaults to `false` on page load). Once unlocked by tapping the Welcome Gate, navigating back to `#/` shows the **Home Hub** directly without re-showing the Welcome Gate. Refreshing the page resets it to `false` (required by iOS Safari autoplay policy).
- **Detail Fact Listened Badges**: Tracked in React state per session (or `Record<DinoId, Set<FactKey>>`) so returning to a dinosaur or completing facts shows `✔️` checkmarks on heard facts during the play session.

---

## 3. Screen-by-Screen Functional Specification

### 3.1 Welcome Gate (`#/` before audio unlock)
- **Why**: iOS Safari and Chrome Android block unprompted `<audio>` and `AudioContext` playback until a direct user gesture occurs.
- **Layout**:
  - Centered waving Dino mascot (`dino-wave.webp`), large and cheerful.
  - Giant pulsing green Play button (`play.png` Fluent Emoji icon, minimum `96×96px`, `aria-label` from `CONTENT_TR.json` `"Başla"`).
  - Zero text clutter.
- **Behavior**:
  - Tapping either Dino or Play **synchronously** inside the `onClick` handler:
    1. Calls `audioManager.unlock()` (resumes/creates `AudioContext`, primes shared `HTMLAudioElement`).
    2. Plays `pop` SFX.
    3. Transitions `isAudioUnlocked = true` (revealing Home Hub).
    4. Plays `dino_greeting` MP3 (`"Merhaba! Ben Dino! Hadi dinozorları tanıyalım!"`).

### 3.2 Home Hub (`#/` after audio unlock)
- **Layout**:
  - **Portrait**: Dino mascot (`dino-happy.webp` or `dino-wave.webp`) at top-center; 3 giant chunky toy activity buttons stacked or 1 full-width + 2-column grid below.
  - **Landscape**: Dino mascot on left (~30% width), 3 giant activity cards arranged comfortably on right (~70% width) within `100dvh` with zero overflow.
- **3 Activity Cards** (Icon-only + `aria-label`, no visible labels):
  1. **Dinozor Galerisi** (`#/galeri`): `sauropod.png` icon, warm leaf-green card (`aria-label: "Dinozorları tanı"`).
  2. **"Hangisi?" Oyunu** (`#/oyun/hangisi`): `question.png` + `t-rex.png` visual composition, sunny-yellow card (`aria-label: "Hangisi oyunu"`).
  3. **"Ne yer?" Oyunu** (`#/oyun/ne-yer`): `herb.png` + `meat.png` + `fish.png` visual composition, volcano-orange card (`aria-label: "Ne yer oyunu"`).
- **Mascot Interaction**: Tapping Dino plays a gentle bounce animation and speaks `dino_home_prompt` (`"Nereye gidelim?"`).

### 3.3 Dinosaur Gallery (`#/galeri`)
- **Top Bar** (sticky/pinned top):
  - Top-left: `🏠` Home button (`>= 64×64px`, `aria-label: "Ana sayfa"`).
  - Top-right: `🔊` Prompt button (`>= 64×64px`, `aria-label: "Dinle"`), speaks `dino_gallery_prompt` (`"Bir dinozora dokun!"`).
- **Grid**:
  - Vertically scrollable (`-webkit-overflow-scrolling: touch`, `overscroll-behavior-y: contain`, bottom safe-area padding).
  - Responsive columns:
    - Portrait phone (`< 520px`): `2` columns
    - Landscape phone / Portrait tablet (`520px–900px`): `3` columns
    - Larger screens (`> 900px`): `4` columns
  - **12 Dinosaur Cards** (in the canonical order from `docs/CONTENT_TR.json`):
    - Background uses each dinosaur's pastel `cardColor` + stronger `borderColor` chunky toy border.
    - Centered transparent WebP dinosaur illustration (`aspect-ratio: 1 / 1`).
    - Large, bold, high-contrast `displayName` below the illustration (`Baloo 2`, weight `700`/`800`, `clamp(1.1rem, 3.8vw, 1.5rem)`).
    - **Card Height**: Generous tap target (`>= 140px` tall).
- **Interaction**: Tapping any card plays `pop` SFX and navigates to `#/dino/<id>`.

### 3.4 Dinosaur Detail (`#/dino/:id`)
- **Top Bar**:
  - Top-left: `🏠` Home (`>= 64×64px`, `aria-label: "Ana sayfa"`).
  - Next to it (or top-right): `⬅️` Back to Gallery (`>= 64×64px`, `aria-label: "Galeriye dön"`).
- **Center Stage**:
  - Large tappable dinosaur illustration centered between `◀️` (previous dinosaur, wraps 12→1) and `▶️` (next dinosaur, wraps 1→12) buttons (`>= 64×64px` each).
  - Immediately below the dinosaur illustration: large `displayName` (`Baloo 2`, weight `800`). No other text on screen!
  - **Tap on Dinosaur Image**: Triggers joyful bounce animation + plays `/assets/audio/roars/<id>.wav` followed immediately by `/assets/audio/tts/name_<id>.mp3` (speaking the dinosaur's Turkish pronunciation, e.g. `"Ti Reks!"`).
  - **Entering or Cycling (`◀️` / `▶️`)**: Automatically interrupts prior speech and speaks `name_<id>`.
- **5 Fact Buttons Dock**:
  - Fixed order from `docs/CONTENT_TR.json`:
    1. `diet` → `fact-diet.png` (`🍽️`, `aria-label: "Ne yer?"`)
    2. `size` → `fact-size.png` (`📏`, `aria-label: "Ne kadar büyük?"`)
    3. `feature` → `fact-feature.png` (`⭐`, `aria-label: "Özelliği ne?"`)
    4. `movement` → `fact-movement.png` (`🐾`, `aria-label: "Nasıl hareket eder?"`)
    5. `funFact` → `fact-fun.png` (`🎈`, `aria-label: "Eğlenceli bilgi"`)
  - **Responsive Dock Layout (Critical for 320px & Short Landscape)**:
    - **Narrow Portrait (`width < 420px`, e.g., iPhone SE `320×568`)**: 2-row flex/grid layout — **3 buttons on row 1, 2 centered buttons on row 2** — guaranteeing every button stays `>= 64×64px` (target `68×68px`) with `10–12px` gaps and zero horizontal overflow!
    - **Standard Portrait (`width >= 420px`)**: Single row of 5 buttons (`64–80px` square each).
    - **Landscape (`height < 500px` and `width > height`)**: Side-by-side split layout — Dinosaur stage (`◀️`, image + name, `▶️`) on the left (~55–60% width) and the 5 fact buttons in a clean 3+2 or 2×3 grid on the right (~40–45% width), keeping total height strictly `<= 100dvh` with zero scroll.
  - **Fact Button States**:
    - Tapping a fact button plays `pop` SFX, highlights/glows the button (`isSpeaking`) until audio finishes, marks the fact as listened (`✔️` badge via `checkmark.png` in the top-right corner of the button), and speaks `fact_<id>_<key>.mp3`.

### 3.5 Mini-Game 1: "Hangisi?" (`#/oyun/hangisi`)
- **Structure**: 5 rounds per game.
- **Round Generation (`src/games/gameLogic.ts`)**:
  - Sample **5 distinct target dinosaurs** uniformly from the 12 dinosaurs (no duplicate targets within one 5-round game).
  - For each round, sample **2 distinct distractor dinosaurs** (`distractor !== target`), combine into 3 options, and shuffle order.
- **Screen Layout (Zero Scroll, `100dvh`)**:
  - **Top Bar**: `🏠` Home (top-left, `>= 64×64px`), Dino mascot (`dino-curious.webp` during question, `dino-happy.webp` on success), `🔊` Repeat question button (`>= 64×64px`, `aria-label: "Soruyu tekrar dinle"`).
  - **Play Area**: 3 large dinosaur choice cards (illustration only — NO text so the toddler recognizes the dinosaur visually, `aria-label={dino.displayName}`).
    - Portrait: 3 cards stacked cleanly or 2-over-1 triangle so each card is huge (`>= 110×110px`).
    - Landscape: 3 cards side-by-side in a row.
  - **Bottom Progress Bar**: 5 egg icons (`egg.png` unhatched, `egg-hatched.png` hatched for completed rounds).
- **Gameplay Loop**:
  1. Round starts → auto-speaks `q_hangisi_<targetId>.mp3` (`"<ttsName> hangisi?"`).
  2. Tapping `🔊` replays `q_hangisi_<targetId>.mp3`.
  3. **Wrong Choice**:
     - Plays `boop` SFX + random `retry_1..3.mp3` (`"Hmm, bir daha dene!"` / `"Tekrar bakalım!"` / `"Hadi bir tane daha seç!"`).
     - Card performs gentle horizontal wobble, becomes dimmed (`opacity: 0.35`) and `disabled` (`aria-disabled="true"`).
     - No points lost, no timer, no red X penalty.
  4. **Correct Choice**:
     - Disables further taps for the round transition.
     - Plays `ding` SFX, card jumps with sparkle highlight, Dino switches to `dino-happy.webp`.
     - Hatches the current round's egg in the progress bar.
     - Speaks `ok_hangisi_<targetId>.mp3` (`"Aferin! Bu <ttsName>!"`).
     - Advances to the next round (or Celebration View after round 5) once the praise audio finishes, with a safe fallback timer (`2500ms`) if audio is blocked/mocked.

### 3.6 Mini-Game 2: "Ne yer?" (`#/oyun/ne-yer`)
- **Structure**: 5 rounds per game.
- **Round Generation (`src/games/gameLogic.ts`)**:
  - Sample **5 distinct dinosaurs** from the 12 dinosaurs, **guaranteeing at least 1 `plant`, 1 `meat`, and 1 `fish` dinosaur** in every 5-round game so the toddler practices all 3 food types.
- **Screen Layout (Zero Scroll, `100dvh`)**:
  - **Top Bar**: `🏠` Home (top-left), Dino mascot, `🔊` Repeat question (`>= 64×64px`).
  - **Center Stage**: Target dinosaur illustration + `displayName` below it.
  - **Food Choice Dock** (bottom in portrait, right column in landscape):
    - 3 large chunky buttons (`>= 72×72px`, target `84–104px`):
      - `🌿` (`food-plant.png`, `aria-label: "Bitki"`)
      - `🍖` (`food-meat.png`, `aria-label: "Et"`)
      - `🐟` (`food-fish.png`, `aria-label: "Balık"`)
  - **Bottom Progress Bar**: 5 egg icons.
- **Gameplay Loop**:
  1. Round starts → auto-speaks `q_neyer_<targetId>.mp3` (`"<ttsName> ne yer?"`).
  2. Tapping `🔊` replays `q_neyer_<targetId>.mp3`.
  3. **Wrong Food**: Plays `boop` SFX + random `retry_1..3.mp3`, food button wobbles gently, dims (`opacity: 0.35`), and disables for that round.
  4. **Correct Food**: Plays `ding` SFX, dinosaur bounces happily, Dino switches to `dino-happy.webp`, egg hatches, speaks `ok_neyer_<targetId>.mp3`, advances to next round (or Celebration View after round 5).

### 3.7 Celebration View (End of Round 5 in Either Game)
- **Visuals**:
  - `dino-happy.webp` bouncing cheerfully.
  - All 5 eggs hatched (`egg-hatched.png`).
  - Colorful CSS/Canvas confetti burst (`party-popper.png` / `sparkles.png`) — **strictly bypassed or static** when `@media (prefers-reduced-motion: reduce)` is active.
  - Plays `fanfare` Web Audio SFX + random `celebrate_1..3.mp3` (`"Harikasın! Çok akıllısın!"` / `"Yaşasın! Hepsini bildin!"` / `"Süpersin! Dinozor dostun seninle gurur duyuyor!"`).
- **Actions**: Two giant chunky buttons (`>= 80×80px`):
  - `🔁` Play Again (`repeat.png`, `aria-label: "Tekrar oyna"`) → starts a fresh 5-round game immediately.
  - `🏠` Home (`house.png`, `aria-label: "Ana sayfa"`) → navigates to `#/`.

---

## 4. Audio Engine Architecture

1. **Single-Channel Speech Controller (`src/audio/audioManager.ts`)**:
   - Maintains one reusable `<audio>` element (`playsInline` / `preload="auto"`) unlocked during the first gesture.
   - Tracks `lastTriggerTime` for `150ms` tap debounce (prevents accidental double-taps by toddlers while still allowing intentional rapid exploration of a *different* button).
   - `playClip(audioId, fallbackText)`:
     - Stops any currently playing clip & cancels `window.speechSynthesis`.
     - Resolves URL via `${import.meta.env.BASE_URL}assets/audio/tts/${audioId}.mp3`.
     - Plays MP3 and resolves when `ended` fires (or fallback timeout / error fallback).
     - On `error` or missing asset, falls back to `SpeechSynthesisUtterance` (`lang: 'tr-TR'`, `rate: 0.9`, `pitch: 1.05`).
     - Handles `NotAllowedError` gracefully without throwing unhandled promise rejections.
   - `playRoarThenName(dinoId, nameAudioId, nameText)`:
     - Plays `${import.meta.env.BASE_URL}assets/audio/roars/${dinoId}.wav`, then plays `nameAudioId` (unless interrupted by a newer user action using a monotonic `playbackToken`).
2. **Procedural Web Audio UI SFX (`src/audio/sfx.ts`)**:
   - Uses unlocked `AudioContext` (lazy-created and resumed on gesture; silently no-ops if unavailable in JSDOM/headless test environments).
   - `playPop()`: Short soft sine pitch-up (`300Hz → 520Hz`, `70ms`, gain `0.18`).
   - `playDing()`: Cheerful two-note chime (`C5 → E5`, `240ms`, gain `0.2`).
   - `playBoop()`: Gentle soft wooden low tone (`220Hz → 170Hz`, `140ms`, gain `0.14`, never harsh buzzer).
   - `playFanfare()`: Bright ascending arpeggio (`C5 → E5 → G5 → C6`, `550ms`, gain `0.2`).

---

## 5. Visual Design System ("Tarih Öncesi Orman")

- **Palette (CSS Custom Properties in `src/styles/tokens.css`)**:
  - `--bg-sky`: `#E8F7FA`
  - `--bg-meadow`: `#DDF3E4`
  - `--surface-card`: `#FFFDF5`
  - `--ink-primary`: `#1B3B2B` (contrast >= 10:1 against `#FFFDF5`)
  - `--accent-green`: `#2E8B57` (bottom shadow `#1E603B`)
  - `--accent-yellow`: `#FFD166` (bottom shadow `#D99B26`)
  - `--accent-orange`: `#F4845F` (bottom shadow `#C85A38`)
  - `--accent-blue`: `#4B9CD3` (bottom shadow `#2E6F9E`)
- **Chunky Toy Button Style**:
  - `border-radius: 24px` (or `999px` for round icon buttons)
  - `border: 4px solid currentColor` or dark border `#1B3B2B` / themed border
  - `box-shadow: 0 6px 0 <shadow-color>`
  - `:active` depresses cleanly (`transform: translateY(4px)`, `box-shadow: 0 2px 0 <shadow-color>`)
- **Typography**:
  - `@fontsource/baloo-2` (weights `600`, `700`, `800`), importing both `latin` and `latin-ext` subsets so Turkish glyphs (`ğ, Ğ, ü, Ü, ş, Ş, ı, İ, ö, Ö, ç, Ç`) render with authentic rounded weight without system-font fallback glitches.
- **Background**:
  - Subtle inline SVG rolling prehistoric hills, soft clouds, palm/fern leaves, and a cute distant friendly volcano silhouette behind the stage (`pointer-events: none`, `aria-hidden="true"`).

---

## 6. PWA & GitHub Pages Configuration

- **`vite.config.ts`**:
  ```ts
  const base = process.env.VITE_BASE_PATH ?? '/toddlers-dinosaur/';
  ```
- **Web App Manifest** (configured in `VitePWA`):
  - `name`: `'Dino Dostlar'`
  - `short_name`: `'Dino Dostlar'`
  - `description`: `'3-4 yaş çocuklar için sesli Türkçe dinozor öğrenme oyunu'`
  - `lang`: `'tr'`
  - `theme_color`: `'#2E8B57'`
  - `background_color`: `'#E8F7FA'`
  - `display`: `'standalone'`
  - `start_url`: `base`
  - `scope`: `base`
  - Icons: `192x192`, `512x512` (`any`), `512x512` (`maskable`)
- **Workbox Precaching**:
  - `globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2,mp3,wav}']`
  - `maximumFileSizeToCacheInBytes: 5 * 1024 * 1024`
- **Apple Meta Tags in `index.html`**:
  - `<meta name="apple-mobile-web-app-capable" content="yes" />`
  - `<meta name="apple-mobile-web-app-status-bar-style" content="default" />`
  - `<meta name="apple-mobile-web-app-title" content="Dino Dostlar" />`
  - `<link rel="apple-touch-icon" href="%BASE_URL%assets/icons/apple-touch-icon.png" />`
  - `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />` (never `user-scalable=no`).
