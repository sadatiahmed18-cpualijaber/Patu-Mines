import React, {useEffect, useMemo, useState} from 'react';
import {Compass, Clock, List} from 'lucide-react';
import {
  calculatePrayerTimes,
  calculateQiblaInfo,
  getNextPrayer,
  NAGONGERA_COORDS,
  PrayerTimeEntry,
} from '../utils/islamicMath';

interface BumsaPrayerClockProps {
  onLaunchQibla?: () => void;
}

const DIAL_SIZE = 500;
const CX = DIAL_SIZE / 2;
const CY = DIAL_SIZE / 2;

const PRAYER_SHORT: Record<PrayerTimeEntry['name'], string> = {
  Fajr: 'Fajr',
  Sunrise: 'Shuruq',
  Dhuhr: 'Dhuhr',
  Asr: 'Asr',
  Maghrib: 'Maghrib',
  Isha: 'Isha',
};

const PRAYER_NOTES: Record<PrayerTimeEntry['name'], string> = {
  Fajr: 'Dawn Prayer',
  Sunrise: 'Sun Rise',
  Dhuhr: 'Midday Prayer',
  Asr: 'Afternoon Prayer',
  Maghrib: 'Sunset Prayer',
  Isha: 'Night Prayer',
};

function getEatComponents(date: Date): {
  hours24: number;
  hours12: number;
  minutes: number;
  seconds: number;
  totalMinutes: number;
} {
  const offsetMs = NAGONGERA_COORDS.timezoneOffsetHours * 3600 * 1000;
  const eatDate = new Date(date.getTime() + offsetMs);
  const hours24 = eatDate.getUTCHours();
  const minutes = eatDate.getUTCMinutes();
  const seconds = eatDate.getUTCSeconds();
  return {
    hours24,
    hours12: hours24 % 12,
    minutes,
    seconds,
    totalMinutes: hours24 * 60 + minutes + seconds / 60,
  };
}

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function formatCountdown(targetMinutesFromMidnight: number, currentEatMinutes: number): string {
  let diffSec = Math.round((targetMinutesFromMidnight - currentEatMinutes) * 60);
  if (diffSec <= 0) diffSec += 24 * 3600;
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export const BumsaPrayerClock: React.FC<BumsaPrayerClockProps> = ({onLaunchQibla}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [viewMode, setViewMode] = useState<'clock' | 'list'>('clock');
  const [selectedPrayer, setSelectedPrayer] = useState<PrayerTimeEntry['name'] | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const eat = getEatComponents(now);
  const dayKey = `${now.getUTCFullYear()}-${now.getUTCMonth()}-${now.getUTCDate()}`;

  const prayers = useMemo(() => calculatePrayerTimes(now), [dayKey]);
  const nextPrayerInfo = useMemo(() => getNextPrayer(prayers, now), [prayers, eat.minutes]);
  const qibla = useMemo(
    () => calculateQiblaInfo(NAGONGERA_COORDS.latitude, NAGONGERA_COORDS.longitude),
    []
  );

  const activeFocusPrayer = selectedPrayer ?? nextPrayerInfo.next.name;
  const focusEntry = prayers.find((p) => p.name === activeFocusPrayer) ?? nextPrayerInfo.next;

  // Accurate clock hand angles (degrees clockwise from 12 o'clock)
  const secondAngle = eat.seconds * 6;
  const minuteAngle = eat.minutes * 6 + eat.seconds * 0.1;
  const hourAngle = eat.hours12 * 30 + eat.minutes * 0.5 + eat.seconds / 120;

  const hhStr = String(eat.hours24).padStart(2, '0');
  const mmStr = String(eat.minutes).padStart(2, '0');
  const ssStr = String(eat.seconds).padStart(2, '0');

  const countdownStr = formatCountdown(nextPrayerInfo.next.minutesFromMidnight, eat.totalMinutes);

  // Subtle geometric 8-point star astrolabe rings (replacing spider web with Islamic horology)
  const latticePaths = useMemo(() => {
    const paths: string[] = [];
    const spokes = 16;
    const outerR = 138;
    const innerR = 32;
    for (let i = 0; i < spokes; i++) {
      const a = (i * 360) / spokes;
      const p1 = polarToCartesian(CX, CY, innerR, a);
      const p2 = polarToCartesian(CX, CY, outerR, a);
      paths.push(`M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} L ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`);
    }
    const rings = [52, 76, 102, 128];
    for (const r of rings) {
      const pts: string[] = [];
      for (let i = 0; i < 8; i++) {
        const a = i * 45;
        const p = polarToCartesian(CX, CY, r, a);
        pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
      }
      paths.push(`M ${pts.join(' L ')} Z`);
      const pts2: string[] = [];
      for (let i = 0; i < 8; i++) {
        const a = i * 45 + 22.5;
        const p = polarToCartesian(CX, CY, r * 0.92, a);
        pts2.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
      }
      paths.push(`M ${pts2.join(' L ')} Z`);
    }
    return paths;
  }, []);

  // Precomputed prayer marker positions on outer dial ring (12h face, with smart label separation)
  const prayerMarkers = useMemo(() => {
    const raw = prayers.map((p) => {
      const angle = ((p.minutesFromMidnight % 720) / 720) * 360;
      const isPm = p.minutesFromMidnight >= 720;
      const isFocused = p.name === activeFocusPrayer;
      const isNext = p.name === nextPrayerInfo.next.name;
      return {
        ...p,
        angle,
        labelAngle: angle,
        isPm,
        isFocused,
        isNext,
      };
    });

    // Separate labels cleanly when two prayers fall near the same 12h position (e.g. Sunrise & Maghrib)
    const sorted = [...raw].sort((a, b) => a.angle - b.angle);
    for (let i = 0; i < sorted.length; i++) {
      const prev = sorted[(i - 1 + sorted.length) % sorted.length];
      const curr = sorted[i];
      let gap = curr.labelAngle - prev.labelAngle;
      if (i === 0) gap += 360;
      if (gap < 22) {
        const push = (22 - gap) / 2;
        prev.labelAngle -= push;
        curr.labelAngle += push;
      }
    }

    return sorted.map((item) => ({
      ...item,
      dotPos: polarToCartesian(CX, CY, 166, item.angle),
      labelPos: polarToCartesian(CX, CY, 224, item.labelAngle),
    }));
  }, [prayers, activeFocusPrayer, nextPrayerInfo.next.name]);

  // Keep letters along a hand readable right-side up when crossing the left half of the dial
  const renderBumsaHandLetters = (
    angle: number,
    positions: number[],
    fontSize: number,
    color: string,
    letterWeight: number,
    glowFilter?: string
  ) => {
    const norm = ((angle % 360) + 360) % 360;
    const isLeftHalf = norm > 180;
    const letters = ['B', 'U', 'M', 'S', 'A'];
    // Order letters outward from hub when pointing right; keep readable order left->right when flipped
    return letters.map((ch, idx) => {
      const dist = positions[idx];
      const y = -dist;
      const rotateDeg = isLeftHalf ? 90 : -90;
      const orderedChar = isLeftHalf ? letters[letters.length - 1 - idx] : ch;
      return (
        <g key={`${ch}-${idx}`} transform={`translate(0, ${y}) rotate(${rotateDeg})`}>
          <text
            x="0"
            y={fontSize * 0.34}
            textAnchor="middle"
            fontFamily="'Fraunces', Georgia, serif"
            fontWeight={letterWeight}
            fontSize={fontSize}
            fill={color}
            filter={glowFilter}
            style={{letterSpacing: '0.02em'}}
          >
            {orderedChar}
          </text>
        </g>
      );
    });
  };

  return (
    <section className="rounded-2xl overflow-hidden border border-amber-500/25 bg-[#0A0907] text-[#F4E3BC] shadow-lg">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 sm:px-7 py-5 border-b border-amber-500/15">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F6E6C2]">
            Nagongera Campus Prayer Times
          </h2>
          <p className="text-xs text-[#C7B38A] mt-0.5 tabular-nums">
            {NAGONGERA_COORDS.label} · EAT (UTC+3) · Qibla {qibla.bearingDegrees}° {qibla.cardinal}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Interactive View Switch */}
          <div
            role="tablist"
            aria-label="Prayer times display format"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#171410] border border-amber-500/20"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'clock'}
              onClick={() => setViewMode('clock')}
              className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'clock'
                  ? 'bg-[#C8A464] text-[#0D0B08]'
                  : 'text-[#D6C39B] hover:text-[#FFF3D6]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              Clock
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'list'
                  ? 'bg-[#C8A464] text-[#0D0B08]'
                  : 'text-[#D6C39B] hover:text-[#FFF3D6]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List
            </button>
          </div>

          {onLaunchQibla && (
            <button
              type="button"
              onClick={onLaunchQibla}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-semibold text-[#E8C988] hover:text-[#FFF3D6] hover:underline whitespace-nowrap shrink-0"
            >
              <Compass className="w-3.5 h-3.5" />
              Qibla Compass
            </button>
          )}
        </div>
      </div>

      {viewMode === 'clock' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left / Main Focal Anchor: Obsidian & Gold BUMSA Horological Clock */}
          <div
            className="lg:col-span-7 relative flex flex-col items-center justify-center px-4 sm:px-8 py-8 sm:py-10 overflow-hidden"
            style={{
              background:
                'radial-gradient(circle at 50% 44%, rgba(200,154,69,0.18) 0%, rgba(72,51,18,0.16) 28%, rgba(12,10,7,0.96) 64%, #070605 100%)',
            }}
          >
            {/* Subtle top inscription matching classic horological presentation */}
            <p className="text-[11px] font-medium tracking-[0.28em] text-[#C8A464]/80 mb-2 text-center select-none">
              BUMSA · NAGONGERA CAMPUS
            </p>

            {/* Responsive SVG Dial */}
            <div className="w-full max-w-[440px] aspect-square relative flex items-center justify-center">
              <svg
                viewBox="-22 -14 544 528"
                className="w-full h-full select-none"
                role="img"
                aria-label={`Live BUMSA analog prayer clock showing ${hhStr}:${mmStr}:${ssStr} East Africa Time. Next prayer is ${nextPrayerInfo.next.name} at ${nextPrayerInfo.next.time24}.`}
              >
                <defs>
                  {/* Warm golden central spotlight glow */}
                  <radialGradient id="bumsaHubGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFF0C2" stopOpacity="0.88" />
                    <stop offset="16%" stopColor="#E3BA6A" stopOpacity="0.52" />
                    <stop offset="40%" stopColor="#A67C32" stopOpacity="0.18" />
                    <stop offset="72%" stopColor="#3B2B10" stopOpacity="0.06" />
                    <stop offset="100%" stopColor="#080705" stopOpacity="0" />
                  </radialGradient>

                  {/* Polished champagne-gold metallic gradient for the hands */}
                  <linearGradient id="bumsaGoldMetal" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#8E6826" />
                    <stop offset="42%" stopColor="#DFB766" />
                    <stop offset="78%" stopColor="#FBE6AC" />
                    <stop offset="100%" stopColor="#C89A45" />
                  </linearGradient>

                  {/* Deeper antique gold for hour hand spine */}
                  <linearGradient id="bumsaHourMetal" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#6D4E19" />
                    <stop offset="50%" stopColor="#C89A45" />
                    <stop offset="100%" stopColor="#F2D28B" />
                  </linearGradient>

                  <filter id="bumsaSoftGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="2.6" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>

                  <filter id="bumsaHandShadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#000000" floodOpacity="0.8" />
                    <feGaussianBlur stdDeviation="0.9" result="glow" />
                    <feMerge>
                      <feMergeNode in="glow" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Central radiant spotlight aura */}
                <circle cx={CX} cy={CY} r="215" fill="url(#bumsaHubGlow)" />

                {/* Outer bezel rings */}
                <circle
                  cx={CX}
                  cy={CY}
                  r="204"
                  fill="none"
                  stroke="#C8A464"
                  strokeOpacity="0.22"
                  strokeWidth="1"
                />
                <circle
                  cx={CX}
                  cy={CY}
                  r="198"
                  fill="none"
                  stroke="#C8A464"
                  strokeOpacity="0.4"
                  strokeWidth="0.9"
                />
                <circle
                  cx={CX}
                  cy={CY}
                  r="166"
                  fill="none"
                  stroke="#C8A464"
                  strokeOpacity="0.22"
                  strokeWidth="0.8"
                  strokeDasharray="3 5"
                />

                {/* Islamic geometric astrolabe web inside dial */}
                <g opacity="0.22">
                  {latticePaths.map((d, idx) => (
                    <path
                      key={idx}
                      d={d}
                      fill="none"
                      stroke="#D8B36C"
                      strokeWidth={idx < 16 ? '0.6' : '0.8'}
                    />
                  ))}
                  <circle cx={CX} cy={CY} r="138" fill="none" stroke="#D8B36C" strokeWidth="0.7" />
                </g>

                {/* 60-minute precision chapter ticks */}
                <g>
                  {Array.from({length: 60}, (_, i) => {
                    const angle = i * 6;
                    const isHour = i % 5 === 0;
                    const outer = polarToCartesian(CX, CY, 194, angle);
                    const inner = polarToCartesian(CX, CY, isHour ? 182 : 188, angle);
                    return (
                      <line
                        key={i}
                        x1={inner.x}
                        y1={inner.y}
                        x2={outer.x}
                        y2={outer.y}
                        stroke={isHour ? '#E8C988' : '#C8A464'}
                        strokeOpacity={isHour ? '0.78' : '0.36'}
                        strokeWidth={isHour ? '1.8' : '0.9'}
                        strokeLinecap="round"
                      />
                    );
                  })}
                </g>

                {/* Crisp Antique-Gold Hour Numerals (1–12) */}
                <g>
                  {Array.from({length: 12}, (_, i) => {
                    const num = i === 0 ? 12 : i;
                    const angle = i * 30;
                    const pos = polarToCartesian(CX, CY, 151, angle);
                    return (
                      <text
                        key={num}
                        x={pos.x}
                        y={pos.y + 8}
                        textAnchor="middle"
                        fontFamily="'Fraunces', Georgia, serif"
                        fontWeight="600"
                        fontSize="24"
                        fill="#ECD49E"
                        opacity="0.92"
                      >
                        {num}
                      </text>
                    );
                  })}
                </g>

                {/* Active/Focused Prayer Radial Indicator Beam */}
                {(() => {
                  const focusAngle = ((focusEntry.minutesFromMidnight % 720) / 720) * 360;
                  const beamEnd = polarToCartesian(CX, CY, 166, focusAngle);
                  return (
                    <line
                      x1={CX}
                      y1={CY}
                      x2={beamEnd.x}
                      y2={beamEnd.y}
                      stroke="#F6D58E"
                      strokeOpacity="0.32"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                  );
                })()}

                {/* Prayer Marker Diamonds around the chapter ring */}
                <g>
                  {prayerMarkers.map((pm) => {
                    const isHighlighted = pm.isFocused || pm.isNext;
                    return (
                      <g
                        key={pm.name}
                        className="cursor-pointer"
                        onClick={() => setSelectedPrayer(pm.name)}
                      >
                        <title>{`${pm.name}: ${pm.time24} EAT`}</title>
                        <g transform={`translate(${pm.dotPos.x}, ${pm.dotPos.y}) rotate(${pm.angle})`}>
                          {isHighlighted && (
                            <circle
                              r="9"
                              fill="#F5C96B"
                              fillOpacity="0.22"
                              filter="url(#bumsaSoftGlow)"
                            />
                          )}
                          <polygon
                            points="0,-5.5 4.2,0 0,5.5 -4.2,0"
                            fill={isHighlighted ? '#FBE3A6' : '#C8A464'}
                            stroke="#0A0907"
                            strokeWidth="1"
                            opacity={isHighlighted ? 1 : 0.72}
                          />
                        </g>
                        {/* Outer quiet prayer name caption */}
                        <text
                          x={pm.labelPos.x}
                          y={pm.labelPos.y + 3}
                          textAnchor="middle"
                          fontFamily="'Plus Jakarta Sans', sans-serif"
                          fontSize={isHighlighted ? '10.5' : '9.2'}
                          fontWeight={isHighlighted ? '700' : '500'}
                          fill={isHighlighted ? '#FDE4A6' : '#BFA87B'}
                          opacity={isHighlighted ? 1 : 0.68}
                        >
                          {PRAYER_SHORT[pm.name]}
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* HOUR HAND — Sculptural Gold Skeleton Hand spelled B·U·M·S·A */}
                <g
                  transform={`translate(${CX}, ${CY}) rotate(${hourAngle})`}
                  filter="url(#bumsaHandShadow)"
                >
                  {/* Counterweight tail with small crescent motif */}
                  <line x1="0" y1="0" x2="0" y2="26" stroke="#C89A45" strokeWidth="2.4" strokeLinecap="round" />
                  <circle cx="0" cy="24" r="4.5" fill="none" stroke="#E8C988" strokeWidth="1.6" />
                  {/* Double-rail openwork frame enclosing BUMSA letters */}
                  <path
                    d="M -6.8 -20 L -8.6 -108 L 0 -122 L 8.6 -108 L 6.8 -20 Z"
                    fill="#110E09"
                    fillOpacity="0.62"
                    stroke="url(#bumsaHourMetal)"
                    strokeWidth="1.8"
                  />
                  {/* Pointer tip spear */}
                  <polygon points="0,-130 -4.8,-112 4.8,-112" fill="url(#bumsaGoldMetal)" />
                  {/* Sculptural BUMSA lettering inside the hour stick */}
                  {renderBumsaHandLetters(hourAngle, [34, 51, 68, 85, 102], 12.2, '#FBE5AD', 700)}
                </g>

                {/* MINUTE HAND — Longer Slender Gold Hand spelled B·U·M·S·A */}
                <g
                  transform={`translate(${CX}, ${CY}) rotate(${minuteAngle})`}
                  filter="url(#bumsaHandShadow)"
                >
                  {/* Counterweight tail */}
                  <line x1="0" y1="0" x2="0" y2="34" stroke="#E0BB6C" strokeWidth="1.8" strokeLinecap="round" />
                  <polygon points="0,38 -3.2,30 3.2,30" fill="#E8C988" />
                  {/* Openwork gilded rail framing the taller BUMSA letters */}
                  <path
                    d="M -5.8 -22 L -7.4 -148 L 0 -174 L 7.4 -148 L 5.8 -22 Z"
                    fill="#0D0B07"
                    fillOpacity="0.58"
                    stroke="url(#bumsaGoldMetal)"
                    strokeWidth="1.5"
                  />
                  {/* Slender glowing finial tip pointing cleanly to the exact minute */}
                  <line x1="0" y1="-156" x2="0" y2="-181" stroke="#FFF0C4" strokeWidth="2.1" strokeLinecap="round" />
                  <polygon points="0,-185 -3.6,-168 3.6,-168" fill="#FFF0C4" />
                  {/* Sculptural BUMSA lettering along the minute hand */}
                  {renderBumsaHandLetters(
                    minuteAngle,
                    [44, 68, 92, 116, 140],
                    11.5,
                    '#FFF0C6',
                    700,
                    'url(#bumsaSoftGlow)'
                  )}
                </g>

                {/* SECOND HAND — Ultra-fine glowing gold sweeping stick with tiny BUMSA monogram */}
                <g transform={`translate(${CX}, ${CY}) rotate(${secondAngle})`}>
                  <line x1="0" y1="42" x2="0" y2="-190" stroke="#F7D98B" strokeWidth="1.25" strokeLinecap="round" />
                  <circle cx="0" cy="-164" r="3.4" fill="#FFF1C7" filter="url(#bumsaSoftGlow)" />
                  <circle cx="0" cy="36" r="4" fill="#0B0906" stroke="#F2D28B" strokeWidth="1.2" />
                  <text
                    x="0"
                    y="-108"
                    transform={`rotate(${((secondAngle % 360) + 360) % 360 > 180 ? 90 : -90} 0 -108)`}
                    textAnchor="middle"
                    fontFamily="'Plus Jakarta Sans', sans-serif"
                    fontSize="5.8"
                    fontWeight="700"
                    fill="#FDE8B0"
                    opacity="0.92"
                    style={{letterSpacing: '0.16em'}}
                  >
                    BUMSA
                  </text>
                </g>

                {/* Radiant Center Horological Hub */}
                <g>
                  <circle cx={CX} cy={CY} r="18" fill="#17120A" stroke="#E8C988" strokeWidth="1.6" />
                  <circle
                    cx={CX}
                    cy={CY}
                    r="11.5"
                    fill="url(#bumsaGoldMetal)"
                    filter="url(#bumsaSoftGlow)"
                  />
                  {/* Subtle crescent & star emblem engraved in the golden cap */}
                  <circle cx={CX} cy={CY} r="5.5" fill="#151008" />
                  <circle cx={CX + 1.8} cy={CY - 0.8} r="4.4" fill="url(#bumsaGoldMetal)" />
                </g>
              </svg>
            </div>

            {/* Digital Readout beneath dial (echoing the video's clean glowing clock bar) */}
            <div className="mt-3 text-center space-y-1.5">
              <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-[0.18em] text-[#F7DFAA] tabular-nums">
                {hhStr}:{mmStr}:{ssStr}
              </p>
              <p className="text-[11px] tracking-[0.14em] text-[#BFA97E] tabular-nums">
                NEXT: {nextPrayerInfo.next.name.toUpperCase()} · {nextPrayerInfo.next.time24} EAT ·{' '}
                <span className="text-[#F5D68E] font-semibold">{countdownStr}</span>
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Prayer Schedule Rows */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#0F0D0A] border-t lg:border-t-0 lg:border-l border-amber-500/15 p-5 sm:p-7">
            <div className="space-y-4">
              <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-amber-500/15">
                <div>
                  <p className="text-xs text-[#BFA97E]">Selected marker on dial</p>
                  <p className="font-display text-xl font-semibold text-[#FDE5A8] mt-0.5">
                    {focusEntry.name}{' '}
                    <span className="text-sm font-normal text-[#C8B288]">
                      · {PRAYER_NOTES[focusEntry.name]}
                    </span>
                  </p>
                </div>
                <p className="font-mono text-xl font-semibold text-[#FDE5A8] tabular-nums">
                  {focusEntry.time24}
                </p>
              </div>

              <div className="divide-y divide-amber-500/10">
                {prayers.map((prayer) => {
                  const isNext = prayer.name === nextPrayerInfo.next.name;
                  const isSelected = prayer.name === activeFocusPrayer;
                  return (
                    <button
                      key={prayer.name}
                      type="button"
                      onClick={() => setSelectedPrayer(prayer.name)}
                      className={`w-full min-h-[52px] flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-left transition-colors ${
                        isSelected
                          ? 'bg-[#211A10] text-[#FFF1CC]'
                          : 'hover:bg-[#17130C] text-[#DFC99E]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold flex items-center gap-2">
                          <span>{prayer.name}</span>
                          {isNext && (
                            <span className="text-[11px] font-medium text-[#EAB95D]">· Next</span>
                          )}
                        </p>
                        <p className="text-xs text-[#A6926C]">{PRAYER_NOTES[prayer.name]}</p>
                      </div>
                      <span className="font-mono text-base font-semibold tabular-nums shrink-0">
                        {prayer.time24}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-5 mt-5 border-t border-amber-500/15 flex items-center justify-between gap-3 text-xs text-[#B8A27A]">
              <span>Tap any prayer row to highlight its position on the dial</span>
              {onLaunchQibla && (
                <button
                  type="button"
                  onClick={onLaunchQibla}
                  className="sm:hidden inline-flex items-center gap-1.5 min-h-[40px] px-2 text-xs font-semibold text-[#F0D18A] hover:underline whitespace-nowrap shrink-0"
                >
                  <Compass className="w-3.5 h-3.5" />
                  Qibla
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Classic Clean List / Card Grid View */
        <div className="p-5 sm:p-6 bg-[#0F0D0A]">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {prayers.map((prayer) => {
              const isNext = prayer.name === nextPrayerInfo.next.name;
              return (
                <div
                  key={prayer.name}
                  className={`p-4 rounded-xl border transition-colors ${
                    isNext
                      ? 'border-[#D9B160] bg-[#211A0F]'
                      : 'border-amber-500/15 bg-[#15120D]'
                  }`}
                >
                  <p className="text-xs font-medium text-[#C2AC81] flex items-center justify-between gap-1">
                    <span>{prayer.name}</span>
                    {isNext && <span className="text-[#F5CC70] font-semibold">Next</span>}
                  </p>
                  <p className="font-mono text-xl font-semibold text-[#FBE9BC] mt-1.5 tabular-nums">
                    {prayer.time24}
                  </p>
                  <p className="text-[11px] text-[#9E8B67] mt-0.5">{PRAYER_NOTES[prayer.name]}</p>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-[#C2AC81] mt-4 tabular-nums">
            Live EAT {hhStr}:{mmStr}:{ssStr} · Next: {nextPrayerInfo.next.name} at{' '}
            {nextPrayerInfo.next.time24} ({countdownStr} remaining)
          </p>
        </div>
      )}
    </section>
  );
};
