import React, {useMemo, useState} from 'react';
import {
  BookMarked,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  FileText,
  Printer,
  ScrollText,
} from 'lucide-react';
import {AboutBookPage, DEFAULT_ABOUT_CONSTITUTION_PAGES} from '../data/aboutAndConstitution';
import {BUMSA_LOGO_IMAGE, HERO_MOSQUE_IMAGE} from '../data/seedData';
import {CampusBrandingConfig} from '../types/bumsa';

interface AboutConstitutionViewProps {
  branding: CampusBrandingConfig;
  customPages: AboutBookPage[];
}

export const AboutConstitutionView: React.FC<AboutConstitutionViewProps> = ({
  branding,
  customPages,
}) => {
  const pages = useMemo(() => {
    const base =
      customPages.length > 0 ? customPages : DEFAULT_ABOUT_CONSTITUTION_PAGES;

    if (!branding.constitutionCustomText?.trim()) {
      return base;
    }

    // Split uploaded custom constitution text into paginated chapters (~1600 chars per page)
    const aboutOnly = base.filter((p) => p.sectionGroup === 'About BUMSA (Est. 2007)');
    const rawChunks = branding.constitutionCustomText
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean);

    const groupedPages: AboutBookPage[] = [];
    let currentParagraphs: string[] = [];
    let currentCharCount = 0;
    let pageIdx = aboutOnly.length + 1;

    for (const chunk of rawChunks) {
      currentParagraphs.push(chunk);
      currentCharCount += chunk.length;
      if (currentCharCount >= 1400 || currentParagraphs.length >= 5) {
        groupedPages.push({
          pageNumber: pageIdx,
          sectionGroup: 'BUMSA Constitution',
          chapterLabel: `Page ${String(pageIdx).padStart(2, '0')} · Uploaded Constitution`,
          title: currentParagraphs[0].slice(0, 80),
          subtitle: branding.constitutionTitle || 'Official BUMSA Constitution',
          paragraphs: currentParagraphs,
        });
        pageIdx += 1;
        currentParagraphs = [];
        currentCharCount = 0;
      }
    }
    if (currentParagraphs.length > 0) {
      groupedPages.push({
        pageNumber: pageIdx,
        sectionGroup: 'BUMSA Constitution',
        chapterLabel: `Page ${String(pageIdx).padStart(2, '0')} · Uploaded Constitution`,
        title: currentParagraphs[0].slice(0, 80),
        subtitle: branding.constitutionTitle || 'Official BUMSA Constitution',
        paragraphs: currentParagraphs,
      });
    }

    return [...aboutOnly, ...groupedPages];
  }, [customPages, branding.constitutionCustomText, branding.constitutionTitle]);

  const [currentPageNum, setCurrentPageNum] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'paginated' | 'all'>('paginated');
  const [showPdfEmbed, setShowPdfEmbed] = useState<boolean>(false);
  const [groupFilter, setGroupFilter] = useState<
    'All' | 'About BUMSA (Est. 2007)' | 'BUMSA Constitution'
  >('All');

  const activePage =
    pages.find((p) => p.pageNumber === currentPageNum) ?? pages[0];

  const visibleList = pages.filter((p) =>
    groupFilter === 'All' ? true : p.sectionGroup === groupFilter
  );

  const mosquePhoto = branding.mosquePhotoDataUrl || HERO_MOSQUE_IMAGE;
  const logoSrc = branding.logoDataUrl || BUMSA_LOGO_IMAGE;

  const progressPct = Math.round((currentPageNum / pages.length) * 100);

  return (
    <div className="space-y-8">
      {/* Institutional Monograph Header */}
      <section className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <img
            src={logoSrc}
            alt="BUMSA Official Emblem"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-xl object-cover border border-stone-200 dark:border-zinc-700 bg-[#FAF7F2] shrink-0"
          />
          <div>
            <p className="text-xs font-medium text-[#14532D] dark:text-emerald-400">
              Busitema University Muslim Students Association · Founded 2007
            </p>
            <h1 className="font-display text-3xl font-semibold text-stone-950 dark:text-white mt-1">
              About BUMSA &amp; Official Constitution
            </h1>
            <p className="text-sm text-stone-600 dark:text-zinc-300 mt-1">
              Complete {pages.length}-page institutional history, mission framework, and
              constitutional compendium for BUMSA Nagongera Campus.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-zinc-900 rounded-lg border border-stone-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setViewMode('paginated')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'paginated'
                  ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-zinc-400'
              }`}
            >
              Page Reader ({pages.length} Pages)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'all'
                  ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-zinc-400'
              }`}
            >
              Full Compendium
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Booklet
          </button>
        </div>
      </section>

      {/* Official Uploaded PDF Constitution Attachment Banner & Inline Reader */}
      {branding.constitutionPdfDataUrl && (
        <section className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
          <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-[#14532D] dark:text-emerald-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-stone-950 dark:text-white">
                  Official BUMSA Constitution PDF:{' '}
                  {branding.constitutionFileName || 'BUMSA_Constitution_2020.pdf'}
                </p>
                <p className="text-xs text-stone-500 dark:text-zinc-400">
                  {branding.constitutionUpdatedAt || 'Adopted 2020'} · View original 46-page PDF or
                  download for offline reference
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowPdfEmbed((prev) => !prev)}
                className="px-4 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold text-stone-800 dark:text-zinc-100 hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                {showPdfEmbed ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    Hide PDF Viewer
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    View Original PDF
                  </>
                )}
              </button>
              <a
                href={branding.constitutionPdfDataUrl}
                download={branding.constitutionFileName || 'BUMSA_Constitution_2020.pdf'}
                className="px-4 py-2 rounded-lg bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#0F4022] whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Download Official PDF
              </a>
            </div>
          </div>

          {showPdfEmbed && (
            <div className="border-t border-stone-200 dark:border-zinc-800 bg-stone-100 dark:bg-zinc-950">
              <iframe
                src={branding.constitutionPdfDataUrl}
                title="Official BUMSA Constitution PDF"
                className="w-full h-[640px]"
              />
            </div>
          )}
        </section>
      )}

      {/* Main Split: Chapter Index Sidebar + Editorial Reading Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Table of Contents (Pages 1 - 16+) */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-stone-950 dark:text-white flex items-center gap-2">
              <BookMarked className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
              Contents ({pages.length} Pages)
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-zinc-900 rounded-lg border border-stone-200 dark:border-zinc-800 text-[11px]">
            {(
              [
                ['All', 'All'],
                ['About BUMSA (Est. 2007)', 'About (2007)'],
                ['BUMSA Constitution', 'Constitution'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setGroupFilter(val)}
                className={`flex-1 py-1.5 rounded font-medium transition-colors ${
                  groupFilter === val
                    ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                    : 'text-stone-600 dark:text-zinc-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="max-h-[560px] overflow-y-auto divide-y divide-stone-200 dark:divide-zinc-800 pr-1">
            {visibleList.map((page) => {
              const isSelected = viewMode === 'paginated' && page.pageNumber === currentPageNum;
              return (
                <button
                  key={page.pageNumber}
                  type="button"
                  onClick={() => {
                    setViewMode('paginated');
                    setCurrentPageNum(page.pageNumber);
                  }}
                  className={`w-full py-2.5 px-3 text-left rounded-lg transition-colors flex items-start gap-3 ${
                    isSelected
                      ? 'bg-[#14532D] text-white'
                      : 'hover:bg-stone-50 dark:hover:bg-zinc-900 text-stone-800 dark:text-zinc-200'
                  }`}
                >
                  <span
                    className={`font-mono-tabular text-xs font-semibold pt-0.5 shrink-0 ${
                      isSelected ? 'text-emerald-200' : 'text-stone-400 dark:text-zinc-500'
                    }`}
                  >
                    {String(page.pageNumber).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{page.title}</p>
                    <p
                      className={`text-[11px] truncate ${
                        isSelected ? 'text-emerald-100' : 'text-stone-500 dark:text-zinc-400'
                      }`}
                    >
                      {page.sectionGroup}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Editorial Reading Surface */}
        <div className="lg:col-span-8 space-y-6">
          {viewMode === 'paginated' && activePage ? (
            <article className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
              {/* Reading depth bar */}
              <div className="h-1 bg-stone-100 dark:bg-zinc-800">
                <div
                  className="h-full bg-[#14532D] dark:bg-emerald-500 transition-all duration-200"
                  style={{width: `${progressPct}%`}}
                />
              </div>

              <div className="p-7 sm:p-10 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-400">
                  <span className="font-mono-tabular uppercase tracking-wider">
                    {activePage.chapterLabel}
                  </span>
                  <span>
                    Page {activePage.pageNumber} of {pages.length}
                  </span>
                </div>

                <div className="pb-5 border-b border-stone-200 dark:border-zinc-800 space-y-2">
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-950 dark:text-white leading-tight text-balance">
                    {activePage.title}
                  </h2>
                  <p className="text-sm text-stone-500 dark:text-zinc-400">
                    {activePage.subtitle}
                  </p>
                </div>

                {activePage.pageNumber === 1 && (
                  <div className="rounded-xl overflow-hidden border border-stone-200 dark:border-zinc-800">
                    <img
                      src={mosquePhoto}
                      alt="Busitema University Nagongera Campus Mosque"
                      referrerPolicy="no-referrer"
                      className="w-full h-64 sm:h-72 object-cover object-[center_28%]"
                    />
                    <p className="px-4 py-2 text-xs italic text-stone-500 dark:text-zinc-400 bg-[#FAF8F4] dark:bg-zinc-900">
                      Fig. 1 — Nagongera Campus Mosque, spiritual anchor of BUMSA Nagongera (Association founded 2007).
                    </p>
                  </div>
                )}

                <div className="space-y-4 max-w-prose text-[15px] leading-[1.8] text-stone-700 dark:text-zinc-300">
                  {activePage.paragraphs.map((para, idx) => (
                    <p
                      key={idx}
                      className={
                        idx === 0
                          ? 'first-letter:text-4xl first-letter:font-display first-letter:font-semibold first-letter:float-left first-letter:mr-2.5 first-letter:leading-none first-letter:text-[#14532D] dark:first-letter:text-emerald-400'
                          : ''
                      }
                    >
                      {para}
                    </p>
                  ))}
                </div>

                {activePage.keyPoints && activePage.keyPoints.length > 0 && (
                  <div className="pt-4 border-t border-stone-200 dark:border-zinc-800 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400 flex items-center gap-1.5">
                      <ScrollText className="w-3.5 h-3.5" />
                      Key Provisions &amp; Summary
                    </p>
                    <ul className="space-y-1.5 text-sm text-stone-700 dark:text-zinc-300 list-disc list-inside">
                      {activePage.keyPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {activePage.quote && (
                  <blockquote className="py-5 border-y border-stone-200 dark:border-zinc-800 text-center space-y-1.5">
                    <p className="font-display text-lg italic text-stone-900 dark:text-white">
                      &ldquo;{activePage.quote.text}&rdquo;
                    </p>
                    <footer className="text-xs text-stone-500 dark:text-zinc-400">
                      — {activePage.quote.citation}
                    </footer>
                  </blockquote>
                )}

                {/* Pagination Controls */}
                <div className="pt-4 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    disabled={currentPageNum <= 1}
                    onClick={() => setCurrentPageNum((p) => Math.max(1, p - 1))}
                    className="px-4 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1.5 hover:bg-stone-50 dark:hover:bg-zinc-800"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous Page
                  </button>
                  <span className="font-mono-tabular text-xs text-stone-500 dark:text-zinc-400">
                    {currentPageNum} / {pages.length}
                  </span>
                  <button
                    type="button"
                    disabled={currentPageNum >= pages.length}
                    onClick={() => setCurrentPageNum((p) => Math.min(pages.length, p + 1))}
                    className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1.5"
                  >
                    Next Page
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ) : (
            <div className="space-y-6">
              {visibleList.map((page) => (
                <article
                  key={page.pageNumber}
                  className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-7 sm:p-9 space-y-4"
                >
                  <p className="font-mono-tabular text-xs text-[#14532D] dark:text-emerald-400">
                    {page.chapterLabel} · {page.sectionGroup}
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-stone-950 dark:text-white">
                    {page.title}
                  </h2>
                  <div className="space-y-3 max-w-prose text-[15px] leading-[1.75] text-stone-700 dark:text-zinc-300">
                    {page.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
