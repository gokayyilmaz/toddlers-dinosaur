import { ARIA_LABELS, getIconUrl } from '../data/content';
import './EggProgress.css';

interface EggProgressProps {
  total?: number;
  completed: number;
}

export function EggProgress({ total = 5, completed }: EggProgressProps) {
  return (
    <div
      className="egg-progress"
      role="status"
      aria-label={`${completed} / ${total}`}
      data-testid="egg-progress"
    >
      {Array.from({ length: total }, (_, index) => {
        const hatched = index < completed;
        return (
          <img
            key={index}
            className={`egg-progress__item ${hatched ? 'egg-progress__item--hatched' : ''}`}
            src={getIconUrl(hatched ? 'egg-hatched' : 'egg')}
            alt={
              hatched
                ? ARIA_LABELS.progressEggHatched
                : ARIA_LABELS.progressEggPending
            }
            data-hatched={hatched ? 'true' : 'false'}
          />
        );
      })}
    </div>
  );
}
