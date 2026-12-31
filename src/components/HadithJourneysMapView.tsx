import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  MapPin,
  Moon,
  Pause,
  Play,
  Sun,
} from 'lucide-react';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import {
  HADITH_IMAM_JOURNEYS,
  ImamId,
  JOURNEY_CITIES,
  MAP_COUNTRY_LABELS,
} from '../data/hadithJourneysData';
import { useLanguage } from '../i18n/LanguageContext';

const SVG_W = 860;
const SVG_H = 560;
const MIN_LNG = 24;
const MAX_LNG = 74;
const MIN_LAT = 11.5;
const MAX_LAT = 46.5;

function project(lat: number, lng: number): [number, number] {
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * SVG_W;
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * SVG_H;
  return [x, y];
}

function geoRingToPath(ring: number[][]): string {
  if (ring.length === 0) return '';
  const parts: string[] = [];
  for (let i = 0; i < ring.length; i++) {
    const [lng, lat] = ring[i];
    const [x, y] = project(lat, lng);
    parts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  parts.push('Z');
  return parts.join('');
}

function buildCurvedSegment(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  curveFactor: number
): { d: string; mx: number; my: number; angle: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const offset = Math.min(48, len * 0.24) * curveFactor;
  const cx = (x1 + x2) / 2 + nx * offset;
  const cy = (y1 + y2) / 2 + ny * offset;
  const d = `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
  // Point at t = 0.52 along quadratic Bezier for directional arrow
  const t = 0.52;
  const mx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
  const my = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
  const tx = 2 * (1 - t) * (cx - x1) + 2 * t * (x2 - cx);
  const ty = 2 * (1 - t) * (cy - y1) + 2 * t * (y2 - cy);
  const angle = (Math.atan2(ty, tx) * 180) / Math.PI;
  return { d, mx, my, angle };
}

type MapMode = ImamId | 'all';

export const HadithJourneysMapView: React.FC = () => {
  const { lang, isRtl, formatNumber } = useLanguage();
  const [selectedMode, setSelectedMode] = useState<MapMode>('bukhari');
  const [activeStopIdx, setActiveStopIdx] = useState<number>(18); // Default to Khartank 19 for Bukhari like reference
  const [lightAtlas, setLightAtlas] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [exporting, setExporting] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const listItemRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  const activeJourney = useMemo(
    () =>
      selectedMode === 'all'
        ? HADITH_IMAM_JOURNEYS[0]
        : HADITH_IMAM_JOURNEYS.find((j) => j.id === selectedMode) || HADITH_IMAM_JOURNEYS[0],
    [selectedMode]
  );

  const safeStopIdx = Math.min(activeStopIdx, activeJourney.stops.length - 1);
  const activeStop = activeJourney.stops[safeStopIdx] || activeJourney.stops[0];
  const activeCity = JOURNEY_CITIES[activeStop.cityId];

  // Auto-advance playback across stops
  useEffect(() => {
    if (!autoPlay || selectedMode === 'all') return;
    const timer = window.setInterval(() => {
      setActiveStopIdx((prev) => (prev + 1) % activeJourney.stops.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [autoPlay, selectedMode, activeJourney.stops.length]);

  useEffect(() => {
    if (selectedMode === 'all') return;
    const btn = listItemRefs.current[activeStop.order];
    btn?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [activeStop.order, selectedMode]);

  // Convert TopoJSON countries once
  const countryPaths = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    const geo = feature(topo, topo.objects.countries);
    const paths: string[] = [];
    for (const f of geo.features) {
      if (!f.geometry) continue;
      if (f.geometry.type === 'Polygon') {
        const outer = f.geometry.coordinates[0] as number[][];
        if (outer.some(([lng, lat]) => lng >= MIN_LNG - 8 && lng <= MAX_LNG + 8 && lat >= MIN_LAT - 8 && lat <= MAX_LAT + 8)) {
          paths.push(geoRingToPath(outer));
        }
      } else if (f.geometry.type === 'MultiPolygon') {
        for (const poly of f.geometry.coordinates) {
          const outer = poly[0] as number[][];
          if (outer.some(([lng, lat]) => lng >= MIN_LNG - 8 && lng <= MAX_LNG + 8 && lat >= MIN_LAT - 8 && lat <= MAX_LAT + 8)) {
            paths.push(geoRingToPath(outer));
          }
        }
      }
    }
    return paths;
  }, []);

  // Group single-imam stops sharing a city so labels never overlap
  const groupedCityNodes = useMemo(() => {
    const map = new Map<
      string,
      { cityId: string; x: number; y: number; orders: number[]; hasActive: boolean }
    >();
    activeJourney.stops.forEach((stop, idx) => {
      const city = JOURNEY_CITIES[stop.cityId];
      if (!city) return;
      const [x, y] = project(city.lat, city.lng);
      const existing = map.get(city.id);
      if (existing) {
        existing.orders.push(stop.order);
        if (idx === safeStopIdx) existing.hasActive = true;
      } else {
        map.set(city.id, {
          cityId: city.id,
          x,
          y,
          orders: [stop.order],
          hasActive: idx === safeStopIdx,
        });
      }
    });
    return Array.from(map.values());
  }, [activeJourney, safeStopIdx]);

  // All-six mode visit count per city
  const sharedCityCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const j of HADITH_IMAM_JOURNEYS) {
      const seen = new Set(j.stops.map((s) => s.cityId));
      for (const cid of seen) {
        counts.set(cid, (counts.get(cid) || 0) + 1);
      }
    }
    return counts;
  }, []);

  const handleSelectMode = (mode: MapMode) => {
    setAutoPlay(false);
    setSelectedMode(mode);
    if (mode === 'bukhari') {
      setActiveStopIdx(18);
    } else {
      setActiveStopIdx(0);
    }
  };

  const handleSaveImage = async () => {
    if (!svgRef.current || exporting) return;
    setExporting(true);
    try {
      const clone = svgRef.current.cloneNode(true) as SVGSVGElement;
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      const serialized = new XMLSerializer().serializeToString(clone);
      const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('SVG load failed'));
        img.src = url;
      });
      const canvas = document.createElement('canvas');
      canvas.width = SVG_W * 2;
      canvas.height = SVG_H * 2;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = lightAtlas ? '#D9E8EE' : '#0E2438';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `hadith-journeys-${selectedMode}.png`;
        a.click();
      }
      URL.revokeObjectURL(url);
    } catch {
      // ignore export errors silently
    } finally {
      setExporting(false);
    }
  };

  const seaFill = lightAtlas ? '#CFE3EE' : '#0D2236';
  const landFill = lightAtlas ? '#F3EFE4' : '#24415A';
  const borderStroke = lightAtlas ? '#B5C2C7' : '#3C5C76';
  const countryTextFill = lightAtlas ? '#5C6F7A' : '#B7C8D6';

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0B2336] via-[#0F3147] to-[#063A32] border border-[#C9A227]/45 p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <div className="text-xs font-bold text-[#F3D77A]">
            {lang === 'ar'
              ? 'مدارات الحديث · خريطة تفاعلية موثّقة'
              : lang === 'fr'
                ? 'Atlas des Hadiths · Carte interactive'
                : 'Hadith Orbits · Interactive Scholarly Atlas'}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold">
            {lang === 'ar'
              ? 'رحلات أئمة الحديث الستة'
              : lang === 'fr'
                ? 'Voyages des Six Imams du Hadith'
                : 'Journeys of the Six Imams of Hadith'}
          </h2>
          <p className="text-xs text-sky-100/80">
            {lang === 'ar'
              ? 'البخاري · مسلم · أبو داود · الترمذي · النسائي · ابن ماجه — من خراسان وما وراء النهر إلى العراق والحجاز والشام ومصر.'
              : lang === 'fr'
                ? 'Al-Bukhari, Muslim, Abou Dawoud, At-Tirmidhi, An-Nasa’i et Ibn Majah à travers le monde islamique.'
                : 'Al-Bukhari, Muslim, Abu Dawud, Al-Tirmidhi, Al-Nasa’i, and Ibn Majah across the classical Islamic world.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLightAtlas((v) => !v)}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap transition-colors"
        >
          {lightAtlas ? <Moon className="w-4 h-4 text-[#F3D77A]" /> : <Sun className="w-4 h-4 text-[#F3D77A]" />}
          <span>
            {lightAtlas
              ? lang === 'ar'
                ? 'داكن'
                : lang === 'fr'
                  ? 'Sombre'
                  : 'Dark'
              : lang === 'ar'
                ? 'فاتح'
                : lang === 'fr'
                  ? 'Clair'
                  : 'Light'}
          </span>
        </button>
      </div>

      {/* Main Split Workspace (Sidebar + Map) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Map Column */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          <div className="relative rounded-2xl overflow-hidden border border-[#C9A227]/40 shadow-lg bg-[#0D2236]">
            {/* Top Controls Overlay */}
            <div className="absolute top-3 start-3 end-3 z-10 flex items-start justify-between gap-2 pointer-events-none">
              {/* Save Image Button */}
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleSaveImage()}
                className="pointer-events-auto min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0D2236]/85 hover:bg-[#14334F] text-white border border-white/25 text-xs font-bold inline-flex items-center gap-1.5 backdrop-blur-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#F3D77A]" />
                <span>
                  {lang === 'ar' ? 'احفظ صورة' : lang === 'fr' ? 'Enregistrer' : 'Save image'}
                </span>
              </button>

              {/* Route Legend */}
              <div className="pointer-events-auto rounded-xl bg-[#0B1D2E]/90 border border-white/20 px-3 py-2 text-[11px] text-white space-y-1 backdrop-blur-xs">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-0.5 bg-[#E5BC32] inline-block" />
                  <span>
                    {lang === 'ar'
                      ? 'ترتيب يدل عليه النص'
                      : lang === 'fr'
                        ? 'Ordre attesté'
                        : 'Text-supported order'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-6 border-t-2 border-dashed border-[#E5BC32] inline-block" />
                  <span>
                    {lang === 'ar'
                      ? 'ترتيب محتمل'
                      : lang === 'fr'
                        ? 'Ordre probable'
                        : 'Probable order'}
                  </span>
                </div>
              </div>
            </div>

            {/* SVG Geographic Atlas */}
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="w-full h-auto block select-none"
              role="img"
              aria-label={
                lang === 'ar' ? 'خريطة رحلات أئمة الحديث' : 'Map of Hadith Imams journeys'
              }
            >
              <rect width={SVG_W} height={SVG_H} fill={seaFill} />

              {/* Real World Landmasses & Country Borders */}
              <g>
                {countryPaths.map((d, i) => (
                  <path
                    key={i}
                    d={d}
                    fill={landFill}
                    stroke={borderStroke}
                    strokeWidth="0.9"
                    strokeLinejoin="round"
                  />
                ))}
              </g>

              {/* Subtle Country Labels */}
              <g>
                {MAP_COUNTRY_LABELS.map((c) => {
                  const [x, y] = project(c.lat, c.lng);
                  return (
                    <text
                      key={c.id}
                      x={x}
                      y={y}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="600"
                      fill={countryTextFill}
                      opacity={0.78}
                    >
                      {c.name[lang]}
                    </text>
                  );
                })}
              </g>

              {/* Route Paths */}
              {selectedMode === 'all' ? (
                <g>
                  {HADITH_IMAM_JOURNEYS.map((j, jIdx) =>
                    j.stops.slice(0, -1).map((stop, idx) => {
                      const next = j.stops[idx + 1];
                      const c1 = JOURNEY_CITIES[stop.cityId];
                      const c2 = JOURNEY_CITIES[next.cityId];
                      if (!c1 || !c2 || c1.id === c2.id) return null;
                      const [x1, y1] = project(c1.lat, c1.lng);
                      const [x2, y2] = project(c2.lat, c2.lng);
                      const seg = buildCurvedSegment(x1, y1, x2, y2, (jIdx % 2 === 0 ? 1 : -1) * (0.55 + jIdx * 0.12));
                      return (
                        <path
                          key={`${j.id}-${idx}`}
                          d={seg.d}
                          fill="none"
                          stroke={j.routeColor}
                          strokeWidth="2.1"
                          strokeOpacity="0.72"
                          strokeDasharray={next.certainty === 'probable' ? '5 4' : undefined}
                        />
                      );
                    })
                  )}
                </g>
              ) : (
                <g>
                  {activeJourney.stops.slice(0, -1).map((stop, idx) => {
                    const next = activeJourney.stops[idx + 1];
                    const c1 = JOURNEY_CITIES[stop.cityId];
                    const c2 = JOURNEY_CITIES[next.cityId];
                    if (!c1 || !c2 || c1.id === c2.id) return null;
                    const [x1, y1] = project(c1.lat, c1.lng);
                    const [x2, y2] = project(c2.lat, c2.lng);
                    const seg = buildCurvedSegment(x1, y1, x2, y2, idx % 2 === 0 ? 0.75 : -0.75);
                    return (
                      <g key={`${activeJourney.id}-leg-${idx}`}>
                        <path
                          d={seg.d}
                          fill="none"
                          stroke={activeJourney.routeColor}
                          strokeWidth="2.4"
                          strokeOpacity="0.92"
                          strokeDasharray={next.certainty === 'probable' ? '6 5' : undefined}
                        />
                        <polygon
                          points="-5,-3.5 5,0 -5,3.5"
                          fill={activeJourney.routeColor}
                          transform={`translate(${seg.mx.toFixed(1)}, ${seg.my.toFixed(1)}) rotate(${seg.angle.toFixed(1)})`}
                        />
                      </g>
                    );
                  })}
                </g>
              )}

              {/* City Markers & Crisp Callout Pills */}
              {selectedMode === 'all' ? (
                <g>
                  {Array.from(sharedCityCounts.entries()).map(([cid, count]) => {
                    const city = JOURNEY_CITIES[cid];
                    if (!city) return null;
                    const [x, y] = project(city.lat, city.lng);
                    return (
                      <g key={cid} transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
                        <circle
                          r={4 + count * 1.4}
                          fill="#E5BC32"
                          fillOpacity="0.28"
                          stroke="#E5BC32"
                          strokeWidth="1.5"
                        />
                        <circle r={3.5} fill="#FFF2B2" />
                        <text
                          y={-10}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight="700"
                          fill={lightAtlas ? '#142B3E' : '#FFFFFF'}
                        >
                          {city.name[lang]} ({formatNumber(count)})
                        </text>
                      </g>
                    );
                  })}
                </g>
              ) : (
                <g>
                  {groupedCityNodes.map((node) => {
                    const city = JOURNEY_CITIES[node.cityId];
                    if (!city) return null;
                    const labelOrders = node.orders.map((n) => formatNumber(n)).join('، ');
                    const titleText = `${city.name[lang]} ${labelOrders}`;
                    const boxW = Math.max(76, titleText.length * 6.4 + 14);
                    // Nudge close Central Asian / Levant labels gently to minimize overlap
                    const dy =
                      node.cityId === 'bukhara'
                        ? -34
                        : node.cityId === 'merv'
                          ? -30
                          : node.cityId === 'nishapur'
                            ? 26
                            : node.cityId === 'makkah'
                              ? 26
                              : node.cityId === 'madinah'
                                ? -28
                                : node.cityId === 'basra'
                                  ? 24
                                  : node.cityId === 'kufa'
                                    ? 24
                                    : node.cityId === 'ashkelon'
                                      ? -24
                                      : node.cityId === 'khartank'
                                        ? -34
                                        : -26;
                    const dx =
                      node.cityId === 'khartank'
                        ? 14
                        : node.cityId === 'egypt'
                          ? -26
                          : node.cityId === 'ashkelon'
                            ? -14
                            : 0;

                    return (
                      <g
                        key={node.cityId}
                        className="cursor-pointer"
                        onClick={() => {
                          const targetIdx = activeJourney.stops.findIndex(
                            (s) => s.cityId === node.cityId
                          );
                          if (targetIdx >= 0) {
                            setAutoPlay(false);
                            setActiveStopIdx(targetIdx);
                          }
                        }}
                      >
                        {node.hasActive && (
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r="13"
                            fill="none"
                            stroke="#F6DD86"
                            strokeWidth="2.5"
                            opacity="0.85"
                          />
                        )}
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={node.hasActive ? 6.5 : 4.2}
                          fill={node.hasActive ? '#FFFFFF' : '#E5BC32'}
                          stroke={node.hasActive ? '#E5BC32' : '#0B1D2E'}
                          strokeWidth="2"
                        />

                        <g transform={`translate(${(node.x + dx).toFixed(1)}, ${(node.y + dy).toFixed(1)})`}>
                          <rect
                            x={-boxW / 2}
                            y={-18}
                            width={boxW}
                            height={30}
                            rx={6}
                            fill={node.hasActive ? '#F3D166' : '#0E2030'}
                            fillOpacity={node.hasActive ? 1 : 0.9}
                            stroke={node.hasActive ? '#FFFFFF' : '#52738F'}
                            strokeWidth={node.hasActive ? 1.5 : 0.8}
                          />
                          <text
                            x="0"
                            y="-5"
                            textAnchor="middle"
                            fontSize="9.8"
                            fontWeight="800"
                            fill={node.hasActive ? '#0B1D2E' : '#FFFFFF'}
                          >
                            {titleText}
                          </text>
                          <text
                            x="0"
                            y="7"
                            textAnchor="middle"
                            fontSize="8"
                            fontWeight="600"
                            fill={node.hasActive ? '#22364A' : '#B7C8D6'}
                          >
                            {city.modernCountry[lang]}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </g>
              )}
            </svg>

            {/* Route Playback Controls (Single Imam Mode) */}
            {selectedMode !== 'all' && (
              <div className="px-4 py-2.5 bg-[#091827] border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-white text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setActiveStopIdx((p) => (p - 1 + activeJourney.stops.length) % activeJourney.stops.length);
                    }}
                    className="min-h-[34px] min-w-[34px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
                    aria-label="Previous stop"
                  >
                    <PrevIcon className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoPlay((v) => !v)}
                    className="min-h-[34px] px-3 rounded-lg bg-[#E5BC32] hover:bg-[#d6ad25] text-[#052319] font-bold inline-flex items-center gap-1.5"
                  >
                    {autoPlay ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                    <span>
                      {autoPlay
                        ? lang === 'ar' ? 'إيقاف' : 'Pause'
                        : lang === 'ar' ? 'تشغيل المسار' : 'Animate route'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setActiveStopIdx((p) => (p + 1) % activeJourney.stops.length);
                    }}
                    className="min-h-[34px] min-w-[34px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
                    aria-label="Next stop"
                  >
                    <NextIcon className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-[11px] text-sky-100/85 tabular-nums">
                  {formatNumber(safeStopIdx + 1)} / {formatNumber(activeJourney.stops.length)} ·{' '}
                  <strong className="text-[#F3D77A]">{activeCity?.name[lang]}</strong>
                </div>
              </div>
            )}
          </div>

          {/* All Six Color Legend when viewing All Six */}
          {selectedMode === 'all' && (
            <div className="flex flex-wrap gap-2 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
              {HADITH_IMAM_JOURNEYS.map((j) => (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => handleSelectMode(j.id)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 hover:border-[#C9A227] text-xs font-bold text-stone-800 dark:text-stone-100"
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: j.routeColor }}
                  />
                  <span>{j.shortName[lang]}</span>
                  <span className="text-[10px] font-normal text-stone-500">({j.lifespan})</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar: Imam Picker + Active Stop Card + Scrollable Stops List */}
        <aside className="lg:col-span-4 rounded-2xl bg-[#0D2134] text-white border border-[#C9A227]/35 overflow-hidden flex flex-col max-h-[680px]">
          {/* 6 Imams Picker + All Six */}
          <div className="p-4 border-b border-white/10 space-y-2.5">
            <div className="grid grid-cols-3 gap-1.5">
              {HADITH_IMAM_JOURNEYS.map((imam) => {
                const active = selectedMode === imam.id;
                return (
                  <button
                    key={imam.id}
                    type="button"
                    onClick={() => handleSelectMode(imam.id)}
                    className={`min-h-[38px] px-2 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      active
                        ? 'bg-[#F3D166] text-[#0B1D2E] border-[#FBE393]'
                        : 'bg-[#122B43] hover:bg-[#193A59] text-white border-white/15'
                    }`}
                  >
                    {imam.shortName[lang]}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => handleSelectMode('all')}
              className={`w-full min-h-[38px] rounded-xl text-xs font-bold border transition-colors ${
                selectedMode === 'all'
                  ? 'bg-[#E5BC32] text-[#0B1D2E] border-[#FBE393]'
                  : 'bg-[#122B43] hover:bg-[#193A59] text-white border-white/15'
              }`}
            >
              {lang === 'ar'
                ? 'الستة معاً'
                : lang === 'fr'
                  ? 'Les six ensemble'
                  : 'All six together'}
            </button>
          </div>

          {/* Summary Header */}
          <div className="p-4 border-b border-white/10 space-y-1">
            <h3 className="text-sm sm:text-base font-extrabold text-[#F3D77A]">
              {selectedMode === 'all'
                ? lang === 'ar'
                  ? 'رحلات أئمة الكتب الستة مجتمعة'
                  : lang === 'fr'
                    ? 'Les six itinéraires réunis'
                    : 'All six journeys combined'
                : activeJourney.fullName[lang]}
            </h3>
            <p className="text-[11px] text-sky-100/80 leading-relaxed">
              {selectedMode === 'all'
                ? lang === 'ar'
                  ? 'حجم الدائرة يعبّر عن عدد الأئمة الستة الذين مرّوا بالمدينة. اختر أي إمام لعرض مساره الكامل.'
                  : 'Marker size indicates how many of the six Imams visited each city.'
                : `${activeJourney.lifespan} · ${activeJourney.summary[lang]}`}
            </p>
          </div>

          {/* Active Stop Detail Box */}
          {selectedMode !== 'all' && activeCity && (
            <div className="p-4 border-b border-white/10 space-y-2.5 bg-[#0A1A29]">
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-base font-extrabold text-white leading-snug">
                  {formatNumber(activeStop.order)}. {activeStop.title[lang]}
                </h4>
                {activeStop.dateLabel && (
                  <span className="text-[11px] font-semibold text-[#F3D77A] whitespace-nowrap shrink-0">
                    {activeStop.dateLabel[lang]}
                  </span>
                )}
              </div>

              <div className="rounded-xl bg-[#13324D] border border-sky-400/25 p-3 text-xs leading-relaxed">
                <div className="font-bold text-[#6EE7B7] mb-0.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'ar'
                      ? 'أين هي اليوم؟'
                      : lang === 'fr'
                        ? 'Où se trouve-t-elle ?'
                        : 'Where is it today?'}
                  </span>
                </div>
                <p className="text-sky-50/95">{activeCity.whereToday[lang]}</p>
              </div>

              <p className="text-xs text-sky-100/90 leading-relaxed">{activeStop.note[lang]}</p>
              <div className="text-[11px] text-[#F3D77A]/85 underline underline-offset-4">
                {activeStop.source[lang]}
              </div>
            </div>
          )}

          {/* Synchronized Stops List */}
          <div className="flex-1 overflow-y-auto divide-y divide-white/10">
            {selectedMode === 'all'
              ? HADITH_IMAM_JOURNEYS.map((j) => (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => handleSelectMode(j.id)}
                    className="w-full px-4 py-3 text-start hover:bg-white/5 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: j.routeColor }}
                      />
                      <span className="text-xs font-bold truncate">{j.fullName[lang]}</span>
                    </div>
                    <span className="text-[11px] text-sky-200/75 tabular-nums shrink-0">
                      {formatNumber(j.stops.length)}{' '}
                      {lang === 'ar' ? 'محطة' : 'stops'}
                    </span>
                  </button>
                ))
              : activeJourney.stops.map((stop, idx) => {
                  const city = JOURNEY_CITIES[stop.cityId];
                  const active = idx === safeStopIdx;
                  return (
                    <button
                      key={`${stop.order}-${stop.cityId}`}
                      ref={(el) => {
                        listItemRefs.current[stop.order] = el;
                      }}
                      type="button"
                      onClick={() => {
                        setAutoPlay(false);
                        setActiveStopIdx(idx);
                      }}
                      className={`w-full px-4 py-2.5 text-start flex items-center justify-between gap-2.5 transition-colors ${
                        active ? 'bg-[#E5BC32]/20' : 'hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                            active
                              ? 'bg-[#F3D166] text-[#0B1D2E]'
                              : 'bg-[#173652] text-sky-100'
                          }`}
                        >
                          {formatNumber(stop.order)}
                        </span>
                        <span
                          className={`text-xs truncate ${
                            active ? 'font-extrabold text-[#F3D77A]' : 'font-medium text-white'
                          }`}
                        >
                          {stop.title[lang]}
                        </span>
                      </div>
                      <span className="text-[10px] text-sky-200/75 shrink-0">
                        {city?.modernCountry[lang]}
                      </span>
                    </button>
                  );
                })}
          </div>
        </aside>
      </div>
    </div>
  );
};
