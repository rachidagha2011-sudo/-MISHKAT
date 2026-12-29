import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Maximize2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  StoryCameraMotion,
  StoryFilmMood,
  StoryLifeStage,
  StoryRecord,
  getStoryCinematicFrame,
  pickText,
} from '../data/storiesTypes';
import { LIFE_STAGE_LABELS } from '../data/storiesFullBios';
import { useLanguage } from '../i18n/LanguageContext';
import {
  fetchTtsBlobUrl,
  getCachedTtsBlobUrl,
  pauseBrowserSpeech,
  resumeBrowserSpeech,
  speakSpeechQueue,
  splitIntoSpeechChunks,
  stopBrowserSpeech,
  unlockAudioElement,
  unlockBrowserSpeech,
} from '../lib/tts';

interface StoryVideoPlayerProps {
  story: StoryRecord;
  autoStart?: boolean;
}

interface FullEpisodeScene {
  id: string;
  chapterLabel: string;
  headline: string;
  fullText: string;
  chunks: string[];
  durationSec: number;
  imageUrl: string;
  camera: StoryCameraMotion;
  mood: StoryFilmMood;
  stage?: StoryLifeStage;
}

const CANVAS_W = 1280;
const CANVAS_H = 720;
const CROSSFADE_SEC = 0.85;

function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) {
    lines.push(line);
  }
  return lines;
}

function drawImageCoverWithMotion(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  camera: StoryCameraMotion,
  progress: number,
  alpha: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  const p = easeInOutQuad(Math.min(1, Math.max(0, progress)));
  let scale = 1.08;
  let shiftX = 0;
  let shiftY = 0;

  switch (camera) {
    case 'zoomIn':
      scale = 1.04 + 0.13 * p;
      shiftY = -0.15 + 0.25 * p;
      break;
    case 'zoomOut':
      scale = 1.17 - 0.12 * p;
      shiftY = 0.12 - 0.24 * p;
      break;
    case 'panLeft':
      scale = 1.14;
      shiftX = 0.72 - 1.44 * p;
      shiftY = -0.08 * Math.sin(p * Math.PI);
      break;
    case 'panRight':
      scale = 1.14;
      shiftX = -0.72 + 1.44 * p;
      shiftY = 0.08 * Math.sin(p * Math.PI);
      break;
    case 'pushRight':
      scale = 1.07 + 0.11 * p;
      shiftX = -0.45 + 0.9 * p;
      break;
    case 'pushLeft':
      scale = 1.07 + 0.11 * p;
      shiftX = 0.45 - 0.9 * p;
      break;
  }

  const baseScale = Math.max(CANVAS_W / iw, CANVAS_H / ih);
  const drawW = iw * baseScale * scale;
  const drawH = ih * baseScale * scale;
  const extraW = Math.max(0, drawW - CANVAS_W);
  const extraH = Math.max(0, drawH - CANVAS_H);

  const dx = -extraW * (0.5 + 0.42 * shiftX);
  const dy = -extraH * (0.5 + 0.42 * shiftY);

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

function estimateDurationSec(text: string, minSec = 8): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  // Calm storytelling reading speed ~2.1 words/sec
  return Math.max(minSec, Math.round(words / 2.1 + 2.5));
}

function drawAtmosphericMood(
  ctx: CanvasRenderingContext2D,
  mood: StoryFilmMood,
  timeSec: number
) {
  ctx.save();
  if (mood === 'rain') {
    // Rolling soft storm clouds + slanted animated rain streaks
    const mistGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H * 0.48);
    mistGrad.addColorStop(0, 'rgba(18, 36, 48, 0.34)');
    mistGrad.addColorStop(1, 'rgba(18, 36, 48, 0)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H * 0.48);

    ctx.strokeStyle = 'rgba(215, 236, 255, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 62; i++) {
      const rx = ((i * 113 + timeSec * (135 + (i % 4) * 28)) % (CANVAS_W + 180)) - 90;
      const ry = ((i * 71 + timeSec * (540 + (i % 5) * 45)) % (CANVAS_H + 120)) - 60;
      const len = 26 + (i % 3) * 14;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * 0.28, ry + len);
    }
    ctx.stroke();

    // Subtle periodic distant light shimmer through storm clouds
    const flashWave = Math.sin(timeSec * 0.85) * Math.sin(timeSec * 3.7);
    if (flashWave > 0.92) {
      ctx.fillStyle = `rgba(225, 240, 255, ${(flashWave - 0.92) * 1.4})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H * 0.55);
    }
  } else if (mood === 'water') {
    // Shimmering sunlight ripples on the lower river/sea horizon + gentle mist
    const mist = ctx.createLinearGradient(0, CANVAS_H * 0.52, 0, CANVAS_H * 0.85);
    mist.addColorStop(0, 'rgba(190, 235, 228, 0)');
    mist.addColorStop(0.5, 'rgba(190, 235, 228, 0.12)');
    mist.addColorStop(1, 'rgba(190, 235, 228, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, CANVAS_H * 0.52, CANVAS_W, CANVAS_H * 0.33);

    for (let i = 0; i < 22; i++) {
      const wy = CANVAS_H * 0.56 + (i % 8) * 24 + Math.sin(timeSec * 1.6 + i) * 3;
      const wx = ((i * 193 + timeSec * (22 + (i % 4) * 7)) % (CANVAS_W + 160)) - 80;
      const wlen = 48 + (i % 5) * 22;
      const alpha = 0.14 + 0.16 * Math.sin(timeSec * 2.4 + i * 1.3);
      ctx.fillStyle = `rgba(255, 244, 200, ${Math.max(0.06, alpha)})`;
      ctx.fillRect(wx, wy, wlen, 2);
    }
  } else if (mood === 'stars') {
    // Twinkling celestial starfield + softly drifting warm lantern fireflies
    for (let i = 0; i < 38; i++) {
      const sx = (i * 167 + 41) % CANVAS_W;
      const sy = (i * 97 + 19) % Math.floor(CANVAS_H * 0.58);
      const twinkle = 0.28 + 0.65 * Math.sin(timeSec * (1.8 + (i % 4) * 0.5) + i * 2.1);
      const r = i % 5 === 0 ? 2.4 : 1.3;
      ctx.fillStyle = `rgba(255, 245, 210, ${Math.max(0.08, twinkle * 0.85)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 10; i++) {
      const fx = ((i * 211 + Math.sin(timeSec * 0.6 + i) * 55 + timeSec * 12) % CANVAS_W + CANVAS_W) % CANVAS_W;
      const fy = ((i * 127 - timeSec * 11 + Math.cos(timeSec * 0.9 + i) * 35) % (CANVAS_H * 0.85) + CANVAS_H) % CANVAS_H;
      const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, 10);
      glow.addColorStop(0, 'rgba(255, 232, 152, 0.72)');
      glow.addColorStop(1, 'rgba(255, 232, 152, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fx, fy, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (mood === 'embers') {
    // Rising warm golden sparks transforming gently into cool emerald peace glow
    for (let i = 0; i < 30; i++) {
      const ex = ((i * 149 + Math.sin(timeSec * 1.4 + i) * 42 + timeSec * 14) % CANVAS_W + CANVAS_W) % CANVAS_W;
      const ey = ((CANVAS_H - ((i * 83 + timeSec * (28 + (i % 4) * 10)) % CANVAS_H)) + CANVAS_H) % CANVAS_H;
      const isCool = ey < CANVAS_H * 0.42;
      const r = 1.8 + (i % 3) * 1.1;
      const a = 0.35 + 0.45 * Math.sin(timeSec * 3.1 + i);
      ctx.fillStyle = isCool
        ? `rgba(148, 238, 200, ${Math.max(0.1, a * 0.72)})`
        : `rgba(255, 202, 108, ${Math.max(0.14, a * 0.85)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (mood === 'petals') {
    // Drifting sunlit blossom & olive leaves across the breeze
    for (let i = 0; i < 20; i++) {
      const px = ((i * 179 + timeSec * (24 + (i % 3) * 8) + Math.sin(timeSec + i) * 28) % (CANVAS_W + 60)) - 30;
      const py = ((i * 103 + timeSec * (18 + (i % 4) * 5)) % (CANVAS_H + 40)) - 20;
      const angle = timeSec * 1.2 + i * 0.9;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 244, 214, 0.58)' : 'rgba(176, 224, 178, 0.46)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (mood === 'sunset') {
    // Warm golden-amber horizon wash + gently rising peaceful light orbs + soaring distant birds
    const warmGrad = ctx.createLinearGradient(0, CANVAS_H * 0.35, 0, CANVAS_H);
    warmGrad.addColorStop(0, 'rgba(235, 168, 86, 0.08)');
    warmGrad.addColorStop(0.55, 'rgba(195, 118, 130, 0.08)');
    warmGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = warmGrad;
    ctx.fillRect(0, CANVAS_H * 0.35, CANVAS_W, CANVAS_H * 0.65);

    for (let i = 0; i < 16; i++) {
      const ox = ((i * 197 + Math.sin(timeSec * 0.5 + i) * 35) % CANVAS_W + CANVAS_W) % CANVAS_W;
      const oy = ((CANVAS_H - ((i * 91 + timeSec * 11) % CANVAS_H)) + CANVAS_H) % CANVAS_H;
      const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, 8);
      g.addColorStop(0, 'rgba(255, 226, 158, 0.55)');
      g.addColorStop(1, 'rgba(255, 226, 158, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ox, oy, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // 'dawn': gentle diagonal golden rays + graceful distant bird silhouettes drifting slowly
    ctx.strokeStyle = 'rgba(255, 248, 224, 0.55)';
    ctx.lineWidth = 1.8;
    for (let b = 0; b < 5; b++) {
      const bx = ((b * 118 + timeSec * (22 + b * 2.2)) % (CANVAS_W + 160)) - 80;
      const by = 115 + b * 24 + Math.sin(timeSec * 2 + b * 1.4) * 6;
      const wing = Math.sin(timeSec * 4.8 + b * 1.6) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 10, by + wing);
      ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 10, by + wing);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export const StoryVideoPlayer: React.FC<StoryVideoPlayerProps> = ({
  story,
  autoStart = false,
}) => {
  const { lang: language, t, dir } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startWallRef = useRef<number>(0);
  const offsetSecRef = useRef<number>(0);
  const activeSceneRef = useRef<number>(0);
  const activeChunkIdxRef = useRef<number>(0);
  const activeChunkRef = useRef<string>('');
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const ttsReqIdRef = useRef<number>(0);
  const ttsPlayingRef = useRef<boolean>(false);
  const isPlayingRef = useRef<boolean>(false);
  const voiceEnabledRef = useRef<boolean>(true);
  const ambientCtxRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const loadedImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const thumbStripRef = useRef<HTMLDivElement | null>(null);
  const autoStartedStoryRef = useRef<string | null>(null);
  const playFnRef = useRef<(sceneIdx: number, startChunkIdx?: number) => void>(() => {});

  const [playing, setPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [activeChunkIdx, setActiveChunkIdx] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceBuffering, setVoiceBuffering] = useState(false);
  const [usingFallbackVoice, setUsingFallbackVoice] = useState(false);
  const [ambientEnabled, setAmbientEnabled] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [downloading, setDownloading] = useState(false);
  const [imagesTick, setImagesTick] = useState(0);
  const playbackRateRef = useRef<number>(1);

  isPlayingRef.current = playing;
  voiceEnabledRef.current = voiceEnabled;
  playbackRateRef.current = playbackRate;

  const customVideoUrl = story.videoUrl?.trim();
  const isSafeHttpsVideo = Boolean(customVideoUrl && /^https:\/\//.test(customVideoUrl));
  const isDirectVideoFile = Boolean(
    isSafeHttpsVideo && /\.(mp4|webm|ogg)(\?.*)?$/i.test(customVideoUrl || '')
  );

  // Build COMPLETE story episode from intro + EVERY event + verses + lessons
  const episodes = useMemo<FullEpisodeScene[]>(() => {
    const list: FullEpisodeScene[] = [];
    let frameCursor = 0;

    const nextFrame = () => {
      const f = getStoryCinematicFrame(story, frameCursor);
      frameCursor += 1;
      return f;
    };

    // 1. Opening Movie Title Scene
    const introTitle = pickText(story.title, language);
    const introSub = pickText(story.subtitle, language);
    const introSummary = pickText(story.summary, language);
    const introFull = [introTitle, introSub, introSummary].filter(Boolean).join('. ');
    const introFrame = nextFrame();
    const firstEvent = story.events[0];
    list.push({
      id: `${story.id}-intro`,
      chapterLabel: pickText(story.eraLabel, language) || introTitle,
      headline: introTitle,
      fullText: introFull,
      chunks: splitIntoSpeechChunks(introFull, 145),
      durationSec: estimateDurationSec(introFull, 9),
      imageUrl: firstEvent?.imageUrl || introFrame.imageUrl,
      camera: firstEvent?.camera || introFrame.camera,
      mood: firstEvent?.mood || introFrame.mood,
      stage: firstEvent?.stage || 'origin',
    });

    // 2. EVERY Ordered Event of the Complete Birth-to-Death Movie
    story.events.forEach((ev, idx) => {
      const evTitle = pickText(ev.title, language);
      const evDesc = pickText(ev.description, language);
      const evNote = ev.note ? pickText(ev.note, language) : '';
      const fullText = [evTitle, evDesc, evNote].filter(Boolean).join('. ');
      const f = nextFrame();
      list.push({
        id: `${story.id}-ev-${idx}`,
        chapterLabel: `${idx + 1}. ${evTitle}`,
        headline: evTitle,
        fullText,
        chunks: splitIntoSpeechChunks(fullText, 145),
        durationSec: estimateDurationSec(fullText, 10),
        imageUrl: ev.imageUrl || f.imageUrl,
        camera: ev.camera || f.camera,
        mood: ev.mood || f.mood,
        stage: ev.stage,
      });
    });

    // 3. Quranic Verses / Sahih Hadith Scene(s)
    story.verses.forEach((v, idx) => {
      const refText = pickText(v.surahRef, language);
      const badge = v.kind === 'quran' ? t.stories.quranBadge : t.stories.hadithBadge;
      const bodyText =
        language === 'ar'
          ? v.arabicText
          : language === 'fr'
            ? v.translation.fr
            : v.translation.en;
      const fullText = [badge, bodyText, refText].filter(Boolean).join('. ');
      const f = nextFrame();
      list.push({
        id: `${story.id}-verse-${idx}`,
        chapterLabel: `${badge} — ${refText}`,
        headline: refText,
        fullText,
        chunks: splitIntoSpeechChunks(bodyText, 145),
        durationSec: estimateDurationSec(fullText, 10),
        imageUrl: f.imageUrl,
        camera: f.camera,
        mood: 'stars',
        stage: 'legacy',
      });
    });

    // 4. Educational Lessons & Conclusion
    if (story.lessons.length > 0) {
      const lessonsText = story.lessons.map((l) => pickText(l, language)).filter(Boolean).join('. ');
      const heading = t.stories.lessonsTitle;
      const fullText = `${heading}. ${lessonsText}`;
      const lastEvent = story.events[story.events.length - 1];
      const f = nextFrame();
      list.push({
        id: `${story.id}-lessons`,
        chapterLabel: heading,
        headline: heading,
        fullText,
        chunks: splitIntoSpeechChunks(lessonsText, 145),
        durationSec: estimateDurationSec(fullText, 10),
        imageUrl: lastEvent?.imageUrl || f.imageUrl,
        camera: 'zoomOut',
        mood: 'sunset',
        stage: 'legacy',
      });
    }

    return list;
  }, [language, story, t.stories.hadithBadge, t.stories.lessonsTitle, t.stories.quranBadge]);

  const { sceneStarts, totalSec } = useMemo(() => {
    const starts: number[] = [];
    let acc = 0;
    for (const s of episodes) {
      starts.push(acc);
      acc += s.durationSec;
    }
    return { sceneStarts: starts, totalSec: Math.max(1, acc) };
  }, [episodes]);

  // Preload all unique cinematic storyboard images
  useEffect(() => {
    let alive = true;
    const uniqueUrls = Array.from(new Set(episodes.map((f) => f.imageUrl).filter(Boolean)));
    uniqueUrls.forEach((url) => {
      if (loadedImagesRef.current.has(url)) return;
      const img = new Image();
      if (/^https:\/\//.test(url)) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        if (!alive) return;
        loadedImagesRef.current.set(url, img);
        setImagesTick((v) => v + 1);
      };
      img.src = url;
    });
    return () => {
      alive = false;
    };
  }, [episodes]);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  const stopSpeech = useCallback(() => {
    ttsReqIdRef.current += 1;
    ttsPlayingRef.current = false;
    setVoiceBuffering(false);
    clearAdvanceTimer();
    const audioEl = audioElRef.current;
    if (audioEl) {
      try {
        audioEl.onended = null;
        audioEl.onerror = null;
        audioEl.pause();
      } catch {
        // ignore
      }
    }
    stopBrowserSpeech();
  }, [clearAdvanceTimer]);

  const stopAmbient = useCallback(() => {
    try {
      ambientGainRef.current?.disconnect();
      if (ambientCtxRef.current && ambientCtxRef.current.state !== 'closed') {
        void ambientCtxRef.current.close();
      }
    } catch {
      // ignore
    }
    ambientGainRef.current = null;
    ambientCtxRef.current = null;
  }, []);

  const startAmbient = useCallback(() => {
    stopAmbient();
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.025;
      master.connect(ctx.destination);

      const freqs = [196, 246.94, 293.66];
      for (const f of freqs) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        osc.connect(master);
        osc.start();
      }
      ambientCtxRef.current = ctx;
      ambientGainRef.current = master;
    } catch {
      // ignore audio init error
    }
  }, [stopAmbient]);

  const drawFallbackBackdrop = useCallback(
    (ctx: CanvasRenderingContext2D, timeSec: number) => {
      const bg = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
      bg.addColorStop(0, story.palette.bgTop);
      bg.addColorStop(1, story.palette.bgBottom);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.save();
      ctx.translate(CANVAS_W / 2, CANVAS_H / 2);
      ctx.rotate(timeSec * 0.05);
      ctx.strokeStyle = `${story.palette.accent}28`;
      ctx.lineWidth = 2;
      ctx.strokeRect(-220, -220, 440, 440);
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-220, -220, 440, 440);
      ctx.restore();
    },
    [story.palette]
  );

  const drawFrame = useCallback(
    (timeSec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const clamped = Math.min(Math.max(0, timeSec), totalSec);
      const idx = Math.min(episodes.length - 1, Math.max(0, activeSceneRef.current));
      const scene = episodes[idx];
      if (!scene) return;

      const sceneStart = sceneStarts[idx] ?? 0;
      const sceneDur = Math.max(5, scene.durationSec);
      const localT = Math.min(Math.max(0, clamped - sceneStart), sceneDur);
      const sceneProgress = localT / sceneDur;

      // 1. Cinematic 2D anime frame with smooth Ken Burns camera motion & cross-fade
      const currImg = loadedImagesRef.current.get(scene.imageUrl);
      if (idx > 0 && localT < CROSSFADE_SEC) {
        const prevScene = episodes[idx - 1];
        const prevImg = loadedImagesRef.current.get(prevScene.imageUrl);
        if (prevImg) {
          drawImageCoverWithMotion(ctx, prevImg, prevScene.camera, 1, 1);
        } else {
          drawFallbackBackdrop(ctx, clamped);
        }
        const fade = easeInOutQuad(localT / CROSSFADE_SEC);
        if (currImg) {
          drawImageCoverWithMotion(ctx, currImg, scene.camera, sceneProgress, fade);
        }
      } else if (currImg) {
        drawImageCoverWithMotion(ctx, currImg, scene.camera, sceneProgress, 1);
      } else {
        drawFallbackBackdrop(ctx, clamped);
      }

      // 2. Soft diagonal golden sunbeams
      ctx.save();
      const rayPulse = scene.mood === 'rain' ? 0.03 : 0.08 + 0.04 * Math.sin(clamped * 0.9);
      const rayGrad = ctx.createLinearGradient(0, 0, CANVAS_W * 0.65, CANVAS_H * 0.72);
      rayGrad.addColorStop(0, `rgba(255, 232, 168, ${rayPulse + 0.05})`);
      rayGrad.addColorStop(0.55, `rgba(255, 224, 140, ${rayPulse * 0.4})`);
      rayGrad.addColorStop(1, 'rgba(255, 224, 140, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(CANVAS_W * 0.48, 0);
      ctx.lineTo(CANVAS_W * 0.85, CANVAS_H);
      ctx.lineTo(CANVAS_W * 0.14, CANVAS_H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 3. Scene-matched animated mood effects (birds, rain, ripples, stars, embers, petals, sunset)
      drawAtmosphericMood(ctx, scene.mood, clamped);

      // 3b. Floating warm golden dust motes
      ctx.save();
      for (let i = 0; i < 18; i++) {
        const speed = 10 + (i % 5) * 4;
        const px = (i * 191 + clamped * speed) % CANVAS_W;
        const py =
          ((i * 89 + Math.sin(clamped * 0.7 + i * 1.1) * 40 - clamped * 6) % CANVAS_H +
            CANVAS_H) %
          CANVAS_H;
        const r = 1.4 + (i % 3) * 0.8;
        const twinkle = 0.25 + 0.4 * Math.sin(clamped * 2.2 + i * 1.7);
        ctx.fillStyle = `rgba(255, 238, 178, ${Math.max(0.08, twinkle * 0.65)})`;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4. Soft cinema vignette
      const vig = ctx.createRadialGradient(
        CANVAS_W / 2,
        CANVAS_H * 0.42,
        CANVAS_W * 0.28,
        CANVAS_W / 2,
        CANVAS_H / 2,
        CANVAS_W * 0.74
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(5, 16, 12, 0.56)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // 5. Bottom scrim for crisp readable broadcast subtitles
      const scrim = ctx.createLinearGradient(0, CANVAS_H * 0.54, 0, CANVAS_H);
      scrim.addColorStop(0, 'rgba(4, 15, 11, 0)');
      scrim.addColorStop(0.45, 'rgba(4, 15, 11, 0.62)');
      scrim.addColorStop(1, 'rgba(4, 15, 11, 0.94)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, CANVAS_H * 0.54, CANVAS_W, CANVAS_H * 0.46);

      // 6. Top chapter scrim
      const topScrim = ctx.createLinearGradient(0, 0, 0, 110);
      topScrim.addColorStop(0, 'rgba(4, 15, 11, 0.78)');
      topScrim.addColorStop(1, 'rgba(4, 15, 11, 0)');
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, CANVAS_W, 110);

      // 7. Letterbox hairlines
      ctx.fillStyle = 'rgba(3, 12, 9, 0.88)';
      ctx.fillRect(0, 0, CANVAS_W, 20);
      ctx.fillRect(0, CANVAS_H - 20, CANVAS_W, 20);
      ctx.strokeStyle = 'rgba(217, 182, 91, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 20.5);
      ctx.lineTo(CANVAS_W, 20.5);
      ctx.moveTo(0, CANVAS_H - 20.5);
      ctx.lineTo(CANVAS_W, CANVAS_H - 20.5);
      ctx.stroke();

      const arFont = "'Amiri', 'Cairo', system-ui, sans-serif";
      const latinFont = "system-ui, -apple-system, 'Segoe UI', sans-serif";

      // 8. Top chapter indicator + lifecycle act badge
      ctx.save();
      ctx.globalAlpha = 0.95;
      ctx.direction = language === 'ar' ? 'rtl' : 'ltr';
      ctx.textAlign = language === 'ar' ? 'right' : 'left';
      const headerX = language === 'ar' ? CANVAS_W - 42 : 42;
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#F2D67B';
      ctx.font = language === 'ar' ? `700 22px ${arFont}` : `700 18px ${latinFont}`;
      const stageTag = scene.stage ? `${pickText(LIFE_STAGE_LABELS[scene.stage], language)}  ·  ` : '';
      ctx.fillText(
        `${stageTag}${pickText(story.title, language)}  ·  ${idx + 1}/${episodes.length}`,
        headerX,
        58
      );
      ctx.restore();

      // 8b. Opening Movie Title Card & Act Transition Overlay (first 2.8s of scene)
      const prevStage = idx > 0 ? episodes[idx - 1]?.stage : undefined;
      const showActCard = idx === 0 ? localT < 3.4 : Boolean(scene.stage && scene.stage !== prevStage && localT < 2.6);
      if (showActCard) {
        const cardDur = idx === 0 ? 3.4 : 2.6;
        const fadeIn = Math.min(1, localT / 0.45);
        const fadeOut = Math.min(1, Math.max(0, (cardDur - localT) / 0.65));
        const cardAlpha = isPlayingRef.current ? fadeIn * fadeOut : 0.94;
        if (cardAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = cardAlpha;
          ctx.fillStyle = 'rgba(3, 24, 17, 0.56)';
          ctx.fillRect(0, CANVAS_H * 0.28, CANVAS_W, CANVAS_H * 0.28);
          ctx.strokeStyle = 'rgba(201, 162, 39, 0.65)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(CANVAS_W * 0.22, CANVAS_H * 0.28);
          ctx.lineTo(CANVAS_W * 0.78, CANVAS_H * 0.28);
          ctx.moveTo(CANVAS_W * 0.22, CANVAS_H * 0.56);
          ctx.lineTo(CANVAS_W * 0.78, CANVAS_H * 0.56);
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.direction = language === 'ar' ? 'rtl' : 'ltr';
          ctx.shadowColor = 'rgba(0,0,0,0.8)';
          ctx.shadowBlur = 10;
          ctx.fillStyle = '#E8CF78';
          ctx.font = language === 'ar' ? `600 20px ${arFont}` : `600 17px ${latinFont}`;
          const kickerText = scene.stage
            ? pickText(LIFE_STAGE_LABELS[scene.stage], language)
            : pickText(story.eraLabel, language);
          ctx.fillText(kickerText, CANVAS_W / 2, CANVAS_H * 0.37);

          ctx.fillStyle = '#FFFDF5';
          ctx.font = language === 'ar' ? `700 42px ${arFont}` : `700 34px ${latinFont}`;
          ctx.fillText(
            idx === 0 ? pickText(story.title, language) : scene.headline,
            CANVAS_W / 2,
            CANVAS_H * 0.48
          );
          ctx.restore();
        }
      }

      // 9. Active spoken subtitle line synced live to voice narration
      const subtitleText = activeChunkRef.current || scene.chunks[0] || scene.headline;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.direction = language === 'ar' ? 'rtl' : 'ltr';
      ctx.shadowColor = 'rgba(0,0,0,0.94)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 2;

      const subFontSize = language === 'ar' ? 32 : 28;
      const lineH = language === 'ar' ? 46 : 38;
      ctx.fillStyle = '#FFFDF6';
      ctx.font =
        language === 'ar'
          ? `700 ${subFontSize}px ${arFont}`
          : `600 ${subFontSize}px ${latinFont}`;

      const subLines = wrapTextLines(ctx, subtitleText, 1110, 3);
      let y = CANVAS_H - 52 - (subLines.length - 1) * lineH;
      for (const line of subLines) {
        ctx.fillText(line, CANVAS_W / 2, y);
        y += lineH;
      }
      ctx.restore();

      // 10. Gold bottom progress bar
      const pct = totalSec > 0 ? clamped / totalSec : 0;
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(0, CANVAS_H - 20, CANVAS_W, 4);
      ctx.fillStyle = '#D9B65B';
      ctx.fillRect(0, CANVAS_H - 20, CANVAS_W * pct, 4);
    },
    [drawFallbackBackdrop, episodes, language, sceneStarts, story.eraLabel, story.title, totalSec]
  );

  const preloadChunk = useCallback(
    (sceneIdx: number, chunkIdx: number) => {
      const targetScene = episodes[sceneIdx];
      if (!targetScene) return;
      const chunkText = targetScene.chunks[chunkIdx]?.trim();
      if (!chunkText) return;
      if (getCachedTtsBlobUrl(chunkText, { lang: language, voice: 'Charon' })) return;
      void fetchTtsBlobUrl(chunkText, {
        lang: language,
        voice: 'Charon',
        fast: true,
        timeoutMs: 16000,
      });
    },
    [episodes, language]
  );

  // Preload opening narration chunk as soon as story/language opens so Play starts immediately
  useEffect(() => {
    if (episodes[0]?.chunks[0]) {
      preloadChunk(0, 0);
      if (episodes[0].chunks[1]) preloadChunk(0, 1);
    }
  }, [episodes, preloadChunk]);

  const playSceneAudioAndAdvance = useCallback(
    (sceneIdx: number, startChunkIdx = 0) => {
      stopSpeech();
      const scene = episodes[sceneIdx];
      if (!scene) return;

      const safeChunkIdx = Math.min(Math.max(0, startChunkIdx), Math.max(0, scene.chunks.length - 1));
      activeSceneRef.current = sceneIdx;
      activeChunkIdxRef.current = safeChunkIdx;
      setActiveSceneIdx(sceneIdx);
      setActiveChunkIdx(safeChunkIdx);
      activeChunkRef.current = scene.chunks[safeChunkIdx] || scene.headline;
      offsetSecRef.current = sceneStarts[sceneIdx] ?? 0;
      startWallRef.current = performance.now();
      setElapsedSec(offsetSecRef.current);
      drawFrame(offsetSecRef.current);

      if (!voiceEnabledRef.current) {
        return;
      }

      const reqId = ++ttsReqIdRef.current;
      ttsPlayingRef.current = true;

      const finishEpisodeOrNextScene = () => {
        if (!isPlayingRef.current || ttsReqIdRef.current !== reqId) return;
        ttsPlayingRef.current = false;
        clearAdvanceTimer();
        advanceTimerRef.current = setTimeout(() => {
          if (!isPlayingRef.current || ttsReqIdRef.current !== reqId) return;
          if (sceneIdx + 1 < episodes.length) {
            playSceneAudioAndAdvance(sceneIdx + 1, 0);
          } else {
            setPlaying(false);
            offsetSecRef.current = totalSec;
            setElapsedSec(totalSec);
            stopAmbient();
          }
        }, 320);
      };

      const playChunkFallbackSpeech = (chunkIdx: number) => {
        if (ttsReqIdRef.current !== reqId || !isPlayingRef.current) return;
        setUsingFallbackVoice(true);
        setVoiceBuffering(false);
        const remaining = scene.chunks.slice(chunkIdx);
        const ok = speakSpeechQueue(remaining, language, {
          onChunkStart: (offset) => {
            if (ttsReqIdRef.current !== reqId) return;
            const actualIdx = chunkIdx + offset;
            activeChunkIdxRef.current = actualIdx;
            setActiveChunkIdx(actualIdx);
            activeChunkRef.current = scene.chunks[actualIdx] || scene.headline;
            drawFrame(offsetSecRef.current);
          },
          onEnd: finishEpisodeOrNextScene,
          onError: finishEpisodeOrNextScene,
        });
        if (!ok) {
          ttsPlayingRef.current = false;
        }
      };

      const playChunkAt = (chunkIdx: number) => {
        if (ttsReqIdRef.current !== reqId || !isPlayingRef.current) return;
        if (chunkIdx >= scene.chunks.length) {
          finishEpisodeOrNextScene();
          return;
        }

        const chunkText = scene.chunks[chunkIdx]?.trim() || scene.headline;
        activeChunkIdxRef.current = chunkIdx;
        setActiveChunkIdx(chunkIdx);
        activeChunkRef.current = chunkText;
        drawFrame(offsetSecRef.current);

        // Preload upcoming 2 sentence chunks (or opening chunk of next scene) in background for seamless transition
        if (chunkIdx + 1 < scene.chunks.length) {
          preloadChunk(sceneIdx, chunkIdx + 1);
          if (chunkIdx + 2 < scene.chunks.length) {
            preloadChunk(sceneIdx, chunkIdx + 2);
          } else if (sceneIdx + 1 < episodes.length) {
            preloadChunk(sceneIdx + 1, 0);
          }
        } else if (sceneIdx + 1 < episodes.length) {
          preloadChunk(sceneIdx + 1, 0);
          if (episodes[sceneIdx + 1].chunks.length > 1) {
            preloadChunk(sceneIdx + 1, 1);
          }
        }

        const useMp3Url = (blobUrl: string) => {
          if (ttsReqIdRef.current !== reqId || !isPlayingRef.current) return;
          setVoiceBuffering(false);
          setUsingFallbackVoice(false);
          ttsPlayingRef.current = true;

          const audioEl = audioElRef.current;
          if (!audioEl) {
            playChunkFallbackSpeech(chunkIdx);
            return;
          }
          try {
            audioEl.onended = () => {
              if (ttsReqIdRef.current !== reqId || !isPlayingRef.current) return;
              playChunkAt(chunkIdx + 1);
            };
            audioEl.onerror = () => {
              if (ttsReqIdRef.current !== reqId || !isPlayingRef.current) return;
              playChunkFallbackSpeech(chunkIdx);
            };
            audioEl.src = blobUrl;
            audioEl.playbackRate = playbackRateRef.current;
            audioEl.volume = 1;
            const playPromise = audioEl.play();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => {
                if (ttsReqIdRef.current !== reqId || !isPlayingRef.current) return;
                playChunkFallbackSpeech(chunkIdx);
              });
            }
          } catch {
            playChunkFallbackSpeech(chunkIdx);
          }
        };

        const cached = getCachedTtsBlobUrl(chunkText, { lang: language, voice: 'Charon' });
        if (cached) {
          useMp3Url(cached);
          return;
        }

        setVoiceBuffering(true);
        void fetchTtsBlobUrl(chunkText, {
          lang: language,
          voice: 'Charon',
          fast: true,
          timeoutMs: 16000,
        }).then((blobUrl) => {
          if (ttsReqIdRef.current !== reqId || !isPlayingRef.current) return;
          if (!blobUrl) {
            playChunkFallbackSpeech(chunkIdx);
            return;
          }
          useMp3Url(blobUrl);
        });
      };

      playChunkAt(safeChunkIdx);
    },
    [clearAdvanceTimer, drawFrame, episodes, language, preloadChunk, sceneStarts, stopAmbient, stopSpeech, totalSec]
  );

  playFnRef.current = playSceneAudioAndAdvance;

  // Sync canvas whenever images load or language/story resets while paused
  useEffect(() => {
    const idx = Math.min(episodes.length - 1, Math.max(0, activeSceneRef.current));
    if (!activeChunkRef.current && episodes[idx]) {
      activeChunkRef.current = episodes[idx].chunks[0] || episodes[idx].headline;
    }
    drawFrame(Math.min(elapsedSec, totalSec));
  }, [drawFrame, elapsedSec, episodes, imagesTick, totalSec]);

  // Keep active thumbnail smoothly scrolled into view during film playback
  useEffect(() => {
    const strip = thumbStripRef.current;
    if (!strip) return;
    const activeEl = strip.querySelector(`[data-scene-idx="${activeSceneIdx}"]`) as HTMLElement | null;
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeSceneIdx]);

  // Sync live audio element playback speed
  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Reset when story or language changes (using stable ref so autoStart never cancels itself)
  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    stopSpeech();
    stopAmbient();
    setPlaying(false);
    setElapsedSec(0);
    setActiveSceneIdx(0);
    setActiveChunkIdx(0);
    activeSceneRef.current = 0;
    activeChunkIdxRef.current = 0;
    activeChunkRef.current = episodes[0]?.chunks[0] || episodes[0]?.headline || '';
    offsetSecRef.current = 0;

    if (autoStart && autoStartedStoryRef.current !== `${story.id}-${language}`) {
      autoStartedStoryRef.current = `${story.id}-${language}`;
      const timer = setTimeout(() => {
        isPlayingRef.current = true;
        setPlaying(true);
        playFnRef.current(0, 0);
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [autoStart, episodes, story.id, language, stopAmbient, stopSpeech]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      stopSpeech();
      stopAmbient();
    };
  }, [stopAmbient, stopSpeech]);

  // Visual animation loop (Ken Burns camera + dust motes + silent auto-advance)
  useEffect(() => {
    if (!playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    startWallRef.current = performance.now();
    if (ambientEnabled) startAmbient();

    const tick = (now: number) => {
      const idx = Math.min(episodes.length - 1, Math.max(0, activeSceneRef.current));
      const sceneStart = sceneStarts[idx] ?? 0;
      const sceneEnd = idx + 1 < sceneStarts.length ? sceneStarts[idx + 1] : totalSec;
      const rawElapsed = offsetSecRef.current + (now - startWallRef.current) / 1000;
      let nextElapsed = Math.min(totalSec, rawElapsed);

      if (voiceEnabled && ttsPlayingRef.current) {
        // Hold visual smoothly at end of scene until voice finishes narrating the FULL text
        if (nextElapsed >= sceneEnd - 0.15) {
          nextElapsed = Math.max(sceneStart, sceneEnd - 0.15);
          offsetSecRef.current = nextElapsed;
          startWallRef.current = now;
        }
      } else if (!voiceEnabled) {
        // Silent reading pace: update subtitle chunk & advance scenes on timer
        const scene = episodes[idx];
        if (scene && scene.chunks.length > 0) {
          const pct = Math.min(1, Math.max(0, (nextElapsed - sceneStart) / scene.durationSec));
          const ci = Math.min(scene.chunks.length - 1, Math.floor(pct * scene.chunks.length));
          if (scene.chunks[ci] !== activeChunkRef.current) {
            activeChunkRef.current = scene.chunks[ci];
            setActiveChunkIdx(ci);
          }
        }
        if (nextElapsed >= sceneEnd && idx + 1 < episodes.length) {
          activeSceneRef.current = idx + 1;
          setActiveSceneIdx(idx + 1);
          setActiveChunkIdx(0);
          activeChunkRef.current = episodes[idx + 1].chunks[0] || episodes[idx + 1].headline;
        }
      }

      setElapsedSec(nextElapsed);
      drawFrame(nextElapsed);

      if (!voiceEnabled && nextElapsed >= totalSec) {
        setPlaying(false);
        offsetSecRef.current = totalSec;
        stopAmbient();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [
    ambientEnabled,
    drawFrame,
    episodes,
    playing,
    sceneStarts,
    startAmbient,
    stopAmbient,
    totalSec,
    voiceEnabled,
  ]);

  const handleTogglePlay = () => {
    unlockAudioElement(audioElRef.current);
    unlockBrowserSpeech();
    if (playing) {
      offsetSecRef.current = Math.min(elapsedSec, totalSec);
      setPlaying(false);
      stopSpeech();
      stopAmbient();
    } else {
      const startAtZero = elapsedSec >= totalSec - 0.2;
      const targetIdx = startAtZero ? 0 : activeSceneRef.current;
      const targetChunk = startAtZero ? 0 : activeChunkIdxRef.current;
      isPlayingRef.current = true;
      setPlaying(true);
      playSceneAudioAndAdvance(targetIdx, targetChunk);
    }
  };

  const handleRestart = () => {
    unlockAudioElement(audioElRef.current);
    unlockBrowserSpeech();
    isPlayingRef.current = true;
    setPlaying(true);
    playSceneAudioAndAdvance(0, 0);
  };

  const handleSeek = (value: number) => {
    const next = Math.min(Math.max(0, value), totalSec);
    let idx = 0;
    for (let i = episodes.length - 1; i >= 0; i--) {
      if (next >= sceneStarts[i]) {
        idx = i;
        break;
      }
    }
    offsetSecRef.current = next;
    setElapsedSec(next);
    activeSceneRef.current = idx;
    activeChunkIdxRef.current = 0;
    setActiveSceneIdx(idx);
    setActiveChunkIdx(0);
    activeChunkRef.current = episodes[idx]?.chunks[0] || episodes[idx]?.headline || '';
    drawFrame(next);
    if (playing) {
      unlockAudioElement(audioElRef.current);
      playSceneAudioAndAdvance(idx, 0);
    }
  };

  const handleJumpScene = (idx: number) => {
    unlockAudioElement(audioElRef.current);
    unlockBrowserSpeech();
    isPlayingRef.current = true;
    setPlaying(true);
    playSceneAudioAndAdvance(idx, 0);
  };

  const handleToggleVoice = () => {
    unlockAudioElement(audioElRef.current);
    unlockBrowserSpeech();
    const next = !voiceEnabled;
    voiceEnabledRef.current = next;
    setVoiceEnabled(next);
    if (!next) {
      stopSpeech();
    } else if (playing) {
      resumeBrowserSpeech();
      playSceneAudioAndAdvance(activeSceneRef.current, activeChunkIdxRef.current);
    } else {
      pauseBrowserSpeech();
    }
  };

  const handleToggleAmbient = () => {
    setAmbientEnabled((prev) => {
      const next = !prev;
      if (!next) stopAmbient();
      else if (playing) startAmbient();
      return next;
    });
  };

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  const handleDownloadWebm = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined' || !canvas.captureStream) return;
    setDownloading(true);
    setPlaying(false);
    stopSpeech();
    stopAmbient();

    try {
      const stream = canvas.captureStream(24);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType: mime });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${story.id}-full-story.webm`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        setDownloading(false);
      };
      recorder.start();
      const recordDurationMs = Math.min(totalSec * 1000, 45000);
      const start = performance.now();
      const renderStep = (now: number) => {
        const tSec = ((now - start) / 1000) % totalSec;
        let idx = 0;
        for (let i = episodes.length - 1; i >= 0; i--) {
          if (tSec >= sceneStarts[i]) {
            idx = i;
            break;
          }
        }
        activeSceneRef.current = idx;
        activeChunkRef.current = episodes[idx]?.chunks[0] || episodes[idx]?.headline || '';
        drawFrame(Math.min(tSec, totalSec));
        if (now - start < recordDurationMs) {
          requestAnimationFrame(renderStep);
        } else {
          recorder.stop();
        }
      };
      requestAnimationFrame(renderStep);
    } catch {
      setDownloading(false);
    }
  };

  if (isDirectVideoFile && customVideoUrl) {
    return (
      <div dir={dir} className="space-y-3">
        <div className="rounded-2xl overflow-hidden border border-[#D4AF37]/40 bg-black aspect-video">
          <video
            src={customVideoUrl}
            controls
            playsInline
            className="w-full h-full object-contain"
          />
        </div>
        <p className="text-xs text-stone-500 dark:text-stone-400">{t.stories.videoCustomNote}</p>
      </div>
    );
  }

  const currentEpisode = episodes[activeSceneIdx];

  // Collect unique lifecycle acts in order for the birth-to-death jump rail
  const lifecycleActs = useMemo(() => {
    const seen = new Set<StoryLifeStage>();
    const acts: { stage: StoryLifeStage; firstIdx: number }[] = [];
    episodes.forEach((ep, idx) => {
      if (ep.stage && !seen.has(ep.stage)) {
        seen.add(ep.stage);
        acts.push({ stage: ep.stage, firstIdx: idx });
      }
    });
    return acts;
  }, [episodes]);

  const handleCycleSpeed = () => {
    setPlaybackRate((prev) => (prev === 1 ? 1.15 : prev === 1.15 ? 0.9 : 1));
  };

  return (
    <div dir={dir} className="space-y-4">
      {/* Persistent unlocked audio element for reliable cross-browser / iframe narration */}
      <audio ref={audioElRef} preload="auto" playsInline className="hidden" />

      {/* Main Cinematic 2D Animated Story Canvas */}
      <div
        ref={containerRef}
        className="relative rounded-2xl overflow-hidden border border-[#D4AF37]/45 bg-[#051F16] shadow-lg aspect-video group cursor-pointer"
        onClick={handleTogglePlay}
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="w-full h-full block"
        />

        {!playing && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition-opacity group-hover:bg-black/30">
            <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-800/90 border-2 border-[#E6C76B] text-white shadow-xl flex items-center justify-center transition-transform group-hover:scale-105">
              <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ms-1" />
            </span>
          </div>
        )}
      </div>

      {/* Player Controls */}
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3.5">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-stone-600 dark:text-stone-400 tabular-nums shrink-0">
            {formatTime(Math.min(elapsedSec, totalSec))}
          </span>
          <input
            type="range"
            min={0}
            max={totalSec}
            step={0.5}
            value={Math.min(elapsedSec, totalSec)}
            onChange={(e) => handleSeek(Number(e.target.value))}
            aria-label={t.stories.videoTitle}
            className="flex-1 accent-emerald-800 dark:accent-emerald-400"
          />
          <span className="text-xs font-mono text-stone-600 dark:text-stone-400 tabular-nums shrink-0">
            {formatTime(totalSec)}
          </span>
        </div>

        {/* Playback toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{playing ? t.stories.videoPause : t.stories.videoPlay}</span>
            </button>
            <button
              type="button"
              onClick={handleRestart}
              aria-label={t.stories.videoRestart}
              className="min-h-[40px] w-10 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:border-emerald-700 flex items-center justify-center transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleToggleVoice}
              className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                voiceEnabled
                  ? 'border-emerald-700 dark:border-emerald-500 text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/40'
                  : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400'
              }`}
            >
              <Mic className="w-4 h-4 shrink-0" />
              <span>
                {voiceBuffering
                  ? t.stories.videoVoiceLoading
                  : voiceEnabled
                    ? t.stories.videoVoiceOn
                    : t.stories.videoVoiceOff}
              </span>
            </button>
            <button
              type="button"
              onClick={handleToggleAmbient}
              className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                ambientEnabled
                  ? 'border-emerald-700 dark:border-emerald-500 text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/40'
                  : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400'
              }`}
            >
              {ambientEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{ambientEnabled ? t.stories.videoAmbientOn : t.stories.videoAmbientOff}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCycleSpeed}
              aria-label="Speed"
              className="min-h-[40px] px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:border-[#046A50] text-xs font-semibold tabular-nums"
            >
              {playbackRate}×
            </button>
            <button
              type="button"
              disabled={downloading}
              onClick={() => void handleDownloadWebm()}
              className="min-h-[40px] px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:border-[#046A50] text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{downloading ? t.stories.videoDownloading : t.stories.videoDownload}</span>
            </button>
            <button
              type="button"
              onClick={handleFullscreen}
              aria-label={t.stories.videoFullscreen}
              className="min-h-[40px] w-10 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:border-[#046A50] flex items-center justify-center"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {usingFallbackVoice && voiceEnabled && (
          <p className="text-xs text-stone-500 dark:text-stone-400">
            {t.videos.narrationFallbackNotice}
          </p>
        )}

        {/* Birth-to-Death Movie Lifecycle Stage Rail */}
        {lifecycleActs.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-stone-100 dark:border-stone-800">
            {lifecycleActs.map((act, i) => {
              const isActActive = currentEpisode?.stage === act.stage;
              return (
                <React.Fragment key={act.stage}>
                  <button
                    type="button"
                    onClick={() => handleJumpScene(act.firstIdx)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      isActActive
                        ? 'bg-[#046A50] text-white'
                        : 'text-stone-600 dark:text-stone-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                    }`}
                  >
                    {pickText(LIFE_STAGE_LABELS[act.stage], language)}
                  </button>
                  {i < lifecycleActs.length - 1 && (
                    <span aria-hidden="true" className="text-stone-300 dark:text-stone-700 text-xs">
                      {dir === 'rtl' ? '←' : '→'}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* Complete Story Scenes Thumbnail Strip */}
        <div ref={thumbStripRef} className="flex gap-2.5 overflow-x-auto pb-1 pt-1">
          {episodes.map((scene, idx) => {
            const active = activeSceneIdx === idx;
            return (
              <button
                key={scene.id}
                data-scene-idx={idx}
                type="button"
                onClick={() => handleJumpScene(idx)}
                className={`w-36 sm:w-44 shrink-0 rounded-xl overflow-hidden border text-start transition-all ${
                  active
                    ? 'border-[#C9A227] ring-2 ring-[#046A50]/45 bg-[#046A50] text-white'
                    : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:border-[#046A50]'
                }`}
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#06291D]">
                  <img
                    src={scene.imageUrl}
                    alt={scene.chapterLabel}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="px-2.5 py-1.5 text-[11px] font-semibold truncate">
                  {idx + 1}. {scene.headline}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Complete Story Transcript synced with active chapter & sentence */}
      {currentEpisode && (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-400">
            <span>{currentEpisode.chapterLabel}</span>
            <span className="tabular-nums text-stone-500 dark:text-stone-400">
              {activeSceneIdx + 1} / {episodes.length}
            </span>
          </div>
          <p className="text-sm sm:text-base text-stone-700 dark:text-stone-200 leading-relaxed">
            {currentEpisode.chunks.map((chunk, ci) => (
              <button
                key={ci}
                type="button"
                onClick={() => {
                  unlockAudioElement(audioElRef.current);
                  unlockBrowserSpeech();
                  isPlayingRef.current = true;
                  setPlaying(true);
                  playSceneAudioAndAdvance(activeSceneIdx, ci);
                }}
                className={`inline text-start rounded px-1 -mx-0.5 transition-colors hover:bg-emerald-50 dark:hover:bg-emerald-950/40 ${
                  ci === activeChunkIdx && playing
                    ? 'bg-emerald-50/90 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-300 font-semibold'
                    : ''
                }`}
              >
                {chunk}{' '}
              </button>
            ))}
          </p>
        </div>
      )}
    </div>
  );
};
