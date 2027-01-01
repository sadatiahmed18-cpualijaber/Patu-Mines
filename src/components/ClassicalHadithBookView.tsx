import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Loader2,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type {BookHadithEntry} from '../data/ramadanContent';
import {isRamadanMonth} from '../data/ramadanContent';
import {HadithPoster} from './HadithPoster';

interface ClassicalBookChapter {
  id: number;
  english: string;
  arabic: string;
  count: number;
}

interface ClassicalBookRawHadith {
  number: number;
  idInBook?: number;
  chapterId: number;
  chapterEnglish: string;
  chapterArabic: string;
  title: string;
  arabic: string;
  latin: string;
  english: string;
  narrator: string;
  source: string;
  grade: string;
  isValid: boolean;
}

interface ClassicalBookPayload {
  bookId: 'bulugh' | 'umdat';
  title: string;
  arabicTitle: string;
  author: string;
  total: number;
  validCount: number;
  chapters: ClassicalBookChapter[];
  hadiths: ClassicalBookRawHadith[];
}

interface ClassicalHadithBookViewProps {
  book: 'umdat' | 'bulugh';
  logoSrc?: string;
}

const BOOK_CONFIG: Record<
  'umdat' | 'bulugh',
  {
    dataUrl: string;
    heading: string;
    arabicHeading: string;
    author: string;
    posterTitle: string;
    subtitle: string;
    dailyNote: string;
  }
> = {
  umdat: {
    dataUrl: '/data/umdat_al_ahkam.json',
    heading: 'Umdat al-Ahkam',
    arabicHeading: 'عمدة الأحكام من كلام خير الأنام',
    author: 'Imam Abdul Ghani al-Maqdisi (d. 600 AH)',
    posterTitle: 'UMDAT AL-AHKAM',
    subtitle:
      'Authentic jurisprudential hadiths agreed upon by Sahih al-Bukhari and Sahih Muslim across 16 classical chapters of Fiqh — complete with Arabic text, Latin-Arabic transliteration script, and English translation.',
    dailyNote: 'Reference book only — not posted daily.',
  },
  bulugh: {
    dataUrl: '/data/bulugh_almaram.json',
    heading: 'Bulugh al-Maram',
    arabicHeading: 'بلوغ المرام من أدلة الأحكام',
    author: 'Imam Ibn Hajar al-Asqalani (d. 852 AH)',
    posterTitle: 'BULUGH AL-MARAM',
    subtitle:
      'All 16 books and 1,767 legal hadiths compiled by Imam Ibn Hajar al-Asqalani with Arabic text, Latin-Arabic transliteration script, English translation, and authenticity grading (Sahih, Hasan, and Weak clearly labeled).',
    dailyNote:
      'Reference book outside Ramadan — during Ramadan, only valid (Sahih/Hasan) hadiths from the Book of Fasting are posted daily.',
  },
};

const PAGE_SIZE = 24;

function buildEntryForPoster(
  raw: ClassicalBookRawHadith,
  book: 'umdat' | 'bulugh',
  total: number
): BookHadithEntry {
  const cfg = BOOK_CONFIG[book];
  return {
    number: raw.number,
    totalCount: total,
    idInBook: raw.idInBook,
    title: raw.title,
    collectionPart: `${raw.chapterEnglish} (${raw.chapterArabic})`,
    bookTitle: cfg.posterTitle,
    chapterLabel: raw.chapterEnglish,
    arabic: raw.arabic,
    latin: raw.latin,
    english: raw.english,
    narrator: raw.narrator,
    source: raw.source,
    grade: raw.grade,
    isValid: raw.isValid,
    meaning:
      book === 'umdat'
        ? `From the chapter "${raw.chapterEnglish}" (${raw.chapterArabic}) in the Sahihain legal compilation following Imam Abdul Ghani al-Maqdisi's Umdat al-Ahkam. Grade: ${raw.grade}.`
        : `From "${raw.chapterEnglish}" (${raw.chapterArabic}) in Bulugh al-Maram by Imam Ibn Hajar al-Asqalani. Authenticity grade: ${raw.grade}${
            raw.isValid
              ? ' — verified valid narration.'
              : ' — note: marked weak/rejected; excluded from Ramadan daily fasting posts.'
          }`,
    lessons:
      raw.chapterId === 5
        ? [
            'Apply Prophetic guidance on fasting accurately within Ramadan and voluntary fasts.',
            raw.isValid
              ? 'Rely upon verified authentic narrations for acts of worship.'
              : 'Check scholarly authenticity grading before acting upon a narration.',
          ]
        : [
            `Preserve accurate Prophetic evidence under ${raw.chapterEnglish}.`,
            'Study both the Arabic wording and English meaning with humility.',
          ],
  };
}

export const ClassicalHadithBookView: React.FC<ClassicalHadithBookViewProps> = ({
  book,
  logoSrc,
}) => {
  const cfg = BOOK_CONFIG[book];
  const ramadanNow = useMemo(() => isRamadanMonth(new Date()), []);

  const [payload, setPayload] = useState<ClassicalBookPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedChapterId, setSelectedChapterId] = useState<number>(0);
  const [validOnly, setValidOnly] = useState<boolean>(book === 'umdat');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const [activeNumber, setActiveNumber] = useState<number>(1);
  const [displayMode, setDisplayMode] = useState<'poster' | 'reading'>('reading');
  const [showArabic, setShowArabic] = useState(true);
  const [showLatin, setShowLatin] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    setPayload(null);
    setSelectedChapterId(0);
    setSearchQuery('');
    setPage(1);
    setValidOnly(book === 'umdat');

    const loadBook = async () => {
      try {
        let data: ClassicalBookPayload | null = null;
        if (typeof caches !== 'undefined') {
          try {
            const cache = await caches.open('bumsa-books-v1');
            const cached = await cache.match(cfg.dataUrl);
            if (cached) {
              data = (await cached.json()) as ClassicalBookPayload;
            } else {
              const res = await fetch(cfg.dataUrl);
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              await cache.put(cfg.dataUrl, res.clone());
              data = (await res.json()) as ClassicalBookPayload;
            }
          } catch {
            // Fall through to plain fetch
          }
        }
        if (!data) {
          const res = await fetch(cfg.dataUrl);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          data = (await res.json()) as ClassicalBookPayload;
        }
        if (cancelled) return;
        setPayload(data);
        setActiveNumber(data.hadiths[0]?.number ?? 1);
      } catch {
        if (!cancelled) {
          setLoadError('Could not load this book right now. Please check your connection and try again.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadBook();
    return () => {
      cancelled = true;
    };
  }, [book, cfg.dataUrl]);

  const filteredHadiths = useMemo(() => {
    if (!payload) return [];
    const q = searchQuery.trim().toLowerCase();
    return payload.hadiths.filter((h) => {
      if (selectedChapterId !== 0 && h.chapterId !== selectedChapterId) return false;
      if (validOnly && !h.isValid) return false;
      if (!q) return true;
      return (
        String(h.number) === q ||
        (h.idInBook ? String(h.idInBook) === q : false) ||
        h.title.toLowerCase().includes(q) ||
        h.chapterEnglish.toLowerCase().includes(q) ||
        h.narrator.toLowerCase().includes(q) ||
        h.source.toLowerCase().includes(q) ||
        h.grade.toLowerCase().includes(q) ||
        h.arabic.includes(q) ||
        h.latin.toLowerCase().includes(q) ||
        h.english.toLowerCase().includes(q)
      );
    });
  }, [payload, selectedChapterId, validOnly, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredHadiths.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredHadiths.slice(start, start + PAGE_SIZE);
  }, [filteredHadiths, safePage]);

  const activeRaw = useMemo(() => {
    if (!payload || payload.hadiths.length === 0) return null;
    return (
      payload.hadiths.find((h) => h.number === activeNumber) ??
      filteredHadiths[0] ??
      payload.hadiths[0]
    );
  }, [payload, activeNumber, filteredHadiths]);

  const activeEntry = useMemo(() => {
    if (!activeRaw || !payload) return null;
    return buildEntryForPoster(activeRaw, book, payload.total);
  }, [activeRaw, payload, book]);

  const stepActive = (delta: number) => {
    if (!activeRaw || filteredHadiths.length === 0) return;
    const idx = filteredHadiths.findIndex((h) => h.number === activeRaw.number);
    const currentIdx = idx >= 0 ? idx : 0;
    const nextIdx = (currentIdx + delta + filteredHadiths.length) % filteredHadiths.length;
    setActiveNumber(filteredHadiths[nextIdx].number);
    document.getElementById('classical-book-viewer')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const selectHadith = (num: number) => {
    setActiveNumber(num);
    document.getElementById('classical-book-viewer')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="bg-[#14532D] dark:bg-emerald-950 text-white rounded-2xl p-6 sm:p-8 border border-emerald-900/30 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#E6C98C]">
            {cfg.author}
          </p>
          <p className="font-arabic-uthmani text-lg text-emerald-100" dir="rtl">
            {cfg.arabicHeading}
          </p>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-white">
          {cfg.heading}
        </h1>
        <p className="text-sm text-emerald-100/90 max-w-3xl leading-relaxed">
          {cfg.subtitle}
        </p>
        <div className="pt-1 flex flex-wrap items-center gap-3 text-xs text-[#E6C98C]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            {cfg.dailyNote}
          </span>
          {book === 'bulugh' && ramadanNow && (
            <span className="px-2 py-0.5 rounded bg-amber-500 text-stone-950 font-semibold">
              Ramadan Active — Valid Fasting Hadiths Posting Daily
            </span>
          )}
        </div>
      </section>

      {loading ? (
        <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-12 flex flex-col items-center justify-center gap-3 text-stone-600 dark:text-zinc-300">
          <Loader2 className="w-7 h-7 animate-spin text-[#14532D] dark:text-emerald-400" />
          <p className="text-sm font-medium">Loading {cfg.heading}...</p>
        </div>
      ) : loadError || !payload ? (
        <div className="bg-white dark:bg-[#121916] border border-red-200 dark:border-red-900 rounded-2xl p-8 text-center space-y-2">
          <AlertCircle className="w-6 h-6 text-red-600 mx-auto" />
          <p className="text-sm text-stone-700 dark:text-zinc-300">{loadError}</p>
        </div>
      ) : (
        <>
          {/* Active Hadith Viewer */}
          {activeRaw && activeEntry && (
            <section
              id="classical-book-viewer"
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-8 space-y-4">
                <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => stepActive(-1)}
                      className="min-h-[38px] px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Prev
                    </button>
                    <span className="text-xs font-mono-tabular font-semibold text-stone-700 dark:text-zinc-300 px-1">
                      #{activeRaw.number} / {payload.total}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepActive(1)}
                      className="min-h-[38px] px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-zinc-900 rounded-lg border border-stone-200 dark:border-zinc-800">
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
                  </div>
                </div>

                {displayMode === 'poster' ? (
                  <HadithPoster hadith={activeEntry} logoSrc={logoSrc} />
                ) : (
                  <article className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 space-y-6">
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-stone-200 dark:border-zinc-800">
                      <div className="space-y-1 min-w-0">
                        <p className="text-xs font-semibold text-[#14532D] dark:text-emerald-400">
                          {activeRaw.chapterEnglish} · #{activeRaw.number}
                        </p>
                        <h2 className="font-display text-2xl font-semibold text-stone-950 dark:text-white">
                          {activeRaw.title}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              activeRaw.isValid
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {activeRaw.isValid ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <AlertCircle className="w-3.5 h-3.5" />
                            )}
                            {activeRaw.grade}
                          </span>
                          <span className="text-stone-400">·</span>
                          <span className="text-stone-500 dark:text-zinc-400">
                            {activeRaw.narrator}
                          </span>
                        </div>
                      </div>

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
                          className="font-arabic-uthmani text-2xl sm:text-[26px] leading-[2.15] text-stone-950 dark:text-[#FDF6E3] bg-[#FAF8F4] dark:bg-zinc-900/70 p-5 rounded-xl border border-stone-200 dark:border-zinc-800"
                        >
                          {activeRaw.arabic}
                        </p>
                      </div>
                    )}

                    {showLatin && (
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                          Latin-Arabic Script (Transliteration)
                        </p>
                        <p className="text-sm leading-relaxed italic text-stone-700 dark:text-zinc-300 bg-[#FAF8F4] dark:bg-zinc-900/50 p-4 rounded-xl border border-stone-200 dark:border-zinc-800">
                          {activeRaw.latin}
                        </p>
                      </div>
                    )}

                    {showEnglish && (
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                          English Translation
                        </p>
                        <p className="text-base leading-relaxed text-stone-900 dark:text-zinc-100">
                          {activeRaw.english}
                        </p>
                        <p className="text-xs font-medium text-[#8E6B28] dark:text-[#DFBD7C]">
                          {activeRaw.source}
                        </p>
                      </div>
                    )}
                  </article>
                )}
              </div>

              {/* Chapters Sidebar */}
              <aside className="lg:col-span-4 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                    Chapters ({payload.chapters.length})
                  </h2>
                  <span className="text-xs font-mono-tabular text-stone-500 dark:text-zinc-400">
                    {payload.validCount} valid
                  </span>
                </div>
                <div className="max-h-[460px] overflow-y-auto pr-1 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedChapterId(0);
                      setPage(1);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      selectedChapterId === 0
                        ? 'bg-[#14532D] text-white'
                        : 'text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800/70'
                    }`}
                  >
                    <span>All Chapters</span>
                    <span className="font-mono-tabular">{payload.total}</span>
                  </button>
                  {payload.chapters.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setSelectedChapterId(ch.id);
                        setPage(1);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors ${
                        selectedChapterId === ch.id
                          ? 'bg-[#14532D] text-white'
                          : 'text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800/70'
                      }`}
                    >
                      <span className="truncate">{ch.english}</span>
                      <span className="font-mono-tabular shrink-0 opacity-80">{ch.count}</span>
                    </button>
                  ))}
                </div>
              </aside>
            </section>
          )}

          {/* Search & Index Grid */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-stone-950 dark:text-white">
                  Browse {cfg.heading}
                </h2>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5 tabular-nums">
                  Showing {filteredHadiths.length} hadiths
                  {selectedChapterId !== 0
                    ? ` in ${payload.chapters.find((c) => c.id === selectedChapterId)?.english || ''}`
                    : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder={`Search ${cfg.heading}...`}
                    className="pl-8 pr-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs w-52 sm:w-64"
                  />
                </div>
                {book === 'bulugh' && (
                  <button
                    type="button"
                    onClick={() => {
                      setValidOnly((v) => !v);
                      setPage(1);
                    }}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      validOnly
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : 'bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 border-stone-300 dark:border-zinc-700'
                    }`}
                  >
                    {validOnly ? 'Valid Only (Sahih/Hasan)' : 'Show All Grades'}
                  </button>
                )}
              </div>
            </div>

            {pageItems.length === 0 ? (
              <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-10 text-center text-sm text-stone-500 dark:text-zinc-400">
                No hadiths matched your filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pageItems.map((h) => {
                  const isActive = h.number === activeRaw?.number;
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
                            #{h.number}
                          </span>
                          <span
                            className={`font-semibold truncate ${
                              h.isValid
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {h.isValid ? 'Valid' : 'Weak'} · {h.chapterEnglish}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-semibold text-stone-950 dark:text-white line-clamp-2">
                          {h.title}
                        </h3>
                        <p className="text-xs text-stone-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
                          {h.english}
                        </p>
                      </div>
                      <p className="text-[11px] font-medium text-[#8E6B28] dark:text-[#DFBD7C] truncate pt-2 border-t border-stone-200/80 dark:border-zinc-800">
                        {h.narrator} · {h.grade}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3.5 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold disabled:opacity-40"
                >
                  Previous Page
                </button>
                <span className="text-xs font-mono-tabular text-stone-600 dark:text-zinc-400">
                  Page {safePage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3.5 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold disabled:opacity-40"
                >
                  Next Page
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
