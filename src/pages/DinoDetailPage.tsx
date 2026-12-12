import { useEffect, useState } from 'react';
import {
  ARIA_LABELS,
  DINOSAURS,
  FACT_CATEGORIES,
  getDinoImageUrl,
  getIconUrl,
  type FactKey,
} from '../data/content';
import { audioManager } from '../audio/audioManager';
import { sfx } from '../audio/sfx';
import { navigateTo } from '../router';
import { ChunkyButton } from '../components/ChunkyButton';
import { TopNav } from '../components/TopNav';
import './DinoDetailPage.css';

interface DinoDetailPageProps {
  dinoId: string;
  listenedKeys: readonly FactKey[];
  onMarkListened: (dinoId: string, factKey: FactKey) => void;
}

export function DinoDetailPage({
  dinoId,
  listenedKeys,
  onMarkListened,
}: DinoDetailPageProps) {
  const dinoIndex = DINOSAURS.findIndex((item) => item.id === dinoId);
  const dino = dinoIndex >= 0 ? DINOSAURS[dinoIndex] : null;

  const [activeAudioId, setActiveAudioId] = useState<string | null>(() =>
    audioManager.getActiveAudioId(),
  );
  const [bouncing, setBouncing] = useState(false);

  useEffect(() => audioManager.subscribe(setActiveAudioId), []);

  useEffect(() => {
    if (!dino) {
      navigateTo('/galeri');
      return;
    }
    void audioManager.playClip(dino.nameAudioId, dino.nameText);
  }, [dino]);

  if (!dino) {
    return null;
  }

  const prevIndex = (dinoIndex - 1 + DINOSAURS.length) % DINOSAURS.length;
  const nextIndex = (dinoIndex + 1) % DINOSAURS.length;

  const handlePrev = () => {
    sfx.playPop();
    navigateTo(`/dino/${DINOSAURS[prevIndex].id}`);
  };

  const handleNext = () => {
    sfx.playPop();
    navigateTo(`/dino/${DINOSAURS[nextIndex].id}`);
  };

  const handleDinoTap = () => {
    setBouncing(false);
    window.requestAnimationFrame(() => setBouncing(true));
    void audioManager.playRoarThenName(dino.id, dino.nameAudioId, dino.nameText);
  };

  const handleFactTap = (factKey: FactKey) => {
    sfx.playPop();
    onMarkListened(dino.id, factKey);
    const fact = dino.facts[factKey];
    void audioManager.playClip(fact.audioId, fact.text);
  };

  return (
    <section className="detail-page" data-testid="detail-page">
      <TopNav showBackToGallery />

      <div className="detail-body">
        <div className="detail-stage">
          <ChunkyButton
            variant="cream"
            size="nav"
            shape="circle"
            aria-label={ARIA_LABELS.prevDino}
            onClick={handlePrev}
          >
            <img
              className="detail-arrow-icon"
              src={getIconUrl('prev')}
              alt=""
            />
          </ChunkyButton>

          <button
            type="button"
            className={`detail-dino-btn ${bouncing ? 'anim-bounce' : ''}`}
            style={{
              backgroundColor: dino.cardColor,
              borderColor: dino.borderColor,
            }}
            aria-label={dino.displayName}
            onClick={handleDinoTap}
            onAnimationEnd={() => setBouncing(false)}
          >
            <img
              className="detail-dino-img"
              src={getDinoImageUrl(dino.id)}
              alt=""
            />
            <span className="detail-dino-name">{dino.displayName}</span>
          </button>

          <ChunkyButton
            variant="cream"
            size="nav"
            shape="circle"
            aria-label={ARIA_LABELS.nextDino}
            onClick={handleNext}
          >
            <img
              className="detail-arrow-icon"
              src={getIconUrl('play')}
              alt=""
            />
          </ChunkyButton>
        </div>

        <div className="detail-facts-dock">
          {FACT_CATEGORIES.map((category) => {
            const fact = dino.facts[category.key];
            const isListened = listenedKeys.includes(category.key);
            const isSpeaking = activeAudioId === fact.audioId;

            return (
              <ChunkyButton
                key={category.key}
                variant="cream"
                size="fact"
                speaking={isSpeaking}
                checked={isListened}
                aria-label={category.ariaLabel}
                aria-pressed={isListened}
                onClick={() => handleFactTap(category.key)}
              >
                <img
                  className="detail-fact-icon"
                  src={getIconUrl(category.iconId)}
                  alt=""
                />
              </ChunkyButton>
            );
          })}
        </div>
      </div>
    </section>
  );
}
