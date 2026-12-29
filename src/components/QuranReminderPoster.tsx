import React, {useEffect, useRef, useState} from 'react';
import {Bookmark, Check, Copy, Download, Maximize2, MessageCircle, Share2, X} from 'lucide-react';
import {DailyReminder} from '../types/bumsa';
import {renderQuranReminderPosterBlob} from '../utils/quranPosterCanvas';
import {buildWhatsappShareHref} from '../utils/whatsappHelpers';

interface QuranReminderPosterProps {
  reminder: DailyReminder;
  isToday?: boolean;
  logoSrc?: string;
  isSaved?: boolean;
  isCopied?: boolean;
  showBookmark?: boolean;
  onCopy?: (rem: DailyReminder) => void;
  onToggleSave?: (id: string) => void;
}

export const QuranReminderPoster: React.FC<QuranReminderPosterProps> = ({
  reminder,
  isToday = false,
  logoSrc,
  isSaved = false,
  isCopied = false,
  showBookmark = false,
  onCopy,
  onToggleSave,
}) => {
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [renderFailed, setRenderFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [localCopied, setLocalCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const blobRef = useRef<Blob | null>(null);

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

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
    setRenderFailed(false);

    renderQuranReminderPosterBlob(reminder, {isIbnKathir, logoSrc})
      .then((blob) => {
        if (!active) return;
        blobRef.current = blob;
        createdUrl = URL.createObjectURL(blob);
        setPosterUrl(createdUrl);
      })
      .catch(() => {
        if (!active) return;
        setRenderFailed(true);
      });

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [
    reminder.id,
    reminder.date,
    reminder.title,
    reminder.arabicText,
    reminder.translation,
    reminder.source,
    reminder.reflection,
    isIbnKathir,
    logoSrc,
  ]);

  const fileName = `BUMSA-Nagongera-Quran-${reminder.date}.png`;

  const handleDownload = async () => {
    try {
      const blob =
        blobRef.current ?? (await renderQuranReminderPosterBlob(reminder, {isIbnKathir, logoSrc}));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      // Ignore transient canvas failure
    }
  };

  const handleShareImage = async () => {
    setSharing(true);
    try {
      const blob =
        blobRef.current ?? (await renderQuranReminderPosterBlob(reminder, {isIbnKathir, logoSrc}));
      const file = new File([blob], fileName, {type: 'image/png'});
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({files: [file]}) &&
        typeof navigator.share === 'function'
      ) {
        await navigator.share({
          files: [file],
          title: `BUMSA Nagongera Campus — ${reminder.title}`,
          text: `${reminder.title}\n${reminder.source}\nBUMSA Nagongera Campus`,
        });
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setSharing(false);
        return;
      }
    } finally {
      setSharing(false);
    }

    // Fallback: open the full-screen poster image so the user can save or share directly
    if (posterUrl) {
      setLightboxOpen(true);
    } else {
      await handleDownload();
    }
  };

  const handleCopy = async () => {
    if (onCopy) {
      onCopy(reminder);
      return;
    }
    try {
      await navigator.clipboard.writeText(
        `${reminder.title}\n\n${reminder.arabicText}\n"${reminder.translation}"\n— ${reminder.source}\n\n${reminder.reflection}\n\nBUMSA Nagongera Campus`
      );
      setLocalCopied(true);
      window.setTimeout(() => setLocalCopied(false), 2000);
    } catch {
      // Ignore clipboard denial
    }
  };

  const copiedState = isCopied || localCopied;

  return (
    <>
      <article
        className={`rounded-2xl overflow-hidden bg-white dark:bg-[#121916] border transition-shadow ${
          isToday
            ? 'border-[#C8A464]/70 dark:border-[#C8A464]/60 shadow-md'
            : 'border-stone-200 dark:border-zinc-800 shadow-sm'
        }`}
      >
        {/* Top bar label */}
        <div className="px-4 py-2.5 flex items-center justify-between gap-2 border-b border-stone-200 dark:border-zinc-800 bg-[#FAF8F4] dark:bg-zinc-900/60">
          <span className="text-[11px] font-semibold text-[#14532D] dark:text-emerald-400 truncate">
            {isToday ? "Today's Poster · " : ''}
            {isIbnKathir ? 'Tafsir Ibn Kathir' : "Daily Qur'an Reminder"}
          </span>
          <span className="text-[11px] font-mono-tabular text-stone-500 dark:text-zinc-400 shrink-0">
            {reminder.date}
          </span>
        </div>

        {/* Real generated PNG poster image */}
        <div className="bg-[#092615] relative">
          {posterUrl ? (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="group relative block w-full focus:outline-none"
              aria-label={`View full poster image for ${reminder.title}`}
            >
              <img
                src={posterUrl}
                alt={`Daily Qur'an Reminder poster: ${reminder.title} — BUMSA Nagongera Campus`}
                className="w-full h-auto block select-auto"
              />
              <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/65 text-white text-[11px] font-medium">
                <Maximize2 className="w-3 h-3" />
                View Full Image
              </span>
            </button>
          ) : renderFailed ? (
            <div className="p-6 text-center space-y-3 bg-gradient-to-br from-[#092615] via-[#124627] to-[#071D10] text-white">
              <p className="font-display text-lg font-semibold">{reminder.title}</p>
              <p className="font-arabic-uthmani text-2xl leading-loose text-[#FDF6E3]">
                {reminder.arabicText}
              </p>
              <p className="text-sm italic text-[#F3EFE6]">&ldquo;{reminder.translation}&rdquo;</p>
              <p className="text-xs text-[#D9BC82]">{reminder.source}</p>
              <p className="text-xs text-[#F3F4F1]/90 leading-relaxed">{reminder.reflection}</p>
              <p className="pt-3 border-t border-[#C8A464]/45 font-display text-sm font-bold text-[#F7E4B5]">
                BUMSA Nagongera Campus
              </p>
            </div>
          ) : (
            <div className="aspect-[4/5] w-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#092615] via-[#124627] to-[#071D10] text-[#E6C98C] p-6 text-center">
              <div className="w-7 h-7 rounded-full border-2 border-[#C8A464]/35 border-t-[#E6C98C] animate-spin" />
              <p className="text-xs font-medium tracking-wide">Preparing poster image...</p>
            </div>
          )}
        </div>

        {/* Crisp action bar under the poster image */}
        <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121916]">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Save Image
            </button>
            <button
              type="button"
              onClick={handleShareImage}
              disabled={sharing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-[#14532D] dark:text-emerald-300 text-xs font-semibold transition-colors disabled:opacity-60"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={buildWhatsappShareHref(shareMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-md border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-stone-600 dark:text-zinc-300"
              title="Send text to WhatsApp"
              aria-label="Send text to WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="p-1.5 rounded-md border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-stone-600 dark:text-zinc-300"
              title="Copy verse text"
              aria-label="Copy verse text"
            >
              {copiedState ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
            {showBookmark && onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(reminder.id)}
                className={`p-1.5 rounded-md border transition-colors ${
                  isSaved
                    ? 'border-[#14532D] bg-emerald-50 text-[#14532D] dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800'
                }`}
                title={isSaved ? 'Remove bookmark' : 'Bookmark verse'}
                aria-label={isSaved ? 'Remove bookmark' : 'Bookmark verse'}
              >
                <Bookmark className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </article>

      {/* Full-screen lightbox for viewing/long-pressing the poster image */}
      {lightboxOpen && posterUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4 gap-3"
          role="dialog"
          aria-modal="true"
          aria-label="Daily Qur'an Reminder poster"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="w-full max-w-md flex items-center justify-between text-white">
            <span className="text-xs font-medium text-white/80 truncate">
              Hold image to save or use Download
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
              aria-label="Close full image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <img
            src={posterUrl}
            alt={`Daily Qur'an Reminder poster: ${reminder.title} — BUMSA Nagongera Campus`}
            className="max-h-[80vh] w-auto rounded-xl shadow-2xl border border-[#C8A464]/40"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              void handleDownload();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            Download Poster Image (PNG)
          </button>
        </div>
      )}
    </>
  );
};
