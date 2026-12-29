import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Download,
  HeartHandshake,
  ListVideo,
  Maximize2,
  Mic,
  MicOff,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getHeavenlyBooksVideos } from '../data/heavenlyBooksVideos';
import { getLocalizedVideoStories } from '../data/islamicLibraryI18n';
import { stopRadioStream } from '../data/radioStations';
import { HadithVideoStory } from '../data/silatVerses';
import {
  getVideoPosterUrl,
  getVideoSceneVisual,
  VideoCameraMotion,
  VideoVisualMood,
} from '../data/videoVisuals';
import { useLanguage } from '../i18n/LanguageContext';
import { formatTemplate } from '../i18n/translations';
import {
  fetchTtsBlobUrl,
  getCachedTtsBlobUrl,
  speakBrowserFallback,
  stopBrowserSpeech,
  unlockAudioElement,
  unlockBrowserSpeech,
} from '../lib/tts';

interface HadithVideosViewProps {
  onApplyHadith: () => void;
}

const CROSSFADE_SEC = 0.85;

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function drawCoverWithMotion(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number,
  camera: VideoCameraMotion,
  progress: number,
  alpha: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  const p = easeInOutQuad(progress);
  let scale = 1.08;
  let shiftX = 0;
  let shiftY = 0;

  switch (camera) {
    case 'zoomIn':
      scale = 1.05 + 0.13 * p;
      shiftY = -0.14 + 0.24 * p;
      break;
    case 'zoomOut':
      scale = 1.18 - 0.12 * p;
      shiftY = 0.12 - 0.22 * p;
      break;
    case 'panLeft':
      scale = 1.16;
      shiftX = 0.7 - 1.4 * p;
      shiftY = -0.06 * Math.sin(p * Math.PI);
      break;
    case 'panRight':
      scale = 1.16;
      shiftX = -0.7 + 1.4 * p;
      shiftY = 0.06 * Math.sin(p * Math.PI);
      break;
    case 'pushRight':
      scale = 1.08 + 0.1 * p;
      shiftX = -0.45 + 0.9 * p;
      break;
    case 'pushLeft':
      scale = 1.08 + 0.1 * p;
      shiftX = 0.45 - 0.9 * p;
      break;
  }

  const baseScale = Math.max(canvasW / iw, canvasH / ih);
  const drawW = iw * baseScale * scale;
  const drawH = ih * baseScale * scale;
  const extraW = Math.max(0, drawW - canvasW);
  const extraH = Math.max(0, drawH - canvasH);

  const dx = -extraW * (0.5 + 0.4 * shiftX);
  const dy = -extraH * (0.5 + 0.4 * shiftY);

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

function drawMoodEffects(
  ctx: CanvasRenderingContext2D,
  mood: VideoVisualMood,
  w: number,
  h: number,
  timeSec: number
) {
  ctx.save();
  if (mood === 'water') {
    const mist = ctx.createLinearGradient(0, h * 0.5, 0, h * 0.85);
    mist.addColorStop(0, 'rgba(190, 235, 228, 0)');
    mist.addColorStop(0.5, 'rgba(190, 235, 228, 0.12)');
    mist.addColorStop(1, 'rgba(190, 235, 228, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, h * 0.5, w, h * 0.35);

    for (let i = 0; i < 18; i++) {
      const wy = h * 0.56 + (i % 7) * (h * 0.035) + Math.sin(timeSec * 1.6 + i) * 3;
      const wx = ((i * 193 + timeSec * (24 + (i % 4) * 7)) % (w + 160)) - 80;
      const wlen = 46 + (i % 5) * 20;
      const a = 0.12 + 0.15 * Math.sin(timeSec * 2.4 + i * 1.3);
      ctx.fillStyle = `rgba(255, 244, 200, ${Math.max(0.05, a)})`;
      ctx.fillRect(wx, wy, wlen, 2);
    }
  } else if (mood === 'stars') {
    for (let i = 0; i < 36; i++) {
      const sx = (i * 167 + 41) % w;
      const sy = (i * 97 + 19) % Math.floor(h * 0.58);
      const twinkle = 0.28 + 0.65 * Math.sin(timeSec * (1.8 + (i % 4) * 0.5) + i * 2.1);
      const r = i % 5 === 0 ? 2.4 : 1.3;
      ctx.fillStyle = `rgba(255, 245, 210, ${Math.max(0.08, twinkle * 0.85)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 10; i++) {
      const fx = ((i * 211 + Math.sin(timeSec * 0.6 + i) * 50 + timeSec * 12) % w + w) % w;
      const fy = ((i * 127 - timeSec * 10 + Math.cos(timeSec * 0.9 + i) * 30) % (h * 0.85) + h) % h;
      const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, 10);
      glow.addColorStop(0, 'rgba(255, 232, 152, 0.72)');
      glow.addColorStop(1, 'rgba(255, 232, 152, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fx, fy, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (mood === 'embers') {
    for (let i = 0; i < 28; i++) {
      const ex = ((i * 149 + Math.sin(timeSec * 1.4 + i) * 38 + timeSec * 13) % w + w) % w;
      const ey = ((h - ((i * 83 + timeSec * (26 + (i % 4) * 10)) % h)) + h) % h;
      const r = 1.7 + (i % 3) * 1.1;
      const a = 0.3 + 0.45 * Math.sin(timeSec * 3.1 + i);
      ctx.fillStyle =
        ey < h * 0.4
          ? `rgba(148, 238, 200, ${Math.max(0.1, a * 0.72)})`
          : `rgba(255, 206, 114, ${Math.max(0.14, a * 0.85)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (mood === 'petals') {
    for (let i = 0; i < 18; i++) {
      const px = ((i * 179 + timeSec * (22 + (i % 3) * 7) + Math.sin(timeSec + i) * 26) % (w + 60)) - 30;
      const py = ((i * 103 + timeSec * (17 + (i % 4) * 5)) % (h + 40)) - 20;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(timeSec * 1.2 + i * 0.9);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 244, 214, 0.58)' : 'rgba(176, 224, 178, 0.48)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (mood === 'sunset') {
    const warmGrad = ctx.createLinearGradient(0, h * 0.35, 0, h);
    warmGrad.addColorStop(0, 'rgba(235, 168, 86, 0.08)');
    warmGrad.addColorStop(0.55, 'rgba(195, 118, 130, 0.08)');
    warmGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = warmGrad;
    ctx.fillRect(0, h * 0.35, w, h * 0.65);

    for (let i = 0; i < 14; i++) {
      const ox = ((i * 197 + Math.sin(timeSec * 0.5 + i) * 32) % w + w) % w;
      const oy = ((h - ((i * 91 + timeSec * 11) % h)) + h) % h;
      const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, 8);
      g.addColorStop(0, 'rgba(255, 226, 158, 0.55)');
      g.addColorStop(1, 'rgba(255, 226, 158, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ox, oy, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // dawn: graceful distant birds across warm morning sky
    ctx.strokeStyle = 'rgba(255, 248, 224, 0.58)';
    ctx.lineWidth = 1.8;
    for (let b = 0; b < 5; b++) {
      const bx = ((b * 118 + timeSec * (22 + b * 2.2)) % (w + 160)) - 80;
      const by = h * 0.16 + b * 22 + Math.sin(timeSec * 2 + b * 1.4) * 6;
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

export const HadithVideosView: React.FC<HadithVideosViewProps> = ({ onApplyHadith }) => {
  const { lang, isRtl, t, formatNumber } = useLanguage();
  const [seriesFilter, setSeriesFilter] = useState<'all' | 'heavenly' | 'hadith'>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [aspect, setAspect] = useState<'16:9' | '9:16'>('16:9');
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoAdvancePlaylist, setAutoAdvancePlaylist] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [ambientOn, setAmbientOn] = useState(true);
  const [narrationOn, setNarrationOn] = useState(true);
  const [narrationLoading, setNarrationLoading] = useState(false);
  const [narrationNotice, setNarrationNotice] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [exportProgress, setExportProgress] = useState(0);
  const [exportDone, setExportDone] = useState(false);
  const [exportError, setExportError] = useState('');
  const [imagesTick, setImagesTick] = useState(0);

  const heavenlyVideos = useMemo(() => getHeavenlyBooksVideos(lang), [lang]);
  const hadithVideos = useMemo(() => getLocalizedVideoStories(lang), [lang]);
  const stories = useMemo(() => {
    if (seriesFilter === 'heavenly') return heavenlyVideos;
    if (seriesFilter === 'hadith') return hadithVideos;
    return [...heavenlyVideos, ...hadithVideos];
  }, [seriesFilter, heavenlyVideos, hadithVideos]);
  const story: HadithVideoStory = stories[selectedIndex] || stories[0];

  const { totalDuration, sceneRanges } = useMemo(() => {
    let acc = 0;
    const ranges = story.scenes.map((scene, idx) => {
      const start = acc;
      const end = acc + scene.durationSec;
      acc = end;
      return {
        start,
        end,
        scene,
        visual: getVideoSceneVisual(story.id, idx),
      };
    });
    return { totalDuration: Math.max(1, acc), sceneRanges: ranges };
  }, [story]);

  const currentSceneIndex = useMemo(() => {
    const idx = sceneRanges.findIndex((r) => elapsedSec >= r.start && elapsedSec < r.end);
    return idx >= 0 ? idx : sceneRanges.length - 1;
  }, [sceneRanges, elapsedSec]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);
  const activeSceneRef = useRef<number>(0);
  const ttsSpeakingRef = useRef<boolean>(false);
  const activeSpeakTokenRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(false);
  const narrationOnRef = useRef<boolean>(narrationOn);
  const ambientOnRef = useRef<boolean>(ambientOn);
  const autoAdvanceRef = useRef<boolean>(autoAdvancePlaylist);
  const loadedImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const advanceSceneTimerRef = useRef<number | null>(null);

  // Web Audio ambient soundscape refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);

  isPlayingRef.current = isPlaying;
  narrationOnRef.current = narrationOn;
  ambientOnRef.current = ambientOn;
  autoAdvanceRef.current = autoAdvancePlaylist;

  const getSceneSpeechText = useCallback(
    (s: HadithVideoStory, sceneIdx: number) => {
      const sc = s.scenes[sceneIdx];
      if (!sc) return '';
      return sc.isHadithCore
        ? `${sc.kicker}: ${sc.headline}`
        : `${sc.headline}. ${sc.subline}`;
    },
    []
  );

  // Preload all unique images for current video + posters for playlist
  useEffect(() => {
    let alive = true;
    const urls = new Set<string>();
    sceneRanges.forEach((r) => urls.add(r.visual.imageUrl));
    stories.forEach((st) => urls.add(getVideoPosterUrl(st.id)));
    urls.forEach((url) => {
      if (loadedImagesRef.current.has(url)) return;
      const img = new Image();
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
  }, [sceneRanges, stories]);

  // Proactively preload narration MP3 for the current scene & next 2 scenes
  const preloadSceneAudio = useCallback(
    (targetStory: HadithVideoStory, sceneIdx: number) => {
      const text = getSceneSpeechText(targetStory, sceneIdx).trim();
      if (!text) return;
      if (getCachedTtsBlobUrl(text, { lang, voice: 'Charon' })) return;
      void fetchTtsBlobUrl(text, {
        lang,
        voice: 'Charon',
        fast: true,
        timeoutMs: 16000,
      });
    },
    [getSceneSpeechText, lang]
  );

  useEffect(() => {
    if (!narrationOn) return;
    preloadSceneAudio(story, 0);
    if (story.scenes.length > 1) preloadSceneAudio(story, 1);
  }, [story, narrationOn, preloadSceneAudio]);

  // Adjust gentle ambient bed volume under active narration
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current && isPlaying && ambientOn) {
      try {
        masterGainRef.current.gain.setTargetAtTime(
          narrationOn ? 0.025 : 0.06,
          audioCtxRef.current.currentTime,
          0.2
        );
      } catch {
        // ignore
      }
    }
  }, [narrationOn, isPlaying, ambientOn]);

  const clearSceneAdvanceTimer = useCallback(() => {
    if (advanceSceneTimerRef.current !== null) {
      window.clearTimeout(advanceSceneTimerRef.current);
      advanceSceneTimerRef.current = null;
    }
  }, []);

  const stopSpeech = useCallback(() => {
    activeSpeakTokenRef.current += 1;
    ttsSpeakingRef.current = false;
    setNarrationLoading(false);
    clearSceneAdvanceTimer();
    const el = ttsAudioRef.current;
    if (el) {
      try {
        el.onended = null;
        el.onerror = null;
        el.pause();
        el.currentTime = 0;
      } catch {
        // ignore
      }
    }
    stopBrowserSpeech();
  }, [clearSceneAdvanceTimer]);

  const stopAmbientAudio = useCallback(() => {
    oscNodesRef.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore
      }
    });
    oscNodesRef.current = [];
    if (masterGainRef.current && audioCtxRef.current) {
      try {
        masterGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.12);
      } catch {
        // ignore
      }
    }
  }, []);

  const startAmbientAudio = useCallback(() => {
    if (!ambientOnRef.current) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      stopAmbientAudio();

      const master = ctx.createGain();
      const targetGain = narrationOnRef.current ? 0.025 : 0.06;
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(targetGain, ctx.currentTime + 1.0);
      masterGainRef.current = master;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(380, ctx.currentTime);

      master.connect(filter);
      filter.connect(ctx.destination);

      const freqs = [146.83, 220.0, 293.66];
      oscNodesRef.current = freqs.map((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i === 1 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        g.gain.setValueAtTime(i === 0 ? 0.48 : 0.24, ctx.currentTime);
        osc.connect(g);
        g.connect(master);
        osc.start();
        return osc;
      });
    } catch {
      // ignore
    }
  }, [stopAmbientAudio]);

  // Draw one full cinematic video frame (artwork + Ken Burns + mood FX + crisp typography)
  const drawFrameAt = useCallback(
    (
      timeSec: number,
      targetSceneIdx: number,
      ranges = sceneRanges,
      targetStory = story,
      targetTotal = totalDuration
    ) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      const isPortrait = aspect === '9:16';

      const idx = Math.min(ranges.length - 1, Math.max(0, targetSceneIdx));
      const activeRange = ranges[idx];
      const sceneDur = Math.max(1, activeRange.scene.durationSec);
      const localT = Math.max(0, Math.min(sceneDur, timeSec - activeRange.start));
      const progress = localT / sceneDur;

      // 1. Background fallback gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, targetStory.palette.bgTop);
      bgGrad.addColorStop(1, targetStory.palette.bgBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Full-bleed illustrated scene artwork with Ken Burns camera motion & cross-fade
      const currImg = loadedImagesRef.current.get(activeRange.visual.imageUrl);
      if (idx > 0 && localT < CROSSFADE_SEC) {
        const prevRange = ranges[idx - 1];
        const prevImg = loadedImagesRef.current.get(prevRange.visual.imageUrl);
        if (prevImg) {
          drawCoverWithMotion(ctx, prevImg, w, h, prevRange.visual.camera, 1, 1);
        }
        const fade = easeInOutQuad(localT / CROSSFADE_SEC);
        if (currImg) {
          drawCoverWithMotion(ctx, currImg, w, h, activeRange.visual.camera, progress, fade);
        }
      } else if (currImg) {
        drawCoverWithMotion(ctx, currImg, w, h, activeRange.visual.camera, progress, 1);
      }

      // 3. Soft diagonal golden sunbeam
      ctx.save();
      const rayPulse = 0.08 + 0.04 * Math.sin(timeSec * 0.9);
      const rayGrad = ctx.createLinearGradient(0, 0, w * 0.65, h * 0.72);
      rayGrad.addColorStop(0, `rgba(255, 232, 168, ${rayPulse + 0.05})`);
      rayGrad.addColorStop(0.55, `rgba(255, 224, 140, ${rayPulse * 0.4})`);
      rayGrad.addColorStop(1, 'rgba(255, 224, 140, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.48, 0);
      ctx.lineTo(w * 0.85, h);
      ctx.lineTo(w * 0.14, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 4. Scene-matched atmospheric effects
      drawMoodEffects(ctx, activeRange.visual.mood, w, h, timeSec);

      // 5. Cinema vignette + deep emerald bottom scrim for crystal-clear typography
      const vig = ctx.createRadialGradient(w / 2, h * 0.42, w * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
      vig.addColorStop(0, 'rgba(3, 18, 13, 0.16)');
      vig.addColorStop(1, 'rgba(2, 14, 10, 0.72)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      const bottomScrim = ctx.createLinearGradient(0, h * (isPortrait ? 0.34 : 0.3), 0, h);
      bottomScrim.addColorStop(0, 'rgba(3, 18, 13, 0)');
      bottomScrim.addColorStop(0.45, 'rgba(3, 20, 14, 0.64)');
      bottomScrim.addColorStop(1, 'rgba(2, 14, 10, 0.94)');
      ctx.fillStyle = bottomScrim;
      ctx.fillRect(0, h * (isPortrait ? 0.34 : 0.3), w, h * (isPortrait ? 0.66 : 0.7));

      const topScrim = ctx.createLinearGradient(0, 0, 0, isPortrait ? 130 : 100);
      topScrim.addColorStop(0, 'rgba(2, 14, 10, 0.78)');
      topScrim.addColorStop(1, 'rgba(2, 14, 10, 0)');
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, w, isPortrait ? 130 : 100);

      // 6. Gold hairline cinema border
      const pad = isPortrait ? 24 : 26;
      ctx.strokeStyle = 'rgba(217, 182, 91, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

      // 7. Top header: Brand + Video Title + Scene Counter
      const uiFont = isRtl ? '"Cairo", system-ui, sans-serif' : '"Inter", "Cairo", system-ui, sans-serif';
      const coreFont = isRtl ? '"Amiri", Georgia, serif' : 'Georgia, serif';

      ctx.save();
      ctx.direction = isRtl ? 'rtl' : 'ltr';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 8;

      ctx.fillStyle = '#F3D77A';
      ctx.font = `700 ${isPortrait ? 20 : 19}px ${uiFont}`;
      ctx.textAlign = isRtl ? 'right' : 'left';
      const headerX = isRtl ? w - pad - 22 : pad + 22;
      ctx.fillText(
        `${targetStory.title}  ·  ${idx + 1}/${ranges.length}`,
        headerX,
        pad + (isPortrait ? 34 : 28)
      );

      ctx.fillStyle = 'rgba(243, 215, 122, 0.9)';
      ctx.font = `600 ${isPortrait ? 18 : 16}px ${uiFont}`;
      ctx.textAlign = isRtl ? 'left' : 'right';
      const rightX = isRtl ? pad + 22 : w - pad - 22;
      ctx.fillText(t.brand.name, rightX, pad + (isPortrait ? 34 : 28));

      // Active voice wave indicator in top corner when speaking
      if (ttsSpeakingRef.current && isPlayingRef.current) {
        const waveX = isRtl ? pad + 22 : w - pad - 60;
        const waveY = pad + (isPortrait ? 66 : 56);
        for (let b = 0; b < 4; b++) {
          const bh = 6 + Math.abs(Math.sin(timeSec * 8 + b * 1.1)) * 12;
          ctx.fillStyle = '#F3D77A';
          ctx.fillRect(waveX + b * 7, waveY - bh / 2, 4, bh);
        }
      }
      ctx.restore();

      // 8. Scene Text Block (positioned in lower-center to let artwork breathe!)
      const fadeIn = easeOutCubic(Math.min(1, localT / 0.65));
      const slideOffset = (1 - fadeIn) * 16;
      const textMaxW = w * (isPortrait ? 0.82 : 0.82);
      const centerX = w / 2;

      ctx.save();
      ctx.globalAlpha = fadeIn;
      ctx.direction = isRtl ? 'rtl' : 'ltr';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
      ctx.shadowBlur = 12;

      // Kicker pill-less golden eyebrow
      const kickerSize = isPortrait ? 22 : 20;
      ctx.font = `700 ${kickerSize}px ${uiFont}`;
      ctx.fillStyle = '#F3D77A';
      const baseTextY = h * (isPortrait ? 0.59 : 0.56) + slideOffset;
      ctx.fillText(activeRange.scene.kicker, centerX, baseTextY);

      // Headline (with subtle golden glass plate when isHadithCore)
      const headlineSize = activeRange.scene.isHadithCore
        ? isRtl ? (isPortrait ? 38 : 37) : (isPortrait ? 31 : 30)
        : isRtl ? (isPortrait ? 35 : 34) : (isPortrait ? 29 : 28);
      ctx.font = activeRange.scene.isHadithCore
        ? `700 ${headlineSize}px ${coreFont}`
        : `700 ${headlineSize}px ${uiFont}`;
      const headLines = wrapLines(ctx, activeRange.scene.headline, textMaxW, 4);
      const lineH = headlineSize * (activeRange.scene.isHadithCore ? 1.5 : 1.4);
      const blockH = headLines.length * lineH;
      const headStartY = baseTextY + (isPortrait ? 50 : 44) + lineH / 2 - (isPortrait ? 4 : 6);

      if (activeRange.scene.isHadithCore) {
        const boxPadX = isPortrait ? 30 : 42;
        const boxPadY = 20;
        const boxW = Math.min(w - pad * 2 - 28, textMaxW + boxPadX * 2);
        const boxH = blockH + boxPadY * 2;
        const boxY = headStartY - lineH / 2 - boxPadY;
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(4, 54, 40, 0.52)';
        ctx.fillRect(centerX - boxW / 2, boxY, boxW, boxH);
        ctx.strokeStyle = 'rgba(201, 162, 39, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(centerX - boxW / 2, boxY, boxW, boxH);
        ctx.restore();
      }

      ctx.fillStyle = '#FFFFFF';
      headLines.forEach((line, i) => {
        ctx.fillText(line, centerX, headStartY + i * lineH);
      });

      // Golden hairline divider + Subline
      const divY = headStartY + blockH - lineH / 2 + (isPortrait ? 32 : 24);
      const halfW = (isPortrait ? 84 : 110) * fadeIn;
      ctx.strokeStyle = 'rgba(243, 215, 122, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(centerX - halfW, divY);
      ctx.lineTo(centerX + halfW, divY);
      ctx.stroke();

      ctx.font = `500 ${isPortrait ? 21 : 20}px ${uiFont}`;
      ctx.fillStyle = 'rgba(245, 250, 247, 0.92)';
      const subLines = wrapLines(ctx, activeRange.scene.subline, textMaxW, 2);
      const subY = divY + (isPortrait ? 34 : 28);
      subLines.forEach((line, i) => {
        ctx.fillText(line, centerX, subY + i * (isPortrait ? 30 : 28));
      });
      ctx.restore();

      // 9. Bottom progress bar inside cinema border
      const barX = pad + 18;
      const barW = w - (pad + 18) * 2;
      const barY = h - pad - 14;
      const ratio = Math.min(1, Math.max(0, timeSec / Math.max(1, targetTotal)));
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(barX, barY, barW, 4);
      ctx.fillStyle = '#E6C255';
      ctx.fillRect(barX, barY, barW * ratio, 4);
    },
    [aspect, isRtl, sceneRanges, story, t.brand.name, totalDuration]
  );

  // Sync canvas dimensions on aspect toggle & redraw
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (aspect === '16:9') {
      canvas.width = 1280;
      canvas.height = 720;
    } else {
      canvas.width = 720;
      canvas.height = 1280;
    }
    drawFrameAt(elapsedRef.current, activeSceneRef.current);
  }, [aspect, drawFrameAt, imagesTick]);

  // Reset when story or series changes
  useEffect(() => {
    elapsedRef.current = 0;
    activeSceneRef.current = 0;
    setElapsedSec(0);
    drawFrameAt(0, 0);
  }, [story.id, drawFrameAt]);

  // Play one scene's real narration MP3 and seamlessly advance when it finishes!
  const playSceneWithVoice = useCallback(
    (sceneIdx: number, force = false) => {
      const targetStory = story;
      const range = sceneRanges[sceneIdx];
      if (!range) return;

      stopSpeech();
      activeSceneRef.current = sceneIdx;
      elapsedRef.current = range.start;
      setElapsedSec(range.start);
      lastFrameTimeRef.current = performance.now();
      drawFrameAt(range.start, sceneIdx);

      // Preload upcoming 2 scenes so transitions have zero dead air
      if (sceneIdx + 1 < sceneRanges.length) preloadSceneAudio(targetStory, sceneIdx + 1);
      if (sceneIdx + 2 < sceneRanges.length) preloadSceneAudio(targetStory, sceneIdx + 2);

      if (!force && !narrationOnRef.current) return;

      const text = getSceneSpeechText(targetStory, sceneIdx);
      if (!text) return;

      const token = ++activeSpeakTokenRef.current;
      ttsSpeakingRef.current = true;
      setNarrationNotice('');

      const goNextScene = () => {
        if (!isPlayingRef.current || activeSpeakTokenRef.current !== token) return;
        ttsSpeakingRef.current = false;
        clearSceneAdvanceTimer();
        advanceSceneTimerRef.current = window.setTimeout(() => {
          if (!isPlayingRef.current || activeSpeakTokenRef.current !== token) return;
          if (sceneIdx + 1 < sceneRanges.length) {
            playSceneWithVoice(sceneIdx + 1);
          } else if (autoAdvanceRef.current && stories.length > 1) {
            setSelectedIndex((prev) => (prev + 1) % stories.length);
          } else {
            elapsedRef.current = totalDuration;
            setElapsedSec(totalDuration);
            drawFrameAt(totalDuration, sceneRanges.length - 1);
            setIsPlaying(false);
          }
        }, 380);
      };

      const startAudioUrl = (blobUrl: string) => {
        if (activeSpeakTokenRef.current !== token || !isPlayingRef.current) return;
        setNarrationLoading(false);
        const el = ttsAudioRef.current;
        if (!el) {
          speakBrowserFallback(text, lang, { onEnd: goNextScene, onError: goNextScene });
          return;
        }
        try {
          el.onended = goNextScene;
          el.onerror = () => {
            if (activeSpeakTokenRef.current !== token || !isPlayingRef.current) return;
            const ok = speakBrowserFallback(text, lang, { onEnd: goNextScene, onError: goNextScene });
            if (!ok) {
              setNarrationNotice(t.videos.narrationFallbackNotice);
              ttsSpeakingRef.current = false;
            }
          };
          el.src = blobUrl;
          el.volume = 1;
          const p = el.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              if (activeSpeakTokenRef.current !== token || !isPlayingRef.current) return;
              const ok = speakBrowserFallback(text, lang, { onEnd: goNextScene, onError: goNextScene });
              if (!ok) {
                setNarrationNotice(t.videos.narrationFallbackNotice);
                ttsSpeakingRef.current = false;
              }
            });
          }
        } catch {
          ttsSpeakingRef.current = false;
        }
      };

      const cached = getCachedTtsBlobUrl(text, { lang, voice: 'Charon' });
      if (cached) {
        startAudioUrl(cached);
        return;
      }

      setNarrationLoading(true);
      void fetchTtsBlobUrl(text, {
        lang,
        voice: 'Charon',
        fast: true,
        timeoutMs: 16000,
      }).then((blobUrl) => {
        if (activeSpeakTokenRef.current !== token || !isPlayingRef.current) return;
        if (blobUrl) {
          startAudioUrl(blobUrl);
        } else {
          setNarrationLoading(false);
          const ok = speakBrowserFallback(text, lang, { onEnd: goNextScene, onError: goNextScene });
          if (!ok) {
            setNarrationNotice(t.videos.narrationFallbackNotice);
            ttsSpeakingRef.current = false;
          }
        }
      });
    },
    [
      clearSceneAdvanceTimer,
      drawFrameAt,
      getSceneSpeechText,
      lang,
      preloadSceneAudio,
      sceneRanges,
      stopSpeech,
      stories.length,
      story,
      t.videos.narrationFallbackNotice,
      totalDuration,
    ]
  );

  // Main visual RAF loop
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      stopAmbientAudio();
      stopSpeech();
      return;
    }

    stopRadioStream();
    startAmbientAudio();
    lastFrameTimeRef.current = performance.now();

    // Begin speaking active scene immediately on play
    if (narrationOnRef.current) {
      playSceneWithVoice(activeSceneRef.current);
    }

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastFrameTimeRef.current) / 1000);
      lastFrameTimeRef.current = now;

      const idx = Math.min(sceneRanges.length - 1, Math.max(0, activeSceneRef.current));
      const range = sceneRanges[idx];
      let nextElapsed = elapsedRef.current + dt;

      if (narrationOnRef.current && ttsSpeakingRef.current) {
        // Hold visual smoothly at end of current scene until the narrator finishes!
        if (nextElapsed >= range.end - 0.08) {
          nextElapsed = range.end - 0.08;
        }
      } else {
        // Silent/muted pacing auto-advances smoothly
        if (nextElapsed >= range.end) {
          if (idx + 1 < sceneRanges.length) {
            activeSceneRef.current = idx + 1;
            if (narrationOnRef.current) {
              playSceneWithVoice(idx + 1);
            }
          } else if (nextElapsed >= totalDuration) {
            if (autoAdvanceRef.current && stories.length > 1) {
              setSelectedIndex((prev) => (prev + 1) % stories.length);
              return;
            }
            elapsedRef.current = totalDuration;
            setElapsedSec(totalDuration);
            drawFrameAt(totalDuration, sceneRanges.length - 1);
            setIsPlaying(false);
            return;
          }
        }
      }

      elapsedRef.current = nextElapsed;
      setElapsedSec(nextElapsed);
      drawFrameAt(nextElapsed, activeSceneRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      stopAmbientAudio();
      stopSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, story.id]);

  // Live ambient toggle
  useEffect(() => {
    if (!isPlaying) return;
    if (ambientOn) startAmbientAudio();
    else stopAmbientAudio();
  }, [ambientOn, isPlaying, startAmbientAudio, stopAmbientAudio]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      stopAmbientAudio();
      stopSpeech();
    };
  }, [stopAmbientAudio, stopSpeech]);

  const handleChangeSeries = (next: 'all' | 'heavenly' | 'hadith') => {
    if (exporting) return;
    setIsPlaying(false);
    setSeriesFilter(next);
    setSelectedIndex(0);
    setExportError('');
    setExportDone(false);
  };

  const handleTogglePlay = () => {
    unlockAudioElement(ttsAudioRef.current);
    unlockBrowserSpeech();
    stopRadioStream();
    if (elapsedRef.current >= totalDuration - 0.15) {
      elapsedRef.current = 0;
      activeSceneRef.current = 0;
      setElapsedSec(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleToggleNarration = () => {
    unlockAudioElement(ttsAudioRef.current);
    unlockBrowserSpeech();
    if (narrationOn) {
      stopSpeech();
      setNarrationNotice('');
      setNarrationOn(false);
      return;
    }
    setNarrationOn(true);
    narrationOnRef.current = true;
    setNarrationNotice('');
    if (!isPlaying) {
      if (elapsedRef.current >= totalDuration - 0.15) {
        elapsedRef.current = 0;
        activeSceneRef.current = 0;
        setElapsedSec(0);
      }
      setIsPlaying(true);
    } else {
      playSceneWithVoice(activeSceneRef.current, true);
    }
  };

  const handleRestart = () => {
    unlockAudioElement(ttsAudioRef.current);
    unlockBrowserSpeech();
    stopRadioStream();
    activeSceneRef.current = 0;
    elapsedRef.current = 0;
    setElapsedSec(0);
    drawFrameAt(0, 0);
    if (isPlaying) {
      playSceneWithVoice(0);
    } else {
      setIsPlaying(true);
    }
  };

  const handleSeek = (sec: number) => {
    const clamped = Math.max(0, Math.min(totalDuration, sec));
    let targetIdx = 0;
    for (let i = sceneRanges.length - 1; i >= 0; i--) {
      if (clamped >= sceneRanges[i].start) {
        targetIdx = i;
        break;
      }
    }
    activeSceneRef.current = targetIdx;
    elapsedRef.current = clamped;
    setElapsedSec(clamped);
    drawFrameAt(clamped, targetIdx);
    if (isPlaying && narrationOnRef.current) {
      unlockAudioElement(ttsAudioRef.current);
      playSceneWithVoice(targetIdx);
    }
  };

  const handleSelectStory = (idx: number, autoPlay = false) => {
    if (exporting) return;
    stopSpeech();
    setSelectedIndex(idx);
    activeSceneRef.current = 0;
    elapsedRef.current = 0;
    setElapsedSec(0);
    setExportError('');
    setExportDone(false);
    setIsPlaying(autoPlay);
  };

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen?.();
    }
  };

  // Export FULL downloadable video (.webm) WITH animated artwork + REAL neural narration voice!
  const handleDownloadVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined' || !('captureStream' in canvas)) {
      setExportError(t.videos.exportError);
      return;
    }

    setExportError('');
    setExportDone(false);
    setExporting(true);
    setExportProgress(0);
    setExportStatus(
      lang === 'ar'
        ? 'جارٍ تجهيز الصوت والمشاهد...'
        : lang === 'fr'
          ? 'Préparation audio et vidéo...'
          : 'Preparing narration & scenes...'
    );
    setIsPlaying(false);
    stopSpeech();
    stopAmbientAudio();

    let exportCtx: AudioContext | null = null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      exportCtx = AudioCtx ? new AudioCtx() : null;
      const dest = exportCtx ? exportCtx.createMediaStreamDestination() : null;

      // 1. Pre-fetch & decode real narration MP3 for every scene
      const decodedBuffers: Array<AudioBuffer | null> = [];
      if (narrationOn && exportCtx) {
        for (let i = 0; i < story.scenes.length; i++) {
          setExportProgress(Math.round(((i + 0.5) / story.scenes.length) * 20));
          const text = getSceneSpeechText(story, i);
          let buf: AudioBuffer | null = null;
          try {
            const url =
              getCachedTtsBlobUrl(text, { lang, voice: 'Charon' }) ||
              (await fetchTtsBlobUrl(text, { lang, voice: 'Charon', fast: true, timeoutMs: 16000 }));
            if (url) {
              const resp = await fetch(url);
              const ab = await resp.arrayBuffer();
              buf = await exportCtx.decodeAudioData(ab.slice(0));
            }
          } catch {
            buf = null;
          }
          decodedBuffers.push(buf);
        }
      }

      // 2. Build exact scene timing matched to actual narration duration!
      let cursor = 0;
      const exportRanges = story.scenes.map((sc, i) => {
        const audioDur = decodedBuffers[i]?.duration || 0;
        const dur = Math.max(sc.durationSec, audioDur > 0 ? audioDur + 0.7 : sc.durationSec);
        const start = cursor;
        cursor += dur;
        return {
          start,
          end: cursor,
          scene: { ...sc, durationSec: dur },
          visual: getVideoSceneVisual(story.id, i),
        };
      });
      const exportTotal = Math.max(1, cursor);

      setExportStatus(t.videos.exportingTitle);

      // 3. Schedule real narration MP3s + gentle ambient bed onto export audio stream
      if (exportCtx && dest) {
        if (exportCtx.state === 'suspended') {
          await exportCtx.resume();
        }
        const nowAudio = exportCtx.currentTime + 0.1;
        decodedBuffers.forEach((buf, i) => {
          if (!buf) return;
          const src = exportCtx!.createBufferSource();
          src.buffer = buf;
          const g = exportCtx!.createGain();
          g.gain.value = 1.0;
          src.connect(g);
          g.connect(dest);
          src.start(nowAudio + exportRanges[i].start + 0.15);
        });

        if (ambientOn) {
          const master = exportCtx.createGain();
          master.gain.value = decodedBuffers.some(Boolean) ? 0.025 : 0.055;
          const filter = exportCtx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 380;
          master.connect(filter);
          filter.connect(dest);
          [146.83, 220.0, 293.66].forEach((freq, i) => {
            const osc = exportCtx!.createOscillator();
            const g = exportCtx!.createGain();
            osc.type = i === 1 ? 'triangle' : 'sine';
            osc.frequency.value = freq;
            g.gain.value = i === 0 ? 0.45 : 0.22;
            osc.connect(g);
            g.connect(master);
            osc.start(nowAudio);
            osc.stop(nowAudio + exportTotal + 0.2);
          });
        }
      }

      // 4. Record animated canvas + real mixed audio stream
      const videoStream = canvas.captureStream(30);
      const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
      if (dest) tracks.push(...dest.stream.getAudioTracks());
      const combined = new MediaStream(tracks);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
          ? 'video/webm;codecs=vp8,opus'
          : 'video/webm';

      const recorder = new MediaRecorder(combined, { mimeType });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      const donePromise = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
      });

      recorder.start(250);
      const recStart = performance.now();
      await new Promise<void>((resolve) => {
        const step = (now: number) => {
          const simElapsed = (now - recStart) / 1000;
          if (simElapsed >= exportTotal) {
            drawFrameAt(exportTotal, exportRanges.length - 1, exportRanges, story, exportTotal);
            setExportProgress(100);
            resolve();
            return;
          }
          let sIdx = 0;
          for (let i = exportRanges.length - 1; i >= 0; i--) {
            if (simElapsed >= exportRanges[i].start) {
              sIdx = i;
              break;
            }
          }
          drawFrameAt(simElapsed, sIdx, exportRanges, story, exportTotal);
          setExportProgress(20 + Math.min(79, Math.round((simElapsed / exportTotal) * 79)));
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });

      recorder.stop();
      await donePromise;

      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${story.id}-${aspect === '9:16' ? 'vertical' : 'wide'}.webm`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);

      setExportDone(true);
      drawFrameAt(elapsedRef.current, activeSceneRef.current);
      window.setTimeout(() => setExportDone(false), 3000);
    } catch {
      setExportError(t.videos.exportError);
    } finally {
      if (exportCtx && exportCtx.state !== 'closed') {
        void exportCtx.close().catch(() => {});
      }
      setExporting(false);
      setExportStatus('');
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Persistent unlocked audio element for reliable cross-browser / iframe narration */}
      <audio ref={ttsAudioRef} preload="auto" playsInline className="hidden" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs text-[#046A50] dark:text-[#C9A227] font-semibold">
            {seriesFilter === 'heavenly'
              ? lang === 'ar'
                ? 'دروس العقيدة الإسلامية · مشكاة'
                : lang === 'fr'
                  ? 'Leçons de croyance islamique · MISHKAT'
                  : 'Islamic Creed Lessons · MISHKAT'
              : t.videos.kicker}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 [text-wrap:balance]">
            {seriesFilter === 'heavenly'
              ? lang === 'ar'
                ? 'الكُتُبُ السَّمَاوِيَّةُ — فيديوهات بالصوت والصورة'
                : lang === 'fr'
                  ? 'Les Livres Célestes — Vidéos illustrées'
                  : 'The Heavenly Books — Narrated Videos'
              : seriesFilter === 'all'
                ? lang === 'ar'
                  ? 'الفيديوهات التعليمية والمؤثرة بالصوت والصورة'
                  : lang === 'fr'
                    ? 'Vidéos éducatives & Hadiths narrés'
                    : 'Educational & Hadith Narrated Videos'
                : t.videos.title}
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-300 max-w-2xl">
            {lang === 'ar'
              ? 'جميع الدروس والأحاديث معروضة بالصوت الدافئ والمشاهد المصوّرة المتحركة، مع إمكانية التحميل بالصوت والصورة ومشاركتها.'
              : lang === 'fr'
                ? 'Toutes les leçons et hadiths sont présentés en vidéo animée avec narration vocale et téléchargement complet.'
                : 'Every lesson and hadith is presented as an animated illustrated video with warm voice narration and full video download.'}
          </p>
        </div>

        {/* Aspect Ratio Toggle */}
        <div className="inline-flex items-center gap-1 p-1 bg-stone-200/70 dark:bg-stone-800 rounded-xl self-start md:self-auto">
          <button
            type="button"
            disabled={exporting}
            onClick={() => setAspect('16:9')}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              aspect === '16:9'
                ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>{t.videos.wideBtn}</span>
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={() => setAspect('9:16')}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              aspect === '9:16'
                ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>{t.videos.verticalBtn}</span>
          </button>
        </div>
      </div>

      {/* Series Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            {
              id: 'all',
              label:
                lang === 'ar'
                  ? `الكل (${heavenlyVideos.length + hadithVideos.length})`
                  : lang === 'fr'
                    ? `Tous (${heavenlyVideos.length + hadithVideos.length})`
                    : `All (${heavenlyVideos.length + hadithVideos.length})`,
              icon: <Sparkles className="w-4 h-4" />,
            },
            {
              id: 'heavenly',
              label:
                lang === 'ar'
                  ? `الكتب السماوية (${heavenlyVideos.length})`
                  : lang === 'fr'
                    ? `Livres célestes (${heavenlyVideos.length})`
                    : `Heavenly Books (${heavenlyVideos.length})`,
              icon: <BookOpen className="w-4 h-4" />,
            },
            {
              id: 'hadith',
              label:
                lang === 'ar'
                  ? `الأحاديث المؤثرة (${hadithVideos.length})`
                  : lang === 'fr'
                    ? `Hadiths (${hadithVideos.length})`
                    : `Hadiths (${hadithVideos.length})`,
              icon: <HeartHandshake className="w-4 h-4" />,
            },
          ] as const
        ).map((tab) => {
          const active = seriesFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              disabled={exporting}
              onClick={() => handleChangeSeries(tab.id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 border transition-colors ${
                active
                  ? 'bg-[#046A50] text-white border-[#C9A227] shadow-xs'
                  : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-[#C9A227]/60'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Theater Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Video Player Column */}
        <div className="lg:col-span-8 space-y-4">
          <div
            ref={containerRef}
            className="bg-[#031A13] border border-[#C9A227]/45 rounded-2xl overflow-hidden flex flex-col items-center justify-center relative shadow-lg"
          >
            <div
              className={`w-full flex items-center justify-center bg-[#031A13] ${
                aspect === '9:16' ? 'py-4' : ''
              }`}
            >
              <canvas
                ref={canvasRef}
                onClick={exporting ? undefined : handleTogglePlay}
                className={`cursor-pointer block ${
                  aspect === '16:9'
                    ? 'w-full aspect-video'
                    : 'h-[480px] sm:h-[540px] w-auto aspect-[9/16] rounded-xl'
                }`}
              />
            </div>

            {!isPlaying && !exporting && elapsedSec < 0.2 && (
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={t.videos.playAria}
                className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/35 transition-colors"
              >
                <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#046A50]/95 hover:bg-[#035440] border-2 border-[#E6C76B] text-white flex items-center justify-center shadow-xl transition-transform hover:scale-105">
                  <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ms-1" />
                </span>
              </button>
            )}

            {exporting && (
              <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center gap-3 text-white p-6 text-center">
                <div className="text-sm font-bold text-[#F3D77A]">
                  {exportStatus || t.videos.exportingTitle}
                </div>
                <div className="w-56 h-2 rounded-full bg-white/20 overflow-hidden">
                  <div
                    className="h-full bg-[#C9A227] transition-all duration-150"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
                <div className="text-xs font-mono tabular-nums">{exportProgress}%</div>
              </div>
            )}
          </div>

          {/* Player Controls Bar */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 sm:p-5 space-y-4">
            {/* Timeline Scrubber */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-stone-400 w-10">
                  {formatSec(Math.min(elapsedSec, totalDuration))}
                </span>
                <input
                  type="range"
                  min={0}
                  max={totalDuration}
                  step={0.1}
                  value={Math.min(elapsedSec, totalDuration)}
                  disabled={exporting}
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  aria-label={t.videos.timelineAria}
                  className="flex-1 accent-[#046A50] cursor-pointer"
                />
                <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-stone-400 w-10 text-end">
                  {formatSec(totalDuration)}
                </span>
              </div>

              {/* Scene Jump Buttons with tiny visual thumbnails */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5">
                {sceneRanges.map((r, idx) => (
                  <button
                    key={r.scene.kicker + idx}
                    type="button"
                    disabled={exporting}
                    onClick={() => handleSeek(r.start + 0.05)}
                    className={`min-h-[38px] p-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-colors border text-start ${
                      currentSceneIndex === idx
                        ? 'bg-[#046A50] text-white border-[#C9A227]'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-transparent hover:border-[#C9A227]/40'
                    }`}
                  >
                    <img
                      src={r.visual.imageUrl}
                      alt=""
                      className="w-7 h-7 rounded-md object-cover shrink-0"
                    />
                    <span className="truncate">
                      {formatNumber(idx + 1)}. {r.scene.kicker}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Transport & Audio Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100 dark:border-stone-800">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleTogglePlay}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#046A50] hover:bg-[#035440] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? t.common.pause : t.common.play}</span>
                </button>

                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleRestart}
                  aria-label={t.videos.restartAria}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  disabled={exporting}
                  onClick={() =>
                    handleSelectStory((selectedIndex - 1 + stories.length) % stories.length)
                  }
                  aria-label={t.videos.prevVideoAria}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  {isRtl ? <SkipForward className="w-4 h-4" /> : <SkipBack className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleSelectStory((selectedIndex + 1) % stories.length)}
                  aria-label={t.videos.nextVideoAria}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  {isRtl ? <SkipBack className="w-4 h-4" /> : <SkipForward className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleNarration}
                  title={t.videos.narrationTitle}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    narrationOn
                      ? 'border-[#046A50] text-[#046A50] dark:text-[#E7CA67] bg-[#046A50]/10 dark:bg-[#C9A227]/15'
                      : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {narrationOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                  <span>
                    {narrationLoading
                      ? t.videos.narrationLoading
                      : narrationOn
                        ? t.videos.narrationOn
                        : t.videos.narrationOff}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setAmbientOn((v) => !v)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    ambientOn
                      ? 'border-[#046A50] text-[#046A50] dark:text-[#E7CA67] bg-[#046A50]/10 dark:bg-[#C9A227]/15'
                      : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {ambientOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span>{t.videos.ambientBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAutoAdvancePlaylist((v) => !v)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    autoAdvancePlaylist
                      ? 'border-[#C9A227] text-[#046A50] dark:text-[#F3D77A] bg-[#C9A227]/10'
                      : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400'
                  }`}
                >
                  <ListVideo className="w-4 h-4" />
                  <span>
                    {lang === 'ar' ? 'تلقائي' : lang === 'fr' ? 'Auto' : 'Auto'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => void handleDownloadVideo()}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#C9A227]/60 bg-[#046A50]/5 hover:bg-[#046A50]/15 text-[#046A50] dark:text-[#F3D77A] text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  {exportDone ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                      <span>{t.videos.downloadDone}</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>{t.videos.downloadBtn}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label={t.videos.fullscreenAria}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {narrationNotice && (
              <p className="text-xs text-amber-700 dark:text-amber-400">{narrationNotice}</p>
            )}
            {exportError && (
              <p className="text-xs text-red-600 dark:text-red-400">{exportError}</p>
            )}
          </div>

          {/* Active Story Details & Action Bridge */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                {story.title}
              </h2>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                {story.narrator} · {story.source}
              </div>
            </div>
            <button
              type="button"
              onClick={onApplyHadith}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>{t.videos.learnPrayersBtn}</span>
            </button>
          </div>
        </div>

        {/* Visual Playlist Sidebar with real artwork thumbnails */}
        <aside className="lg:col-span-4 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl overflow-hidden divide-y divide-stone-100 dark:divide-stone-800">
          <div className="p-4 sm:p-5 flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
              {formatTemplate(t.videos.playlistTitle, { count: formatNumber(stories.length) })}
            </h2>
            <span className="text-xs text-stone-500 dark:text-stone-400">
              {seriesFilter === 'hadith'
                ? t.videos.chooseHadith
                : lang === 'ar'
                  ? 'اختر فيديو'
                  : lang === 'fr'
                    ? 'Choisir une vidéo'
                    : 'Choose a video'}
            </span>
          </div>

          <div className="max-h-[680px] overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800">
            {stories.map((item, idx) => {
              const active = idx === selectedIndex;
              const poster = getVideoPosterUrl(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={exporting}
                  onClick={() => {
                    unlockAudioElement(ttsAudioRef.current);
                    unlockBrowserSpeech();
                    stopRadioStream();
                    if (active) {
                      handleTogglePlay();
                    } else {
                      handleSelectStory(idx, true);
                    }
                  }}
                  className={`w-full p-3.5 text-start flex items-center gap-3 transition-colors ${
                    active
                      ? 'bg-[#046A50]/10 dark:bg-[#046A50]/25'
                      : 'hover:bg-stone-50 dark:hover:bg-stone-800/40'
                  }`}
                >
                  <div className="relative w-20 h-14 rounded-xl shrink-0 overflow-hidden border border-[#C9A227]/40 bg-[#04241B]">
                    <img
                      src={poster}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <span
                      className={`absolute inset-0 flex items-center justify-center transition-colors ${
                        active ? 'bg-[#046A50]/55' : 'bg-black/35'
                      }`}
                    >
                      {active && isPlaying ? (
                        <Pause className="w-4 h-4 text-[#F3D77A] fill-current" />
                      ) : (
                        <Play className="w-4 h-4 text-white fill-current ms-0.5" />
                      )}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className={`text-xs sm:text-sm font-bold truncate ${
                          active
                            ? 'text-[#046A50] dark:text-[#F3D77A]'
                            : 'text-stone-900 dark:text-stone-100'
                        }`}
                      >
                        {item.title}
                      </h3>
                      <span className="text-[11px] font-mono tabular-nums text-stone-500 dark:text-stone-400 shrink-0">
                        {item.durationLabel}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 dark:text-stone-400 line-clamp-1">
                      {item.subtitle}
                    </p>
                    <div className="text-[10px] font-semibold text-[#046A50]/85 dark:text-[#C9A227] truncate">
                      {item.source}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
