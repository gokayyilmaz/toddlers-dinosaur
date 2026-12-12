---
name: toddler-ux-mobile
description: >-
  Use this skill whenever building UI components, CSS layouts, routing, PWA configuration,
  or audio playback for Dino Dostlar to guarantee toddler-safe tap ergonomics and identical,
  bug-free behavior on iOS Safari 15.4+ and Android Chrome 100+.
---

# Toddler UX & Cross-Browser Mobile Engineering Rules

## 1. Ergonomics for 3–4-Year-Old Toddlers

1. **Tap-Only Interaction**:
   - Every action must respond to a single clean tap (`onClick`).
   - Never require swipe gestures, drag-and-drop, pinch-zoom, double-tap, or long-press.
2. **Oversized Touch Targets**:
   - Navigation buttons (`🏠`, `⬅️`, `🔊`, `◀️`, `▶️`): minimum `64×64px` (`min-width: 64px; min-height: 64px`).
   - Fact buttons on Detail screen: minimum `64×64px` (`68×68px` target).
   - Food buttons (`🌿`, `🍖`, `🐟`): minimum `72×72px` (`88×88px` target).
   - Welcome Play button: minimum `96×96px`.
   - Adjacent buttons must have at least `10–12px` spacing (`gap`) to prevent fat-finger mis-taps.
3. **Zero Reading Required**:
   - Only dinosaur `displayName` strings appear as visible text.
   - All buttons, food choices, and game prompts are icon-only + Turkish audio, with accurate Turkish `aria-label` attributes for accessibility.
4. **No Punishment, No Stress**:
   - No countdown timers, no score counters, no red `X` marks, no harsh buzzer sounds.
   - Wrong game taps gently wobble (`transform: translateX`), play soft `boop`, speak an encouraging retry clip, and dim (`opacity: 0.35`, `disabled`) so the child naturally discovers the right answer.

---

## 2. Viewport, Scroll & 320px/Landscape Layout Rules

1. **Full-Height Viewport Without Address-Bar Jumps**:
   Always declare `100vh` first and `100dvh` second:
   ```css
   .app-shell {
     height: 100vh;
     height: 100dvh;
     width: 100%;
     overflow: hidden;
   }
   ```
2. **Gallery-Only Scrolling**:
   - Welcome, Home Hub, Dinosaur Detail, Hangisi?, Ne yer?, and Celebration screens MUST fit completely inside `100dvh` with **zero vertical or horizontal scrollbars** (`scrollHeight <= clientHeight`, `scrollWidth <= clientWidth`).
   - Only `GalleryPage` (`#/galeri`) scrolls vertically via an inner scroll container:
     ```css
     .gallery-scroll {
       flex: 1;
       overflow-y: auto;
       overflow-x: hidden;
       -webkit-overflow-scrolling: touch;
       overscroll-behavior-y: contain;
       padding-bottom: calc(20px + env(safe-area-inset-bottom));
     }
     ```
3. **320px Portrait Fact-Button Rule (`DinoDetailPage`)**:
   - Five `64px` buttons + gaps in one row (`5×64 + 4×10 = 360px`) will overflow a `320px` iPhone SE screen!
   - Therefore, on `@media (max-width: 419px)` (portrait), render the 5 fact buttons in a **3 + 2 centered flex-wrap/grid layout** (3 on top row, 2 centered below).
   - On `@media (orientation: landscape) and (max-height: 520px)`, place the dinosaur stage on the left (`flex: 1.2`) and the 5 fact buttons in a compact 2-row grid on the right (`flex: 0.9`) so the entire page fits comfortably inside `320px` landscape height!
4. **Safe-Area Insets (iPhone Notch & Home Indicator)**:
   - Include `viewport-fit=cover` in `index.html` `<meta name="viewport">`.
   - Apply `padding-top: env(safe-area-inset-top)`, `padding-left: env(safe-area-inset-left)`, `padding-right: env(safe-area-inset-right)`, `padding-bottom: env(safe-area-inset-bottom)` to the outer shell so landscape notches never clip `🏠` or `🔊`.

---

## 3. Touch, Selection & Pull-to-Refresh Prevention

Apply globally in `src/styles/global.css`:
```css
html, body {
  margin: 0;
  padding: 0;
  overscroll-behavior: none; /* Prevents accidental pull-to-refresh on Android & iOS */
  touch-action: manipulation; /* Eliminates 300ms click delay & double-tap zoom without breaking accessibility zoom */
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none; /* Prevents iOS image save popup on long press */
  -webkit-user-select: none;
  user-select: none;
}

img {
  -webkit-user-drag: none;
  pointer-events: none; /* Put click handlers on the parent <button>, not <img> */
}
```
> **Never** add `user-scalable=no` or `maximum-scale=1` to `<meta name="viewport">`; Axe accessibility checks and modern browsers flag it, and `touch-action: manipulation` already prevents accidental double-tap zoom.

---

## 4. iOS Safari & Android Chrome Audio Reliability

1. **Synchronous First-Gesture Unlock**:
   iOS Safari strictly requires `AudioContext.resume()` and `<audio>.play()` to be invoked **synchronously inside a user gesture call stack** (`onClick`), NOT after an `await` or `setTimeout`.
   ```ts
   // Inside WelcomeGate button onClick:
   audioManager.unlock(); // synchronous AudioContext resume + silent primer play()
   sfx.playPop();
   onUnlock();
   void audioManager.playClip('dino_greeting', greetingText);
   ```
2. **Single-Channel Cancellation + Debounce**:
   - Store a monotonic `playbackToken` counter. Every new `playClip` or `playRoarThenName` increments the token, pauses & resets the shared `HTMLAudioElement`, cancels `window.speechSynthesis`, and resolves any pending waiter immediately.
   - Ignore identical button re-triggers within `150ms` to protect against toddler finger bounce, without blocking taps on a *different* button.
3. **Graceful Test / Autoplay Failure Handling**:
   - Always catch rejected `.play()` promises (`NotAllowedError`, `AbortError`).
   - Use `Promise.race` with a safe max timeout fallback in game round-advance logic so a blocked or mocked `<audio>` element never freezes a game round forever.

---

## 5. Offline PWA & GitHub Pages Asset Paths

- Always reference files under `public/` using `${import.meta.env.BASE_URL}assets/...` (never hardcoded `/assets/...`, which breaks under `https://gokayyilmaz.github.io/toddlers-dinosaur/`!).
- Use hash routing (`#/`, `#/galeri`, `#/dino/:id`, `#/oyun/hangisi`, `#/oyun/ne-yer`) so deep links and PWA `start_url` never fail on GitHub Pages.
- Respect `@media (prefers-reduced-motion: reduce)` by disabling bouncy idle loops and confetti motion animations.
