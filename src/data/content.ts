import rawContent from '../../docs/CONTENT_TR.json';

export type DietType = 'plant' | 'meat' | 'fish';

export type FactKey = 'diet' | 'size' | 'feature' | 'movement' | 'funFact';

export type MascotPose = 'dino-wave' | 'dino-happy' | 'dino-curious';

export type IconId =
  | 'house'
  | 'back'
  | 'prev'
  | 'play'
  | 'speaker'
  | 'repeat'
  | 'checkmark'
  | 'egg'
  | 'egg-hatched'
  | 'fact-diet'
  | 'fact-size'
  | 'fact-feature'
  | 'fact-movement'
  | 'fact-fun'
  | 'food-plant'
  | 'food-meat'
  | 'food-fish'
  | 'sauropod'
  | 'question'
  | 'party-popper'
  | 'sparkles'
  | 't-rex';

export interface AudioClip {
  audioId: string;
  text: string;
}

export interface RoarProfile {
  baseFreq: number;
  endFreq: number;
  durationSec: number;
  modFreq: number;
  waveType: 'sine' | 'triangle' | 'sawtooth';
}

export interface Dinosaur {
  id: string;
  displayName: string;
  ttsName: string;
  diet: DietType;
  isDinoFriend: boolean;
  cardColor: string;
  borderColor: string;
  roarProfile: RoarProfile;
  nameAudioId: string;
  nameText: string;
  facts: Record<FactKey, AudioClip>;
  whichOneQuestion: AudioClip;
  whichOneCorrect: AudioClip;
  whatEatQuestion: AudioClip;
  whatEatCorrect: AudioClip;
}

export interface FactCategory {
  key: FactKey;
  iconId: IconId;
  ariaLabel: string;
}

export interface AriaLabels {
  playStart: string;
  home: string;
  backToGallery: string;
  listenPrompt: string;
  repeatQuestion: string;
  prevDino: string;
  nextDino: string;
  playAgain: string;
  dinoMascot: string;
  activityGallery: string;
  activityWhichOne: string;
  activityWhatEat: string;
  factListened: string;
  progressEggPending: string;
  progressEggHatched: string;
  foods: Record<DietType, string>;
}

export interface FoodOption {
  diet: DietType;
  iconId: IconId;
  audioId: string;
  ariaLabel: string;
}

export const DINOSAURS: readonly Dinosaur[] =
  rawContent.dinosaurs as Dinosaur[];

export const DINOSAUR_BY_ID: ReadonlyMap<string, Dinosaur> = new Map(
  DINOSAURS.map((dino) => [dino.id, dino]),
);

export const FACT_CATEGORIES: readonly FactCategory[] =
  rawContent.factCategories as FactCategory[];

export const UI_AUDIO_CLIPS: readonly AudioClip[] =
  rawContent.uiAudio as AudioClip[];

export const UI_AUDIO_BY_ID: ReadonlyMap<string, AudioClip> = new Map(
  UI_AUDIO_CLIPS.map((clip) => [clip.audioId, clip]),
);

export const ARIA_LABELS: AriaLabels = rawContent.ariaLabels as AriaLabels;

export const MEMORY_LABELS = {
  activityMemory: 'Hafıza Oyunu',
  selectSize: 'Hafıza oyunu boyutu seç',
  sizeOption: (size: 2 | 3 | 4 | 5) => `${size} çarpı ${size} kart`,
  changeSize: 'Oyun boyutunu değiştir',
  cardHidden: 'Kapalı kart',
  cardMatched: (dinoName: string) => `${dinoName}, eşleşti`,
  bonusCard: 'Dino sürpriz kartı',
  boardLabel: (size: 2 | 3 | 4 | 5) => `${size}x${size} hafıza kartları`,
} as const;

export const FOOD_OPTIONS: readonly FoodOption[] = [
  {
    diet: 'plant',
    iconId: 'food-plant',
    audioId: 'food_plant',
    ariaLabel: ARIA_LABELS.foods.plant,
  },
  {
    diet: 'meat',
    iconId: 'food-meat',
    audioId: 'food_meat',
    ariaLabel: ARIA_LABELS.foods.meat,
  },
  {
    diet: 'fish',
    iconId: 'food-fish',
    audioId: 'food_fish',
    ariaLabel: ARIA_LABELS.foods.fish,
  },
];

export const RETRY_CLIPS: readonly AudioClip[] = ['retry_1', 'retry_2', 'retry_3'].map(
  (id) => UI_AUDIO_BY_ID.get(id)!,
);

export const CELEBRATE_CLIPS: readonly AudioClip[] = [
  'celebrate_1',
  'celebrate_2',
  'celebrate_3',
].map((id) => UI_AUDIO_BY_ID.get(id)!);

export const ALL_AUDIO_CLIPS: readonly AudioClip[] = [
  ...UI_AUDIO_CLIPS,
  ...DINOSAURS.flatMap((dino) => [
    { audioId: dino.nameAudioId, text: dino.nameText },
    ...FACT_CATEGORIES.map((cat) => dino.facts[cat.key]),
    dino.whichOneQuestion,
    dino.whichOneCorrect,
    dino.whatEatQuestion,
    dino.whatEatCorrect,
  ]),
];

export function getDinoImageUrl(id: string): string {
  return `${import.meta.env.BASE_URL}assets/dinos/${id}.webp`;
}

export function getMascotImageUrl(pose: MascotPose): string {
  return `${import.meta.env.BASE_URL}assets/mascot/${pose}.webp`;
}

export function getIconUrl(iconId: IconId | string): string {
  const filename = iconId.endsWith('.png') ? iconId : `${iconId}.png`;
  return `${import.meta.env.BASE_URL}assets/icons/${filename}`;
}

export function getTtsAudioUrl(audioId: string): string {
  return `${import.meta.env.BASE_URL}assets/audio/tts/${audioId}.mp3`;
}

export function getRoarAudioUrl(dinoId: string): string {
  return `${import.meta.env.BASE_URL}assets/audio/roars/${dinoId}.wav`;
}
