import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BookOpen, ChevronLeft, Pause, Play } from 'lucide-react';

interface HeritagePhrase {
  text: string;
  source: string;
}

const HERITAGE_PHRASES: HeritagePhrase[] = [
  {
    text: '«مَنْ أَحَبَّ أَنْ يُبْسَطَ لَهُ فِي رِزْقِهِ وَيُنْسَأَ لَهُ فِي أَثَرِهِ فَلْيَصِلْ رَحِمَهُ»',
    source: 'حديث نبوي شريف · متفق عليه',
  },
  {
    text: '﴿وَالَّذِينَ يَصِلُونَ مَا أَمَرَ اللَّهُ بِهِ أَن يُوصَلَ وَيَخْشَوْنَ رَبَّهُمْ﴾',
    source: 'سورة الرعد · الآية ٢١',
  },
  {
    text: '«الرَّحِمُ مُعَلَّقَةٌ بِالْعَرْشِ تَقُولُ مَنْ وَصَلَنِي وَصَلَهُ اللَّهُ وَمَنْ قَطَعَنِي قَطَعَهُ اللَّهُ»',
    source: 'حديث نبوي شريف · رواه مسلم',
  },
  {
    text: '«أَيُّهَا النَّاسُ أَفْشُوا السَّلَامَ، وَأَطْعِمُوا الطَّعَامَ، وَصِلُوا الْأَرْحَامَ»',
    source: 'حديث نبوي شريف · رواه الترمذي',
  },
];

interface HeritageHeroPanelProps {
  onOpenQuran?: () => void;
}

export const HeritageHeroPanel: React.FC<HeritageHeroPanelProps> = ({ onOpenQuran }) => {
  const prefersReducedMotion = useReducedMotion();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [motionPaused, setMotionPaused] = useState(false);

  const current = HERITAGE_PHRASES[phraseIndex];
  const shouldAnimate = !prefersReducedMotion && !motionPaused;

  const handleNextPhrase = () => {
    setPhraseIndex((prev) => (prev + 1) % HERITAGE_PHRASES.length);
  };

  return (
    <div
      className="lg:col-span-5 relative min-h-[300px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-amber-500/40 dark:border-amber-400/30 shadow-sm flex flex-col justify-between p-5 sm:p-6 select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #135A3D 0%, #0A3826 52%, #052016 100%)',
      }}
    >
      {/* Andalusian & Moroccan Zellige Geometric Background SVG */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="andalusian-zellige-hero"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M32 4 L40 24 L60 32 L40 40 L32 60 L24 40 L4 32 L24 24 Z"
              fill="none"
              stroke="#E7C266"
              strokeWidth="0.9"
            />
            <rect
              x="16"
              y="16"
              width="32"
              height="32"
              fill="none"
              stroke="#D4AF37"
              strokeWidth="0.7"
              transform="rotate(45 32 32)"
            />
            <circle cx="32" cy="32" r="5" fill="none" stroke="#F6E199" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#andalusian-zellige-hero)" />
      </svg>

      {/* Ornate Double Golden Frame & Moroccan Horseshoe Arch */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 340"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <linearGradient id="gold-trim-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FCE79C" />
            <stop offset="45%" stopColor="#D7A93E" />
            <stop offset="100%" stopColor="#9A6D17" />
          </linearGradient>
        </defs>

        {/* Outer & Inner Double Gold Borders */}
        <rect
          x="10"
          y="10"
          width="400"
          height="320"
          rx="14"
          fill="none"
          stroke="url(#gold-trim-grad)"
          strokeWidth="1.6"
          opacity="0.85"
        />
        <rect
          x="16"
          y="16"
          width="388"
          height="308"
          rx="10"
          fill="none"
          stroke="url(#gold-trim-grad)"
          strokeWidth="0.75"
          strokeDasharray="4 3"
          opacity="0.65"
        />

        {/* Moroccan Lobed Horseshoe Arch */}
        <path
          d="M 48 310 L 48 158 Q 48 112 78 96 Q 92 64 130 58 Q 168 34 210 28 Q 252 34 290 58 Q 328 64 342 96 Q 372 112 372 158 L 372 310"
          fill="none"
          stroke="url(#gold-trim-grad)"
          strokeWidth="2"
          opacity="0.72"
        />
        <path
          d="M 56 310 L 56 162 Q 56 120 84 104 Q 98 74 134 68 Q 170 46 210 40 Q 250 46 286 68 Q 322 74 336 104 Q 364 120 364 162 L 364 310"
          fill="none"
          stroke="url(#gold-trim-grad)"
          strokeWidth="0.8"
          opacity="0.45"
        />

        {/* Corner Andalusian Rosettes */}
        {[
          [26, 26],
          [394, 26],
          [26, 314],
          [394, 314],
        ].map(([cx, cy], idx) => (
          <g key={idx} transform={`translate(${cx}, ${cy})`}>
            <circle r="8" fill="#0B3E2A" stroke="url(#gold-trim-grad)" strokeWidth="1.2" />
            <path
              d="M0 -6 L2 -2 L6 0 L2 2 L0 6 L-2 2 L-6 0 L-2 -2 Z"
              fill="#F6DF96"
              opacity="0.9"
            />
          </g>
        ))}

        {/* Hanging Moroccan Brass Lanterns */}
        {[72, 348].map((lx, idx) => (
          <g key={idx} transform={`translate(${lx}, 16)`} opacity="0.85">
            <line x1="0" y1="0" x2="0" y2="26" stroke="#E9C66B" strokeWidth="1.2" />
            <polygon points="-8,26 8,26 11,42 0,56 -11,42" fill="#E9C66B" opacity="0.22" />
            <polygon
              points="-8,26 8,26 11,42 0,56 -11,42"
              fill="none"
              stroke="url(#gold-trim-grad)"
              strokeWidth="1.2"
            />
            <circle cx="0" cy="40" r="3.5" fill="#FFF3C4" opacity="0.85" />
          </g>
        ))}
      </svg>

      {/* Top Ornamental Title */}
      <div className="relative z-10 flex items-center justify-center pt-1">
        <div className="inline-flex items-center gap-2 px-4 py-1 text-[11px] font-bold tracking-wide text-amber-200/90">
          <span className="w-6 h-px bg-amber-300/60" aria-hidden="true" />
          <span>أثرٌ نبوي في صلة الرحم</span>
          <span className="w-6 h-px bg-amber-300/60" aria-hidden="true" />
        </div>
      </div>

      {/* Central Large Golden Calligraphy Floating in All Directions */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-4 overflow-hidden">
        <motion.div
          animate={
            shouldAnimate
              ? {
                  x: [0, 14, 10, -14, -10, 12, -8, 0],
                  y: [0, -12, 10, 12, -10, 7, -9, 0],
                  rotate: [0, 0.65, -0.45, 0.55, -0.65, 0.35, -0.35, 0],
                  scale: [1, 1.025, 0.99, 1.02, 1, 1.015, 0.995, 1],
                }
              : { x: 0, y: 0, rotate: 0, scale: 1 }
          }
          transition={
            shouldAnimate
              ? {
                  duration: 18,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
              : { duration: 0.2 }
          }
          className="text-center max-w-md space-y-3 will-change-transform"
        >
          <p
            className="font-quran text-2xl sm:text-[28px] xl:text-[30px] font-bold leading-[1.85] bg-gradient-to-b from-[#FFF5CC] via-[#E8BE5B] to-[#C28822] bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(232,190,91,0.38)] [text-wrap:balance]"
          >
            {current.text}
          </p>
          <div className="text-xs font-medium text-[#EFE2BA]/85">
            {current.source}
          </div>
        </motion.div>
      </div>

      {/* Bottom Quiet Controls */}
      <div className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-amber-400/20">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleNextPhrase}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-950/85 border border-amber-400/35 text-amber-100 text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap"
          >
            <span>أثر آخر</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={() => setMotionPaused((p) => !p)}
              aria-label={motionPaused ? 'تشغيل الحركة' : 'إيقاف الحركة'}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-emerald-950/60 hover:bg-emerald-950/85 border border-amber-400/35 text-amber-100 transition-colors"
            >
              {motionPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {onOpenQuran && (
          <button
            type="button"
            onClick={onOpenQuran}
            className="min-h-[38px] px-3 py-1.5 rounded-xl text-amber-200 hover:text-amber-100 hover:bg-emerald-950/60 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>المصحف المذهب</span>
          </button>
        )}
      </div>
    </div>
  );
};
