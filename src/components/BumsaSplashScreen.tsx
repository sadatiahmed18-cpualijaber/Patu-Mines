import React, {useEffect, useRef, useState} from 'react';
import {BUMSA_LOGO_IMAGE} from '../data/seedData';

interface BumsaSplashScreenProps {
  logoUrl?: string;
  onFinish: () => void;
}

type BootPhase = 'logo' | 'salaam' | 'welcome';

const SPINNER_DOTS = Array.from({length: 12}, (_, i) => {
  const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
  const radius = 17;
  return {
    cx: 24 + Math.cos(angle) * radius,
    cy: 24 + Math.sin(angle) * radius,
    r: 2.6 - i * 0.11,
    opacity: Math.max(0.2, 1 - i * 0.068),
    isGold: i % 2 === 1,
  };
});

export const BumsaSplashScreen: React.FC<BumsaSplashScreenProps> = ({logoUrl, onFinish}) => {
  const [phase, setPhase] = useState<BootPhase>('logo');
  const [fading, setFading] = useState(false);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    // 10-second Infinix-style kinetic boot motion:
    // 0.0s - 3.4s: BUMSA Logo zooms in from depth, gleams, drifts forward, exits
    // 3.4s - 6.8s: Salaam sweeps in across screen with liquid-gold shimmer, exits
    // 6.8s - 10.0s: Welcome to BUMSA punches forward with flare line, fades into app
    const salaamTimer = window.setTimeout(() => setPhase('salaam'), 3400);
    const welcomeTimer = window.setTimeout(() => setPhase('welcome'), 6800);
    const fadeTimer = window.setTimeout(() => setFading(true), 9550);
    const doneTimer = window.setTimeout(() => onFinishRef.current(), 10000);

    return () => {
      window.clearTimeout(salaamTimer);
      window.clearTimeout(welcomeTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  const handleDismiss = () => {
    if (fading) return;
    setFading(true);
    window.setTimeout(() => onFinishRef.current(), 280);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={
        phase === 'logo'
          ? 'BUMSA Logo'
          : phase === 'salaam'
            ? 'Assalam aleikum warahmatullah wabarakatu'
            : 'Welcome to BUMSA'
      }
      onClick={handleDismiss}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between px-6 py-10 bg-gradient-to-b from-[#020B06] via-[#072114] to-[#020905] text-white select-none cursor-pointer transition-opacity duration-500 ease-out overflow-hidden ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Kinetic horizontal light streaks like Infinix boot animation */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[28%] h-px w-64 bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent animate-bumsa-streak-left" />
        <div className="absolute top-[52%] h-[2px] w-72 bg-gradient-to-r from-transparent via-amber-300/65 to-transparent blur-[1px] animate-bumsa-streak-right" />
        <div className="absolute top-[74%] h-px w-56 bg-gradient-to-r from-transparent via-emerald-300/55 to-transparent animate-bumsa-streak-left" />
      </div>

      {/* Subtle ambient emerald & royal gold radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full bg-gradient-to-tr from-emerald-500/20 via-amber-400/18 to-emerald-400/15 blur-3xl animate-bumsa-breathe"
      />

      {/* Top minimal phase indicator dots */}
      <div className="relative z-10 flex items-center gap-2 h-5" aria-hidden="true">
        {(['logo', 'salaam', 'welcome'] as BootPhase[]).map((p) => (
          <span
            key={p}
            className={`h-1 rounded-full transition-all duration-500 ${
              phase === p
                ? 'w-7 bg-gradient-to-r from-emerald-400 via-amber-300 to-emerald-400'
                : 'w-1.5 bg-emerald-800/80'
            }`}
          />
        ))}
      </div>

      {/* Center Stage: True sequential Infinix-style kinetic motion */}
      <div className="relative z-10 flex-1 flex items-center justify-center w-full max-w-xl">
        {phase === 'logo' && (
          <div
            key="stage-logo"
            className="animate-infinix-logo flex flex-col items-center justify-center text-center"
          >
            <div className="relative flex items-center justify-center">
              <div className="absolute -inset-6 rounded-full border border-amber-400/50 animate-bumsa-ring" />
              <div className="absolute -inset-3 rounded-full border border-emerald-400/45 animate-bumsa-ring" />
              <div className="absolute -inset-7 rounded-full bg-gradient-to-tr from-emerald-500/30 via-amber-400/25 to-emerald-400/25 blur-2xl" />

              <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-[2rem] overflow-hidden bg-white p-3 border-2 border-amber-300/90 shadow-[0_0_64px_rgba(245,158,11,0.34),0_0_110px_rgba(16,185,129,0.28)]">
                <img
                  src={logoUrl || BUMSA_LOGO_IMAGE}
                  alt="BUMSA Logo"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
                {/* Diagonal glossy light sweep across logo */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-amber-100/70 to-transparent animate-bumsa-sheen"
                />
              </div>
            </div>

            <p className="mt-7 font-display text-3xl sm:text-4xl font-bold tracking-[0.26em] bg-gradient-to-r from-emerald-300 via-amber-300 to-emerald-300 bg-clip-text text-transparent animate-bumsa-shimmer">
              BUMSA
            </p>
            <div className="mt-2 h-0.5 w-36 rounded-full bg-gradient-to-r from-transparent via-amber-300 to-transparent animate-bumsa-flare" />
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.28em] text-emerald-300/90">
              Nagongera Campus
            </p>
          </div>
        )}

        {phase === 'salaam' && (
          <div
            key="stage-salaam"
            className="animate-infinix-slide flex flex-col items-center justify-center text-center px-3"
          >
            <div className="flex items-center gap-2 mb-5">
              <span className="w-2 h-2 rounded-full bg-amber-300 animate-bumsa-dot-pulse" />
              <span className="h-0.5 w-20 rounded-full bg-gradient-to-r from-emerald-400 via-amber-300 to-emerald-400" />
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bumsa-dot-pulse" />
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight tracking-tight bg-gradient-to-r from-emerald-300 via-amber-200 to-emerald-300 bg-clip-text text-transparent animate-bumsa-shimmer drop-shadow-[0_4px_24px_rgba(16,185,129,0.3)]">
              Assalam aleikum
            </h1>
            <p className="mt-2 font-display text-2xl sm:text-4xl font-bold leading-tight bg-gradient-to-r from-amber-300 via-yellow-100 to-amber-300 bg-clip-text text-transparent animate-bumsa-shimmer drop-shadow-[0_4px_24px_rgba(245,158,11,0.32)]">
              warahmatullah wabarakatu
            </p>

            <div className="mt-6 h-0.5 w-48 rounded-full bg-gradient-to-r from-transparent via-amber-300 to-transparent animate-bumsa-flare" />
          </div>
        )}

        {phase === 'welcome' && (
          <div
            key="stage-welcome"
            className="animate-infinix-welcome flex flex-col items-center justify-center text-center px-3"
          >
            <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-white p-1.5 border border-amber-300/85 shadow-[0_0_36px_rgba(245,158,11,0.32)] mb-6">
              <img
                src={logoUrl || BUMSA_LOGO_IMAGE}
                alt="BUMSA"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-amber-100/70 to-transparent animate-bumsa-sheen"
              />
            </div>

            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.34em] text-emerald-300">
              Welcome to
            </p>
            <h2 className="mt-2 font-display text-5xl sm:text-6xl font-bold tracking-[0.16em] bg-gradient-to-r from-amber-200 via-yellow-300 to-emerald-300 bg-clip-text text-transparent animate-bumsa-shimmer drop-shadow-[0_6px_36px_rgba(245,158,11,0.34)]">
              BUMSA
            </h2>
            <div className="mt-4 h-0.5 w-40 rounded-full bg-gradient-to-r from-transparent via-emerald-300 to-transparent animate-bumsa-flare" />
            <p className="mt-4 text-sm sm:text-base font-medium text-emerald-100/90 max-w-sm">
              Busitema University Muslim Students&apos; Association
            </p>
          </div>
        )}
      </div>

      {/* Bottom boot loader, progress bar & campus footer */}
      <div className="relative z-10 w-full max-w-xs flex flex-col items-center gap-3">
        <svg viewBox="0 0 48 48" className="w-8 h-8 animate-spin" aria-hidden="true">
          {SPINNER_DOTS.map((dot, idx) => (
            <circle
              key={idx}
              cx={dot.cx}
              cy={dot.cy}
              r={dot.r}
              fill={dot.isGold ? '#FBBF24' : '#34D399'}
              opacity={dot.opacity}
            />
          ))}
        </svg>

        <div className="w-full h-1 rounded-full bg-emerald-950/90 overflow-hidden border border-emerald-800/40">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-300 to-emerald-400 animate-bumsa-progress" />
        </div>

        <p className="text-[11px] font-medium tracking-wide text-amber-200/80 text-center">
          Nagongera Campus · Tap anywhere to continue
        </p>
      </div>
    </div>
  );
};
