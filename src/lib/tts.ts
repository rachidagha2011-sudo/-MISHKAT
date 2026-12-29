import { Language } from '../i18n/translations';

const LANG_TO_BCP47: Record<Language, string> = {
  ar: 'ar-SA',
  fr: 'fr-FR',
  en: 'en-US',
};

const COOLDOWN_KEY = 'silat_tts_cooldown_until';
const clientAudioCache = new Map<string, string>();
let memCooldownUntil = 0;

// Hold active utterance & queue state in module scope to prevent Chromium GC killing onend
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeWatchdogTimer: ReturnType<typeof setTimeout> | null = null;
let activeQueueToken = 0;
let cachedVoices: SpeechSynthesisVoice[] = [];

function refreshVoices(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const v = window.speechSynthesis.getVoices();
    if (v && v.length > 0) {
      cachedVoices = v;
    }
  } catch {
    // ignore
  }
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  try {
    window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
  } catch {
    try {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    } catch {
      // ignore
    }
  }
}

function getCooldownUntil(): number {
  let stored = 0;
  try {
    stored = Number(sessionStorage.getItem(COOLDOWN_KEY) || 0);
  } catch {
    stored = 0;
  }
  return Math.max(memCooldownUntil, stored);
}

function setCooldownUntil(ts: number): void {
  memCooldownUntil = ts;
  try {
    sessionStorage.setItem(COOLDOWN_KEY, String(ts));
  } catch {
    // ignore storage errors
  }
}

export function isTtsRateLimited(): boolean {
  return Date.now() < getCooldownUntil();
}

export function pickWarmMaleVoice(lang: Language): SpeechSynthesisVoice | null {
  refreshVoices();
  if (cachedVoices.length === 0) return null;
  const targetPrefix = LANG_TO_BCP47[lang].slice(0, 2).toLowerCase();
  const matching = cachedVoices.filter((v) => v.lang.toLowerCase().startsWith(targetPrefix));
  if (matching.length === 0) return null;

  const malePattern =
    lang === 'ar'
      ? /hamed|abdullah|male|tariq|tarik|maged|majed|hamdan|shakir|naayf|bassel|omar|zaid|mehdi|nasser|karim|ismael|taim|fahed|rami|jamal|moaz|laith|hedi|saleh/i
      : lang === 'fr'
        ? /yves|henri|male|thomas|paul|nicolas|antoine|jean|remy|alain|denis|guy/i
        : /christopher|andrew|brian|male|david|daniel|alex|mark|george|aaron|guy|ryan|matthew/i;

  return (
    matching.find((v) => malePattern.test(v.name)) ||
    matching.find((v) => !/female|hoda|salma|amina|zariyah|fatima|laila|sara|marie|julie|amelie|denise|zira|samantha|victoria|karen|susan/i.test(v.name)) ||
    matching[0]
  );
}

/** Splits long Arabic/French/English text into short natural sentences to prevent browser 14s cutoff. */
export function splitIntoSpeechChunks(text: string, maxLen = 155): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const roughParts = cleaned.split(/(?<=[.!?؟؛।:])\s+/).filter(Boolean);
  const chunks: string[] = [];
  let buf = '';

  const pushLongPart = (part: string) => {
    const clauses = part.split(/(?<=[،,])\s+/).filter(Boolean);
    let sub = '';
    for (const c of clauses) {
      if ((sub ? `${sub} ${c}` : c).length <= maxLen) {
        sub = sub ? `${sub} ${c}` : c;
      } else {
        if (sub) chunks.push(sub.trim());
        if (c.length <= maxLen) {
          sub = c;
        } else {
          // Hard split on spaces as last resort
          const words = c.split(' ');
          let wBuf = '';
          for (const w of words) {
            if ((wBuf ? `${wBuf} ${w}` : w).length <= maxLen) {
              wBuf = wBuf ? `${wBuf} ${w}` : w;
            } else {
              if (wBuf) chunks.push(wBuf.trim());
              wBuf = w;
            }
          }
          sub = wBuf;
        }
      }
    }
    if (sub) chunks.push(sub.trim());
  };

  for (const part of roughParts) {
    if ((buf ? `${buf} ${part}` : part).length <= maxLen) {
      buf = buf ? `${buf} ${part}` : part;
    } else {
      if (buf) chunks.push(buf.trim());
      buf = '';
      if (part.length <= maxLen) {
        buf = part;
      } else {
        pushLongPart(part);
      }
    }
  }
  if (buf) chunks.push(buf.trim());
  return chunks.filter(Boolean);
}

// Tiny valid silent WAV data URI used solely to unlock a reusable <audio> element on user click
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

/** Unlocks a single reusable HTMLAudioElement inside a direct user click gesture (mobile/Safari/iFrame). */
export function unlockAudioElement(el: HTMLAudioElement | null): void {
  if (!el) return;
  try {
    if (!el.src || el.paused) {
      const prevSrc = el.src;
      if (!prevSrc) {
        el.src = SILENT_WAV_DATA_URI;
      }
      el.volume = 1;
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    }
  } catch {
    // ignore
  }
}

/** Gently warms browser SpeechSynthesis voice list without queuing a competing utterance. */
export function unlockBrowserSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    refreshVoices();
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  } catch {
    // ignore
  }
}

export function stopBrowserSpeech(): void {
  activeQueueToken += 1;
  activeUtterance = null;
  if (activeWatchdogTimer) {
    clearTimeout(activeWatchdogTimer);
    activeWatchdogTimer = null;
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function pauseBrowserSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.pause();
  } catch {
    // ignore
  }
}

export function resumeBrowserSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.resume();
  } catch {
    // ignore
  }
}

/**
 * Speaks an ordered list of text chunks seamlessly using the browser's warm male voice.
 * Calls onChunkStart(index) right before each chunk begins so subtitles stay perfectly synced.
 */
export function speakSpeechQueue(
  chunks: string[],
  lang: Language,
  handlers?: {
    onChunkStart?: (index: number) => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  const cleanChunks = chunks.map((c) => c.trim()).filter(Boolean);
  if (cleanChunks.length === 0) {
    handlers?.onEnd?.();
    return false;
  }

  try {
    const needsReset =
      window.speechSynthesis.speaking || window.speechSynthesis.pending;
    if (needsReset) {
      stopBrowserSpeech();
    } else if (activeWatchdogTimer) {
      clearTimeout(activeWatchdogTimer);
      activeWatchdogTimer = null;
    }
    const token = ++activeQueueToken;
    const voice = pickWarmMaleVoice(lang);
    const bcp47 = LANG_TO_BCP47[lang];

    const speakAt = (idx: number) => {
      if (token !== activeQueueToken) return;
      if (idx >= cleanChunks.length) {
        activeUtterance = null;
        handlers?.onEnd?.();
        return;
      }

      const text = cleanChunks[idx];
      handlers?.onChunkStart?.(idx);

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = bcp47;
      utter.rate = lang === 'ar' ? 0.87 : 0.91;
      utter.pitch = lang === 'ar' ? 0.84 : 0.88;
      utter.volume = 1;
      if (voice) {
        utter.voice = voice;
      }
      activeUtterance = utter;

      let settled = false;
      const clearWatchdog = () => {
        if (activeWatchdogTimer) {
          clearTimeout(activeWatchdogTimer);
          activeWatchdogTimer = null;
        }
      };

      const done = (isErr: boolean) => {
        if (settled || token !== activeQueueToken) return;
        settled = true;
        clearWatchdog();
        if (isErr && idx === 0 && cleanChunks.length === 1) {
          activeUtterance = null;
          handlers?.onError?.();
          return;
        }
        // Small calm breath pause between sentences
        setTimeout(() => {
          if (token === activeQueueToken) {
            speakAt(idx + 1);
          }
        }, 120);
      };

      utter.onend = () => done(false);
      utter.onerror = (ev) => {
        // Ignore intentional cancellations
        if (ev.error === 'canceled' || ev.error === 'interrupted') return;
        done(true);
      };

      // Safety watchdog in case a mobile browser silently drops onend
      clearWatchdog();
      activeWatchdogTimer = setTimeout(() => {
        done(false);
      }, Math.max(12000, text.length * 200));

      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utter);
      } catch {
        done(true);
      }
    };

    // Chromium swallows utterances queued in the same synchronous tick as cancel()
    if (needsReset) {
      setTimeout(() => {
        if (token === activeQueueToken) speakAt(0);
      }, 65);
    } else {
      speakAt(0);
    }
    return true;
  } catch {
    return false;
  }
}

export function getCachedTtsBlobUrl(
  text: string,
  options?: { voice?: string; lang?: Language }
): string | null {
  const trimmed = text.trim().slice(0, 880);
  if (!trimmed) return null;
  const voice = options?.voice || 'Charon';
  const lang = options?.lang || 'ar';
  return clientAudioCache.get(`${lang}:${voice}:${trimmed}`) ?? null;
}

export async function fetchTtsBlobUrl(
  text: string,
  options?: {
    voice?: string;
    sceneId?: string;
    lang?: Language;
    timeoutMs?: number;
    fast?: boolean;
  }
): Promise<string | null> {
  const trimmed = text.trim().slice(0, 880);
  if (!trimmed) return null;

  const voice = options?.voice || 'Charon';
  const lang = options?.lang || 'ar';
  const cacheKey = `${lang}:${voice}:${trimmed}`;
  const cached = clientAudioCache.get(cacheKey);
  if (cached) return cached;

  // For non-fast callers, still let /api/tts serve instant server MP3 fallback when Gemini is cooling down
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options?.timeoutMs ?? 16000);

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        text: trimmed,
        voice,
        lang,
        ...(options?.fast ? { fast: true } : {}),
        ...(options?.sceneId ? { sceneId: options.sceneId } : {}),
      }),
    });

    if (res.status === 429 || res.status === 503) {
      const retryHeader = Number(res.headers.get('Retry-After') || 0);
      const waitSec = retryHeader > 0 ? Math.min(retryHeader, 600) : res.status === 429 ? 600 : 300;
      setCooldownUntil(Date.now() + waitSec * 1000);
      return null;
    }

    if (!res.ok) return null;
    const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
    if (!data.audioBase64) return null;

    const binary = atob(data.audioBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
    const url = URL.createObjectURL(blob);
    if (clientAudioCache.size < 80) {
      clientAudioCache.set(cacheKey, url);
    }
    return url;
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      setCooldownUntil(Date.now() + 5 * 60 * 1000);
    }
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function speakBrowserFallback(
  text: string,
  lang: Language,
  handlers?: { onEnd?: () => void; onError?: () => void }
): boolean {
  const chunks = splitIntoSpeechChunks(text, 155);
  return speakSpeechQueue(chunks, lang, handlers);
}
