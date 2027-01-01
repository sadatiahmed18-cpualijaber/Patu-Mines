import React, {useMemo, useState} from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  getTodayNawawiHadith,
  NAWAWI_50_HADITHS,
  type NawawiHadith,
} from '../data/nawawi50Hadiths';
import {HadithPoster} from './HadithPoster';

interface NawawiHadithBookViewProps {
  logoSrc?: string;
}

export const NawawiHadithBookView: React.FC<NawawiHadithBookViewProps> = ({logoSrc}) => {
  const daily = useMemo(() => getTodayNawawiHadith(new Date()), []);
  const [selectedNumber, setSelectedNumber] = useState<number>(daily.hadith.number);
  const [displayMode, setDisplayMode] = useState<'poster' | 'reading'>('poster');
  const [showArabic, setShowArabic] = useState(true);
  const [showLatin, setShowLatin] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);

  const [partFilter, setPartFilter] = useState<'all' | 'nawawi' | 'rajab'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeHadith: NawawiHadith = useMemo(() => {
    return (
      NAWAWI_50_HADITHS.find((h) => h.number === selectedNumber) ?? daily.hadith
    );
  }, [selectedNumber, daily.hadith]);

  const isTodaySelected = activeHadith.number === daily.hadith.number;

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NAWAWI_50_HADITHS.filter((h) => {
      if (partFilter === 'nawawi' && h.number > 42) return false;
      if (partFilter === 'rajab' && h.number <= 42) return false;
      if (!q) return true;
      return (
        String(h.number) === q ||
        `hadith ${h.number}`.includes(q) ||
        h.title.toLowerCase().includes(q) ||
        h.narrator.toLowerCase().includes(q) ||
        h.source.toLowerCase().includes(q) ||
        h.arabic.includes(q) ||
        h.latin.toLowerCase().includes(q) ||
        h.english.toLowerCase().includes(q) ||
        h.meaning.toLowerCase().includes(q) ||
        h.lessons.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [partFilter, searchQuery]);

  const stepHadith = (delta: number) => {
    setSelectedNumber((prev) => {
      const next = ((prev - 1 + delta + NAWAWI_50_HADITHS.length) % NAWAWI_50_HADITHS.length) + 1;
      return next;
    });
    document.getElementById('nawawi-active-viewer')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const selectHadith = (num: number) => {
    setSelectedNumber(num);
    document.getElementById('nawawi-active-viewer')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="space-y-8">
      {/* Book Header Banner */}
      <section className="bg-[#14532D] dark:bg-emerald-950 text-white rounded-2xl p-6 sm:p-8 border border-emerald-900/30 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#E6C98C]">
            Al-Arba&apos;un al-Nawawiyya · Complete 50 Hadiths
          </p>
          <span className="text-xs font-mono-tabular text-emerald-100/90">
            Day {daily.dayOfCycle} of 50 · {daily.dateKey}
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-white">
          Book of Arba&apos;un al-Nawawi (50 Hadiths)
        </h1>
        <p className="text-sm text-emerald-100/90 max-w-3xl leading-relaxed">
          Complete authentic Arabic text, Latin-Arabic transliteration script, English translation,
          meaning, and lessons learned in downloadable poster image format. Includes Imam
          al-Nawawi&apos;s 42 foundational hadiths and the 8 supplementary hadiths added by Imam
          Ibn Rajab al-Hanbali — rotating automatically from Hadith 1 to 50 daily and cycling back
          to Hadith 1 after Day 50.
        </p>
      </section>

      {/* Active Hadith Viewer */}
      <section id="nawawi-active-viewer" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          {/* Controls bar */}
          <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepHadith(-1)}
                className="min-h-[38px] px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-semibold inline-flex items-center gap-1"
                aria-label="Previous Hadith"
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => setSelectedNumber(daily.hadith.number)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  isTodaySelected
                    ? 'bg-[#14532D] text-white'
                    : 'border border-[#14532D]/40 text-[#14532D] dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Today (#{daily.hadith.number})
              </button>
              <button
                type="button"
                onClick={() => stepHadith(1)}
                className="min-h-[38px] px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-semibold inline-flex items-center gap-1"
                aria-label="Next Hadith"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-zinc-900 rounded-lg border border-stone-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setDisplayMode('poster')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  displayMode === 'poster'
                    ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                    : 'text-stone-600 dark:text-zinc-400'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Poster Image
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('reading')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  displayMode === 'reading'
                    ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                    : 'text-stone-600 dark:text-zinc-400'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Reading View
              </button>
            </div>
          </div>

          {displayMode === 'poster' ? (
            <HadithPoster
              hadith={activeHadith}
              dateLabel={isTodaySelected ? daily.dateKey : undefined}
              isDaily={isTodaySelected}
              logoSrc={logoSrc}
            />
          ) : (
            <article className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200 dark:border-zinc-800">
                <div>
                  <p className="text-xs font-semibold text-[#14532D] dark:text-emerald-400">
                    Hadith #{activeHadith.number} of 50 · {activeHadith.collectionPart}
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-stone-950 dark:text-white mt-0.5">
                    {activeHadith.title}
                  </h2>
                </div>

                {/* Script toggles */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowArabic((v) => !v)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                      showArabic
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : 'text-stone-600 dark:text-zinc-400 border-stone-300 dark:border-zinc-700'
                    }`}
                  >
                    Arabic
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLatin((v) => !v)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                      showLatin
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : 'text-stone-600 dark:text-zinc-400 border-stone-300 dark:border-zinc-700'
                    }`}
                  >
                    Latin Script
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEnglish((v) => !v)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                      showEnglish
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : 'text-stone-600 dark:text-zinc-400 border-stone-300 dark:border-zinc-700'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              {showArabic && (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                    Arabic Text
                  </p>
                  <p
                    dir="rtl"
                    className="font-arabic-uthmani text-2xl sm:text-[28px] leading-[2.15] text-stone-950 dark:text-[#FDF6E3] bg-[#FAF8F4] dark:bg-zinc-900/70 p-5 rounded-xl border border-stone-200 dark:border-zinc-800"
                  >
                    {activeHadith.arabic}
                  </p>
                </div>
              )}

              {showLatin && (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                    Latin-Arabic Script (Transliteration)
                  </p>
                  <p className="text-sm leading-relaxed italic text-stone-700 dark:text-zinc-300 bg-[#FAF8F4] dark:bg-zinc-900/50 p-4 rounded-xl border border-stone-200 dark:border-zinc-800">
                    {activeHadith.latin}
                  </p>
                </div>
              )}

              {showEnglish && (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                    English Translation
                  </p>
                  <p className="text-base leading-relaxed text-stone-900 dark:text-zinc-100">
                    &ldquo;{activeHadith.english}&rdquo;
                  </p>
                  <p className="text-xs font-medium text-[#8E6B28] dark:text-[#DFBD7C]">
                    Narrated by {activeHadith.narrator} · {activeHadith.source}
                  </p>
                </div>
              )}

              <div className="p-5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-900 space-y-3">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#14532D] dark:text-emerald-400">
                    Meaning of the Hadith
                  </h3>
                  <p className="text-sm text-stone-800 dark:text-zinc-200 leading-relaxed mt-1">
                    {activeHadith.meaning}
                  </p>
                </div>
                <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-900/70">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#14532D] dark:text-emerald-400">
                    Lessons Learned
                  </h3>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-stone-800 dark:text-zinc-200 mt-1.5">
                    {activeHadith.lessons.map((lesson, idx) => (
                      <li key={idx}>{lesson}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          )}
        </div>

        {/* Side Summary & Quick Meaning/Lessons Card */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#14532D] dark:text-emerald-400">
                50-Day Daily Rotation
              </span>
              <span className="font-mono-tabular text-stone-500 dark:text-zinc-400">
                Day {daily.dayOfCycle} / 50
              </span>
            </div>
            <p className="text-xs text-stone-600 dark:text-zinc-300 leading-relaxed">
              Every day a new Hadith pops automatically in order from <strong>Hadith 1</strong> to{' '}
              <strong>Hadith 50</strong>. After Day 50, the cycle begins again at{' '}
              <strong>Hadith 1</strong>.
            </p>
            <div className="w-full h-2 rounded-full bg-stone-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-[#14532D] dark:bg-emerald-500 transition-all"
                style={{width: `${Math.round((daily.dayOfCycle / 50) * 100)}%`}}
              />
            </div>
            <div className="pt-2 border-t border-stone-200 dark:border-zinc-800 space-y-1.5">
              <p className="text-xs font-semibold text-stone-950 dark:text-white">
                Key Meaning — Hadith #{activeHadith.number}
              </p>
              <p className="text-xs text-stone-600 dark:text-zinc-300 leading-relaxed">
                {activeHadith.meaning}
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-stone-950 dark:text-white">
                Lessons Learned
              </p>
              <ul className="list-disc pl-4 space-y-1 text-xs text-stone-600 dark:text-zinc-300 leading-relaxed">
                {activeHadith.lessons.map((lesson, idx) => (
                  <li key={idx}>{lesson}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
              Jump to Any Hadith (1–50)
            </h2>
            <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-1.5">
              {NAWAWI_50_HADITHS.map((h) => {
                const isActive = h.number === activeHadith.number;
                const isToday = h.number === daily.hadith.number;
                return (
                  <button
                    key={h.number}
                    type="button"
                    onClick={() => selectHadith(h.number)}
                    title={`Hadith #${h.number}: ${h.title}`}
                    className={`min-h-[34px] rounded-lg text-xs font-mono-tabular font-semibold border transition-colors ${
                      isActive
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : isToday
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-400 dark:border-amber-700'
                          : 'bg-[#FAF8F4] dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-[#14532D]'
                    }`}
                  >
                    {h.number}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-stone-500 dark:text-zinc-400">
              Gold border marks today&apos;s automatic daily Hadith (#{daily.hadith.number}).
            </p>
          </div>
        </aside>
      </section>

      {/* Full Searchable Index of All 50 Hadiths */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-stone-950 dark:text-white">
              All 50 Hadiths Index
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
              Tap any Hadith to open its Arabic text, Latin script, English translation, meaning,
              lessons learned, and poster image.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 50 hadiths..."
                className="pl-8 pr-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs w-48 sm:w-56"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-zinc-900 rounded-lg border border-stone-200 dark:border-zinc-800">
              {(
                [
                  ['all', 'All (50)'],
                  ['nawawi', 'Nawawi (1–42)'],
                  ['rajab', 'Ibn Rajab (43–50)'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPartFilter(key)}
                  className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors ${
                    partFilter === key
                      ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                      : 'text-stone-600 dark:text-zinc-400'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredList.map((h) => {
            const isActive = h.number === activeHadith.number;
            const isToday = h.number === daily.hadith.number;
            return (
              <button
                key={h.number}
                type="button"
                onClick={() => selectHadith(h.number)}
                className={`text-left p-5 rounded-2xl border transition-colors flex flex-col justify-between gap-3 ${
                  isActive
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-[#14532D] dark:border-emerald-500'
                    : 'bg-white dark:bg-[#121916] border-stone-200 dark:border-zinc-800 hover:border-[#14532D]/60 dark:hover:border-emerald-700'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono-tabular font-semibold text-[#14532D] dark:text-emerald-400">
                      Hadith #{h.number}
                      {isToday ? ' · Today' : ''}
                    </span>
                    <span className="text-stone-500 dark:text-zinc-400 truncate">
                      {h.number <= 42 ? 'Al-Nawawi' : 'Ibn Rajab'}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-stone-950 dark:text-white">
                    {h.title}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
                    {h.meaning}
                  </p>
                </div>
                <p className="text-[11px] font-medium text-[#8E6B28] dark:text-[#DFBD7C] truncate pt-2 border-t border-stone-200/80 dark:border-zinc-800">
                  {h.narrator}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
