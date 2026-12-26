import { describe, expect, it } from 'vitest';
import { DINOSAURS } from '../../src/data/content';
import {
  MEMORY_GRID_SIZES,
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

  it('generateMemoryBoard builds valid pairs, shuffled bonus card on odd grids, and accurate dino pairing across 2x2..5x5', () => {
    const bonusPositionsBySize = new Map<number, Set<number>>();

    for (const size of MEMORY_GRID_SIZES) {
      const totalCells = size * size;
      const expectedPairs = getMemoryPairCount(size);
      const isOdd = totalCells % 2 === 1;
      const bonusPositions = new Set<number>();

      for (let seed = 1; seed <= 25; seed += 1) {
        const board = generateMemoryBoard(size, DINOSAURS, createSeededRng(seed));
        expect(board).toHaveLength(totalCells);

        const uids = new Set(board.map((card) => card.uid));
        expect(uids.size).toBe(totalCells);

        const bonusCards = board.filter((card) => card.kind === 'bonus');
        if (isOdd) {
          expect(bonusCards).toHaveLength(1);
          bonusPositions.add(board.findIndex((card) => card.kind === 'bonus'));
        } else {
          expect(bonusCards).toHaveLength(0);
        }

        const pairMembers = new Map<string, string[]>();
        for (const card of board) {
          if (card.kind === 'dino') {
            expect(card.dino).toBeDefined();
            expect(card.pairKey).toBe(card.dino!.id);
            const list = pairMembers.get(card.pairKey) ?? [];
            list.push(card.dino!.id);
            pairMembers.set(card.pairKey, list);
          }
        }

        expect(pairMembers.size).toBe(expectedPairs);
        for (const [key, members] of pairMembers.entries()) {
          expect(members).toHaveLength(2);
          expect(members[0]).toBe(key);
          expect(members[1]).toBe(key);
        }
      }

      if (isOdd) {
        bonusPositionsBySize.set(size, bonusPositions);
        expect(bonusPositions.size).toBeGreaterThan(1);
      }
    }

    expect(bonusPositionsBySize.has(3)).toBe(true);
    expect(bonusPositionsBySize.has(5)).toBe(true);
  });
});
