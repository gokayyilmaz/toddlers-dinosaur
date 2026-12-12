import { useEffect, useState } from 'react';
import {
  ARIA_LABELS,
  DINOSAURS,
  UI_AUDIO_BY_ID,
  getDinoImageUrl,
  getIconUrl,
} from '../data/content';
import { audioManager } from '../audio/audioManager';
import { sfx } from '../audio/sfx';
import { navigateTo } from '../router';
import { ChunkyButton } from '../components/ChunkyButton';
import { TopNav } from '../components/TopNav';
import './GalleryPage.css';

export function GalleryPage() {
  const [activeAudioId, setActiveAudioId] = useState<string | null>(() =>
    audioManager.getActiveAudioId(),
  );

  useEffect(() => audioManager.subscribe(setActiveAudioId), []);

  const handleListenPrompt = () => {
    sfx.playPop();
    const prompt = UI_AUDIO_BY_ID.get('dino_gallery_prompt');
    void audioManager.playClip(
      'dino_gallery_prompt',
      prompt?.text ?? 'Bir dinozora dokun!',
    );
  };

  const handleSelectDino = (dinoId: string) => {
    sfx.playPop();
    navigateTo(`/dino/${dinoId}`);
  };

  return (
    <section className="gallery-page" data-testid="gallery-page">
      <TopNav
        rightSlot={
          <ChunkyButton
            variant="blue"
            size="nav"
            shape="circle"
            speaking={activeAudioId === 'dino_gallery_prompt'}
            aria-label={ARIA_LABELS.listenPrompt}
            onClick={handleListenPrompt}
          >
            <img
              className="top-nav__icon"
              src={getIconUrl('speaker')}
              alt=""
            />
          </ChunkyButton>
        }
      />

      <div className="gallery-scroll">
        <div className="gallery-grid">
          {DINOSAURS.map((dino) => (
            <ChunkyButton
              key={dino.id}
              variant="custom"
              size="card"
              customBg={dino.cardColor}
              customBorder={dino.borderColor}
              className="gallery-card"
              onClick={() => handleSelectDino(dino.id)}
            >
              <img
                className="gallery-card__img"
                src={getDinoImageUrl(dino.id)}
                alt=""
              />
              <span className="gallery-card__name">{dino.displayName}</span>
            </ChunkyButton>
          ))}
        </div>
      </div>
    </section>
  );
}
