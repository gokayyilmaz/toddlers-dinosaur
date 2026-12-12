import type { ReactNode } from 'react';
import { ARIA_LABELS, getIconUrl } from '../data/content';
import { navigateTo } from '../router';
import { sfx } from '../audio/sfx';
import { ChunkyButton } from './ChunkyButton';
import './TopNav.css';

interface TopNavProps {
  showBackToGallery?: boolean;
  centerSlot?: ReactNode;
  rightSlot?: ReactNode;
}

export function TopNav({
  showBackToGallery = false,
  centerSlot,
  rightSlot,
}: TopNavProps) {
  const handleHome = () => {
    sfx.playPop();
    navigateTo('/');
  };

  const handleBackToGallery = () => {
    sfx.playPop();
    navigateTo('/galeri');
  };

  return (
    <header className="top-nav">
      <div className="top-nav__left">
        <ChunkyButton
          variant="cream"
          size="nav"
          shape="circle"
          aria-label={ARIA_LABELS.home}
          onClick={handleHome}
        >
          <img className="top-nav__icon" src={getIconUrl('house')} alt="" />
        </ChunkyButton>

        {showBackToGallery ? (
          <ChunkyButton
            variant="cream"
            size="nav"
            shape="circle"
            aria-label={ARIA_LABELS.backToGallery}
            onClick={handleBackToGallery}
          >
            <img className="top-nav__icon" src={getIconUrl('back')} alt="" />
          </ChunkyButton>
        ) : null}
      </div>

      {centerSlot ? <div className="top-nav__center">{centerSlot}</div> : null}

      <div className="top-nav__right">{rightSlot}</div>
    </header>
  );
}
