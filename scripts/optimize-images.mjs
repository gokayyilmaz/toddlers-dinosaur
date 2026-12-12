import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const RAW_DIR = path.resolve(process.cwd(), '.tmp-raw-images');
const DINOS_OUT = path.resolve(process.cwd(), 'public/assets/dinos');
const MASCOT_OUT = path.resolve(process.cwd(), 'public/assets/mascot');
const ICONS_OUT = path.resolve(process.cwd(), 'public/assets/icons');

const DINO_IDS = [
  't-rex',
  'triseratops',
  'brakiyozor',
  'stegozor',
  'ankilozor',
  'velosiraptor',
  'pteranodon',
  'spinozor',
  'parasorolofus',
  'diplodokus',
  'pakisefalozor',
  'mozasor',
];

const MASCOT_POSES = ['dino-wave', 'dino-happy', 'dino-curious'];

function isBackgroundWhite(r, g, b, a) {
  if (a < 20) return true;
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  return r > 235 && g > 235 && b > 235 && maxC - minC < 28;
}

function floodFillBorderWhiteToTransparent(data, width, height) {
  const visited = new Uint8Array(width * height);
  const cleared = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const tryPush = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    const off = idx * 4;
    if (!isBackgroundWhite(data[off], data[off + 1], data[off + 2], data[off + 3])) {
      return;
    }
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < width; x += 1) {
    tryPush(x, 0);
    tryPush(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    tryPush(0, y);
    tryPush(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const off = idx * 4;
    data[off + 3] = 0;
    cleared[idx] = 1;

    const x = idx % width;
    const y = (idx - x) / width;
    tryPush(x + 1, y);
    tryPush(x - 1, y);
    tryPush(x, y + 1);
    tryPush(x, y - 1);
  }

  // Soft 1px anti-fringe feathering on bright pixels bordering cleared background
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const idx = y * width + x;
      if (cleared[idx]) continue;
      const touchesBg =
        cleared[idx - 1] ||
        cleared[idx + 1] ||
        cleared[idx - width] ||
        cleared[idx + width];
      if (!touchesBg) continue;

      const off = idx * 4;
      const r = data[off];
      const g = data[off + 1];
      const b = data[off + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const avg = (r + g + b) / 3;
      if (avg > 205 && maxC - minC < 32) {
        data[off + 3] = Math.round(data[off + 3] * 0.35);
      }
    }
  }
}

async function processSpriteToWebp(inputPath, outputPath) {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pixels = Buffer.from(data);
  floodFillBorderWhiteToTransparent(pixels, info.width, info.height);

  const trimmed = await sharp(pixels, {
    raw: {
      width: info.width,
      height: info.height,
      channels: 4,
    },
  })
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 10 })
    .png()
    .toBuffer();

  const fitted = await sharp(trimmed)
    .resize(472, 472, {
      fit: 'inside',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .toBuffer({ resolveWithObject: true });

  const padLeft = Math.floor((512 - fitted.info.width) / 2);
  const padRight = 512 - fitted.info.width - padLeft;
  const padTop = Math.floor((512 - fitted.info.height) / 2);
  const padBottom = 512 - fitted.info.height - padTop;

  await sharp(fitted.data)
    .extend({
      top: padTop,
      bottom: padBottom,
      left: padLeft,
      right: padRight,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .webp({ quality: 85, alphaQuality: 90 })
    .toFile(outputPath);

  const stat = await fs.stat(outputPath);
  console.log(`Optimized ${path.basename(outputPath)} (${stat.size} bytes)`);
}

async function processPwaIcons(inputPath) {
  await sharp(inputPath)
    .resize(192, 192, { fit: 'cover' })
    .png()
    .toFile(path.join(ICONS_OUT, 'pwa-192x192.png'));

  await sharp(inputPath)
    .resize(512, 512, { fit: 'cover' })
    .png()
    .toFile(path.join(ICONS_OUT, 'pwa-512x512.png'));

  await sharp(inputPath)
    .resize(180, 180, { fit: 'cover' })
    .png()
    .toFile(path.join(ICONS_OUT, 'apple-touch-icon.png'));

  const innerIcon = await sharp(inputPath)
    .resize(410, 410, { fit: 'cover' })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: '#4CAF70',
    },
  })
    .composite([{ input: innerIcon, gravity: 'center' }])
    .png()
    .toFile(path.join(ICONS_OUT, 'maskable-icon-512x512.png'));

  console.log('Generated all 4 PWA icons');
}

async function findRawFile(stem) {
  for (const ext of ['.png', '.webp', '.jpg', '.jpeg']) {
    const candidate = path.join(RAW_DIR, `${stem}${ext}`);
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // try next extension
    }
  }
  return null;
}

async function synthesizeHappyMascot(dinoWaveWebpPath, outputPath) {
  const sparklesPath = path.join(ICONS_OUT, 'sparkles.png');
  const tilted = await sharp(dinoWaveWebpPath)
    .rotate(-6, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .resize(456, 456, {
      fit: 'inside',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .toBuffer({ resolveWithObject: true });

  const padLeft = Math.floor((512 - tilted.info.width) / 2);
  const padTop = Math.floor((512 - tilted.info.height) / 2);

  const sparkleTopRight = await sharp(sparklesPath)
    .resize(96, 96, { fit: 'contain' })
    .toBuffer();
  const sparkleTopLeft = await sharp(sparklesPath)
    .resize(72, 72, { fit: 'contain' })
    .toBuffer();

  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      { input: tilted.data, left: padLeft, top: padTop },
      { input: sparkleTopRight, left: 392, top: 24 },
      { input: sparkleTopLeft, left: 28, top: 64 },
    ])
    .webp({ quality: 85, alphaQuality: 90 })
    .toFile(outputPath);

  const stat = await fs.stat(outputPath);
  console.log(`Synthesized dino-happy.webp from dino-wave (${stat.size} bytes)`);
}

async function main() {
  await fs.mkdir(DINOS_OUT, { recursive: true });
  await fs.mkdir(MASCOT_OUT, { recursive: true });
  await fs.mkdir(ICONS_OUT, { recursive: true });

  for (const id of DINO_IDS) {
    const raw = await findRawFile(id);
    if (!raw) throw new Error(`Missing raw image for "${id}" in ${RAW_DIR}`);
    await processSpriteToWebp(raw, path.join(DINOS_OUT, `${id}.webp`));
  }

  for (const pose of MASCOT_POSES) {
    const raw = await findRawFile(pose);
    const outPath = path.join(MASCOT_OUT, `${pose}.webp`);
    if (raw) {
      await processSpriteToWebp(raw, outPath);
    } else if (pose === 'dino-happy') {
      await synthesizeHappyMascot(path.join(MASCOT_OUT, 'dino-wave.webp'), outPath);
    } else {
      throw new Error(`Missing raw image for "${pose}" in ${RAW_DIR}`);
    }
  }

  const pwaRaw = await findRawFile('pwa-icon');
  if (!pwaRaw) throw new Error(`Missing raw image for "pwa-icon" in ${RAW_DIR}`);
  await processPwaIcons(pwaRaw);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
