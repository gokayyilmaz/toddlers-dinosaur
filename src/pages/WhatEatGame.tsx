import { useEffect, useRef, useState } from 'react';
import {
  ARIA_LABELS,
  FOOD_OPTIONS,
  RETRY_CLIPS,
  getDinoImageUrl,
  getIconUrl,
  getMascotImageUrl,
  type DietType,
  type Dinosaur,
} from '../data/content';
import { audioManager } from '../audio/audioManager';
import { sfx } from '../audio/sfx';
import { generateWhatEatRounds, pickRandomItem } from '../games/gameLogic';
import { navigateTo } from '../router';
import { CelebrationView } from '../components/CelebrationView';
import { ChunkyButton } from '../components/ChunkyButton';
import { EggProgress } from '../components/EggProgress';
import { TopNav } from '../components/TopNav';
import './WhatEatGame.css';

export function WhatEatGame() {
  const [gameKey, setGameKey] = useState(0);
  const [rounds, setRounds] = useState<Dinosaur[]>(() =>
    generateWhatEatRounds(),
  );
  const [roundIndex, setRoundIndex] = useState(0);
  const [wrongDiets, setWrongDiets] = useState<DietType[]>([]);
  const [wobbleDiet, setWobbleDiet] = useState<DietType | null>(null);
  const [roundSolved, setRoundSolved] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const currentDino = rounds[roundIndex];

  useEffect(() => {
    if (isCompleted || !currentDino) return;
    const { audioId, text } = currentDino.whatEatQuestion;
    void audioManager.playClip(audioId, text);
  }, [gameKey, roundIndex, isCompleted, currentDino]);

  const handleRepeatQuestion = () => {
    if (!currentDino) return;
    sfx.playPop();
    const { audioId, text } = currentDino.whatEatQuestion;
    void audioManager.playClip(audioId, text);
  };

  const handleSelectFood = async (diet: DietType) => {
    if (roundSolved || !currentDino || wrongDiets.includes(diet)) return;

    if (diet !== currentDino.diet) {
      sfx.playBoop();
      setWrongDiets((prev) => (prev.includes(diet) ? prev : [...prev, diet]));
      setWobbleDiet(null);
      window.requestAnimationFrame(() => {
        if (mountedRef.current) setWobbleDiet(diet);
      });
      const retry = pickRandomItem(RETRY_CLIPS);
      void audioManager.playClip(retry.audioId, retry.text);
      return;
    }

    setRoundSolved(true);
    sfx.playDing();
    const { audioId, text } = currentDino.whatEatCorrect;
    await audioManager.playClipWithTimeout(audioId, text, 2500);
    if (!mountedRef.current) return;

    if (roundIndex + 1 >= rounds.length) {
      setIsCompleted(true);
    } else {
      setRoundIndex((prev) => prev + 1);
      setWrongDiets([]);
      setWobbleDiet(null);
      setRoundSolved(false);
    }
  };

  const handlePlayAgain = () => {
    setRounds(generateWhatEatRounds());
    setRoundIndex(0);
    setWrongDiets([]);
    setWobbleDiet(null);
    setRoundSolved(false);
    setIsCompleted(false);
    setGameKey((k) => k + 1);
  };

  if (isCompleted) {
    return (
      <CelebrationView
        onPlayAgain={handlePlayAgain}
        onHome={() => navigateTo('/')}
      />
    );
  }

  const hatchedCount = roundSolved ? roundIndex + 1 : roundIndex;

  return (
    <section className="eat-game" data-testid="what-eat-game">
      <TopNav
        centerSlot={
          <img
            className="game-top-mascot"
            src={getMascotImageUrl(roundSolved ? 'dino-happy' : 'dino-curious')}
            alt={ARIA_LABELS.dinoMascot}
          />
        }
        rightSlot={
          <ChunkyButton
            variant="blue"
            size="nav"
            shape="circle"
            aria-label={ARIA_LABELS.repeatQuestion}
            onClick={handleRepeatQuestion}
          >
            <img
              className="top-nav__icon"
              src={getIconUrl('speaker')}
              alt=""
            />
          </ChunkyButton>
        }
      />

      <div className="eat-game__body">
        <div
          className={`eat-game__dino-card ${roundSolved ? 'anim-bounce' : ''}`}
          style={{
            backgroundColor: currentDino.cardColor,
            borderColor: currentDino.borderColor,
          }}
        >
          <img
            className="eat-game__dino-img"
            src={getDinoImageUrl(currentDino.id)}
            alt=""
          />
          <span className="eat-game__dino-name">
            {currentDino.displayName}
          </span>
        </div>

        <div className="eat-game__foods">
          {FOOD_OPTIONS.map((food) => {
            const isWrong = wrongDiets.includes(food.diet);
            const isWobbling = wobbleDiet === food.diet;
            const isCorrect = food.diet === currentDino.diet;

            return (
              <ChunkyButton
                key={food.diet}
                variant="cream"
                size="food"
                dimmed={isWrong}
                wobble={isWobbling}
                disabled={roundSolved || isWrong}
                className={`eat-game__food-btn ${roundSolved && isCorrect ? 'eat-game__food-btn--win' : ''}`}
                aria-label={food.ariaLabel}
                data-diet={food.diet}
                data-correct={isCorrect ? 'true' : 'false'}
                onClick={() => void handleSelectFood(food.diet)}
                onAnimationEnd={() => {
                  if (wobbleDiet === food.diet) setWobbleDiet(null);
                }}
              >
                <img
                  className="eat-game__food-icon"
                  src={getIconUrl(food.iconId)}
                  alt=""
                />
              </ChunkyButton>
            );
          })}
        </div>
      </div>

      <EggProgress total={rounds.length} completed={hatchedCount} />
    </section>
  );
}
