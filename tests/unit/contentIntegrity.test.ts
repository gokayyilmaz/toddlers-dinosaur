import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_AUDIO_CLIPS,
  DINOSAURS,
  FACT_CATEGORIES,
} from '../../src/data/content';

const PUBLIC_ASSETS = path.resolve(process.cwd(), 'public/assets');

const EXPECTED_DISPLAY_NAMES = [
  'T-Rex',
  'Triseratops',
  'Brakiyozor',
  'Stegozor',
  'Ankilozor',
  'Velosiraptor',
  'Pteranodon',
  'Spinozor',
  'Parasorolofus',
  'Diplodokus',
  'Pakisefalozor',
  'Mozasor',
];

const EXPECTED_FLUENT_ICONS = [
  'house.png',
  'back.png',
  'prev.png',
  'play.png',
  'speaker.png',
  'repeat.png',
  'checkmark.png',
  'egg.png',
  'egg-hatched.png',
  'fact-diet.png',
  'fact-size.png',
  'fact-feature.png',
  'fact-movement.png',
  'fact-fun.png',
  'food-plant.png',
  'food-meat.png',
  'food-fish.png',
  'sauropod.png',
  'question.png',
  'party-popper.png',
  'sparkles.png',
  't-rex.png',
];

const EXPECTED_PWA_ICONS = [
  'pwa-192x192.png',
  'pwa-512x512.png',
  'maskable-icon-512x512.png',
  'apple-touch-icon.png',
];

const FORBIDDEN_PATTERNS = [
  /\bavlan/i,
  /\bölüm/i,
  /\böldür/i,
  /\bkan\b/i,
  /nesli tükendi/i,
  /\bvahşi\b/i,
  /\bkorkunç\b/i,
];

describe('CONTENT_TR & asset integrity', () => {
  it('defines exactly 12 dinosaurs with unique IDs and expected Turkish displayNames', () => {
    expect(DINOSAURS).toHaveLength(12);
    const ids = new Set(DINOSAURS.map((d) => d.id));
    expect(ids.size).toBe(12);
    expect(DINOSAURS.map((d) => d.displayName)).toEqual(EXPECTED_DISPLAY_NAMES);
  });

  it('includes all 5 fact categories and valid diets with all 3 food types covered', () => {
    const diets = new Set(DINOSAURS.map((d) => d.diet));
    expect(diets).toEqual(new Set(['plant', 'meat', 'fish']));

    for (const dino of DINOSAURS) {
      for (const cat of FACT_CATEGORIES) {
        const fact = dino.facts[cat.key];
        expect(fact.audioId).toBeTruthy();
        expect(fact.text.trim().length).toBeGreaterThan(5);
      }
    }
  });

  it('contains zero violent, death, or extinction phrasing across all 132 audio scripts', () => {
    expect(ALL_AUDIO_CLIPS).toHaveLength(132);
    for (const clip of ALL_AUDIO_CLIPS) {
      for (const pattern of FORBIDDEN_PATTERNS) {
        expect(clip.text).not.toMatch(pattern);
      }
    }
  });

  it('has all 12 dinosaur WebP images and 3 mascot WebP poses on disk', () => {
    for (const dino of DINOSAURS) {
      const file = path.join(PUBLIC_ASSETS, 'dinos', `${dino.id}.webp`);
      expect(fs.existsSync(file)).toBe(true);
      expect(fs.statSync(file).size).toBeGreaterThan(0);
    }

    for (const pose of ['dino-wave', 'dino-happy', 'dino-curious']) {
      const file = path.join(PUBLIC_ASSETS, 'mascot', `${pose}.webp`);
      expect(fs.existsSync(file)).toBe(true);
      expect(fs.statSync(file).size).toBeGreaterThan(0);
    }
  });

  it('has all 22 Fluent Emoji PNGs, license file, and 4 PWA icons on disk', () => {
    const licensePath = path.join(
      PUBLIC_ASSETS,
      'icons',
      'LICENSE-FLUENT-EMOJI.txt',
    );
    expect(fs.existsSync(licensePath)).toBe(true);
    expect(fs.statSync(licensePath).size).toBeGreaterThan(0);

    for (const filename of [...EXPECTED_FLUENT_ICONS, ...EXPECTED_PWA_ICONS]) {
      const file = path.join(PUBLIC_ASSETS, 'icons', filename);
      expect(fs.existsSync(file)).toBe(true);
      expect(fs.statSync(file).size).toBeGreaterThan(0);
    }
  });

  it('has all 132 TTS MP3s (>1KB) and 12 valid RIFF/WAVE roar WAVs (>10KB)', () => {
    for (const clip of ALL_AUDIO_CLIPS) {
      const mp3Path = path.join(PUBLIC_ASSETS, 'audio', 'tts', `${clip.audioId}.mp3`);
      expect(fs.existsSync(mp3Path)).toBe(true);
      expect(fs.statSync(mp3Path).size).toBeGreaterThan(1024);
    }

    for (const dino of DINOSAURS) {
      const wavPath = path.join(PUBLIC_ASSETS, 'audio', 'roars', `${dino.id}.wav`);
      expect(fs.existsSync(wavPath)).toBe(true);
      const stat = fs.statSync(wavPath);
      expect(stat.size).toBeGreaterThan(10240);
      const buf = fs.readFileSync(wavPath);
      expect(buf.subarray(0, 4).toString('ascii')).toBe('RIFF');
      expect(buf.subarray(8, 12).toString('ascii')).toBe('WAVE');
    }
  });
});
