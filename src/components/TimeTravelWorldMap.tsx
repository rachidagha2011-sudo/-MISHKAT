import React, { useMemo, useState } from 'react';
import { Box, Globe2, MapPin, Moon, Sun } from 'lucide-react';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { Scene3DPreset, TimeMapSite, TimeRealm } from '../data/timeJourneyData';
import { useLanguage } from '../i18n/LanguageContext';

const SVG_W = 1000;
const SVG_H = 500;
const MIN_LAT = -58;
const MAX_LAT = 82;

function projectWorld(lat: number, lng: number): [number, number] {
  const x = ((lng + 180) / 360) * SVG_W;
  const clampedLat = Math.max(MIN_LAT, Math.min(MAX_LAT, lat));
  const y = ((MAX_LAT - clampedLat) / (MAX_LAT - MIN_LAT)) * SVG_H;
  return [x, y];
}

function ringToSvgPath(ring: number[][]): string {
  if (ring.length === 0) return '';
  const parts: string[] = [];
  let prevLng: number | null = null;
  for (let i = 0; i < ring.length; i++) {
    const [lng, lat] = ring[i];
    const [x, y] = projectWorld(lat, lng);
    // Avoid horizontal wrap-around streaks across the antimeridian
    const jumped = prevLng !== null && Math.abs(lng - prevLng) > 180;
    parts.push(`${i === 0 || jumped ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    prevLng = lng;
  }
  parts.push('Z');
  return parts.join('');
}

function buildArcPath(lat1: number, lng1: number, lat2: number, lng2: number): string {
  const [x1, y1] = projectWorld(lat1, lng1);
  const [x2, y2] = projectWorld(lat2, lng2);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - Math.min(44, Math.hypot(x2 - x1, y2 - y1) * 0.22);
  return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

const KNOWLEDGE_ROUTE_PAIRS: [string, string][] = [
  ['fez-qarawiyyin', 'cordoba'],
  ['fez-qarawiyyin', 'timbuktu'],
  ['fez-qarawiyyin', 'giza'],
  ['giza', 'al-quds'],
  ['giza', 'makkah'],
  ['al-quds', 'istanbul'],
  ['al-quds', 'baghdad'],
  ['baghdad', 'samarkand'],
  ['samarkand', 'agra-taj'],
];

interface TimeTravelWorldMapProps {
  sites: TimeMapSite[];
  realmFilter: 'all' | TimeRealm;
  onChangeRealmFilter: (next: 'all' | TimeRealm) => void;
  selectedSiteId: string;
  onSelectSiteId: (id: string) => void;
  onOpenSceneForRealm: (preset: Scene3DPreset) => void;
}

export const TimeTravelWorldMap: React.FC<TimeTravelWorldMapProps> = ({
  sites,
  realmFilter,
  onChangeRealmFilter,
  selectedSiteId,
  onSelectSiteId,
  onOpenSceneForRealm,
}) => {
  const { lang, formatNumber } = useLanguage();
  const [lightAtlas, setLightAtlas] = useState(false);

  const countryPaths = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    const geo = feature(topo, topo.objects.countries);
    const paths: string[] = [];
    for (const f of geo.features) {
      if (!f.geometry) continue;
      if (f.geometry.type === 'Polygon') {
        for (const ring of f.geometry.coordinates) {
          paths.push(ringToSvgPath(ring));
        }
      } else if (f.geometry.type === 'MultiPolygon') {
        for (const poly of f.geometry.coordinates) {
          for (const ring of poly) {
            paths.push(ringToSvgPath(ring));
          }
        }
      }
    }
    return paths;
  }, []);

  const visibleSites = useMemo(
    () => (realmFilter === 'all' ? sites : sites.filter((s) => s.era === realmFilter)),
    [sites, realmFilter]
  );

  const activeSite = useMemo(
    () => visibleSites.find((s) => s.id === selectedSiteId) || visibleSites[0] || sites[0],
    [visibleSites, selectedSiteId, sites]
  );

  const routeArcs = useMemo(() => {
    if (realmFilter !== 'all' && realmFilter !== 'past') return [];
    const byId = new Map(sites.map((s) => [s.id, s]));
    return KNOWLEDGE_ROUTE_PAIRS.map(([a, b]) => {
      const s1 = byId.get(a);
      const s2 = byId.get(b);
      if (!s1 || !s2) return null;
      return { key: `${a}-${b}`, d: buildArcPath(s1.lat, s1.lng, s2.lat, s2.lng) };
    }).filter((v): v is { key: string; d: string } => v !== null);
  }, [sites, realmFilter]);

  const pinColor = (era: TimeRealm, selected: boolean) => {
    if (selected) return '#F3D77A';
    if (era === 'past') return '#C9A227';
    if (era === 'present') return '#34D399';
    return '#38BDF8';
  };

  const presetForSite = (site: TimeMapSite): Scene3DPreset => {
    if (site.era === 'present') return 'present';
    if (site.era === 'future') return 'future';
    if (site.id === 'giza') return 'ancient';
    return 'islamic';
  };

  return (
    <section className="space-y-4">
      {/* Filters & Atlas Theme Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', ar: 'جميع المواقع', fr: 'Tous les sites', en: 'All Sites' },
              { id: 'past', ar: 'الماضي والحضارات', fr: 'Passé', en: 'Past' },
              { id: 'present', ar: 'الحاضر والعالم', fr: 'Présent', en: 'Present' },
              { id: 'future', ar: 'المستقبل', fr: 'Futur', en: 'Future' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onChangeRealmFilter(f.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                realmFilter === f.id
                  ? 'bg-[#046A50] text-white border-[#C9A227]'
                  : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-[#C9A227]/60'
              }`}
            >
              {f[lang]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setLightAtlas((v) => !v)}
          className="min-h-[38px] px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs font-semibold text-stone-700 dark:text-stone-200 inline-flex items-center gap-1.5 hover:border-[#C9A227]"
        >
          {lightAtlas ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          <span>
            {lightAtlas
              ? lang === 'ar' ? 'أطلس داكن' : lang === 'fr' ? 'Atlas sombre' : 'Dark Atlas'
              : lang === 'ar' ? 'أطلس فاتح' : lang === 'fr' ? 'Atlas clair' : 'Light Atlas'}
          </span>
        </button>
      </div>

      {/* Map + Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div
          className={`lg:col-span-8 rounded-2xl border p-3 sm:p-4 overflow-hidden flex flex-col justify-between gap-3 ${
            lightAtlas
              ? 'bg-[#EAE3D2] border-[#C9A227]/60'
              : 'bg-[#04241B] border-[#C9A227]/45'
          }`}
        >
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            role="img"
            aria-label={lang === 'ar' ? 'الخرائط التاريخية التفاعلية' : 'Interactive Historical World Map'}
            className={`w-full h-auto block rounded-xl ${lightAtlas ? 'bg-[#D7E6EA]' : 'bg-[#062E25]'}`}
          >
            {/* Graticule grid */}
            {[-30, 0, 30, 60].map((lat) => {
              const [, y] = projectWorld(lat, 0);
              return (
                <line
                  key={`lat-${lat}`}
                  x1={0}
                  y1={y}
                  x2={SVG_W}
                  y2={y}
                  stroke={lightAtlas ? 'rgba(4,106,80,0.12)' : 'rgba(201,162,39,0.14)'}
                  strokeDasharray={lat === 0 ? '6 4' : undefined}
                  strokeWidth={lat === 0 ? 1.2 : 0.8}
                />
              );
            })}
            {[-120, -60, 0, 60, 120].map((lng) => {
              const [x] = projectWorld(0, lng);
              return (
                <line
                  key={`lng-${lng}`}
                  x1={x}
                  y1={0}
                  x2={x}
                  y2={SVG_H}
                  stroke={lightAtlas ? 'rgba(4,106,80,0.10)' : 'rgba(201,162,39,0.12)'}
                  strokeWidth={0.8}
                />
              );
            })}

            {/* Real Offline TopoJSON World Geography */}
            <g
              fill={lightAtlas ? '#C9B993' : '#0E5542'}
              stroke={lightAtlas ? '#8D7C57' : 'rgba(201,162,39,0.38)'}
              strokeWidth={0.65}
            >
              {countryPaths.map((d, idx) => (
                <path key={idx} d={d} />
              ))}
            </g>

            {/* Historic knowledge trade routes */}
            {routeArcs.map((arc) => (
              <path
                key={arc.key}
                d={arc.d}
                fill="none"
                stroke={lightAtlas ? '#046A50' : '#F3D77A'}
                strokeWidth={1.35}
                strokeDasharray="4 4"
                opacity={0.55}
              />
            ))}

            {/* Site Markers */}
            {visibleSites.map((site) => {
              const [x, y] = projectWorld(site.lat, site.lng);
              const selected = site.id === activeSite.id;
              return (
                <g
                  key={site.id}
                  onClick={() => onSelectSiteId(site.id)}
                  className="cursor-pointer"
                >
                  {selected && (
                    <circle
                      cx={x}
                      cy={y}
                      r={16}
                      fill={lightAtlas ? 'rgba(4,106,80,0.22)' : 'rgba(243,215,122,0.28)'}
                      stroke={lightAtlas ? '#046A50' : '#F3D77A'}
                      strokeWidth={1.4}
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={selected ? 7.5 : 5.5}
                    fill={pinColor(site.era, selected)}
                    stroke={lightAtlas ? '#1C1917' : '#04241B'}
                    strokeWidth={1.8}
                  />
                  {selected && (
                    <g pointerEvents="none">
                      <rect
                        x={Math.max(8, Math.min(SVG_W - 148, x - 70))}
                        y={y > 46 ? y - 34 : y + 14}
                        width={140}
                        height={22}
                        rx={6}
                        fill={lightAtlas ? '#04241B' : '#FEF08A'}
                      />
                      <text
                        x={Math.max(78, Math.min(SVG_W - 78, x))}
                        y={y > 46 ? y - 19 : y + 29}
                        textAnchor="middle"
                        fontSize={10.5}
                        fontWeight={700}
                        fill={lightAtlas ? '#FEF08A' : '#04241B'}
                      >
                        {site.country[lang]} · {site.yearLabel[lang]}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Compact Legend */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold px-1 ${
              lightAtlas ? 'text-stone-700' : 'text-emerald-100/85'
            }`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C9A227]" />
                {lang === 'ar' ? 'معالم الماضي' : lang === 'fr' ? 'Passé' : 'Past'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]" />
                {lang === 'ar' ? 'مدن الحاضر' : lang === 'fr' ? 'Présent' : 'Present'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" />
                {lang === 'ar' ? 'رؤية المستقبل' : lang === 'fr' ? 'Futur' : 'Future'}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 opacity-80">
              <Globe2 className="w-3.5 h-3.5" />
              {formatNumber(visibleSites.length)}{' '}
              {lang === 'ar' ? 'موقع تاريخي' : lang === 'fr' ? 'sites' : 'sites'}
            </span>
          </div>
        </div>

        {/* Active Site Info Card */}
        <aside className="lg:col-span-4 bg-white dark:bg-stone-900 border border-[#C9A227]/45 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046A50] dark:text-[#F3D77A]">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>
                {activeSite.country[lang]} · {activeSite.yearLabel[lang]}
              </span>
            </div>
            <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100">
              {activeSite.name[lang]}
            </h3>
            <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              {activeSite.description[lang]}
            </p>
            <div className="p-3.5 rounded-xl bg-[#046A50]/10 dark:bg-[#046A50]/25 border border-[#C9A227]/35 text-xs font-medium text-stone-800 dark:text-stone-200 leading-relaxed">
              {activeSite.fact[lang]}
            </div>
            <button
              type="button"
              onClick={() => onOpenSceneForRealm(presetForSite(activeSite))}
              className="w-full min-h-[42px] px-4 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Box className="w-4 h-4" />
              <span>
                {lang === 'ar'
                  ? 'افتح المشهد ثلاثي الأبعاد'
                  : lang === 'fr'
                    ? 'Ouvrir en scène 3D'
                    : 'Open Matching 3D Scene'}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-stone-100 dark:border-stone-800">
            {visibleSites.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectSiteId(s.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                  s.id === activeSite.id
                    ? 'bg-[#046A50] text-white'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                }`}
              >
                {s.country[lang]}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
};
