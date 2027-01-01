import React, {useEffect, useRef, useState} from 'react';
import {Check, Copy, Download, Maximize2, MessageCircle, Share2, X} from 'lucide-react';
import type {BookHadithEntry} from '../data/ramadanContent';
import {renderHadithPosterBlob} from '../utils/hadithPosterCanvas';
import {buildWhatsappShareHref} from '../utils/whatsappHelpers';

interface HadithPosterProps {
  hadith: BookHadithEntry;
  dateLabel?: string;
  isDaily?: boolean;
  logoSrc?: string;
}

export const HadithPoster: React.FC<HadithPosterProps> = ({
  hadith,
  dateLabel,
  isDaily = false,
  logoSrc,
}) => {
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [renderFailed, setRenderFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const blobRef = useRef<Blob | null>(null);

  const displayBookName = hadith.bookTitle || "Arba'un al-Nawawi";
  const slug = displayBookName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const totalPart = hadith.totalCount ? `/${hadith.totalCount}` : '';
  const fileName = `BUMSA-Nagongera-${slug}-Hadith-${String(hadith.number).padStart(2, '0')}.png`;

  const shareMessage = [
    `*BUMSA Nagongera Campus · ${displayBookName} (#${hadith.number}${totalPart})*`,
    `*${hadith.title}*`,
    hadith.grade ? `_Grade: ${hadith.grade}_` : '',
    '',
    hadith.arabic,
    '',
    `*Transliteration:* ${hadith.latin}`,
    '',
    `"${hadith.english}"`,
    `— Narrated by ${hadith.narrator} (${hadith.source})`,
    '',
    `*Meaning:* ${hadith.meaning}`,
    ...(hadith.lessons.length > 0
      ? ['', '*Lessons Learned:*', ...hadith.lessons.map((l, i) => `${i + 1}. ${l}`)]
      : []),
    '',
    'BUMSA Nagongera Campus',
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n');

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
    setRenderFailed(false);
    setPosterUrl(null);
    blobRef.current = null;

    renderHadithPosterBlob(hadith, {dateLabel, isDaily, logoSrc})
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
  }, [hadith, dateLabel, isDaily, logoSrc]);

  const handleDownload = async () => {
    try {
      const blob =
        blobRef.current ?? (await renderHadithPosterBlob(hadith, {dateLabel, isDaily, logoSrc}));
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

  const handleShare = async () => {
    setSharing(true);
    try {
      const blob =
        blobRef.current ?? (await renderHadithPosterBlob(hadith, {dateLabel, isDaily, logoSrc}));
      const file = new File([blob], fileName, {type: 'image/png'});
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({files: [file]}) &&
        typeof navigator.share === 'function'
      ) {
        await navigator.share({
          files: [file],
          title: `${displayBookName} — Hadith #${hadith.number}: ${hadith.title}`,
          text: `Hadith #${hadith.number}${totalPart} — ${hadith.title}\nBUMSA Nagongera Campus`,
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

    if (posterUrl) {
      setLightboxOpen(true);
    } else {
      await handleDownload();
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareMessage.replace(/\*/g, ''));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard denial
    }
  };

  return (
    <>
      <article
        className={`rounded-2xl overflow-hidden bg-white dark:bg-[#121916] border transition-shadow ${
          isDaily
            ? 'border-[#C8A464]/70 dark:border-[#C8A464]/60 shadow-md'
            : 'border-stone-200 dark:border-zinc-800 shadow-sm'
        }`}
      >
        <div className="px-4 py-2.5 flex items-center justify-between gap-2 border-b border-stone-200 dark:border-zinc-800 bg-[#FAF8F4] dark:bg-zinc-900/60">
          <span className="text-[11px] font-semibold text-[#14532D] dark:text-emerald-400 truncate">
            {isDaily
              ? `Daily Hadith · ${hadith.bookTitle || "Arba'un al-Nawawi"} (#${hadith.number}${totalPart})`
              : `${hadith.bookTitle || "Arba'un al-Nawawi"} · Hadith #${hadith.number}${totalPart}`}
          </span>
          <span className="text-[11px] font-mono-tabular text-stone-500 dark:text-zinc-400 shrink-0">
            {dateLabel || hadith.grade || hadith.collectionPart}
          </span>
        </div>

        <div className="bg-[#092615] relative">
          {posterUrl ? (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="group relative block w-full focus:outline-none"
              aria-label={`View full poster image for Hadith ${hadith.number}: ${hadith.title}`}
            >
              <img
                src={posterUrl}
                alt={`${displayBookName} Hadith #${hadith.number}: ${hadith.title} — BUMSA Nagongera Campus`}
                className="w-full h-auto block select-auto"
              />
              <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/65 text-white text-[11px] font-medium">
                <Maximize2 className="w-3 h-3" />
                View Full Image
              </span>
            </button>
          ) : renderFailed ? (
            <div className="p-6 text-center space-y-3 bg-gradient-to-br from-[#092615] via-[#124627] to-[#071D10] text-white">
              <p className="font-display text-lg font-semibold">
                Hadith #{hadith.number}: {hadith.title}
              </p>
              <p className="font-arabic-uthmani text-xl leading-loose text-[#FDF6E3]">
                {hadith.arabic}
              </p>
              <p className="text-xs italic text-[#F3EFE6]/85">{hadith.latin}</p>
              <p className="text-sm italic text-[#F3EFE6]">&ldquo;{hadith.english}&rdquo;</p>
              <p className="text-xs text-[#D9BC82]">
                {hadith.narrator} · {hadith.source}
              </p>
              <div className="text-left text-xs space-y-1.5 pt-2 border-t border-[#C8A464]/30">
                <p className="font-semibold text-[#E6C98C]">Meaning</p>
                <p>{hadith.meaning}</p>
                <p className="font-semibold text-[#E6C98C] pt-1">Lessons Learned</p>
                <ul className="list-disc pl-4 space-y-1">
                  {hadith.lessons.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ul>
              </div>
              <p className="pt-3 border-t border-[#C8A464]/45 font-display text-sm font-bold text-[#F7E4B5]">
                BUMSA Nagongera Campus
              </p>
            </div>
          ) : (
            <div className="aspect-[4/5] w-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#092615] via-[#124627] to-[#071D10] text-[#E6C98C] p-6 text-center">
              <div className="w-7 h-7 rounded-full border-2 border-[#C8A464]/35 border-t-[#E6C98C] animate-spin" />
              <p className="text-xs font-medium tracking-wide">
                Preparing Hadith #{hadith.number} poster image...
              </p>
            </div>
          )}
        </div>

        <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121916]">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleDownload()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Save Image
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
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
              title="Send Hadith to WhatsApp"
              aria-label="Send Hadith to WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="p-1.5 rounded-md border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-stone-600 dark:text-zinc-300"
              title="Copy Hadith text"
              aria-label="Copy Hadith text"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </article>

      {lightboxOpen && posterUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4 gap-3"
          role="dialog"
          aria-modal="true"
          aria-label={`Hadith #${hadith.number} poster`}
          onClick={() => setLightboxOpen(false)}
        >
          <div className="w-full max-w-md flex items-center justify-between text-white">
            <span className="text-xs font-medium text-white/80 truncate">
              Hold image to save or tap Download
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
            alt={`${displayBookName} Hadith #${hadith.number}: ${hadith.title}`}
            className="max-h-[80vh] w-auto rounded-xl shadow-2xl border border-[#C8A464]/40 overflow-y-auto"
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
            Download Hadith Poster (PNG)
          </button>
        </div>
      )}
    </>
  );
};
