import { DINOSAURS, type DietType, type Dinosaur } from '../data/content';

export interface WhichOneRound {
  target: Dinosaur;
  options: Dinosaur[];
}

export function shuffleArray<T>(
  items: readonly T[],
  rng: () => number = Math.random,
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickRandomItem<T>(
  items: readonly T[],
  rng: () => number = Math.random,
): T {
  const index = Math.min(
    items.length - 1,
    Math.floor(rng() * items.length),
  );
  return items[index];
}

export function generateWhichOneRounds(
  dinosaurs: readonly Dinosaur[] = DINOSAURS,
  count = 5,
  rng: () => number = Math.random,
): WhichOneRound[] {
  const targets = shuffleArray(dinosaurs, rng).slice(0, count);
  return targets.map((target) => {
    const distractors = shuffleArray(
      dinosaurs.filter((d) => d.id !== target.id),
      rng,
    ).slice(0, 2);
    const options = shuffleArray([target, ...distractors], rng);
    return { target, options };
  });
}

export function generateWhatEatRounds(
  dinosaurs: readonly Dinosaur[] = DINOSAURS,
  count = 5,
  rng: () => number = Math.random,
): Dinosaur[] {
  const requiredDiets: DietType[] = ['plant', 'meat', 'fish'];
  const picked: Dinosaur[] = [];
  const usedIds = new Set<string>();

  for (const diet of requiredDiets) {
    const pool = shuffleArray(
      dinosaurs.filter((d) => d.diet === diet && !usedIds.has(d.id)),
      rng,
    );
    if (pool.length > 0) {
      picked.push(pool[0]);
      usedIds.add(pool[0].id);
    }
  }

  const remaining = shuffleArray(
    dinosaurs.filter((d) => !usedIds.has(d.id)),
    rng,
  );
  for (const candidate of remaining) {
    if (picked.length >= count) break;
    picked.push(candidate);
    usedIds.add(candidate.id);
  }

  return shuffleArray(picked, rng);
}

export type MemoryModeId = '2x2' | '3x2' | '4x3' | '5x4';

export interface MemoryMode {
  id: MemoryModeId;
  cols: number;
  rows: number;
}

export const MEMORY_MODES: readonly MemoryMode[] = [
  { id: '2x2', cols: 2, rows: 2 },
  { id: '3x2', cols: 3, rows: 2 },
  { id: '4x3', cols: 4, rows: 3 },
  { id: '5x4', cols: 5, rows: 4 },
];

export interface MemoryCard {
  uid: string;
  pairKey: string;
  dino: Dinosaur;
}

export function getMemoryPairCount(mode: MemoryMode): number {
  return (mode.cols * mode.rows) / 2;
}

export function generateMemoryBoard(
  mode: MemoryMode,
  dinosaurs: readonly Dinosaur[] = DINOSAURS,
  rng: () => number = Math.random,
): MemoryCard[] {
  const pairCount = getMemoryPairCount(mode);
  const selected = shuffleArray(dinosaurs, rng).slice(0, pairCount);

  const pairs: MemoryCard[] = selected.flatMap((dino) => [
    {
      uid: `${dino.id}-a`,
      pairKey: dino.id,
      dino,
    },
    {
      uid: `${dino.id}-b`,
      pairKey: dino.id,
      dino,
    },
  ]);

  return shuffleArray(pairs, rng);
}
