import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Dedicated Gemini audio client using v1beta for gemini-3.8-flash-lite-tts
let audioAi: GoogleGenAI | null = null;
function getAudioAi(): GoogleGenAI {
  if (!audioAi) {
    audioAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return audioAi;
}

const ALLOWED_VOICES = new Set(['Charon', 'Kore', 'Puck', 'Fenrir', 'Zephyr']);
type SupportedTtsLang = 'ar' | 'fr' | 'en';

const TTS_LANG_CONFIG: Record<
  SupportedTtsLang,
  { bcp47: string; style: string; requiredErr: string; tooLongErr: string; missingKeyErr: string; genErr: string }
> = {
  ar: {
    bcp47: 'ar-SA',
    style:
      'Deep, warm, emotionally moving, awe-inspiring mature male Arabic storyteller voice speaking Classical Arabic with rich resonance, sincere spiritual feeling, soft pauses, and calm unhurried dignity',
    requiredErr: 'النص مطلوب للتحويل الصوتي.',
    tooLongErr: 'النص طويل جداً.',
    missingKeyErr: 'مفتاح الخدمة غير متوفر حالياً.',
    genErr: 'تعذّر توليد الصوت من الخدمة.',
  },
  fr: {
    bcp47: 'fr-FR',
    style:
      'Deep, warm, emotionally moving, dignified mature male French storyteller voice reading with heartfelt resonance, clear articulation, gentle pauses, and calm unhurried pacing',
    requiredErr: 'Le texte est requis pour la synthèse vocale.',
    tooLongErr: 'Le texte est trop long.',
    missingKeyErr: 'Service vocal indisponible pour le moment.',
    genErr: "Impossible de générer l'audio.",
  },
  en: {
    bcp47: 'en-US',
    style:
      'Deep, warm, emotionally moving, dignified mature male English storyteller voice reading with heartfelt resonance, clear articulation, gentle pauses, and calm unhurried pacing',
    requiredErr: 'Text is required for speech generation.',
    tooLongErr: 'Text is too long.',
    missingKeyErr: 'Voice service is currently unavailable.',
    genErr: 'Failed to generate audio.',
  },
};

interface NeuralVoicePreset {
  voice: string;
  rate: string;
  pitch: string;
  volume: string;
}

const NEURAL_MALE_VOICES: Record<SupportedTtsLang, NeuralVoicePreset[]> = {
  ar: [
    { voice: 'ar-SA-HamedNeural', rate: '-12%', pitch: '-4Hz', volume: '+5%' },
    { voice: 'ar-OM-AbdullahNeural', rate: '-10%', pitch: '-3Hz', volume: '+5%' },
  ],
  fr: [
    { voice: 'fr-FR-YvesNeural', rate: '-9%', pitch: '-4Hz', volume: '+5%' },
  ],
  en: [
    { voice: 'en-US-ChristopherNeural', rate: '-10%', pitch: '-4Hz', volume: '+5%' },
  ],
};

function escapeXmlText(input: string): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const inFlightNeuralTts = new Map<
  string,
  Promise<{ audioBase64: string; mimeType: string } | null>
>();

async function synthesizeWithEdgeVoice(
  text: string,
  preset: NeuralVoicePreset
): Promise<{ audioBase64: string; mimeType: string } | null> {
  const safeText = escapeXmlText(text.replace(/\s+/g, ' ').trim());
  if (!safeText) return null;

  const tts = new MsEdgeTTS();
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    await tts.setMetadata(preset.voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(safeText, {
      rate: preset.rate,
      pitch: preset.pitch,
      volume: preset.volume,
    });
    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      timer = setTimeout(() => reject(new Error('EDGE_TTS_TIMEOUT')), 12000);
      audioStream.on('data', (chunk: Buffer | Uint8Array) => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      });
      audioStream.on('end', () => resolve());
      audioStream.on('error', (err: Error) => reject(err));
    });
    const buf = Buffer.concat(chunks);
    if (buf.length < 300) return null;
    return {
      audioBase64: buf.toString('base64'),
      mimeType: 'audio/mpeg',
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`[/api/tts] Neural male voice (${preset.voice}) failed: ${msg}`);
    return null;
  } finally {
    if (timer) clearTimeout(timer);
    try {
      tts.close();
    } catch {
      // ignore close errors
    }
  }
}

async function fetchNeuralMaleMp3(
  text: string,
  lang: SupportedTtsLang
): Promise<{ audioBase64: string; mimeType: string } | null> {
  const presets = NEURAL_MALE_VOICES[lang];
  for (const preset of presets) {
    const result = await synthesizeWithEdgeVoice(text, preset);
    if (result) return result;
  }
  return null;
}

const ttsCache = new Map<string, { audioBase64: string; mimeType: string }>();
const MAX_CACHE_ENTRIES = 120;
const TTS_CACHE_DIR = path.resolve(__dirname, '.tts-cache');
let ttsCooldownUntil = 0;
let ttsCooldownLogged = false;

function ensureCacheDir() {
  try {
    if (!fs.existsSync(TTS_CACHE_DIR)) {
      fs.mkdirSync(TTS_CACHE_DIR, { recursive: true });
    }
  } catch {
    // ignore fs errors in read-only runtimes
  }
}

function cacheFilePath(key: string): string {
  // Simple deterministic hash without importing extra packages
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < key.length; i++) {
    const ch = key.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const id = (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  return path.join(TTS_CACHE_DIR, `${id}.json`);
}

function getCachedTts(key: string): { audioBase64: string; mimeType: string } | null {
  const mem = ttsCache.get(key);
  if (mem) return mem;
  try {
    const file = cacheFilePath(key);
    if (fs.existsSync(file)) {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf-8')) as {
        audioBase64?: string;
        mimeType?: string;
      };
      if (parsed?.audioBase64) {
        const value = {
          audioBase64: parsed.audioBase64,
          mimeType: parsed.mimeType || 'audio/wav',
        };
        ttsCache.set(key, value);
        return value;
      }
    }
  } catch {
    // ignore corrupt cache read
  }
  return null;
}

function cacheTtsResult(key: string, value: { audioBase64: string; mimeType: string }) {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, value);
  try {
    ensureCacheDir();
    fs.writeFileSync(cacheFilePath(key), JSON.stringify(value), 'utf-8');
  } catch {
    // ignore disk write errors
  }
}

function parseRetryAfterMs(message: string): number {
  const m = message.match(/retry in\s+(?:(\d+)h)?\s*(?:(\d+)m)?\s*(?:(\d+(?:\.\d+)?)s)?/i);
  if (m) {
    const h = Number(m[1] || 0);
    const min = Number(m[2] || 0);
    const s = Number(m[3] || 0);
    const totalMs = (h * 3600 + min * 60 + s) * 1000;
    if (totalMs > 0) {
      // Cap at 15 minutes server-side so upgrading the API key recovers quickly
      return Math.min(totalMs, 15 * 60 * 1000);
    }
  }
  return 10 * 60 * 1000;
}

function splitForMp3Fallback(text: string, maxLen = 175): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];
  const sentences = cleaned.split(/(?<=[.!?؟؛।:])\s+/).filter(Boolean);
  const chunks: string[] = [];
  let buf = '';

  const pushPart = (part: string) => {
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

  for (const s of sentences) {
    if ((buf ? `${buf} ${s}` : s).length <= maxLen) {
      buf = buf ? `${buf} ${s}` : s;
    } else {
      if (buf) chunks.push(buf.trim());
      buf = '';
      if (s.length <= maxLen) buf = s;
      else pushPart(s);
    }
  }
  if (buf) chunks.push(buf.trim());
  return chunks.filter(Boolean);
}

async function fetchStandardMp3Audio(
  text: string,
  lang: SupportedTtsLang
): Promise<{ audioBase64: string; mimeType: string } | null> {
  const tl = lang === 'fr' ? 'fr' : lang === 'en' ? 'en' : 'ar';
  const chunks = splitForMp3Fallback(text, 175).slice(0, 8);
  if (chunks.length === 0) return null;

  const buffers: Buffer[] = [];
  for (const chunk of chunks) {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
      tl
    )}&q=${encodeURIComponent(chunk)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const resp = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Referer: 'https://translate.google.com/',
        },
        signal: controller.signal,
      });
      if (!resp.ok) return null;
      const arr = await resp.arrayBuffer();
      if (arr.byteLength < 200) return null;
      buffers.push(Buffer.from(arr));
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  if (buffers.length === 0) return null;
  return {
    audioBase64: Buffer.concat(buffers).toString('base64'),
    mimeType: 'audio/mpeg',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/tts', async (req, res) => {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const requestedVoice = typeof req.body?.voice === 'string' ? req.body.voice.trim() : 'Charon';
    const voice = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : 'Charon';
    const rawLang = typeof req.body?.lang === 'string' ? req.body.lang.trim().toLowerCase() : 'ar';
    const lang: SupportedTtsLang = rawLang === 'fr' || rawLang === 'en' ? rawLang : 'ar';
    const langCfg = TTS_LANG_CONFIG[lang];

    if (!rawText) {
      res.status(400).json({ error: langCfg.requiredErr });
      return;
    }

    if (rawText.length > 900) {
      res.status(400).json({ error: langCfg.tooLongErr });
      return;
    }

    const preferFastFallback = Boolean(req.body?.fast);
    const geminiCacheKey = `v4:${lang}:${voice}:${rawText}`;
    const neuralCacheKey = `neuralv1:${lang}:${rawText}`;
    const mp3CacheKey = `mp3v1:${lang}:${rawText}`;

    const cachedGemini = getCachedTts(geminiCacheKey);
    if (cachedGemini) {
      res.json({ ...cachedGemini, source: 'gemini' });
      return;
    }

    const tryMp3Fallback = async () => {
      const cachedNeural = getCachedTts(neuralCacheKey);
      if (cachedNeural) {
        return { ...cachedNeural, source: 'neural-male' as const };
      }

      let pending = inFlightNeuralTts.get(neuralCacheKey);
      if (!pending) {
        pending = fetchNeuralMaleMp3(rawText, lang).finally(() => {
          inFlightNeuralTts.delete(neuralCacheKey);
        });
        inFlightNeuralTts.set(neuralCacheKey, pending);
      }

      const neural = await pending;
      if (neural) {
        cacheTtsResult(neuralCacheKey, neural);
        return { ...neural, source: 'neural-male' as const };
      }

      const cachedMp3 = getCachedTts(mp3CacheKey);
      if (cachedMp3) {
        return { ...cachedMp3, source: 'mp3' as const };
      }
      const mp3 = await fetchStandardMp3Audio(rawText, lang);
      if (mp3) {
        cacheTtsResult(mp3CacheKey, mp3);
        return { ...mp3, source: 'mp3' as const };
      }
      return null;
    };

    const now = Date.now();
    // Use deep, emotional neural male MP3 narration immediately when requested (synced video & story audio),
    // when GEMINI_API_KEY is missing, or while Gemini free-tier quota cooldown is active.
    if (preferFastFallback || !process.env.GEMINI_API_KEY || now < ttsCooldownUntil) {
      const fallback = await tryMp3Fallback();
      if (fallback) {
        res.json(fallback);
        return;
      }
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY_MISSING',
          message: langCfg.missingKeyErr,
        });
        return;
      }
      const retryAfterSec = Math.max(1, Math.ceil((ttsCooldownUntil - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        error: 'TTS_QUOTA_EXCEEDED',
        message: langCfg.genErr,
        retryAfterSec,
      });
      return;
    }

    try {
      const apiPromise = getAudioAi().interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: rawText,
            annotations: [
              {
                type: 'speech_metadata',
                style: langCfg.style,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: langCfg.bcp47,
              voice,
            },
          ],
        },
        store: false,
      });

      // Prevent unhandled rejection if upstream SDK rejects after our timeout race resolves
      apiPromise.catch(() => {});

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('TTS_TIMEOUT')), 7000)
      );

      const interaction = await Promise.race([apiPromise, timeoutPromise]);

      const audio = interaction.output_audio;
      if (!audio?.data) {
        const fallback = await tryMp3Fallback();
        if (fallback) {
          res.json(fallback);
          return;
        }
        res.status(502).json({ error: langCfg.genErr });
        return;
      }

      ttsCooldownLogged = false;
      const payload = {
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
      };
      cacheTtsResult(geminiCacheKey, payload);
      res.json({ ...payload, source: 'gemini' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'TTS generation failed';
      const isTimeout = message === 'TTS_TIMEOUT';
      const isRateLimit =
        (typeof (err as { status?: number })?.status === 'number' &&
          (err as { status?: number }).status === 429) ||
        message.includes('429') ||
        /rate limit|resource_exhausted/i.test(message);

      if (isRateLimit || isTimeout) {
        const waitMs = isRateLimit ? parseRetryAfterMs(message) : 10 * 60 * 1000;
        ttsCooldownUntil = Date.now() + waitMs;
        const retryAfterSec = Math.max(1, Math.ceil(waitMs / 1000));
        if (!ttsCooldownLogged) {
          ttsCooldownLogged = true;
          console.warn(
            isRateLimit
              ? `[/api/tts] Free-tier rate limit reached; switching to instant MP3 voice for ${Math.ceil(retryAfterSec / 60)} min.`
              : `[/api/tts] Upstream TTS timed out; switching to instant MP3 voice for ${Math.ceil(retryAfterSec / 60)} min.`
          );
        }
        const fallback = await tryMp3Fallback();
        if (fallback) {
          res.json(fallback);
          return;
        }
        res.setHeader('Retry-After', String(retryAfterSec));
        res.status(isRateLimit ? 429 : 503).json({
          error: isRateLimit ? 'TTS_QUOTA_EXCEEDED' : 'TTS_TIMEOUT',
          message,
          retryAfterSec,
        });
        return;
      }

      const fallback = await tryMp3Fallback();
      if (fallback) {
        res.json(fallback);
        return;
      }
      console.error('[/api/tts] Error:', message);
      res.status(502).json({ error: message });
    }
  });

  if (!IS_PROD) {
    // Vite still injects /@vite/client and connects to ws://...:24678 in middlewareMode
    // even when hmr/ws are false, which triggers "WebSocket closed without opened." behind the proxy.
    const NO_WS_VITE_CLIENT = `
const sheetsMap = new Map();
let lastInsertedStyle;

export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement('afterend', style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}

export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}

export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}

export function injectQuery(url, queryToInject) {
  if (!url || (url[0] !== '.' && url[0] !== '/')) return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}

export class ErrorOverlay extends HTMLElement {}
`.trim();

    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.send(NO_WS_VITE_CLIENT);
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
