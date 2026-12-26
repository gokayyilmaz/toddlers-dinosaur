import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/App';
import {
  ARIA_LABELS,
  DINOSAURS,
  FACT_CATEGORIES,
  MEMORY_LABELS,
} from '../../src/data/content';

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
    expect(
      screen.getByRole('button', { name: MEMORY_LABELS.activityMemory }),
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

  it('plays Memory game across size picker, 3x3 bonus card, and 2x2 matching to Celebration', async () => {
    const user = userEvent.setup();
    await unlockApp(user);

    await user.click(
      screen.getByRole('button', { name: MEMORY_LABELS.activityMemory }),
    );
    expect(screen.getByTestId('memory-size-picker')).toBeInTheDocument();

    for (const size of [2, 3, 4, 5] as const) {
      expect(
        screen.getByRole('button', { name: MEMORY_LABELS.sizeOption(size) }),
      ).toBeInTheDocument();
    }

    // Verify every mode (2x2, 3x3, 4x4, 5x5) starts with ALL cards closed,
    // exact card counts, and accurate image URLs matching each dinosaur pair.
    const expectedModes = [
      { size: 2 as const, total: 4, dinos: 4, bonus: 0 },
      { size: 3 as const, total: 9, dinos: 8, bonus: 1 },
      { size: 4 as const, total: 16, dinos: 16, bonus: 0 },
      { size: 5 as const, total: 25, dinos: 24, bonus: 1 },
    ];

    for (const mode of expectedModes) {
      await user.click(
        screen.getByRole('button', { name: MEMORY_LABELS.sizeOption(mode.size) }),
      );
      expect(screen.getByTestId('memory-game')).toHaveAttribute(
        'data-grid-size',
        String(mode.size),
      );
      const board = screen.getByTestId('memory-board');
      const allCards = Array.from(board.querySelectorAll<HTMLButtonElement>('button'));
      expect(allCards).toHaveLength(mode.total);
      expect(board.querySelectorAll('button[data-card-kind="dino"]')).toHaveLength(
        mode.dinos,
      );
      expect(board.querySelectorAll('button[data-card-kind="bonus"]')).toHaveLength(
        mode.bonus,
      );

      // Every single card (including bonus on 3x3 & 5x5) MUST start closed
      for (const card of allCards) {
        expect(card).toHaveAttribute('data-flipped', 'false');
        expect(card).toHaveAttribute('aria-pressed', 'false');
        expect(card).not.toHaveClass('is-flipped');
        expect(card.querySelector('img.memory-card__egg')).toHaveAttribute(
          'src',
          expect.stringContaining('assets/icons/egg.png'),
        );
      }

      // Verify every dino card image matches its pairKey & appears exactly twice
      const imgByPair = new Map<string, string[]>();
      for (const card of Array.from(
        board.querySelectorAll<HTMLButtonElement>('button[data-card-kind="dino"]'),
      )) {
        const pairKey = card.dataset.pairKey ?? '';
        const imgSrc =
          card.querySelector<HTMLImageElement>('img.memory-card__dino')?.getAttribute('src') ?? '';
        expect(imgSrc).toContain(`assets/dinos/${pairKey}.webp`);
        const list = imgByPair.get(pairKey) ?? [];
        list.push(imgSrc);
        imgByPair.set(pairKey, list);
      }
      expect(imgByPair.size).toBe(mode.dinos / 2);
      for (const srcs of imgByPair.values()) {
        expect(srcs).toHaveLength(2);
        expect(srcs[0]).toBe(srcs[1]);
      }

      // In 3x3, verify bonus card starts closed and flips open cleanly when tapped
      if (mode.size === 3) {
        const bonusCard = board.querySelector<HTMLButtonElement>(
          'button[data-card-kind="bonus"]',
        )!;
        expect(bonusCard).toHaveAttribute('data-flipped', 'false');
        await user.click(bonusCard);
        expect(bonusCard).toHaveAttribute('data-flipped', 'true');
        expect(bonusCard).toHaveAttribute('data-matched', 'true');
      }

      await user.click(
        screen.getByRole('button', { name: MEMORY_LABELS.changeSize }),
      );
    }

    // Play 2x2 to completion (including same-card double-tap & mismatch flip-back)
    await user.click(
      screen.getByRole('button', { name: MEMORY_LABELS.sizeOption(2) }),
    );
    const board2 = screen.getByTestId('memory-board');
    const cards2 = Array.from(
      board2.querySelectorAll<HTMLButtonElement>('button[data-card-kind="dino"]'),
    );
    expect(cards2).toHaveLength(4);

    // Group cards by pairKey
    const byPair = new Map<string, HTMLButtonElement[]>();
    for (const card of cards2) {
      const key = card.dataset.pairKey ?? '';
      const group = byPair.get(key) ?? [];
      group.push(card);
      byPair.set(key, group);
    }
    const groups = Array.from(byPair.values());
    expect(groups).toHaveLength(2);

    // Double-tapping the same card must NOT self-match
    await user.click(groups[0][0]);
    await user.click(groups[0][0]);
    expect(groups[0][0]).toHaveAttribute('data-flipped', 'true');
    expect(groups[0][0]).toHaveAttribute('data-matched', 'false');

    // Flip a mismatching card and confirm both flip back down
    await user.click(groups[1][0]);
    expect(groups[0][0]).toHaveAttribute('data-flipped', 'true');
    expect(groups[1][0]).toHaveAttribute('data-flipped', 'true');

    await waitFor(
      () => {
        expect(groups[0][0]).toHaveAttribute('data-flipped', 'false');
        expect(groups[1][0]).toHaveAttribute('data-flipped', 'false');
      },
      { timeout: 2000 },
    );

    // Match both pairs and reach CelebrationView
    for (const pair of groups) {
      await user.click(pair[0]);
      await user.click(pair[1]);
      expect(pair[0]).toHaveAttribute('data-matched', 'true');
      expect(pair[1]).toHaveAttribute('data-matched', 'true');
    }

    await waitFor(
      () => {
        expect(screen.getByTestId('celebration-view')).toBeInTheDocument();
      },
      { timeout: 2000 },
    );
  });
});
