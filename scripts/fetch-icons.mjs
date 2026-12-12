import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ICONS_DIR = path.resolve(process.cwd(), 'public/assets/icons');
const LICENSE_URL =
  'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/LICENSE';

const ICON_MAP = [
  {
    file: 'house.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/House/3D/house_3d.png',
  },
  {
    file: 'back.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Left%20arrow/3D/left_arrow_3d.png',
  },
  {
    file: 'prev.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Reverse%20button/3D/reverse_button_3d.png',
  },
  {
    file: 'play.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Play%20button/3D/play_button_3d.png',
  },
  {
    file: 'speaker.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Speaker%20high%20volume/3D/speaker_high_volume_3d.png',
  },
  {
    file: 'repeat.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Repeat%20button/3D/repeat_button_3d.png',
  },
  {
    file: 'checkmark.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Check%20mark%20button/3D/check_mark_button_3d.png',
  },
  {
    file: 'egg.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Egg/3D/egg_3d.png',
  },
  {
    file: 'egg-hatched.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Hatching%20chick/3D/hatching_chick_3d.png',
  },
  {
    file: 'fact-diet.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Fork%20and%20knife%20with%20plate/3D/fork_and_knife_with_plate_3d.png',
  },
  {
    file: 'fact-size.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Straight%20ruler/3D/straight_ruler_3d.png',
  },
  {
    file: 'fact-feature.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Star/3D/star_3d.png',
  },
  {
    file: 'fact-movement.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Paw%20prints/3D/paw_prints_3d.png',
  },
  {
    file: 'fact-fun.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Balloon/3D/balloon_3d.png',
  },
  {
    file: 'food-plant.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Herb/3D/herb_3d.png',
  },
  {
    file: 'food-meat.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Meat%20on%20bone/3D/meat_on_bone_3d.png',
  },
  {
    file: 'food-fish.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Fish/3D/fish_3d.png',
  },
  {
    file: 'sauropod.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Sauropod/3D/sauropod_3d.png',
  },
  {
    file: 'question.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Red%20question%20mark/3D/red_question_mark_3d.png',
  },
  {
    file: 'party-popper.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Party%20popper/3D/party_popper_3d.png',
  },
  {
    file: 'sparkles.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Sparkles/3D/sparkles_3d.png',
  },
  {
    file: 't-rex.png',
    url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/T-rex/3D/t-rex_3d.png',
  },
];

async function fetchWithRetry(url, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} for ${url}`);
      }
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt === retries) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, attempt * 600));
    }
  }
  throw new Error(`Unreachable retry failure for ${url}`);
}

async function main() {
  await fs.mkdir(ICONS_DIR, { recursive: true });

  const licenseBuffer = await fetchWithRetry(LICENSE_URL);
  const licensePath = path.join(ICONS_DIR, 'LICENSE-FLUENT-EMOJI.txt');
  await fs.writeFile(licensePath, licenseBuffer);

  for (const { file, url } of ICON_MAP) {
    const rawBuffer = await fetchWithRetry(url);
    const outPath = path.join(ICONS_DIR, file);
    await sharp(rawBuffer)
      .resize(128, 128, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png()
      .toFile(outPath);

    const stat = await fs.stat(outPath);
    if (stat.size <= 0) {
      throw new Error(`Output icon ${file} is empty`);
    }
    console.log(`Fetched ${file} (${stat.size} bytes)`);
  }

  console.log(`Done: ${ICON_MAP.length} icons + license saved.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
