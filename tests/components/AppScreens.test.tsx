import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/App';
import { ARIA_LABELS, DINOSAURS, FACT_CATEGORIES } from '../../src/data/content';

describe('App screens & gameplay flows', () => {
  beforeEach(() => {
    window.location.hash = '#/';
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  async function unlockApp(user: ReturnType<typeof userEvent.setup>) {
    render(<App />);
    const playBtn = screen.getByRole('button', { name: ARIA_LABELS.playStart });
    expect(playBtn).toBeInTheDocument();
    await user.click(playBtn);
    expect(screen.getByTestId('home-hub')).toBeInTheDocument();
  }

  it('unlocks from Welcome Gate into Home Hub with 3 activity cards', async () => {
    const user = userEvent.setup();
    await unlockApp(user);

    expect(
      screen.getByRole('button', { name: ARIA_LABELS.activityGallery }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: ARIA_LABELS.activityWhichOne }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: ARIA_LABELS.activityWhatEat }),
    ).toBeInTheDocument();
  });

  it('renders all 12 dinosaurs in Gallery and supports Detail facts & cycling', async () => {
    const user = userEvent.setup();
    await unlockApp(user);

    await user.click(
      screen.getByRole('button', { name: ARIA_LABELS.activityGallery }),
    );
    expect(screen.getByTestId('gallery-page')).toBeInTheDocument();

    for (const dino of DINOSAURS) {
      expect(screen.getByText(dino.displayName)).toBeInTheDocument();
    }

    // Open first dinosaur (T-Rex)
    await user.click(screen.getByRole('button', { name: 'T-Rex' }));
    expect(screen.getByTestId('detail-page')).toBeInTheDocument();
    expect(screen.getByText('T-Rex')).toBeInTheDocument();

    // Ensure fact paragraph texts are NEVER rendered visibly
    const trex = DINOSAURS[0];
    expect(screen.queryByText(trex.facts.diet.text)).not.toBeInTheDocument();

    // Tap dinosaur image to trigger roar + name audio
    await user.click(screen.getByRole('button', { name: 'T-Rex' }));
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();

    // Tap all 5 fact buttons and verify aria-pressed marks them listened
    for (const category of FACT_CATEGORIES) {
      const factBtn = screen.getByRole('button', { name: category.ariaLabel });
      expect(factBtn).toHaveAttribute('aria-pressed', 'false');
      await user.click(factBtn);
      expect(factBtn).toHaveAttribute('aria-pressed', 'true');
    }

    // Prev wraps from T-Rex (index 0) -> Mozasor (index 11)
    await user.click(
      screen.getByRole('button', { name: ARIA_LABELS.prevDino }),
    );
    expect(screen.getByText('Mozasor')).toBeInTheDocument();

    // Next wraps from Mozasor (index 11) -> T-Rex (index 0)
    await user.click(
      screen.getByRole('button', { name: ARIA_LABELS.nextDino }),
    );
    expect(screen.getByText('T-Rex')).toBeInTheDocument();
  });

  it('plays Hangisi? across 5 rounds with gentle wrong-tap dimming to Celebration', async () => {
    const user = userEvent.setup();
    await unlockApp(user);

    await user.click(
      screen.getByRole('button', { name: ARIA_LABELS.activityWhichOne }),
    );
    expect(screen.getByTestId('which-one-game')).toBeInTheDocument();

    for (let round = 0; round < 5; round += 1) {
      const progress = screen.getByTestId('egg-progress');
      expect(progress).toHaveAttribute('aria-label', `${round} / 5`);

      const wrongOption = document.querySelector<HTMLButtonElement>(
        'button[data-target="false"]:not(:disabled)',
      );
      expect(wrongOption).not.toBeNull();
      await user.click(wrongOption!);
      expect(wrongOption).toBeDisabled();
      expect(wrongOption).toHaveAttribute('aria-disabled', 'true');

      const targetOption = document.querySelector<HTMLButtonElement>(
        'button[data-target="true"]',
      );
      expect(targetOption).not.toBeNull();
      await user.click(targetOption!);

      await waitFor(() => {
        if (round < 4) {
          expect(screen.getByTestId('egg-progress')).toHaveAttribute(
            'aria-label',
            `${round + 1} / 5`,
          );
          expect(
            document.querySelector(
              'button[data-target="false"]:not(:disabled)',
            ),
          ).not.toBeNull();
        } else {
          expect(screen.getByTestId('celebration-view')).toBeInTheDocument();
        }
      });
    }

    expect(
      screen.getByRole('button', { name: ARIA_LABELS.playAgain }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: ARIA_LABELS.home }),
    ).toBeInTheDocument();
  });

  it('plays Ne yer? across 5 rounds with gentle wrong-food dimming to Celebration', async () => {
    const user = userEvent.setup();
    await unlockApp(user);

    await user.click(
      screen.getByRole('button', { name: ARIA_LABELS.activityWhatEat }),
    );
    expect(screen.getByTestId('what-eat-game')).toBeInTheDocument();

    for (let round = 0; round < 5; round += 1) {
      const wrongFood = document.querySelector<HTMLButtonElement>(
        'button[data-correct="false"]:not(:disabled)',
      );
      expect(wrongFood).not.toBeNull();
      await user.click(wrongFood!);
      expect(wrongFood).toBeDisabled();

      const rightFood = document.querySelector<HTMLButtonElement>(
        'button[data-correct="true"]',
      );
      expect(rightFood).not.toBeNull();
      await user.click(rightFood!);

      await waitFor(() => {
        if (round < 4) {
          expect(screen.getByTestId('egg-progress')).toHaveAttribute(
            'aria-label',
            `${round + 1} / 5`,
          );
          expect(
            document.querySelector(
              'button[data-correct="false"]:not(:disabled)',
            ),
          ).not.toBeNull();
        } else {
          expect(screen.getByTestId('celebration-view')).toBeInTheDocument();
        }
      });
    }
  });
});
