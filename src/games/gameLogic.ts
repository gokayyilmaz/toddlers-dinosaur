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

export type MemoryGridSize = 2 | 3 | 4 | 5;

export const MEMORY_GRID_SIZES: readonly MemoryGridSize[] = [2, 3, 4, 5];

export interface MemoryCard {
  uid: string;
  kind: 'dino' | 'bonus';
  pairKey: string;
  dino?: Dinosaur;
}

export function getMemoryPairCount(size: MemoryGridSize): number {
  return Math.floor((size * size) / 2);
}

export function generateMemoryBoard(
  size: MemoryGridSize,
  dinosaurs: readonly Dinosaur[] = DINOSAURS,
  rng: () => number = Math.random,
): MemoryCard[] {
  const totalCells = size * size;
  const pairCount = getMemoryPairCount(size);
  const selected = shuffleArray(dinosaurs, rng).slice(0, pairCount);

  const pairs: MemoryCard[] = selected.flatMap((dino) => [
    {
      uid: `${dino.id}-a`,
      kind: 'dino',
      pairKey: dino.id,
      dino,
    },
    {
      uid: `${dino.id}-b`,
      kind: 'dino',
      pairKey: dino.id,
      dino,
    },
  ]);

  const shuffledPairs = shuffleArray(pairs, rng);

  if (totalCells % 2 === 1) {
    const centerIndex = Math.floor(totalCells / 2);
    shuffledPairs.splice(centerIndex, 0, {
      uid: 'bonus-center',
      kind: 'bonus',
      pairKey: 'bonus',
    });
  }

  return shuffledPairs;
}
