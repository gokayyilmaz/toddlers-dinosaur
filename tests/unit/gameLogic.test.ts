import { describe, expect, it } from 'vitest';
import { DINOSAURS } from '../../src/data/content';
import {
  generateWhatEatRounds,
  generateWhichOneRounds,
} from '../../src/games/gameLogic';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

describe('gameLogic', () => {
  it('generateWhichOneRounds returns 5 distinct targets with 3 unique options each', () => {
    for (let seed = 1; seed <= 50; seed += 1) {
      const rounds = generateWhichOneRounds(DINOSAURS, 5, createSeededRng(seed));
      expect(rounds).toHaveLength(5);

      const targetIds = new Set(rounds.map((r) => r.target.id));
      expect(targetIds.size).toBe(5);

      for (const round of rounds) {
        expect(round.options).toHaveLength(3);
        const optionIds = new Set(round.options.map((o) => o.id));
        expect(optionIds.size).toBe(3);
        expect(optionIds.has(round.target.id)).toBe(true);
      }
    }
  });

  it('generateWhatEatRounds returns 5 distinct dinosaurs guaranteeing plant, meat, and fish', () => {
    for (let seed = 1; seed <= 50; seed += 1) {
      const rounds = generateWhatEatRounds(DINOSAURS, 5, createSeededRng(seed));
      expect(rounds).toHaveLength(5);

      const ids = new Set(rounds.map((d) => d.id));
      expect(ids.size).toBe(5);

      const diets = new Set(rounds.map((d) => d.diet));
      expect(diets.has('plant')).toBe(true);
      expect(diets.has('meat')).toBe(true);
      expect(diets.has('fish')).toBe(true);
    }
  });
});
