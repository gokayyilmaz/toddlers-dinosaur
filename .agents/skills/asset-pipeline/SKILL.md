---
name: asset-pipeline
description: >-
  Use this skill during Milestone 1 and Milestone 2 to fetch Microsoft Fluent Emoji 3D icons,
  generate consistent cartoon dinosaur and mascot WebP illustrations via image-generator and sharp,
  synthesize Turkish TTS MP3 files with edge-tts, and generate non-scary synthesized WAV dinosaur roars.
---

# Asset Production Pipeline

All visual and audio assets MUST be generated or downloaded during development and committed into `public/assets/` so the deployed PWA works identically across iOS Safari, Android Chrome, and offline mode.

> **Host Tooling Note**: `ffmpeg`, `cwebp`, and `magick`/`convert` are NOT installed on this macOS host. Use Node `sharp` for image processing and pure Node `Buffer` math for WAV synthesis.

---

## 1. Microsoft Fluent Emoji 3D Icons (`scripts/fetch-icons.mjs`)

Download the 22 MIT-licensed 3D PNG icons from `microsoft/fluentui-emoji`, resize each to `128×128` PNG with `sharp`, and save them into `public/assets/icons/` alongside `LICENSE-FLUENT-EMOJI.txt`.

### Exact Verified Asset Map (22 Icons)

| Local Filename | Usage | Exact Raw URL |
| :--- | :--- | :--- |
| `house.png` | `🏠` Home button | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/House/3D/house_3d.png` |
| `back.png` | `⬅️` Back to Gallery | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Left%20arrow/3D/left_arrow_3d.png` |
| `prev.png` | `◀️` Previous dino | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Reverse%20button/3D/reverse_button_3d.png` |
| `play.png` | `▶️` Welcome Play & Next dino | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Play%20button/3D/play_button_3d.png` |
| `speaker.png` | `🔊` Listen / Repeat | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Speaker%20high%20volume/3D/speaker_high_volume_3d.png` |
| `repeat.png` | `🔁` Play again | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Repeat%20button/3D/repeat_button_3d.png` |
| `checkmark.png` | `✔️` Listened fact badge | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Check%20mark%20button/3D/check_mark_button_3d.png` |
| `egg.png` | `🥚` Progress pending | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Egg/3D/egg_3d.png` |
| `egg-hatched.png` | `🐣` Progress complete | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Hatching%20chick/3D/hatching_chick_3d.png` |
| `fact-diet.png` | `🍽️` Fact: Ne yer? | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Fork%20and%20knife%20with%20plate/3D/fork_and_knife_with_plate_3d.png` |
| `fact-size.png` | `📏` Fact: Ne kadar büyük? | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Straight%20ruler/3D/straight_ruler_3d.png` |
| `fact-feature.png` | `⭐` Fact: Özelliği ne? | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Star/3D/star_3d.png` |
| `fact-movement.png` | `🐾` Fact: Nasıl hareket eder? | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Paw%20prints/3D/paw_prints_3d.png` |
| `fact-fun.png` | `🎈` Fact: Eğlenceli bilgi | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Balloon/3D/balloon_3d.png` |
| `food-plant.png` | `🌿` Food: Bitki | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Herb/3D/herb_3d.png` |
| `food-meat.png` | `🍖` Food: Et | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Meat%20on%20bone/3D/meat_on_bone_3d.png` |
| `food-fish.png` | `🐟` Food: Balık | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Fish/3D/fish_3d.png` |
| `sauropod.png` | `🦕` Gallery activity card | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Sauropod/3D/sauropod_3d.png` |
| `question.png` | `❓` Hangisi? activity card | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Red%20question%20mark/3D/red_question_mark_3d.png` |
| `party-popper.png` | `🎉` Celebration icon | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Party%20popper/3D/party_popper_3d.png` |
| `sparkles.png` | `✨` Success sparkle | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Sparkles/3D/sparkles_3d.png` |
| `t-rex.png` | `🦖` Hangisi? card pairing | `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/T-rex/3D/t-rex_3d.png` |

- License URL: `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/LICENSE` → save to `public/assets/icons/LICENSE-FLUENT-EMOJI.txt`.

---

## 2. AI Dinosaur & Mascot Illustrations (`image-generator` + `scripts/optimize-images.mjs`)

Invoke the built-in **`image-generator`** subagent in small parallel batches (e.g., 4 at a time), saving raw outputs to a temporary folder (e.g., `.tmp-raw-images/` — gitignored and deleted after optimization).

### Master Style Prompt (Prepend to ALL 16 Prompts)
> *"Cute children's picture-book 2D vector cartoon illustration style, clean smooth rounded outlines, soft warm cel shading, joyful friendly smiling eyes, bright cheerful pastel-saturated colors, full body centered with generous margin, pure solid flat white #FFFFFF background, NO shadows on floor, NO scenery, NO text, NO letters, NO watermark, toddler-friendly (ages 3–4, non-scary)."*

### 12 Dinosaur Prompts (Output: `public/assets/dinos/<id>.webp`)
1. `t-rex`: Warm coral-red friendly baby T-Rex, tiny short two-fingered front arms, big cute head, rounded harmless white teeth in a happy smile, standing on two sturdy legs.
2. `triseratops`: Soft emerald-green Triseratops with large rounded neck frill and three distinct friendly cream-colored horns (two above eyes, one on nose), four sturdy legs.
3. `brakiyozor`: Sky-blue gentle Brakiyozor with an extra-tall upright neck reaching high, longer front legs than back legs, small cute head crest, sweet smile.
4. `stegozor`: Golden-amber friendly Stegozor with a row of large sunny-orange diamond/triangle plates along its arched back and four soft rounded tail spikes.
5. `ankilozor`: Lavender-purple armored Ankilozor with smooth rounded shell bumps along its back and a big round ball-shaped club at the end of its tail.
6. `velosiraptor`: Cheerful tangerine-orange feathered Velosiraptor with colorful turquoise/yellow head & tail feathers, standing playfully on two legs, friendly smile.
7. `pteranodon`: Bright aqua-teal Pteranodon with wide outstretched leathery wings, long pointed head crest curving backward, friendly smiling beak, flying pose.
8. `spinozor`: Berry-pink/coral Spinozor with a huge semi-circular fan-like sail on its back and a long friendly crocodile-like snout, standing cheerfully.
9. `parasorolofus`: Meadow-lime-green Parasorolofus with a distinctive long smooth curved tube crest stretching back from its head, gentle happy face.
10. `diplodokus`: Periwinkle-blue Diplodokus with an ultra-long horizontal neck and an equally long graceful whip-like tail, four pillar-like legs, smiling gently.
11. `pakisefalozor`: Warm cinnamon-peach Pakisefalozor with a very smooth thick round dome helmet on top of its head surrounded by tiny rounded bumps, standing on two legs.
12. `mozasor`: Ocean-cerulean blue swimming Mozasor with four paddle-like flippers, a streamlined tail fin, and cute playful water-splash curves around it (no dark ocean background, pure #FFFFFF background).

### 3 Dino Mascot Poses (Output: `public/assets/mascot/<pose>.webp`)
Use a consistent **friendly bright-green baby sauropod-like dinosaur character named Dino** wearing a small cheerful yellow scarf/bandana:
1. `dino-wave`: Dino smiling widely, waving one little front paw enthusiastically toward the viewer.
2. `dino-happy`: Dino jumping joyfully with both paws up and sparkling happy eyes.
3. `dino-curious`: Dino tilting its head slightly with one paw near its chin, looking curious and encouraging.

### 1 PWA App Icon Source (Output: `public/assets/icons/pwa-192x192.png`, `pwa-512x512.png`, `maskable-icon-512x512.png`, `apple-touch-icon.png`)
- Prompt: Square app icon illustration of Dino's cute smiling green baby dinosaur face centered on a warm sunny-green jungle sky gradient background (`#4CAF70` to `#8CE09A`), NO text, generous 15% outer padding.

### `scripts/optimize-images.mjs` Requirements (using `sharp`)
1. **Border Flood-Fill Transparency**: For the 12 dinos and 3 mascot poses, extract raw RGBA pixels with `sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true })`. Perform a BFS flood-fill starting from all 4 image edges removing near-white pixels (`r > 240 && g > 240 && b > 240`, with soft 1px edge feathering). **CRITICAL**: Edge flood-fill preserves white eyes, white teeth, and white highlights *inside* the dinosaur!
2. Trim transparent bounding box, resize cleanly to fit inside `472×472` (`fit: 'inside'`), then extend with transparent padding to exact `512×512` `.webp({ quality: 85, alphaQuality: 90 })`.
3. For the PWA icon source, resize to `192×192`, `512×512`, `180×180` (`apple-touch-icon.png`), and `maskable-icon-512x512.png` (center icon at `80%` inside `#4CAF70` background so adaptive icon masks never crop Dino's face).
4. **Visual Inspection Gate**: After running the script, open sample generated `.webp` files and `dino-wave.webp` with `read_file` to visually confirm clean edges, intact white eyes, consistent cartoon style, and accurate dinosaur anatomy.

---

## 3. Turkish TTS MP3 Generation (`scripts/generate-tts.py`)

1. Set up a project-local Python venv (gitignored):
   ```bash
   python3 -m venv .venv-tts
   ./.venv-tts/bin/pip install edge-tts
   ```
2. Write `scripts/generate-tts.py` to read `docs/CONTENT_TR.json`, collect all **132** `{ audioId, text }` entries (`12` `uiAudio` + `12 × 10` per-dinosaur clips: `nameAudioId`, 5 `facts`, `whichOneQuestion`, `whichOneCorrect`, `whatEatQuestion`, `whatEatCorrect`), and synthesize each into `public/assets/audio/tts/<audioId>.mp3`:
   - Voice: `tr-TR-EmelNeural`
   - Rate: `-10%`
   - Skip files that already exist and are `> 1024` bytes unless `--force` is passed.
   - Retry transient network errors up to 3 times with backoff; process with bounded concurrency (e.g. `asyncio.Semaphore(4)`).
   - Exit non-zero if any of the 132 clips fails or is `<= 1024` bytes.

---

## 4. Synthesized Non-Scary Dinosaur Roars (`scripts/generate-roars.mjs`)

Write a zero-dependency Node.js script that reads `roarProfile` for each of the 12 dinosaurs from `docs/CONTENT_TR.json` and writes `public/assets/audio/roars/<id>.wav` (`16000 Hz`, `16-bit`, mono PCM WAV):
- Synthesize a friendly, comical cartoon vocalization using `baseFreq → endFreq` pitch glide, subtle vibrato (`modFreq`), warm 2nd/3rd harmonics (avoid harsh unfiltered square-wave buzz; pass harmonics through a simple 1-pole low-pass filter), soft `60ms` attack and `140ms` exponential decay envelope.
- Normalize peak amplitude to `-6 dBFS` (`0.5 * 32767`) so roars are clear yet gentle for toddlers' ears.
- Assert all 12 `.wav` files are valid RIFF/WAVE headers and `> 10 KB`.
