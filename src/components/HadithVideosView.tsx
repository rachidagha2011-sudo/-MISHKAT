import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Download,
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
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getHeavenlyBooksVideos } from '../data/heavenlyBooksVideos';
import { stopRadioStream } from '../data/radioStations';
import { HadithVideoStory } from '../data/silatVerses';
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

export const HadithVideosView: React.FC<HadithVideosViewProps> = ({ onApplyHadith }) => {
  const { lang, isRtl, t, formatNumber } = useLanguage();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [aspect, setAspect] = useState<'16:9' | '9:16'>('16:9');
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [ambientOn, setAmbientOn] = useState(true);
  const [narrationOn, setNarrationOn] = useState(false);
  const [narrationLoading, setNarrationLoading] = useState(false);
  const [narrationNotice, setNarrationNotice] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportDone, setExportDone] = useState(false);
  const [exportError, setExportError] = useState('');

  const stories = useMemo(() => getHeavenlyBooksVideos(lang), [lang]);
  const story: HadithVideoStory = stories[selectedIndex] || stories[0];

  const { totalDuration, sceneRanges } = useMemo(() => {
    let acc = 0;
    const ranges = story.scenes.map((scene) => {
      const start = acc;
      const end = acc + scene.durationSec;
      acc = end;
      return { start, end, scene };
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
  const activeSpeakTokenRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(false);
  const narrationOnRef = useRef<boolean>(narrationOn);
  const ambientOnRef = useRef<boolean>(ambientOn);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);

  isPlayingRef.current = isPlaying;
  narrationOnRef.current = narrationOn;
  ambientOnRef.current = ambientOn;

  const getSceneSpeechText = useCallback((s: HadithVideoStory, sceneIdx: number) => {
    const sc = s.scenes[sceneIdx];
    if (!sc) return '';
    return sc.isHadithCore ? `${sc.kicker}: ${sc.headline}` : `${sc.headline}. ${sc.subline}`;
  }, []);

  const stopSpeech = useCallback(() => {
    activeSpeakTokenRef.current += 1;
    setNarrationLoading(false);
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
  }, []);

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
      const targetGain = narrationOnRef.current ? 0.025 : 0.055;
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

  const speakScene = useCallback(
    (sceneIdx: number, force = false) => {
      if (!force && !narrationOnRef.current) return;
      const text = getSceneSpeechText(story, sceneIdx);
      if (!text) return;

      stopSpeech();
      const token = ++activeSpeakTokenRef.current;
      setNarrationNotice('');

      const startAudioUrl = (blobUrl: string) => {
        if (activeSpeakTokenRef.current !== token || !isPlayingRef.current) return;
        setNarrationLoading(false);
        const el = ttsAudioRef.current;
        if (!el) {
          speakBrowserFallback(text, lang);
          return;
        }
        try {
          el.src = blobUrl;
          el.volume = 1;
          el.onerror = () => {
            if (activeSpeakTokenRef.current !== token || !isPlayingRef.current) return;
            const ok = speakBrowserFallback(text, lang);
            if (ok) setNarrationNotice(t.videos.narrationFallbackNotice);
          };
          const p = el.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              if (activeSpeakTokenRef.current !== token || !isPlayingRef.current) return;
              const ok = speakBrowserFallback(text, lang);
              if (ok) setNarrationNotice(t.videos.narrationFallbackNotice);
            });
          }
        } catch {
          // ignore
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
        timeoutMs: 14000,
      }).then((blobUrl) => {
        if (activeSpeakTokenRef.current !== token || !isPlayingRef.current) return;
        if (blobUrl) {
          startAudioUrl(blobUrl);
        } else {
          setNarrationLoading(false);
          const ok = speakBrowserFallback(text, lang);
          if (ok) setNarrationNotice(t.videos.narrationFallbackNotice);
        }
      });
    },
    [getSceneSpeechText, lang, stopSpeech, story, t.videos.narrationFallbackNotice]
  );

  // Clean emerald-and-gold Islamic gradient video frame
  const drawFrameAt = useCallback(
    (timeSec: number, targetSceneIdx: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      const isPortrait = aspect === '9:16';

      const idx = Math.min(sceneRanges.length - 1, Math.max(0, targetSceneIdx));
      const activeRange = sceneRanges[idx];
      const sceneDur = Math.max(1, activeRange.scene.durationSec);
      const localT = Math.max(0, Math.min(sceneDur, timeSec - activeRange.start));

      // Background emerald gradient
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, story.palette.bgTop);
      bgGrad.addColorStop(1, story.palette.bgBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Soft warm radial glow
      const glow = ctx.createRadialGradient(
        w * 0.5,
        h * 0.38,
        w * 0.05,
        w * 0.5,
        h * 0.45,
        Math.max(w, h) * 0.65
      );
      glow.addColorStop(0, 'rgba(201, 162, 39, 0.16)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Subtle drifting golden particles
      ctx.save();
      for (let i = 0; i < 24; i++) {
        const px = ((i * 173 + Math.sin(timeSec * 0.4 + i) * 38) % w + w) % w;
        const py = ((i * 113 - timeSec * (12 + (i % 4) * 4)) % h + h) % h;
        const r = 1.4 + (i % 3) * 1.1;
        const a = 0.18 + 0.25 * Math.sin(timeSec * 1.8 + i);
        ctx.fillStyle = `rgba(243, 215, 122, ${Math.max(0.08, a)})`;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Gold hairline border
      const pad = isPortrait ? 24 : 28;
      ctx.strokeStyle = 'rgba(217, 182, 91, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

      const uiFont = isRtl ? '"Cairo", system-ui, sans-serif' : '"Inter", "Cairo", system-ui, sans-serif';
      const coreFont = isRtl ? '"Amiri", Georgia, serif' : 'Georgia, serif';

      // Top header
      ctx.save();
      ctx.direction = isRtl ? 'rtl' : 'ltr';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#F3D77A';
      ctx.font = `700 ${isPortrait ? 20 : 18}px ${uiFont}`;
      ctx.textAlign = isRtl ? 'right' : 'left';
      ctx.fillText(
        `${story.title}  ·  ${idx + 1}/${sceneRanges.length}`,
        isRtl ? w - pad - 22 : pad + 22,
        pad + 30
      );

      ctx.fillStyle = 'rgba(243, 215, 122, 0.85)';
      ctx.font = `600 ${isPortrait ? 18 : 16}px ${uiFont}`;
      ctx.textAlign = isRtl ? 'left' : 'right';
      ctx.fillText(t.brand.name, isRtl ? pad + 22 : w - pad - 22, pad + 30);
      ctx.restore();

      // Center scene text
      const fadeIn = easeOutCubic(Math.min(1, localT / 0.65));
      const slideOffset = (1 - fadeIn) * 14;
      const textMaxW = w * 0.78;
      const centerX = w / 2;

      ctx.save();
      ctx.globalAlpha = fadeIn;
      ctx.direction = isRtl ? 'rtl' : 'ltr';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const kickerSize = isPortrait ? 22 : 20;
      ctx.font = `700 ${kickerSize}px ${uiFont}`;
      ctx.fillStyle = '#F3D77A';
      ctx.fillText(activeRange.scene.kicker, centerX, h * 0.34 + slideOffset);

      const headlineSize = activeRange.scene.isHadithCore
        ? isRtl ? (isPortrait ? 40 : 38) : (isPortrait ? 32 : 30)
        : isRtl ? (isPortrait ? 36 : 34) : (isPortrait ? 30 : 28);
      ctx.font = activeRange.scene.isHadithCore
        ? `700 ${headlineSize}px ${coreFont}`
        : `700 ${headlineSize}px ${uiFont}`;
      const headLines = wrapLines(ctx, activeRange.scene.headline, textMaxW, 4);
      const lineH = headlineSize * 1.5;
      const blockH = headLines.length * lineH;
      const headStartY = h * 0.49 - blockH / 2 + lineH / 2 + slideOffset;

      ctx.fillStyle = '#FFFFFF';
      headLines.forEach((line, i) => {
        ctx.fillText(line, centerX, headStartY + i * lineH);
      });

      const divY = headStartY + blockH - lineH / 2 + 34;
      const halfW = 90 * fadeIn;
      ctx.strokeStyle = 'rgba(243, 215, 122, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(centerX - halfW, divY);
      ctx.lineTo(centerX + halfW, divY);
      ctx.stroke();

      ctx.font = `500 ${isPortrait ? 22 : 20}px ${uiFont}`;
      ctx.fillStyle = 'rgba(240, 248, 244, 0.88)';
      const subLines = wrapLines(ctx, activeRange.scene.subline, textMaxW, 2);
      subLines.forEach((line, i) => {
        ctx.fillText(line, centerX, divY + 34 + i * 30);
      });
      ctx.restore();

      // Bottom progress bar
      const barX = pad + 18;
      const barW = w - (pad + 18) * 2;
      const barY = h - pad - 14;
      const ratio = Math.min(1, Math.max(0, timeSec / Math.max(1, totalDuration)));
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(barX, barY, barW, 4);
      ctx.fillStyle = '#E6C255';
      ctx.fillRect(barX, barY, barW * ratio, 4);
    },
    [aspect, isRtl, sceneRanges, story, t.brand.name, totalDuration]
  );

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
  }, [aspect, drawFrameAt]);

  useEffect(() => {
    elapsedRef.current = 0;
    activeSceneRef.current = 0;
    setElapsedSec(0);
    drawFrameAt(0, 0);
  }, [story.id, drawFrameAt]);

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

    if (narrationOnRef.current) {
      speakScene(activeSceneRef.current);
    }

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastFrameTimeRef.current) / 1000);
      lastFrameTimeRef.current = now;

      const nextElapsed = elapsedRef.current + dt;
      if (nextElapsed >= totalDuration) {
        elapsedRef.current = totalDuration;
        setElapsedSec(totalDuration);
        drawFrameAt(totalDuration, sceneRanges.length - 1);
        setIsPlaying(false);
        return;
      }

      let sIdx = 0;
      for (let i = sceneRanges.length - 1; i >= 0; i--) {
        if (nextElapsed >= sceneRanges[i].start) {
          sIdx = i;
          break;
        }
      }

      if (sIdx !== activeSceneRef.current) {
        activeSceneRef.current = sIdx;
        if (narrationOnRef.current) {
          speakScene(sIdx);
        }
      }

      elapsedRef.current = nextElapsed;
      setElapsedSec(nextElapsed);
      drawFrameAt(nextElapsed, sIdx);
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

  useEffect(() => {
    if (!isPlaying) return;
    if (ambientOn) startAmbientAudio();
    else stopAmbientAudio();
  }, [ambientOn, isPlaying, startAmbientAudio, stopAmbientAudio]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      stopAmbientAudio();
      stopSpeech();
    };
  }, [stopAmbientAudio, stopSpeech]);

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
    if (isPlaying) {
      speakScene(activeSceneRef.current, true);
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
    if (isPlaying && narrationOnRef.current) {
      speakScene(0);
    } else if (!isPlaying) {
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
      speakScene(targetIdx);
    }
  };

  const handleSelectStory = (idx: number) => {
    if (exporting) return;
    stopSpeech();
    setSelectedIndex(idx);
    activeSceneRef.current = 0;
    elapsedRef.current = 0;
    setElapsedSec(0);
    setExportError('');
    setExportDone(false);
    setIsPlaying(false);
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
    setIsPlaying(false);
    stopSpeech();
    stopAmbientAudio();

    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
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
          if (simElapsed >= totalDuration) {
            drawFrameAt(totalDuration, sceneRanges.length - 1);
            setExportProgress(100);
            resolve();
            return;
          }
          let sIdx = 0;
          for (let i = sceneRanges.length - 1; i >= 0; i--) {
            if (simElapsed >= sceneRanges[i].start) {
              sIdx = i;
              break;
            }
          }
          drawFrameAt(simElapsed, sIdx);
          setExportProgress(Math.min(99, Math.round((simElapsed / totalDuration) * 100)));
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
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <audio ref={ttsAudioRef} preload="auto" playsInline className="hidden" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs text-[#046A50] dark:text-[#C9A227] font-semibold">
            {t.videos.kicker}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 [text-wrap:balance]">
            {t.videos.title}
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-300 max-w-2xl">
            {t.videos.subtitle}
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

      {/* Main Theater Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Video Player Column */}
        <div className="lg:col-span-8 space-y-4">
          <div
            ref={containerRef}
            className="bg-[#031A13] border border-[#C9A227]/40 rounded-2xl overflow-hidden flex flex-col items-center justify-center relative shadow-lg"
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
                className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition-colors"
              >
                <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#046A50]/95 hover:bg-[#035440] border-2 border-[#E6C76B] text-white flex items-center justify-center shadow-xl transition-transform hover:scale-105">
                  <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ms-1" />
                </span>
              </button>
            )}

            {exporting && (
              <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center gap-3 text-white p-6 text-center">
                <div className="text-sm font-bold text-[#F3D77A]">{t.videos.exportingTitle}</div>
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

              {/* Simple Text Scene Jump Buttons */}
              <div className="flex flex-wrap gap-1.5">
                {sceneRanges.map((r, idx) => (
                  <button
                    key={r.scene.kicker + idx}
                    type="button"
                    disabled={exporting}
                    onClick={() => handleSeek(r.start + 0.05)}
                    className={`min-h-[34px] px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors border ${
                      currentSceneIndex === idx
                        ? 'bg-[#046A50] text-white border-[#C9A227]'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-transparent hover:border-[#C9A227]/40'
                    }`}
                  >
                    {formatNumber(idx + 1)}. {r.scene.kicker}
                  </button>
                ))}
              </div>
            </div>

            {/* Transport & Actions */}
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

          {/* Active Story Details */}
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
              <BookOpen className="w-4 h-4" />
              <span>{t.videos.learnPrayersBtn}</span>
            </button>
          </div>
        </div>

        {/* Simple Playlist Sidebar */}
        <aside className="lg:col-span-4 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl overflow-hidden divide-y divide-stone-100 dark:divide-stone-800">
          <div className="p-4 sm:p-5 flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
              {formatTemplate(t.videos.playlistTitle, { count: formatNumber(stories.length) })}
            </h2>
            <span className="text-xs text-stone-500 dark:text-stone-400">
              {t.videos.chooseHadith}
            </span>
          </div>

          <div className="max-h-[640px] overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800">
            {stories.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={exporting}
                  onClick={() => handleSelectStory(idx)}
                  className={`w-full p-4 text-start flex items-center gap-3 transition-colors ${
                    active
                      ? 'bg-[#046A50]/10 dark:bg-[#046A50]/25'
                      : 'hover:bg-stone-50 dark:hover:bg-stone-800/40'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center text-xs font-bold border ${
                      active
                        ? 'bg-[#046A50] text-[#F3D77A] border-[#C9A227]'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                    }`}
                  >
                    {active && isPlaying ? (
                      <Pause className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      formatNumber(idx + 1)
                    )}
                  </span>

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
