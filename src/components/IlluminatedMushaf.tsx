import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { formatTemplate } from '../i18n/translations';
import { IlluminatedIslamicFrame } from './IlluminatedIslamicFrame';

export interface MushafAyah {
  number: number;
  numberInSurah: number;
  text: string;
  tafsir?: string;
  translationEn?: string;
  translationFr?: string;
}

interface IlluminatedMushafProps {
  surahNumber: number;
  surahName: string;
  revelationType?: 'Meccan' | 'Medinan';
  totalAyahs?: number;
  ayahs: MushafAyah[];
  activeAyahNumber: number | null;
  selectedAyahNumber: number | null;
  isPlaying: boolean;
  onSelectAyah: (ayah: MushafAyah) => void;
}

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicIndic(num: number): string {
  return String(num)
    .split('')
    .map((d) => ARABIC_INDIC_DIGITS[Number(d)] ?? d)
    .join('');
}

export function cleanFirstAyahBasmalah(
  text: string,
  surahNumber: number,
  numberInSurah: number
): string {
  if (numberInSurah !== 1 || surahNumber === 1 || surahNumber === 9) {
    return text;
  }
  const basmalahVariants = [
    'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    'بِسْمِ اللهِ الرَّحْمنِ الرَّحِيمِ',
  ];
  let cleaned = text.trim();
  for (const variant of basmalahVariants) {
    if (cleaned.startsWith(variant)) {
      cleaned = cleaned.slice(variant.length).trim();
      break;
    }
  }
  return cleaned || text;
}

export const IlluminatedMushaf: React.FC<IlluminatedMushafProps> = ({
  surahNumber,
  surahName,
  revelationType,
  totalAyahs,
  ayahs,
  activeAyahNumber,
  selectedAyahNumber,
  isPlaying,
  onSelectAyah,
}) => {
  const { lang, t, formatNumber } = useLanguage();
  const showBasmalahBanner = surahNumber !== 9;

  return (
    <IlluminatedIslamicFrame
      dir="rtl"
      bannerText={
        showBasmalahBanner ? 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ' : surahName
      }
      subBanner={
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="flex items-center justify-center gap-3 text-xs text-[#6B3E0C] font-semibold"
        >
          <span>{surahName}</span>
          <span aria-hidden="true">·</span>
          <span>{revelationType === 'Meccan' ? t.quran.meccan : t.quran.medinan}</span>
          {typeof totalAyahs === 'number' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {formatNumber(totalAyahs)} {t.quran.ayahUnit}
              </span>
            </>
          )}
        </div>
      }
      footerSeal={
        <span dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          {formatTemplate(t.quran.mushafFooterSeal, { surah: surahName })}
        </span>
      }
    >
      {/* Ruled Parchment Lines + Continuous Centered Mushaf Text */}
      <div
        className="relative py-2 px-1 sm:px-3"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0px, transparent 58px, rgba(180, 132, 62, 0.28) 59px, rgba(180, 132, 62, 0.28) 60px)',
        }}
      >
        <p
          dir="rtl"
          className="font-quran text-[24px] sm:text-[30px] leading-[60px] text-center font-bold text-[#1A140B] [word-spacing:4px]"
        >
          {ayahs.map((ayah) => {
            const displayText = cleanFirstAyahBasmalah(
              ayah.text,
              surahNumber,
              ayah.numberInSurah
            );
            const isActive = isPlaying && activeAyahNumber === ayah.number;
            const isSelected = selectedAyahNumber === ayah.number;

            return (
              <React.Fragment key={ayah.number}>
                <span
                  role="button"
                  tabIndex={0}
                  data-ayah-number={ayah.number}
                  onClick={() => onSelectAyah(ayah)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectAyah(ayah);
                    }
                  }}
                  className={`cursor-pointer rounded-lg px-1 transition-colors ${
                    isActive
                      ? 'bg-emerald-700/15 text-emerald-950 underline decoration-emerald-700/60 underline-offset-8'
                      : isSelected
                        ? 'bg-amber-500/20 text-[#1A140B]'
                        : 'hover:bg-amber-500/10'
                  }`}
                  title={`${t.quran.ayahLabel} ${ayah.numberInSurah}`}
                >
                  {displayText}
                </span>{' '}
                <button
                  type="button"
                  onClick={() => onSelectAyah(ayah)}
                  aria-label={`${t.quran.ayahLabel} ${ayah.numberInSurah}`}
                  className={`inline-flex items-center justify-center align-middle mx-1 w-8 h-8 rounded-full border-2 text-sm font-sans font-bold tabular-nums transition-transform hover:scale-105 ${
                    isActive
                      ? 'bg-emerald-800 border-emerald-900 text-amber-200'
                      : isSelected
                        ? 'bg-amber-200 border-[#B45309] text-[#6B3E0C]'
                        : 'bg-[#FFFDF5] border-[#B45309]/85 text-[#6B3E0C]'
                  }`}
                >
                  {lang === 'ar' ? toArabicIndic(ayah.numberInSurah) : ayah.numberInSurah}
                </button>{' '}
              </React.Fragment>
            );
          })}
        </p>
      </div>
    </IlluminatedIslamicFrame>
  );
};
