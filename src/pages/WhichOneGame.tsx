import { useEffect, useRef, useState } from 'react';
import {
  ARIA_LABELS,
  RETRY_CLIPS,
  getDinoImageUrl,
  getIconUrl,
  getMascotImageUrl,
} from '../data/content';
import { audioManager } from '../audio/audioManager';
import { sfx } from '../audio/sfx';
import {
  generateWhichOneRounds,
  pickRandomItem,
  type WhichOneRound,
} from '../games/gameLogic';
import { navigateTo } from '../router';
import { CelebrationView } from '../components/CelebrationView';
import { ChunkyButton } from '../components/ChunkyButton';
import { EggProgress } from '../components/EggProgress';
import { TopNav } from '../components/TopNav';
import './WhichOneGame.css';

export function WhichOneGame() {
  const [gameKey, setGameKey] = useState(0);
  const [rounds, setRounds] = useState<WhichOneRound[]>(() =>
    generateWhichOneRounds(),
  );
  const [roundIndex, setRoundIndex] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const [roundSolved, setRoundSolved] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const currentRound = rounds[roundIndex];

  useEffect(() => {
    if (isCompleted || !currentRound) return;
    const { audioId, text } = currentRound.target.whichOneQuestion;
    void audioManager.playClip(audioId, text);
  }, [gameKey, roundIndex, isCompleted, currentRound]);

  const handleRepeatQuestion = () => {
    if (!currentRound) return;
    sfx.playPop();
    const { audioId, text } = currentRound.target.whichOneQuestion;
    void audioManager.playClip(audioId, text);
  };

  const handleChoice = async (chosenId: string) => {
    if (roundSolved || !currentRound || wrongIds.includes(chosenId)) return;

    if (chosenId !== currentRound.target.id) {
      sfx.playBoop();
      setWrongIds((prev) => (prev.includes(chosenId) ? prev : [...prev, chosenId]));
      setWobbleId(null);
      window.requestAnimationFrame(() => {
        if (mountedRef.current) setWobbleId(chosenId);
      });
      const retry = pickRandomItem(RETRY_CLIPS);
      void audioManager.playClip(retry.audioId, retry.text);
      return;
    }

    setRoundSolved(true);
    sfx.playDing();
    const { audioId, text } = currentRound.target.whichOneCorrect;
    await audioManager.playClipWithTimeout(audioId, text, 2500);
    if (!mountedRef.current) return;

    if (roundIndex + 1 >= rounds.length) {
      setIsCompleted(true);
    } else {
      setRoundIndex((prev) => prev + 1);
      setWrongIds([]);
      setWobbleId(null);
      setRoundSolved(false);
    }
  };

  const handlePlayAgain = () => {
    setRounds(generateWhichOneRounds());
    setRoundIndex(0);
    setWrongIds([]);
    setWobbleId(null);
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
    <section className="which-game" data-testid="which-one-game">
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

      <div className="which-game__stage">
        <div className="which-game__options">
          {currentRound.options.map((dino) => {
            const isTarget = dino.id === currentRound.target.id;
            const isWrong = wrongIds.includes(dino.id);
            const isWobbling = wobbleId === dino.id;
            const isSuccess = roundSolved && isTarget;

            return (
              <ChunkyButton
                key={dino.id}
                variant="custom"
                size="card"
                customBg={dino.cardColor}
                customBorder={dino.borderColor}
                dimmed={isWrong}
                wobble={isWobbling}
                disabled={roundSolved || isWrong}
                className={`which-game__card ${isSuccess ? 'which-game__card--win anim-bounce' : ''}`}
                aria-label={dino.displayName}
                data-dino-id={dino.id}
                data-target={isTarget ? 'true' : 'false'}
                onClick={() => void handleChoice(dino.id)}
                onAnimationEnd={() => {
                  if (wobbleId === dino.id) setWobbleId(null);
                }}
              >
                <img
                  className="which-game__dino-img"
                  src={getDinoImageUrl(dino.id)}
                  alt=""
                />
                {isSuccess ? (
                  <img
                    className="which-game__sparkle"
                    src={getIconUrl('sparkles')}
                    alt=""
                  />
                ) : null}
              </ChunkyButton>
            );
          })}
        </div>
      </div>

      <EggProgress total={rounds.length} completed={hatchedCount} />
    </section>
  );
}
