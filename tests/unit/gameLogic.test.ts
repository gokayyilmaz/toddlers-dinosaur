import { describe, expect, it } from 'vitest';
import { DINOSAURS } from '../../src/data/content';
import {
  MEMORY_MODES,
  generateMemoryBoard,
  generateWhatEatRounds,
  generateWhichOneRounds,
  getMemoryPairCount,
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

  it('generateMemoryBoard builds exact even pairs across 2x2, 3x2, 4x3, and 5x4 modes', () => {
    for (const mode of MEMORY_MODES) {
      const totalCells = mode.cols * mode.rows;
      const expectedPairs = getMemoryPairCount(mode);
      expect(totalCells % 2).toBe(0);

      for (let seed = 1; seed <= 25; seed += 1) {
        const board = generateMemoryBoard(mode, DINOSAURS, createSeededRng(seed));
        expect(board).toHaveLength(totalCells);

        const uids = new Set(board.map((card) => card.uid));
        expect(uids.size).toBe(totalCells);

        const pairMembers = new Map<string, string[]>();
        for (const card of board) {
          expect(card.dino).toBeDefined();
          expect(card.pairKey).toBe(card.dino.id);
          const list = pairMembers.get(card.pairKey) ?? [];
          list.push(card.dino.id);
          pairMembers.set(card.pairKey, list);
        }

        expect(pairMembers.size).toBe(expectedPairs);
        for (const [key, members] of pairMembers.entries()) {
          expect(members).toHaveLength(2);
          expect(members[0]).toBe(key);
          expect(members[1]).toBe(key);
        }
      }
    }
  });
});
