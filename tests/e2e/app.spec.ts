import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import contentJson from '../../docs/CONTENT_TR.json' with { type: 'json' };

const SCREENSHOT_DIR = path.resolve(
  process.cwd(),
  'test-results/audit-screenshots',
);

const CAPTURE_PROJECTS = new Set([
  'iphone-se-320-portrait',
  'iphone-se-320-landscape',
  'iphone-15-portrait',
]);

async function assertTouchTargets(page: Page) {
  const buttons = page.locator('button:visible, [role="button"]:visible');
  const count = await buttons.count();
  expect(count).toBeGreaterThan(0);

  for (let i = 0; i < count; i += 1) {
    const btn = buttons.nth(i);
    const box = await btn.boundingBox();
    expect(box, `Visible button #${i} should have a boundingBox`).not.toBeNull();
    expect(
      box!.width,
      `Button #${i} width (${box!.width}) must be >= 63.5px`,
    ).toBeGreaterThanOrEqual(63.5);
    expect(
      box!.height,
      `Button #${i} height (${box!.height}) must be >= 63.5px`,
    ).toBeGreaterThanOrEqual(63.5);
  }
}

async function assertViewportBounds(page: Page, allowVerticalScroll: boolean) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    scrollHeight: document.documentElement.scrollHeight,
    clientHeight: document.documentElement.clientHeight,
  }));

  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);
  if (!allowVerticalScroll) {
    expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.clientHeight + 2);
  }
}

async function maybeCapture(page: Page, projectName: string, screen: string) {
  if (!CAPTURE_PROJECTS.has(projectName)) return;
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `${projectName}--${screen}.png`),
  });
}

test.describe('Dino Dostlar Mobile E2E', () => {
  test('full user journey, touch targets, overflow, back nav, and games', async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    const failedResponses: string[] = [];

    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(`console.error: ${msg.text()}`);
      }
    });
    page.on('response', (res) => {
      if (res.status() >= 400) {
        failedResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto('./');
    await expect(page.getByTestId('welcome-gate')).toBeVisible();
    await assertTouchTargets(page);
    await assertViewportBounds(page, false);
    await maybeCapture(page, testInfo.project.name, '01-welcome');

    // Unlock audio & enter Home Hub
    await page.getByRole('button', { name: 'Başla' }).click();
    await expect(page.getByTestId('home-hub')).toBeVisible();
    await assertTouchTargets(page);
    await assertViewportBounds(page, false);
    await maybeCapture(page, testInfo.project.name, '02-home');

    // Navigate to Gallery
    await page.getByRole('button', { name: 'Dinozorları tanı' }).click();
    await expect(page.getByTestId('gallery-page')).toBeVisible();
    await expect(page.getByText('T-Rex')).toBeVisible();
    await expect(page.getByText('Mozasor')).toBeVisible();
    await assertTouchTargets(page);
    await assertViewportBounds(page, true);
    await maybeCapture(page, testInfo.project.name, '03-gallery');

    // Open T-Rex Detail
    await page.getByRole('button', { name: 'T-Rex' }).click();
    await expect(page.getByTestId('detail-page')).toBeVisible();
    await assertTouchTargets(page);
    await assertViewportBounds(page, false);
    await maybeCapture(page, testInfo.project.name, '04-detail');

    // Ensure no visible fact text on Detail screen
    const visibleBodyText = await page.evaluate(() => document.body.innerText);
    const trex = contentJson.dinosaurs[0];
    expect(visibleBodyText).not.toContain(trex.facts.diet.text);
    expect(visibleBodyText).not.toContain(trex.facts.funFact.text);

    // Tap fact buttons & cycle next/prev
    await page.getByRole('button', { name: 'Ne yer?' }).click();
    await expect(page.getByRole('button', { name: 'Ne yer?' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.getByRole('button', { name: 'Sonraki dinozor' }).click();
    await expect(page.getByText('Triseratops')).toBeVisible();
    await page.getByRole('button', { name: 'Önceki dinozor' }).click();
    await expect(page.getByText('T-Rex')).toBeVisible();

    // Browser Back: Detail -> Gallery -> Home (goBack back through cycled history)
    await page.goto('./#/galeri');
    await expect(page.getByTestId('gallery-page')).toBeVisible();
    await page.getByRole('button', { name: 'T-Rex' }).click();
    await expect(page.getByTestId('detail-page')).toBeVisible();
    await page.goBack();
    await expect(page.getByTestId('gallery-page')).toBeVisible();
    await page.getByRole('button', { name: 'Ana sayfa' }).click();
    await expect(page.getByTestId('home-hub')).toBeVisible();

    // Hangisi? 5-round playthrough
    await page.getByRole('button', { name: 'Hangisi oyunu' }).click();
    await expect(page.getByTestId('which-one-game')).toBeVisible();
    await assertTouchTargets(page);
    await assertViewportBounds(page, false);
    await maybeCapture(page, testInfo.project.name, '05-hangisi');

    for (let round = 0; round < 5; round += 1) {
      if (round === 0) {
        const wrongId = await page
          .locator('button[data-target="false"]:not(:disabled)')
          .first()
          .getAttribute('data-dino-id');
        expect(wrongId).toBeTruthy();
        const wrongBtn = page.locator(`button[data-dino-id="${wrongId}"]`);
        await wrongBtn.click();
        await expect(wrongBtn).toBeDisabled();
      }
      const targetBtn = page.locator('button[data-target="true"]');
      await targetBtn.click();
      if (round < 4) {
        await expect(page.getByTestId('egg-progress')).toHaveAttribute(
          'aria-label',
          `${round + 1} / 5`,
        );
        await expect(
          page.locator('button[data-target="false"]:not(:disabled)').first(),
        ).toBeVisible();
      } else {
        await expect(page.getByTestId('celebration-view')).toBeVisible();
      }
    }

    await assertTouchTargets(page);
    await assertViewportBounds(page, false);
    await maybeCapture(page, testInfo.project.name, '06-celebration');
    await page.getByRole('button', { name: 'Ana sayfa' }).click();
    await expect(page.getByTestId('home-hub')).toBeVisible();

    // Ne yer? 5-round playthrough
    await page.getByRole('button', { name: 'Ne yer oyunu' }).click();
    await expect(page.getByTestId('what-eat-game')).toBeVisible();
    await assertTouchTargets(page);
    await assertViewportBounds(page, false);
    await maybeCapture(page, testInfo.project.name, '07-neyer');

    for (let round = 0; round < 5; round += 1) {
      if (round === 0) {
        const wrongDiet = await page
          .locator('button[data-correct="false"]:not(:disabled)')
          .first()
          .getAttribute('data-diet');
        expect(wrongDiet).toBeTruthy();
        const wrongFood = page.locator(`button[data-diet="${wrongDiet}"]`);
        await wrongFood.click();
        await expect(wrongFood).toBeDisabled();
      }
      const rightFood = page.locator('button[data-correct="true"]');
      await rightFood.click();
      if (round < 4) {
        await expect(page.getByTestId('egg-progress')).toHaveAttribute(
          'aria-label',
          `${round + 1} / 5`,
        );
        await expect(
          page.locator('button[data-correct="false"]:not(:disabled)').first(),
        ).toBeVisible();
      } else {
        await expect(page.getByTestId('celebration-view')).toBeVisible();
      }
    }

    // Play Again starts fresh 5-round game
    await page.getByRole('button', { name: 'Tekrar oyna' }).click();
    await expect(page.getByTestId('what-eat-game')).toBeVisible();
    await expect(page.getByTestId('egg-progress')).toHaveAttribute(
      'aria-label',
      '0 / 5',
    );

    expect(errors).toEqual([]);
    expect(failedResponses).toEqual([]);
  });

  test('axe-core accessibility check has zero serious or critical violations', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'iphone-se-320-portrait' &&
        testInfo.project.name !== 'pixel-7-portrait',
      'Run axe audit on primary WebKit and Chromium mobile profiles',
    );

    await page.goto('./');
    await page.getByRole('button', { name: 'Başla' }).click();

    const routes = [
      { testId: 'home-hub', hash: '#/' },
      { testId: 'gallery-page', hash: '#/galeri' },
      { testId: 'detail-page', hash: '#/dino/t-rex' },
      { testId: 'which-one-game', hash: '#/oyun/hangisi' },
      { testId: 'what-eat-game', hash: '#/oyun/ne-yer' },
    ];

    for (const r of routes) {
      await page.evaluate((hash) => {
        window.location.hash = hash;
      }, r.hash);
      await expect(page.getByTestId(r.testId)).toBeVisible();

      type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];
      const results = await new AxeBuilder({
        page: page as unknown as AxePage,
      }).analyze();
      const seriousOrCritical = results.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical',
      );
      expect(
        seriousOrCritical,
        `Axe violations on ${r.hash}: ${JSON.stringify(seriousOrCritical)}`,
      ).toEqual([]);
    }
  });

  test('offline PWA service worker serves app and images without network', async ({
    page,
    context,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'pixel-7-portrait',
      'Service worker offline test runs on Chromium Pixel 7',
    );

    const offlineErrors: string[] = [];
    const offlineFailedRequests: string[] = [];
    page.on('pageerror', (err) => offlineErrors.push(err.message));
    page.on('requestfailed', (req) => {
      offlineFailedRequests.push(`${req.url()} (${req.failure()?.errorText ?? 'failed'})`);
    });

    await page.goto('./');
    await page.waitForFunction(
      async () => {
        const reg = await navigator.serviceWorker.ready;
        return Boolean(reg.active && navigator.serviceWorker.controller);
      },
      { timeout: 15_000 },
    );

    const cacheKeys = await page.evaluate(() => caches.keys());
    expect(cacheKeys.length).toBeGreaterThan(0);

    await context.setOffline(true);
    await page.reload();

    await expect(page.getByTestId('welcome-gate')).toBeVisible();
    await page.getByRole('button', { name: 'Başla' }).click();
    await expect(page.getByTestId('home-hub')).toBeVisible();

    await page.getByRole('button', { name: 'Dinozorları tanı' }).click();
    await expect(page.getByTestId('gallery-page')).toBeVisible();

    await page.getByRole('button', { name: 'T-Rex' }).click();
    await expect(page.getByTestId('detail-page')).toBeVisible();

    const dinoImgNaturalWidth = await page
      .locator('.detail-dino-img')
      .evaluate((img: HTMLImageElement) => img.naturalWidth);
    expect(dinoImgNaturalWidth).toBeGreaterThan(0);

    await page.evaluate(() => {
      window.location.hash = '#/oyun/hangisi';
    });
    await expect(page.getByTestId('which-one-game')).toBeVisible();

    await context.setOffline(false);
    expect(offlineErrors).toEqual([]);
    expect(offlineFailedRequests).toEqual([]);
  });
});
