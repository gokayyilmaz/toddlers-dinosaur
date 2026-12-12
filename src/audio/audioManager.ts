import { getRoarAudioUrl, getTtsAudioUrl } from '../data/content';
import { sfx } from './sfx';

type Listener = (activeAudioId: string | null) => void;

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const DEBOUNCE_MS = 150;

class AudioManager {
  private audio: HTMLAudioElement | null = null;
  private playbackToken = 0;
  private activeAudioId: string | null = null;
  private lastAudioId: string | null = null;
  private lastTriggerTime = 0;
  private pendingResolve: (() => void) | null = null;
  private pendingTimer: number | null = null;
  private listeners = new Set<Listener>();

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }
    if (!this.audio) {
      const el = new Audio();
      el.preload = 'auto';
      el.setAttribute('playsinline', 'true');
      el.setAttribute('webkit-playsinline', 'true');
      this.audio = el;
    }
    return this.audio;
  }

  private setActiveAudioId(id: string | null): void {
    if (this.activeAudioId === id) return;
    this.activeAudioId = id;
    for (const listener of this.listeners) {
      listener(id);
    }
  }

  private clearPendingWaiter(): void {
    if (this.pendingTimer !== null) {
      window.clearTimeout(this.pendingTimer);
      this.pendingTimer = null;
    }
    if (this.pendingResolve) {
      const resolve = this.pendingResolve;
      this.pendingResolve = null;
      resolve();
    }
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.activeAudioId);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getActiveAudioId(): string | null {
    return this.activeAudioId;
  }

  public unlock(): void {
    sfx.unlock();
    const el = this.ensureAudioElement();
    if (!el) return;
    try {
      if (!el.src) {
        el.src = SILENT_WAV_DATA_URI;
      }
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        void playPromise.catch(() => {});
      }
    } catch {
      // Ignore silent unlock failure in restricted test environments
    }
  }

  public stop(): void {
    this.playbackToken += 1;
    this.clearPendingWaiter();
    this.setActiveAudioId(null);

    if (this.audio) {
      this.audio.onended = null;
      this.audio.onerror = null;
      try {
        this.audio.pause();
        this.audio.currentTime = 0;
      } catch {
        // Ignore pause errors on uninitialized elements
      }
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speechSynthesis errors
      }
    }
  }

  private playUrl(
    url: string,
    token: number,
    fallbackText?: string,
    maxWaitMs = 8000,
  ): Promise<void> {
    const el = this.ensureAudioElement();
    if (!el) {
      return this.speakFallback(fallbackText, token, maxWaitMs);
    }

    return new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        el.onended = null;
        el.onerror = null;
        if (this.pendingResolve === finish) {
          this.pendingResolve = null;
        }
        if (this.pendingTimer !== null) {
          window.clearTimeout(this.pendingTimer);
          this.pendingTimer = null;
        }
        resolve();
      };

      this.pendingResolve = finish;
      this.pendingTimer = window.setTimeout(finish, maxWaitMs);

      el.onended = () => {
        finish();
      };

      el.onerror = () => {
        if (token !== this.playbackToken) {
          finish();
          return;
        }
        if (fallbackText) {
          void this.speakFallback(fallbackText, token, maxWaitMs).then(finish);
        } else {
          finish();
        }
      };

      try {
        el.src = url;
        const playResult = el.play();
        if (playResult && typeof playResult.catch === 'function') {
          void playResult.catch(() => {
            if (token !== this.playbackToken) {
              finish();
              return;
            }
            if (fallbackText) {
              void this.speakFallback(fallbackText, token, maxWaitMs).then(
                finish,
              );
            } else {
              finish();
            }
          });
        }
      } catch {
        if (fallbackText && token === this.playbackToken) {
          void this.speakFallback(fallbackText, token, maxWaitMs).then(finish);
        } else {
          finish();
        }
      }
    });
  }

  private speakFallback(
    text: string | undefined,
    token: number,
    maxWaitMs: number,
  ): Promise<void> {
    if (
      !text ||
      token !== this.playbackToken ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      return Promise.resolve();
    }

    return new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve();
      };

      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'tr-TR';
        utterance.rate = 0.9;
        utterance.pitch = 1.05;
        const timer = window.setTimeout(finish, Math.min(maxWaitMs, 4000));
        utterance.onend = () => {
          window.clearTimeout(timer);
          finish();
        };
        utterance.onerror = () => {
          window.clearTimeout(timer);
          finish();
        };
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      } catch {
        finish();
      }
    });
  }

  public async playClip(
    audioId: string,
    fallbackText: string,
    options?: { maxWaitMs?: number },
  ): Promise<void> {
    const now = Date.now();
    if (
      this.lastAudioId === audioId &&
      now - this.lastTriggerTime < DEBOUNCE_MS
    ) {
      return;
    }
    this.lastAudioId = audioId;
    this.lastTriggerTime = now;

    this.stop();
    const token = this.playbackToken;
    this.setActiveAudioId(audioId);

    await this.playUrl(
      getTtsAudioUrl(audioId),
      token,
      fallbackText,
      options?.maxWaitMs ?? 8000,
    );

    if (token === this.playbackToken) {
      this.setActiveAudioId(null);
    }
  }

  public async playClipWithTimeout(
    audioId: string,
    fallbackText: string,
    maxMs = 2500,
  ): Promise<void> {
    let timerId: number | null = null;
    const timeoutPromise = new Promise<void>((resolve) => {
      timerId = window.setTimeout(resolve, maxMs);
    });
    await Promise.race([
      this.playClip(audioId, fallbackText, { maxWaitMs: maxMs }),
      timeoutPromise,
    ]);
    if (timerId !== null) {
      window.clearTimeout(timerId);
    }
  }

  public async playRoarThenName(
    dinoId: string,
    nameAudioId: string,
    nameText: string,
  ): Promise<void> {
    const key = `roar_${dinoId}`;
    const now = Date.now();
    if (this.lastAudioId === key && now - this.lastTriggerTime < DEBOUNCE_MS) {
      return;
    }
    this.lastAudioId = key;
    this.lastTriggerTime = now;

    this.stop();
    const token = this.playbackToken;
    this.setActiveAudioId(key);

    await this.playUrl(getRoarAudioUrl(dinoId), token, undefined, 1800);
    if (token !== this.playbackToken) {
      return;
    }

    this.setActiveAudioId(nameAudioId);
    await this.playUrl(getTtsAudioUrl(nameAudioId), token, nameText, 5000);
    if (token === this.playbackToken) {
      this.setActiveAudioId(null);
    }
  }
}

export const audioManager = new AudioManager();
