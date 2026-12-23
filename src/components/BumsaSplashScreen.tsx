import React, {useEffect, useRef, useState} from 'react';
import {BUMSA_LOGO_IMAGE} from '../data/seedData';

interface BumsaSplashScreenProps {
  logoUrl?: string;
  onFinish: () => void;
}

const SPLASH_DOTS = [
  {cx: 24, cy: 6, r: 2.8, opacity: 1},
  {cx: 33.4, cy: 8.5, r: 2.6, opacity: 0.9},
  {cx: 40.3, cy: 15.4, r: 2.4, opacity: 0.78},
  {cx: 42.8, cy: 24.8, r: 2.2, opacity: 0.65},
  {cx: 40.3, cy: 34.2, r: 2.0, opacity: 0.52},
  {cx: 33.4, cy: 41.1, r: 1.85, opacity: 0.4},
  {cx: 24, cy: 43.6, r: 1.7, opacity: 0.3},
  {cx: 14.6, cy: 41.1, r: 1.55, opacity: 0.22},
  {cx: 7.7, cy: 34.2, r: 1.45, opacity: 0.16},
  {cx: 5.2, cy: 24.8, r: 1.35, opacity: 0.12},
  {cx: 7.7, cy: 15.4, r: 1.25, opacity: 0.1},
  {cx: 14.6, cy: 8.5, r: 1.15, opacity: 0.08},
];

export const BumsaSplashScreen: React.FC<BumsaSplashScreenProps> = ({logoUrl, onFinish}) => {
  const [fading, setFading] = useState(false);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => {
      setFading(true);
    }, 14500);
    const doneTimer = window.setTimeout(() => {
      onFinishRef.current();
    }, 15000);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  const handleDismiss = () => {
    if (fading) return;
    setFading(true);
    window.setTimeout(onFinish, 320);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Assalam aleikum warahmatullah wabarakatu. Welcome to BUMSA."
      onClick={handleDismiss}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between px-6 py-10 bg-white dark:bg-[#0B120E] select-none cursor-pointer transition-all duration-500 ease-out ${
        fading ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <div className="h-6" aria-hidden="true" />

      <div className="flex flex-col items-center text-center max-w-md w-full">
        {/* Centered animated BUMSA logo */}
        <div className="animate-bumsa-pop">
          <div className="animate-bumsa-breathe relative flex items-center justify-center">
            <div className="absolute -inset-4 rounded-full bg-emerald-100/70 dark:bg-emerald-900/25 blur-xl" />
            <img
              src={logoUrl || BUMSA_LOGO_IMAGE}
              alt="BUMSA Logo"
              referrerPolicy="no-referrer"
              className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl object-contain bg-white dark:bg-[#121916] p-2 border border-emerald-200/80 dark:border-emerald-800/70 shadow-[0_12px_36px_rgba(20,83,45,0.14)]"
            />
          </div>
        </div>

        {/* Greeting lines */}
        <p className="animate-bumsa-rise-1 mt-7 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#14532D] dark:text-emerald-300 leading-snug">
          Assalam aleikum warahmatullah wabarakatu
        </p>

        <div className="animate-bumsa-rise-2 mt-3 flex flex-col items-center gap-2">
          <span className="h-0.5 w-14 rounded-full bg-[#B45309]/70 dark:bg-amber-400/70" />
          <p className="text-lg sm:text-xl font-bold tracking-tight text-stone-900 dark:text-white">
            Welcome to BUMSA
          </p>
        </div>

        {/* Circular dot-ring boot loader inspired by Android phone startup */}
        <div className="animate-bumsa-rise-3 mt-10 flex flex-col items-center gap-3">
          <svg
            viewBox="0 0 48 48"
            className="w-10 h-10 animate-spin text-[#14532D] dark:text-emerald-400"
            aria-hidden="true"
          >
            {SPLASH_DOTS.map((dot, idx) => (
              <circle
                key={idx}
                cx={dot.cx}
                cy={dot.cy}
                r={dot.r}
                fill={idx < 2 ? '#B45309' : 'currentColor'}
                opacity={dot.opacity}
              />
            ))}
          </svg>
        </div>
      </div>

      {/* Bottom campus lockup matching phone boot footer */}
      <div className="animate-bumsa-rise-2 flex flex-col items-center text-center gap-1">
        <p className="text-xs font-semibold tracking-wide text-stone-600 dark:text-zinc-300">
          Busitema University Muslim Students&apos; Association
        </p>
        <p className="text-[11px] font-medium text-stone-400 dark:text-zinc-500">
          Nagongera Campus · Tap anywhere to continue
        </p>
      </div>
    </div>
  );
};
