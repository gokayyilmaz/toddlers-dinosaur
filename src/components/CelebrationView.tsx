import { useEffect } from 'react';
import {
  ARIA_LABELS,
  CELEBRATE_CLIPS,
  getIconUrl,
  getMascotImageUrl,
} from '../data/content';
import { audioManager } from '../audio/audioManager';
import { sfx } from '../audio/sfx';
import { pickRandomItem } from '../games/gameLogic';
import { ChunkyButton } from './ChunkyButton';
import { Confetti } from './Confetti';
import { EggProgress } from './EggProgress';
import './CelebrationView.css';

interface CelebrationViewProps {
  onPlayAgain: () => void;
  onHome: () => void;
}

export function CelebrationView({ onPlayAgain, onHome }: CelebrationViewProps) {
  useEffect(() => {
    sfx.playFanfare();
    const clip = pickRandomItem(CELEBRATE_CLIPS);
    void audioManager.playClip(clip.audioId, clip.text);
  }, []);

  const handlePlayAgain = () => {
    sfx.playPop();
    onPlayAgain();
  };

  const handleHome = () => {
    sfx.playPop();
    onHome();
  };

  return (
    <section className="celebration-view" data-testid="celebration-view">
      <Confetti />

      <div className="celebration-view__hero">
        <div className="celebration-view__accents" aria-hidden="true">
          <img
            className="celebration-view__accent-icon"
            src={getIconUrl('party-popper')}
            alt=""
          />
          <img
            className="celebration-view__mascot anim-bounce"
            src={getMascotImageUrl('dino-happy')}
            alt=""
          />
          <img
            className="celebration-view__accent-icon"
            src={getIconUrl('sparkles')}
            alt=""
          />
        </div>
        <EggProgress total={5} completed={5} />
      </div>

      <div className="celebration-view__actions">
        <ChunkyButton
          variant="green"
          size="action"
          shape="circle"
          aria-label={ARIA_LABELS.playAgain}
          onClick={handlePlayAgain}
        >
          <img
            className="celebration-view__btn-icon"
            src={getIconUrl('repeat')}
            alt=""
          />
        </ChunkyButton>

        <ChunkyButton
          variant="yellow"
          size="action"
          shape="circle"
          aria-label={ARIA_LABELS.home}
          onClick={handleHome}
        >
          <img
            className="celebration-view__btn-icon"
            src={getIconUrl('house')}
            alt=""
          />
        </ChunkyButton>
      </div>
    </section>
  );
}
