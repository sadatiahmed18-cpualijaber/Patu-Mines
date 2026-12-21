import React, {useEffect, useMemo, useState} from 'react';
import {Clock, Compass, List} from 'lucide-react';
import {BUMSA_LOGO_IMAGE} from '../data/seedData';
import {
  calculatePrayerTimes,
  calculateQiblaInfo,
  getNextPrayer,
  NAGONGERA_COORDS,
  PrayerTimeEntry,
} from '../utils/islamicMath';

interface BumsaPrayerClockProps {
  logoSrc?: string;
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
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const BumsaPrayerClock: React.FC<BumsaPrayerClockProps> = ({
  logoSrc = BUMSA_LOGO_IMAGE,
  onLaunchQibla,
}) => {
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

  // Smart prayer marker positioning on outer dial ring (prevents Sunrise/Maghrib label collision near equator)
  const prayerMarkers = useMemo(() => {
    const raw = prayers.map((p) => {
      const angle = ((p.minutesFromMidnight % 720) / 720) * 360;
      const isFocused = p.name === activeFocusPrayer;
      const isNext = p.name === nextPrayerInfo.next.name;
      return {
        ...p,
        angle,
        labelAngle: angle,
        isFocused,
        isNext,
      };
    });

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
      dotPos: polarToCartesian(CX, CY, 168, item.angle),
      labelPos: polarToCartesian(CX, CY, 224, item.labelAngle),
    }));
  }, [prayers, activeFocusPrayer, nextPrayerInfo.next.name]);

  // Keep BUMSA lettering along each clock stick upright and legible at every angle
  const renderBumsaHandLetters = (
    angle: number,
    positions: number[],
    fontSize: number,
    fillColor: string,
    strokeColor: string,
    letterWeight: number
  ) => {
    const norm = ((angle % 360) + 360) % 360;
    const isLeftHalf = norm > 180;
    const letters = ['B', 'U', 'M', 'S', 'A'];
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
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth="0.6"
            paintOrder="stroke"
          >
            {orderedChar}
          </text>
        </g>
      );
    });
  };

  return (
    <section className="rounded-2xl overflow-hidden border border-[#EFBC34]/35 bg-[#042341] text-[#FBF5ED] shadow-lg">
      {/* Header Row — BUMSA Royal Navy & Gold */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 sm:px-7 py-5 border-b border-[#EFBC34]/20 bg-[#05294A]">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-[#FBF5ED]">
            Nagongera Campus Prayer Times
          </h2>
          <p className="text-xs text-[#C7D7E7] mt-0.5 tabular-nums">
            {NAGONGERA_COORDS.label} · EAT (UTC+3) · Qibla {qibla.bearingDegrees}° {qibla.cardinal}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Interactive View Switch */}
          <div
            role="tablist"
            aria-label="Prayer times display format"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#041E38] border border-[#EFBC34]/30"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'clock'}
              onClick={() => setViewMode('clock')}
              className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'clock'
                  ? 'bg-[#EFBC34] text-[#042341]'
                  : 'text-[#D7E3EE] hover:text-[#FBF5ED]'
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
                  ? 'bg-[#EFBC34] text-[#042341]'
                  : 'text-[#D7E3EE] hover:text-[#FBF5ED]'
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
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-semibold text-[#EFBC34] hover:text-[#FFE28A] hover:underline whitespace-nowrap shrink-0"
            >
              <Compass className="w-3.5 h-3.5" />
              Qibla Compass
            </button>
          )}
        </div>
      </div>

      {viewMode === 'clock' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left / Main Focal Anchor: BUMSA Navy & Gold Clock with full unchanged circular logo */}
          <div
            className="lg:col-span-7 relative flex flex-col items-center justify-center px-4 sm:px-8 py-8 sm:py-10 overflow-hidden"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, #0B5591 0%, #09355B 36%, #05233E 70%, #03172B 100%)',
            }}
          >
            <p className="text-[11px] font-semibold tracking-[0.26em] text-[#EFBC34] mb-2 text-center select-none">
              BUMSA · PROMOTING UNITY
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
                  {/* Circular clip for the complete unchanged BUMSA logo */}
                  <clipPath id="bumsaLogoCircleClip">
                    <circle cx={CX} cy={CY} r="118" />
                  </clipPath>

                  {/* Ambient BUMSA gold aura behind the logo bezel */}
                  <radialGradient id="bumsaLogoAura" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#EFBC34" stopOpacity="0.45" />
                    <stop offset="56%" stopColor="#095386" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#03172B" stopOpacity="0" />
                  </radialGradient>

                  {/* Metallic BUMSA logo gold gradient for clock hands */}
                  <linearGradient id="bumsaGoldHand" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#B88412" />
                    <stop offset="48%" stopColor="#EFBC34" />
                    <stop offset="85%" stopColor="#FFE17D" />
                    <stop offset="100%" stopColor="#D6A01F" />
                  </linearGradient>

                  <linearGradient id="bumsaNavyGoldHour" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#043057" />
                    <stop offset="55%" stopColor="#095386" />
                    <stop offset="100%" stopColor="#09355B" />
                  </linearGradient>

                  <filter id="bumsaGoldGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="2.4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>

                  <filter id="bumsaStickShadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow
                      dx="0"
                      dy="2"
                      stdDeviation="2.4"
                      floodColor="#021120"
                      floodOpacity="0.72"
                    />
                  </filter>
                </defs>

                {/* Soft gold halo ringing the entire BUMSA logo */}
                <circle cx={CX} cy={CY} r="186" fill="url(#bumsaLogoAura)" />

                {/* Outer bezel rings in BUMSA gold */}
                <circle
                  cx={CX}
                  cy={CY}
                  r="204"
                  fill="none"
                  stroke="#EFBC34"
                  strokeOpacity="0.28"
                  strokeWidth="1.2"
                />
                <circle
                  cx={CX}
                  cy={CY}
                  r="198"
                  fill="none"
                  stroke="#EFBC34"
                  strokeOpacity="0.62"
                  strokeWidth="1.1"
                />
                <circle
                  cx={CX}
                  cy={CY}
                  r="168"
                  fill="none"
                  stroke="#FBF5ED"
                  strokeOpacity="0.24"
                  strokeWidth="0.9"
                  strokeDasharray="3 5"
                />

                {/* Complete, unchanged BUMSA Logo inside the center circle */}
                <g>
                  {/* Cream base matching the logo background so the entire square logo fits cleanly uncropped */}
                  <circle cx={CX} cy={CY} r="118" fill="#FBF5ED" />
                  <image
                    href={logoSrc}
                    x={CX - 102}
                    y={CY - 102}
                    width="204"
                    height="204"
                    preserveAspectRatio="xMidYMid meet"
                    clipPath="url(#bumsaLogoCircleClip)"
                  />
                  {/* Subtle inner navy + outer gold medallion frame */}
                  <circle
                    cx={CX}
                    cy={CY}
                    r="118"
                    fill="none"
                    stroke="#04467A"
                    strokeWidth="2.6"
                  />
                  <circle
                    cx={CX}
                    cy={CY}
                    r="122"
                    fill="none"
                    stroke="#EFBC34"
                    strokeWidth="2.8"
                  />
                  <circle
                    cx={CX}
                    cy={CY}
                    r="126.5"
                    fill="none"
                    stroke="#EFBC34"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                </g>

                {/* 60-minute precision ticks */}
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
                        stroke={isHour ? '#EFBC34' : '#FBF5ED'}
                        strokeOpacity={isHour ? '0.92' : '0.42'}
                        strokeWidth={isHour ? '2' : '1'}
                        strokeLinecap="round"
                      />
                    );
                  })}
                </g>

                {/* Crisp Ivory/Gold Hour Numerals (1–12) */}
                <g>
                  {Array.from({length: 12}, (_, i) => {
                    const num = i === 0 ? 12 : i;
                    const angle = i * 30;
                    const pos = polarToCartesian(CX, CY, 150, angle);
                    return (
                      <text
                        key={num}
                        x={pos.x}
                        y={pos.y + 8}
                        textAnchor="middle"
                        fontFamily="'Fraunces', Georgia, serif"
                        fontWeight="600"
                        fontSize="23"
                        fill="#FBF5ED"
                      >
                        {num}
                      </text>
                    );
                  })}
                </g>

                {/* Active/Focused Prayer Subtle Outer Beam */}
                {(() => {
                  const focusAngle = ((focusEntry.minutesFromMidnight % 720) / 720) * 360;
                  const beamStart = polarToCartesian(CX, CY, 126, focusAngle);
                  const beamEnd = polarToCartesian(CX, CY, 168, focusAngle);
                  return (
                    <line
                      x1={beamStart.x}
                      y1={beamStart.y}
                      x2={beamEnd.x}
                      y2={beamEnd.y}
                      stroke="#EFBC34"
                      strokeOpacity="0.6"
                      strokeWidth="2"
                      strokeDasharray="4 3"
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
                              r="9.5"
                              fill="#EFBC34"
                              fillOpacity="0.32"
                              filter="url(#bumsaGoldGlow)"
                            />
                          )}
                          <polygon
                            points="0,-5.8 4.4,0 0,5.8 -4.4,0"
                            fill={isHighlighted ? '#FFE17D' : '#EFBC34'}
                            stroke="#042341"
                            strokeWidth="1.2"
                            opacity={isHighlighted ? 1 : 0.85}
                          />
                        </g>
                        <text
                          x={pm.labelPos.x}
                          y={pm.labelPos.y + 3}
                          textAnchor="middle"
                          fontFamily="'Plus Jakarta Sans', sans-serif"
                          fontSize={isHighlighted ? '10.6' : '9.4'}
                          fontWeight={isHighlighted ? '700' : '500'}
                          fill={isHighlighted ? '#FFE17D' : '#DCE7F2'}
                          opacity={isHighlighted ? 1 : 0.8}
                        >
                          {PRAYER_SHORT[pm.name]}
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* HOUR HAND — BUMSA Royal Navy & Gold stick spelled B·U·M·S·A */}
                <g
                  transform={`translate(${CX}, ${CY}) rotate(${hourAngle})`}
                  filter="url(#bumsaStickShadow)"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="24"
                    stroke="#04467A"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                  <circle cx="0" cy="23" r="4.5" fill="#EFBC34" stroke="#042341" strokeWidth="1.4" />
                  <path
                    d="M -7.5 -18 L -9.2 -110 L 0 -124 L 9.2 -110 L 7.5 -18 Z"
                    fill="url(#bumsaNavyGoldHour)"
                    fillOpacity="0.9"
                    stroke="#EFBC34"
                    strokeWidth="1.9"
                  />
                  <polygon
                    points="0,-132 -5.2,-112 5.2,-112"
                    fill="url(#bumsaGoldHand)"
                    stroke="#042341"
                    strokeWidth="0.9"
                  />
                  {renderBumsaHandLetters(
                    hourAngle,
                    [34, 52, 70, 88, 105],
                    12,
                    '#FFE692',
                    '#031B33',
                    700
                  )}
                </g>

                {/* MINUTE HAND — Longer Slender Gold & Navy stick spelled B·U·M·S·A */}
                <g
                  transform={`translate(${CX}, ${CY}) rotate(${minuteAngle})`}
                  filter="url(#bumsaStickShadow)"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="32"
                    stroke="#EFBC34"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />
                  <polygon points="0,37 -3.4,28 3.4,28" fill="#EFBC34" stroke="#042341" strokeWidth="0.8" />
                  <path
                    d="M -6.4 -20 L -8 -150 L 0 -174 L 8 -150 L 6.4 -20 Z"
                    fill="#043057"
                    fillOpacity="0.86"
                    stroke="url(#bumsaGoldHand)"
                    strokeWidth="1.8"
                  />
                  <line
                    x1="0"
                    y1="-156"
                    x2="0"
                    y2="-181"
                    stroke="#FFE286"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <polygon
                    points="0,-186 -3.8,-168 3.8,-168"
                    fill="#FFE286"
                    stroke="#042341"
                    strokeWidth="0.8"
                  />
                  {renderBumsaHandLetters(
                    minuteAngle,
                    [42, 67, 92, 117, 142],
                    11.5,
                    '#FBF5ED',
                    '#031B33',
                    700
                  )}
                </g>

                {/* SECOND HAND — Ultra-fine BUMSA Gold needle with tiny BUMSA monogram */}
                <g
                  transform={`translate(${CX}, ${CY}) rotate(${secondAngle})`}
                  filter="url(#bumsaStickShadow)"
                >
                  <line
                    x1="0"
                    y1="40"
                    x2="0"
                    y2="-190"
                    stroke="#EFBC34"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="0"
                    cy="-166"
                    r="3.6"
                    fill="#FFE38A"
                    stroke="#042341"
                    strokeWidth="0.8"
                    filter="url(#bumsaGoldGlow)"
                  />
                  <circle cx="0" cy="34" r="4" fill="#04467A" stroke="#EFBC34" strokeWidth="1.4" />
                  <text
                    x="0"
                    y="-108"
                    transform={`rotate(${((secondAngle % 360) + 360) % 360 > 180 ? 90 : -90} 0 -108)`}
                    textAnchor="middle"
                    fontFamily="'Plus Jakarta Sans', sans-serif"
                    fontSize="6"
                    fontWeight="800"
                    fill="#FFE38A"
                    stroke="#042341"
                    strokeWidth="1.6"
                    paintOrder="stroke"
                    style={{letterSpacing: '0.14em'}}
                  >
                    BUMSA
                  </text>
                </g>

                {/* Minimal center pin so the white star inside the BUMSA logo stays completely unobstructed */}
                <g>
                  <circle cx={CX} cy={CY} r="7" fill="#04467A" stroke="#EFBC34" strokeWidth="2" />
                  <circle cx={CX} cy={CY} r="2.5" fill="#FBF5ED" />
                </g>
              </svg>
            </div>

            {/* Digital Readout beneath dial */}
            <div className="mt-3 text-center space-y-1.5">
              <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-[0.18em] text-[#FBF5ED] tabular-nums">
                {hhStr}:{mmStr}:{ssStr}
              </p>
              <p className="text-[11px] tracking-[0.14em] text-[#C8D8E8] tabular-nums">
                NEXT: {nextPrayerInfo.next.name.toUpperCase()} · {nextPrayerInfo.next.time24} EAT ·{' '}
                <span className="text-[#EFBC34] font-semibold">{countdownStr}</span>
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Prayer Schedule Rows — BUMSA Royal Navy */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#072B4C] border-t lg:border-t-0 lg:border-l border-[#EFBC34]/20 p-5 sm:p-7">
            <div className="space-y-4">
              <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-[#EFBC34]/20">
                <div>
                  <p className="text-xs text-[#C2D4E6]">Selected marker on dial</p>
                  <p className="font-display text-xl font-semibold text-[#FBF5ED] mt-0.5">
                    {focusEntry.name}{' '}
                    <span className="text-sm font-normal text-[#C2D4E6]">
                      · {PRAYER_NOTES[focusEntry.name]}
                    </span>
                  </p>
                </div>
                <p className="font-mono text-xl font-semibold text-[#EFBC34] tabular-nums">
                  {focusEntry.time24}
                </p>
              </div>

              <div className="divide-y divide-[#EFBC34]/12">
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
                          ? 'bg-[#095386] text-[#FBF5ED]'
                          : 'hover:bg-[#093D6B] text-[#E6EEF6]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold flex items-center gap-2">
                          <span>{prayer.name}</span>
                          {isNext && (
                            <span className="text-[11px] font-semibold text-[#EFBC34]">· Next</span>
                          )}
                        </p>
                        <p className="text-xs text-[#B9CEE2]">{PRAYER_NOTES[prayer.name]}</p>
                      </div>
                      <span
                        className={`font-mono text-base font-semibold tabular-nums shrink-0 ${
                          isSelected || isNext ? 'text-[#EFBC34]' : 'text-[#FBF5ED]'
                        }`}
                      >
                        {prayer.time24}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-5 mt-5 border-t border-[#EFBC34]/20 flex items-center justify-between gap-3 text-xs text-[#B9CEE2]">
              <span>Tap any prayer row to highlight its position on the dial</span>
              {onLaunchQibla && (
                <button
                  type="button"
                  onClick={onLaunchQibla}
                  className="sm:hidden inline-flex items-center gap-1.5 min-h-[40px] px-2 text-xs font-semibold text-[#EFBC34] hover:underline whitespace-nowrap shrink-0"
                >
                  <Compass className="w-3.5 h-3.5" />
                  Qibla
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Classic Clean List / Card Grid View in BUMSA Logo Colors */
        <div className="p-5 sm:p-6 bg-[#072B4C]">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {prayers.map((prayer) => {
              const isNext = prayer.name === nextPrayerInfo.next.name;
              return (
                <div
                  key={prayer.name}
                  className={`p-4 rounded-xl border transition-colors ${
                    isNext
                      ? 'border-[#EFBC34] bg-[#095386]'
                      : 'border-[#EFBC34]/20 bg-[#05233E]'
                  }`}
                >
                  <p className="text-xs font-medium text-[#C8D8E8] flex items-center justify-between gap-1">
                    <span>{prayer.name}</span>
                    {isNext && <span className="text-[#EFBC34] font-semibold">Next</span>}
                  </p>
                  <p className="font-mono text-xl font-semibold text-[#FBF5ED] mt-1.5 tabular-nums">
                    {prayer.time24}
                  </p>
                  <p className="text-[11px] text-[#AFC5DA] mt-0.5">{PRAYER_NOTES[prayer.name]}</p>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-[#C8D8E8] mt-4 tabular-nums">
            Live EAT {hhStr}:{mmStr}:{ssStr} · Next: {nextPrayerInfo.next.name} at{' '}
            <span className="text-[#EFBC34] font-semibold">{nextPrayerInfo.next.time24}</span> (
            {countdownStr} remaining)
          </p>
        </div>
      )}
    </section>
  );
};
