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
  MEMORY_GRID_SIZES,
  generateMemoryBoard,
  getMemoryPairCount,
  type MemoryCard,
  type MemoryGridSize,
} from '../games/gameLogic';
import { navigateTo } from '../router';
import { CelebrationView } from '../components/CelebrationView';
import { ChunkyButton } from '../components/ChunkyButton';
import { EggProgress } from '../components/EggProgress';
import { TopNav } from '../components/TopNav';
import './MemoryGame.css';

const SIZE_VARIANTS: Record<MemoryGridSize, 'green' | 'yellow' | 'orange' | 'blue'> = {
  2: 'green',
  3: 'yellow',
  4: 'orange',
  5: 'blue',
};

const MISMATCH_DELAY_MS = 900;
const COMPLETE_DELAY_MS = 650;

function GridPreview({ size }: { size: MemoryGridSize }) {
  const total = size * size;

  return (
    <span
      className="memory-size-preview"
      style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
      aria-hidden="true"
    >
      {Array.from({ length: total }, (_, idx) => (
        <span key={idx} className="memory-size-preview__dot" />
      ))}
    </span>
  );
}

export function MemoryGame() {
  const [gridSize, setGridSize] = useState<MemoryGridSize | null>(null);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);
  const [mismatchUids, setMismatchUids] = useState<string[]>([]);
  const [bonusRevealed, setBonusRevealed] = useState(false);
  const [bonusBouncing, setBonusBouncing] = useState(false);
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
    (size: MemoryGridSize) => {
      clearTimers();
      setGridSize(size);
      setCards(generateMemoryBoard(size));
      setFlippedUids([]);
      setMatchedKeys([]);
      setMismatchUids([]);
      setBonusRevealed(false);
      setBonusBouncing(false);
      setJustMatched(false);
      setIsChecking(false);
      setIsCompleted(false);
    },
    [clearTimers],
  );

  const handleSelectSize = (size: MemoryGridSize) => {
    sfx.playPop();
    startBoard(size);
  };

  const handleBackToSizes = () => {
    clearTimers();
    audioManager.stop();
    sfx.playPop();
    setGridSize(null);
    setCards([]);
    setFlippedUids([]);
    setMatchedKeys([]);
    setMismatchUids([]);
    setBonusRevealed(false);
    setIsChecking(false);
    setIsCompleted(false);
  };

  const handleRestart = () => {
    if (!gridSize) return;
    sfx.playPop();
    startBoard(gridSize);
  };

  const handleBonusTap = () => {
    if (isChecking || isCompleted) return;
    if (!bonusRevealed) {
      setBonusRevealed(true);
      sfx.playDing();
      setJustMatched(true);
      schedule(() => setJustMatched(false), 750);
      return;
    }
    sfx.playPop();
    setBonusBouncing(false);
    window.requestAnimationFrame(() => {
      if (mountedRef.current) setBonusBouncing(true);
    });
  };

  const totalPairs = useMemo(
    () => (gridSize ? getMemoryPairCount(gridSize) : 0),
    [gridSize],
  );

  const handleCardTap = (card: MemoryCard) => {
    if (card.kind === 'bonus') {
      handleBonusTap();
      return;
    }

    if (
      isChecking ||
      isCompleted ||
      flippedUids.includes(card.uid) ||
      matchedKeys.includes(card.pairKey)
    ) {
      return;
    }

    sfx.playPop();
    if (card.dino) {
      void audioManager.playClip(card.dino.nameAudioId, card.dino.nameText);
    }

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
        if (cards.some((c) => c.kind === 'bonus')) {
          setBonusRevealed(true);
        }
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
          if (gridSize) {
            startBoard(gridSize);
          } else {
            setIsCompleted(false);
          }
        }}
        onHome={() => navigateTo('/')}
      />
    );
  }

  if (!gridSize) {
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
            {MEMORY_GRID_SIZES.map((size) => (
              <ChunkyButton
                key={size}
                variant={SIZE_VARIANTS[size]}
                size="card"
                className="memory-picker__card"
                aria-label={MEMORY_LABELS.sizeOption(size)}
                data-size={size}
                onClick={() => handleSelectSize(size)}
              >
                <GridPreview size={size} />
                <span className="memory-picker__label" aria-hidden="true">
                  {size}×{size}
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
      data-grid-size={gridSize}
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
              onClick={handleBackToSizes}
            >
              <GridPreview size={2} />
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
          className={`memory-board memory-board--${gridSize}`}
          role="group"
          aria-label={MEMORY_LABELS.boardLabel(gridSize)}
          data-testid="memory-board"
        >
          {cards.map((card) => {
            if (card.kind === 'bonus') {
              return (
                <button
                  key={card.uid}
                  type="button"
                  className={[
                    'memory-card',
                    'memory-card--bonus',
                    bonusRevealed ? 'is-flipped is-matched' : '',
                    bonusBouncing ? 'anim-bounce' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  aria-label={
                    bonusRevealed
                      ? MEMORY_LABELS.bonusCard
                      : MEMORY_LABELS.cardHidden
                  }
                  aria-pressed={bonusRevealed}
                  data-card-kind="bonus"
                  data-flipped={bonusRevealed ? 'true' : 'false'}
                  data-matched={bonusRevealed ? 'true' : 'false'}
                  onClick={() => handleCardTap(card)}
                  onAnimationEnd={() => setBonusBouncing(false)}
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
                      className="memory-card__face memory-card__front memory-card__bonus-face"
                      aria-hidden="true"
                    >
                      <img
                        className="memory-card__bonus-img"
                        src={getMascotImageUrl('dino-happy')}
                        alt=""
                      />
                      <img
                        className="memory-card__bonus-sparkle"
                        src={getIconUrl('sparkles')}
                        alt=""
                      />
                    </span>
                  </span>
                </button>
              );
            }

            const isMatched = matchedKeys.includes(card.pairKey);
            const isFlipped = isMatched || flippedUids.includes(card.uid);
            const isMismatch = mismatchUids.includes(card.uid);
            const dino = card.dino!;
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
                data-card-kind="dino"
                data-pair-key={card.pairKey}
                data-flipped={isFlipped ? 'true' : 'false'}
                data-matched={isMatched ? 'true' : 'false'}
                onClick={() => handleCardTap(card)}
              >
                <span className="memory-card__inner">
                  <span className="memory-card__face memory-card__back" aria-hidden="true">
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
        className={`memory-game__progress ${totalPairs > 6 ? 'memory-game__progress--compact' : ''}`}
      >
        <EggProgress total={totalPairs} completed={matchedKeys.length} />
      </div>
    </section>
  );
}
