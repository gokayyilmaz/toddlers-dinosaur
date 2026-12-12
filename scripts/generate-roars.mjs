import fs from 'node:fs/promises';
import path from 'node:path';

const CONTENT_PATH = path.resolve(process.cwd(), 'docs/CONTENT_TR.json');
const ROARS_DIR = path.resolve(process.cwd(), 'public/assets/audio/roars');
const SAMPLE_RATE = 16000;
const PEAK_AMPLITUDE = 0.5 * 32767; // -6 dBFS gentle toddler-safe peak

function sampleWaveform(phase, waveType) {
  const fundamental = Math.sin(phase);
  const second = Math.sin(phase * 2);
  const third = Math.sin(phase * 3);
  if (waveType === 'sine') {
    return 0.85 * fundamental + 0.15 * second;
  }
  if (waveType === 'triangle') {
    return 0.72 * fundamental + 0.18 * second - 0.1 * third;
  }
  // Warm filtered sawtooth blend (gentle, cartoon-friendly, never harsh buzz)
  return 0.62 * fundamental + 0.25 * second + 0.13 * third;
}

function synthesizeRoarSamples(profile) {
  const { baseFreq, endFreq, durationSec, modFreq, waveType } = profile;
  const totalSamples = Math.max(Math.floor(SAMPLE_RATE * durationSec), 6400);
  const samples = new Float64Array(totalSamples);

  const attackSamples = Math.floor(SAMPLE_RATE * 0.06);
  const releaseSamples = Math.floor(SAMPLE_RATE * 0.14);

  let phase = 0;
  let lowpassState = 0;
  const lowpassAlpha = 0.35; // gentle 1-pole low-pass warmth

  for (let i = 0; i < totalSamples; i += 1) {
    const t = i / SAMPLE_RATE;
    const progress = i / (totalSamples - 1);

    const glideFreq = baseFreq + (endFreq - baseFreq) * progress;
    const vibrato = 1 + 0.045 * Math.sin(2 * Math.PI * modFreq * t);
    const freq = Math.max(55, glideFreq * vibrato);

    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const raw = sampleWaveform(phase, waveType);
    lowpassState += lowpassAlpha * (raw - lowpassState);

    let env = 1;
    if (i < attackSamples) {
      env = i / attackSamples;
    } else if (i > totalSamples - releaseSamples) {
      const rem = (totalSamples - i) / releaseSamples;
      env = Math.pow(Math.max(0, rem), 1.6);
    }

    samples[i] = lowpassState * env;
  }

  let maxAbs = 0;
  for (let i = 0; i < totalSamples; i += 1) {
    const abs = Math.abs(samples[i]);
    if (abs > maxAbs) maxAbs = abs;
  }
  const scale = maxAbs > 0 ? PEAK_AMPLITUDE / maxAbs : 0;

  const pcm = Int16Array.alloc ? new Int16Array(totalSamples) : new Int16Array(totalSamples);
  for (let i = 0; i < totalSamples; i += 1) {
    pcm[i] = Math.round(samples[i] * scale);
  }
  return pcm;
}

function encodeMonoWav(pcmSamples) {
  const dataByteLength = pcmSamples.length * 2;
  const buffer = Buffer.alloc(44 + dataByteLength);

  buffer.write('RIFF', 0, 'ascii');
  buffer.writeUInt32LE(36 + dataByteLength, 4);
  buffer.write('WAVE', 8, 'ascii');
  buffer.write('fmt ', 12, 'ascii');
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28); // Byte rate
  buffer.writeUInt16LE(2, 32); // Block align
  buffer.writeUInt16LE(16, 34); // Bits per sample
  buffer.write('data', 36, 'ascii');
  buffer.writeUInt32LE(dataByteLength, 40);

  for (let i = 0; i < pcmSamples.length; i += 1) {
    buffer.writeInt16LE(pcmSamples[i], 44 + i * 2);
  }
  return buffer;
}

async function main() {
  const content = JSON.parse(await fs.readFile(CONTENT_PATH, 'utf8'));
  await fs.mkdir(ROARS_DIR, { recursive: true });

  for (const dino of content.dinosaurs) {
    const pcm = synthesizeRoarSamples(dino.roarProfile);
    const wav = encodeMonoWav(pcm);
    const outPath = path.join(ROARS_DIR, `${dino.id}.wav`);
    await fs.writeFile(outPath, wav);

    const stat = await fs.stat(outPath);
    if (
      wav.subarray(0, 4).toString('ascii') !== 'RIFF' ||
      wav.subarray(8, 12).toString('ascii') !== 'WAVE' ||
      stat.size <= 10 * 1024
    ) {
      throw new Error(`Invalid WAV generated for ${dino.id} (${stat.size} bytes)`);
    }
    console.log(`Generated ${dino.id}.wav (${stat.size} bytes)`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
