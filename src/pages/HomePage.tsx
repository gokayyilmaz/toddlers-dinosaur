import { useState } from 'react';
import {
  ARIA_LABELS,
  MEMORY_LABELS,
  UI_AUDIO_BY_ID,
  getIconUrl,
  getMascotImageUrl,
} from '../data/content';
import { audioManager } from '../audio/audioManager';
import { sfx } from '../audio/sfx';
import { navigateTo } from '../router';
import { ChunkyButton } from '../components/ChunkyButton';
import './HomePage.css';

interface HomePageProps {
  isAudioUnlocked: boolean;
  onUnlock: () => void;
}

export function HomePage({ isAudioUnlocked, onUnlock }: HomePageProps) {
  const [mascotBouncing, setMascotBouncing] = useState(false);

  const handleUnlock = () => {
    audioManager.unlock();
    sfx.playPop();
    onUnlock();
    const greeting = UI_AUDIO_BY_ID.get('dino_greeting');
    void audioManager.playClip(
      'dino_greeting',
      greeting?.text ?? 'Merhaba! Ben Dino! Hadi dinozorları tanıyalım!',
    );
  };

  const handleMascotTap = () => {
    sfx.playPop();
    setMascotBouncing(false);
    window.requestAnimationFrame(() => setMascotBouncing(true));
    const prompt = UI_AUDIO_BY_ID.get('dino_home_prompt');
    void audioManager.playClip(
      'dino_home_prompt',
      prompt?.text ?? 'Nereye gidelim?',
    );
  };

  const handleNavigate = (path: string) => {
    sfx.playPop();
    navigateTo(path);
  };

  if (!isAudioUnlocked) {
    return (
      <section className="welcome-gate" data-testid="welcome-gate">
        <button
          type="button"
          className="welcome-gate__mascot-btn"
          aria-label={ARIA_LABELS.dinoMascot}
          onClick={handleUnlock}
        >
          <img
            className="welcome-gate__mascot"
            src={getMascotImageUrl('dino-wave')}
            alt=""
          />
        </button>

        <ChunkyButton
          variant="green"
          size="play"
          shape="circle"
          className="welcome-gate__play anim-pulse"
          aria-label={ARIA_LABELS.playStart}
          onClick={handleUnlock}
        >
          <img
            className="welcome-gate__play-icon"
            src={getIconUrl('play')}
            alt=""
          />
        </ChunkyButton>
      </section>
    );
  }

  return (
    <section className="home-hub" data-testid="home-hub">
      <div className="home-hub__mascot-wrap">
        <button
          type="button"
          className={`home-hub__mascot-btn ${mascotBouncing ? 'anim-bounce' : ''}`}
          aria-label={ARIA_LABELS.dinoMascot}
          onClick={handleMascotTap}
          onAnimationEnd={() => setMascotBouncing(false)}
        >
          <img
            className="home-hub__mascot"
            src={getMascotImageUrl('dino-happy')}
            alt=""
          />
        </button>
      </div>

      <div className="home-hub__grid">
        <ChunkyButton
          variant="green"
          size="card"
          className="home-hub__card home-hub__card--gallery"
          aria-label={ARIA_LABELS.activityGallery}
          onClick={() => handleNavigate('/galeri')}
        >
          <img
            className="home-hub__icon-lg"
            src={getIconUrl('sauropod')}
            alt=""
          />
        </ChunkyButton>

        <ChunkyButton
          variant="yellow"
          size="card"
          className="home-hub__card home-hub__card--which"
          aria-label={ARIA_LABELS.activityWhichOne}
          onClick={() => handleNavigate('/oyun/hangisi')}
        >
          <img
            className="home-hub__icon-md"
            src={getIconUrl('question')}
            alt=""
          />
          <img
            className="home-hub__icon-md"
            src={getIconUrl('t-rex')}
            alt=""
          />
        </ChunkyButton>

        <ChunkyButton
          variant="orange"
          size="card"
          className="home-hub__card home-hub__card--eat"
          aria-label={ARIA_LABELS.activityWhatEat}
          onClick={() => handleNavigate('/oyun/ne-yer')}
        >
          <img
            className="home-hub__icon-sm"
            src={getIconUrl('food-plant')}
            alt=""
          />
          <img
            className="home-hub__icon-sm"
            src={getIconUrl('food-meat')}
            alt=""
          />
          <img
            className="home-hub__icon-sm"
            src={getIconUrl('food-fish')}
            alt=""
          />
        </ChunkyButton>

        <ChunkyButton
          variant="blue"
          size="card"
          className="home-hub__card home-hub__card--memory"
          aria-label={MEMORY_LABELS.activityMemory}
          onClick={() => handleNavigate('/oyun/hafiza')}
        >
          <span className="home-hub__memory-pair" aria-hidden="true">
            <span className="home-hub__memory-tile home-hub__memory-tile--left">
              <img
                className="home-hub__icon-xs"
                src={getIconUrl('egg')}
                alt=""
              />
            </span>
            <span className="home-hub__memory-tile home-hub__memory-tile--right">
              <img
                className="home-hub__icon-xs"
                src={getIconUrl('egg-hatched')}
                alt=""
              />
            </span>
          </span>
        </ChunkyButton>
      </div>
    </section>
  );
}
