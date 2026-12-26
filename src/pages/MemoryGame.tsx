import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ARIA_LABELS,
  MEMORY_LABELS,
  getDinoImageUrl,
  getIconUrl,
  getMascotImageUrl,
} from '../data/content';
import { audioManager } from '../audio/audioManager';
import { sfx } from '../audio/sfx';
import {
  MEMORY_MODES,
  generateMemoryBoard,
  getMemoryPairCount,
  type MemoryCard,
  type MemoryMode,
  type MemoryModeId,
} from '../games/gameLogic';
import { navigateTo } from '../router';
import { CelebrationView } from '../components/CelebrationView';
import { ChunkyButton } from '../components/ChunkyButton';
import { EggProgress } from '../components/EggProgress';
import { TopNav } from '../components/TopNav';
import './MemoryGame.css';

const MODE_VARIANTS: Record<MemoryModeId, 'green' | 'yellow' | 'orange' | 'blue'> = {
  '2x2': 'green',
  '3x2': 'yellow',
  '4x3': 'orange',
  '5x4': 'blue',
};

const MISMATCH_DELAY_MS = 900;
const COMPLETE_DELAY_MS = 650;

function GridPreview({ cols, rows }: { cols: number; rows: number }) {
  const total = cols * rows;

  return (
    <span
      className="memory-size-preview"
      style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      aria-hidden="true"
    >
      {Array.from({ length: total }, (_, idx) => (
        <span key={idx} className="memory-size-preview__dot" />
      ))}
    </span>
  );
}

export function MemoryGame() {
  const [selectedMode, setSelectedMode] = useState<MemoryMode | null>(null);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);
  const [mismatchUids, setMismatchUids] = useState<string[]>([]);
  const [justMatched, setJustMatched] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(true);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimers();
    };
  }, [clearTimers]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      if (mountedRef.current) fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  const startBoard = useCallback(
    (mode: MemoryMode) => {
      clearTimers();
      setSelectedMode(mode);
      setCards(generateMemoryBoard(mode));
      setFlippedUids([]);
      setMatchedKeys([]);
      setMismatchUids([]);
      setJustMatched(false);
      setIsChecking(false);
      setIsCompleted(false);
    },
    [clearTimers],
  );

  const handleSelectMode = (mode: MemoryMode) => {
    sfx.playPop();
    startBoard(mode);
  };

  const handleBackToModes = () => {
    clearTimers();
    audioManager.stop();
    sfx.playPop();
    setSelectedMode(null);
    setCards([]);
    setFlippedUids([]);
    setMatchedKeys([]);
    setMismatchUids([]);
    setIsChecking(false);
    setIsCompleted(false);
  };

  const handleRestart = () => {
    if (!selectedMode) return;
    sfx.playPop();
    startBoard(selectedMode);
  };

  const totalPairs = useMemo(
    () => (selectedMode ? getMemoryPairCount(selectedMode) : 0),
    [selectedMode],
  );

  const handleCardTap = (card: MemoryCard) => {
    if (
      isChecking ||
      isCompleted ||
      flippedUids.includes(card.uid) ||
      matchedKeys.includes(card.pairKey)
    ) {
      return;
    }

    sfx.playPop();
    void audioManager.playClip(card.dino.nameAudioId, card.dino.nameText);

    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length < 2) return;

    const firstCard = cards.find((c) => c.uid === nextFlipped[0]);
    if (!firstCard) {
      setFlippedUids([]);
      return;
    }

    setIsChecking(true);

    if (firstCard.pairKey === card.pairKey) {
      sfx.playDing();
      const nextMatched = [...matchedKeys, card.pairKey];
      setMatchedKeys(nextMatched);
      setFlippedUids([]);
      setJustMatched(true);
      setIsChecking(false);

      schedule(() => setJustMatched(false), 750);

      if (nextMatched.length >= totalPairs) {
        schedule(() => setIsCompleted(true), COMPLETE_DELAY_MS);
      }
      return;
    }

    setMismatchUids(nextFlipped);
    schedule(() => sfx.playBoop(), 260);
    schedule(() => {
      setFlippedUids([]);
      setMismatchUids([]);
      setIsChecking(false);
    }, MISMATCH_DELAY_MS);
  };

  if (isCompleted) {
    return (
      <CelebrationView
        onPlayAgain={() => {
          if (selectedMode) {
            startBoard(selectedMode);
          } else {
            setIsCompleted(false);
          }
        }}
        onHome={() => navigateTo('/')}
      />
    );
  }

  if (!selectedMode) {
    return (
      <section className="memory-picker" data-testid="memory-size-picker">
        <TopNav
          centerSlot={
            <img
              className="game-top-mascot"
              src={getMascotImageUrl('dino-curious')}
              alt={ARIA_LABELS.dinoMascot}
            />
          }
        />

        <div className="memory-picker__stage">
          <div
            className="memory-picker__grid"
            role="group"
            aria-label={MEMORY_LABELS.selectSize}
          >
            {MEMORY_MODES.map((mode) => (
              <ChunkyButton
                key={mode.id}
                variant={MODE_VARIANTS[mode.id]}
                size="card"
                className="memory-picker__card"
                aria-label={MEMORY_LABELS.sizeOption(mode.cols, mode.rows)}
                data-mode={mode.id}
                onClick={() => handleSelectMode(mode)}
              >
                <GridPreview cols={mode.cols} rows={mode.rows} />
                <span className="memory-picker__label" aria-hidden="true">
                  {mode.cols}×{mode.rows}
                </span>
              </ChunkyButton>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className="memory-game"
      data-testid="memory-game"
      data-grid-mode={selectedMode.id}
    >
      <TopNav
        centerSlot={
          <img
            className={`game-top-mascot ${justMatched ? 'anim-bounce' : ''}`}
            src={getMascotImageUrl(justMatched ? 'dino-happy' : 'dino-curious')}
            alt={ARIA_LABELS.dinoMascot}
          />
        }
        rightSlot={
          <div className="memory-game__top-actions">
            <ChunkyButton
              variant="yellow"
              size="nav"
              shape="circle"
              className="memory-game__nav-btn"
              aria-label={MEMORY_LABELS.changeSize}
              onClick={handleBackToModes}
            >
              <GridPreview cols={2} rows={2} />
            </ChunkyButton>
            <ChunkyButton
              variant="blue"
              size="nav"
              shape="circle"
              className="memory-game__nav-btn"
              aria-label={ARIA_LABELS.playAgain}
              onClick={handleRestart}
            >
              <img
                className="top-nav__icon"
                src={getIconUrl('repeat')}
                alt=""
              />
            </ChunkyButton>
          </div>
        }
      />

      <div className="memory-game__stage">
        <div
          className={`memory-board memory-board--${selectedMode.id}`}
          role="group"
          aria-label={MEMORY_LABELS.boardLabel(selectedMode.cols, selectedMode.rows)}
          data-testid="memory-board"
        >
          {cards.map((card) => {
            const isMatched = matchedKeys.includes(card.pairKey);
            const isFlipped = isMatched || flippedUids.includes(card.uid);
            const isMismatch = mismatchUids.includes(card.uid);
            const { dino } = card;
            const cardLabel = isMatched
              ? MEMORY_LABELS.cardMatched(dino.displayName)
              : isFlipped
                ? dino.displayName
                : MEMORY_LABELS.cardHidden;

            return (
              <button
                key={card.uid}
                type="button"
                className={[
                  'memory-card',
                  isFlipped ? 'is-flipped' : '',
                  isMatched ? 'is-matched' : '',
                  isMismatch ? 'anim-wobble' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-label={cardLabel}
                aria-pressed={isFlipped}
                data-pair-key={card.pairKey}
                data-flipped={isFlipped ? 'true' : 'false'}
                data-matched={isMatched ? 'true' : 'false'}
                onClick={() => handleCardTap(card)}
              >
                <span className="memory-card__inner">
                  <span
                    className="memory-card__face memory-card__back"
                    aria-hidden="true"
                  >
                    <img
                      className="memory-card__egg"
                      src={getIconUrl('egg')}
                      alt=""
                    />
                  </span>
                  <span
                    className="memory-card__face memory-card__front"
                    style={{
                      backgroundColor: dino.cardColor,
                      borderColor: dino.borderColor,
                    }}
                    aria-hidden="true"
                  >
                    <img
                      className="memory-card__dino"
                      src={getDinoImageUrl(dino.id)}
                      alt=""
                    />
                    {isMatched ? (
                      <span className="memory-card__badge">
                        <img src={getIconUrl('checkmark')} alt="" />
                      </span>
                    ) : null}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={`memory-game__progress ${totalPairs > 5 ? 'memory-game__progress--compact' : ''}`}
      >
        <EggProgress total={totalPairs} completed={matchedKeys.length} />
      </div>
    </section>
  );
}
