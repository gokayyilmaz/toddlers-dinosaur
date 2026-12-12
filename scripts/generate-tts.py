#!/usr/bin/env python3
import argparse
import asyncio
import json
import sys
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
CONTENT_PATH = ROOT / "docs" / "CONTENT_TR.json"
TTS_DIR = ROOT / "public" / "assets" / "audio" / "tts"
VOICE = "tr-TR-EmelNeural"
RATE = "-10%"
MIN_BYTES = 1024


def collect_clips(content: dict) -> list[tuple[str, str]]:
    clips: list[tuple[str, str]] = []
    for item in content["uiAudio"]:
        clips.append((item["audioId"], item["text"]))

    for dino in content["dinosaurs"]:
        clips.append((dino["nameAudioId"], dino["nameText"]))
        for fact_obj in dino["facts"].values():
            clips.append((fact_obj["audioId"], fact_obj["text"]))
        clips.append((dino["whichOneQuestion"]["audioId"], dino["whichOneQuestion"]["text"]))
        clips.append((dino["whichOneCorrect"]["audioId"], dino["whichOneCorrect"]["text"]))
        clips.append((dino["whatEatQuestion"]["audioId"], dino["whatEatQuestion"]["text"]))
        clips.append((dino["whatEatCorrect"]["audioId"], dino["whatEatCorrect"]["text"]))

    return clips


async def synthesize_one(
    sem: asyncio.Semaphore,
    audio_id: str,
    text: str,
    force: bool,
) -> None:
    out_path = TTS_DIR / f"{audio_id}.mp3"
    if not force and out_path.exists() and out_path.stat().st_size > MIN_BYTES:
        return

    async with sem:
        for attempt in range(1, 4):
            try:
                communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
                await communicate.save(str(out_path))
                if out_path.exists() and out_path.stat().st_size > MIN_BYTES:
                    print(f"Generated {audio_id}.mp3 ({out_path.stat().st_size} bytes)")
                    return
                raise RuntimeError(f"{audio_id}.mp3 too small")
            except Exception as exc:
                if attempt == 3:
                    raise RuntimeError(f"Failed {audio_id}: {exc}") from exc
                await asyncio.sleep(attempt * 1.2)


async def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    content = json.loads(CONTENT_PATH.read_text(encoding="utf-8"))
    clips = collect_clips(content)
    if len(clips) != 132:
        print(f"Expected 132 clips, found {len(clips)}", file=sys.stderr)
        return 1

    TTS_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(4)
    await asyncio.gather(
        *(synthesize_one(sem, audio_id, text, args.force) for audio_id, text in clips)
    )

    missing = [
        audio_id
        for audio_id, _ in clips
        if not (TTS_DIR / f"{audio_id}.mp3").exists()
        or (TTS_DIR / f"{audio_id}.mp3").stat().st_size <= MIN_BYTES
    ]
    if missing:
        print(f"Invalid or missing clips: {missing}", file=sys.stderr)
        return 1

    print(f"Verified all {len(clips)} TTS MP3 files.")
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
