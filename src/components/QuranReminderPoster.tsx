import React, {useState} from 'react';
import {Bookmark, Check, Copy, Download, MessageCircle} from 'lucide-react';
import {DailyReminder} from '../types/bumsa';
import {downloadQuranReminderPoster} from '../utils/quranPosterCanvas';
import {buildWhatsappShareHref} from '../utils/whatsappHelpers';

interface QuranReminderPosterProps {
  reminder: DailyReminder;
  isToday?: boolean;
  isSaved: boolean;
  isCopied: boolean;
  showBookmark: boolean;
  onCopy: (rem: DailyReminder) => void;
  onToggleSave: (id: string) => void;
}

const CornerStar: React.FC<{className?: string}> = ({className = ''}) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className={`w-6 h-6 text-[#C8A464]/35 pointer-events-none select-none ${className}`}
  >
    <rect x="8" y="8" width="16" height="16" stroke="currentColor" strokeWidth="1.2" />
    <rect
      x="8"
      y="8"
      width="16"
      height="16"
      transform="rotate(45 16 16)"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <circle cx="16" cy="16" r="3" stroke="currentColor" strokeWidth="1" />
  </svg>
);

export const QuranReminderPoster: React.FC<QuranReminderPosterProps> = ({
  reminder,
  isToday = false,
  isSaved,
  isCopied,
  showBookmark,
  onCopy,
  onToggleSave,
}) => {
  const [downloading, setDownloading] = useState(false);

  const isIbnKathir =
    reminder.id.startsWith('ibn-kathir-') ||
    reminder.source.toLowerCase().includes('ibn kathir');

  const shareMessage = [
    '*BUMSA Nagongera Campus · Daily Qur’an Reminder*',
    `*${reminder.title}*`,
    '',
    reminder.arabicText,
    `"${reminder.translation}"`,
    `— ${reminder.source}`,
    '',
    isIbnKathir ? `*Tafsir Ibn Kathir:* ${reminder.reflection}` : reminder.reflection,
    '',
    'BUMSA Nagongera Campus',
  ].join('\n');

  const handleDownloadPoster = async () => {
    setDownloading(true);
    try {
      await downloadQuranReminderPoster(reminder, {isIbnKathir});
    } catch {
      // Ignore transient canvas failure silently
    } finally {
      setDownloading(false);
    }
  };

  return (
    <article
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#092615] via-[#124627] to-[#071D10] text-white shadow-lg ${
        isToday
          ? 'ring-2 ring-[#C8A464]/70'
          : 'ring-1 ring-[#C8A464]/35'
      }`}
    >
      {/* Subtle gold radial ambient highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(200,164,100,0.16),transparent_62%)]"
      />

      {/* Inner gold poster frame */}
      <div className="relative m-2.5 sm:m-3 rounded-xl border border-[#C8A464]/45 px-5 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-5 flex flex-col justify-between gap-4">
        {/* Corner geometric ornaments */}
        <CornerStar className="absolute top-2.5 left-2.5" />
        <CornerStar className="absolute top-2.5 right-2.5" />
        <CornerStar className="absolute bottom-2.5 left-2.5" />
        <CornerStar className="absolute bottom-2.5 right-2.5" />

        {/* Poster header bar */}
        <div className="flex items-start justify-between gap-3 pt-1">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E6C98C]">
              {isToday ? "Today's Verse · " : ''}
              {isIbnKathir ? 'Tafsir Ibn Kathir' : "Daily Qur'an Reminder"}
            </p>
            <p className="text-[11px] font-mono-tabular text-[#F3EFE6]/70 mt-0.5">
              {reminder.date}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPoster}
              disabled={downloading}
              className="p-1.5 rounded-md border border-[#C8A464]/45 bg-black/25 hover:bg-[#C8A464]/20 text-[#F7E4B5] transition-colors disabled:opacity-60"
              title="Download poster image"
              aria-label="Download poster image"
            >
              <Download className={`w-3.5 h-3.5 ${downloading ? 'animate-pulse' : ''}`} />
            </button>
            <a
              href={buildWhatsappShareHref(shareMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-md border border-emerald-400/40 bg-emerald-950/60 hover:bg-emerald-900/70 text-emerald-200 transition-colors"
              title="Share to WhatsApp"
              aria-label="Share poster to WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => onCopy(reminder)}
              className="p-1.5 rounded-md border border-white/20 bg-black/20 hover:bg-white/10 text-[#F3EFE6] transition-colors"
              title="Copy verse text"
              aria-label="Copy verse text"
            >
              {isCopied ? (
                <Check className="w-3.5 h-3.5 text-emerald-300" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
            {showBookmark && (
              <button
                type="button"
                onClick={() => onToggleSave(reminder.id)}
                className={`p-1.5 rounded-md border transition-colors ${
                  isSaved
                    ? 'border-[#E6C98C] bg-[#C8A464]/30 text-[#F7E4B5]'
                    : 'border-white/20 bg-black/20 hover:bg-white/10 text-[#F3EFE6]'
                }`}
                title={isSaved ? 'Remove bookmark' : 'Bookmark verse'}
                aria-label={isSaved ? 'Remove bookmark' : 'Bookmark verse'}
              >
                <Bookmark className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Poster centerpiece */}
        <div className="text-center space-y-4 py-1">
          <h3 className="font-display text-lg sm:text-xl font-semibold text-white leading-snug">
            {reminder.title}
          </h3>

          <p className="font-arabic-uthmani text-2xl sm:text-[26px] leading-[2.05] text-[#FDF6E3] px-1">
            {reminder.arabicText}
          </p>

          {/* Antique gold diamond divider */}
          <div className="flex items-center justify-center gap-3 py-0.5" aria-hidden="true">
            <span className="h-px w-16 bg-[#C8A464]/50" />
            <span className="w-2 h-2 rotate-45 bg-[#D4B06A]" />
            <span className="h-px w-16 bg-[#C8A464]/50" />
          </div>

          <p className="font-display text-[15px] italic text-[#F3EFE6] leading-relaxed">
            &ldquo;{reminder.translation}&rdquo;
          </p>

          <p className="text-xs font-semibold tracking-wide text-[#D9BC82]">
            {reminder.source}
          </p>
        </div>

        {/* Tafsir Ibn Kathir commentary inset */}
        {reminder.reflection && (
          <div className="rounded-xl bg-black/25 border border-[#C8A464]/25 p-4 text-center space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E6C98C]">
              {isIbnKathir ? 'Tafsir Ibn Kathir' : 'Reflection'}
            </p>
            <p className="text-xs sm:text-[13px] text-[#F3F4F1]/90 leading-relaxed">
              {reminder.reflection}
            </p>
          </div>
        )}

        {/* Grounded branded footer explicitly naming BUMSA Nagongera Campus */}
        <footer className="pt-3.5 mt-1 border-t border-[#C8A464]/45 flex flex-col items-center text-center gap-1">
          <div className="flex items-center justify-center gap-2">
            <img
              src="/bumsa-icon-192.png"
              alt="BUMSA logo"
              className="w-6 h-6 rounded-full ring-1 ring-[#C8A464]/70 object-cover shrink-0"
            />
            <span className="font-display text-sm sm:text-base font-bold tracking-wide text-[#F7E4B5]">
              BUMSA Nagongera Campus
            </span>
          </div>
          <p className="text-[10px] text-[#F3EFE6]/65 tracking-wide">
            Busitema University Muslim Students Association
          </p>
        </footer>
      </div>
    </article>
  );
};
