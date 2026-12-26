import React, {useEffect, useState} from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  RefreshCw,
  Share2,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import {useOnlineStatus, usePWAInstall} from '../hooks/usePWAInstall';

const AUTO_UPDATE_STORAGE_KEY = 'bumsa_auto_update_v1';

function readAutoUpdatePref(): boolean {
  try {
    return localStorage.getItem(AUTO_UPDATE_STORAGE_KEY) !== '0';
  } catch {
    return true;
  }
}

function writeAutoUpdatePref(enabled: boolean): void {
  try {
    localStorage.setItem(AUTO_UPDATE_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('bumsa-auto-update-changed'));
  }
}

const SHARED_PLATFORM_URL =
  'https://ais-pre-347zrj2aujgj6shogdolel-782885069280.europe-west1.run.app';

function getPlatformShareUrl(): {
  url: string;
  hostname: string;
  isPreviewUrl: boolean;
} {
  if (typeof window === 'undefined') {
    return {url: SHARED_PLATFORM_URL, hostname: '', isPreviewUrl: false};
  }
  const hostname = window.location.hostname;
  const isDevUrl = hostname.startsWith('ais-dev-');
  const isPreUrl = hostname.startsWith('ais-pre-');
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
  if (isDevUrl || isLocal) {
    return {url: SHARED_PLATFORM_URL, hostname, isPreviewUrl: true};
  }
  return {
    url: `${window.location.origin}/`,
    hostname,
    isPreviewUrl: isPreUrl,
  };
}

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({compact = false}) => {
  const {isInstallable, isInstalled, isIOS, isInIframe, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const {url: platformUrl, isPreviewUrl} = getPlatformShareUrl();

  const handleInstallClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors whitespace-nowrap shrink-0 ${
          isInstallable
            ? 'bg-[#14532D] hover:bg-[#0F4022] dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white'
            : 'border border-stone-300 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900 hover:bg-stone-50 dark:hover:bg-zinc-800 text-stone-900 dark:text-zinc-100'
        } ${compact ? 'px-3 py-2 text-xs w-full' : 'px-4 py-2.5 text-sm'}`}
      >
        <Download className="w-4 h-4 shrink-0" />
        Install App
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-[#14532D] dark:text-emerald-400 shrink-0" />
                <h3 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                  Install BUMSA App
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-zinc-800"
                aria-label="Close installation guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInIframe && platformUrl && (
              <a
                href={platformUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Open in Browser to Install
              </a>
            )}

            {isIOS ? (
              <ol className="text-sm text-stone-700 dark:text-zinc-300 space-y-2 list-decimal list-inside">
                <li>
                  Open this page in <strong>Safari</strong>, then tap <strong>Share</strong>.
                </li>
                <li>
                  Tap <strong>Add to Home Screen</strong>.
                </li>
              </ol>
            ) : (
              <ol className="text-sm text-stone-700 dark:text-zinc-300 space-y-2 list-decimal list-inside">
                <li>
                  Open this page in <strong>Chrome</strong> and tap the <strong>&#8942;</strong> menu.
                </li>
                <li>
                  Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </li>
              </ol>
            )}

            {isPreviewUrl && (
              <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800 rounded-lg p-3 leading-relaxed">
                Tip: Publishing the app gives every student a direct public link that installs
                without needing any extra sign-in.
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 text-stone-800 dark:text-zinc-200 text-sm font-semibold hover:bg-stone-50 dark:hover:bg-zinc-800"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
};

interface ShareAppButtonProps {
  compact?: boolean;
}

export const ShareAppButton: React.FC<ShareAppButtonProps> = ({compact = false}) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const {url: appUrl, isPreviewUrl} = getPlatformShareUrl();
  const shareMessage = `Assalamu Alaikum! Open the BUMSA Nagongera Campus platform here:\n${appUrl}`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'BUMSA Nagongera Campus Platform',
          text: 'Assalamu Alaikum! Open the BUMSA Nagongera Campus platform directly:',
          url: appUrl,
        });
        return;
      } catch {
        // Fallback to modal
      }
    }
    setOpen(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleShare}
        className={`inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-stone-800 dark:text-zinc-100 font-medium transition-colors whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-2 text-xs w-full' : 'px-4 py-2.5 text-sm'
        }`}
      >
        <Share2 className="w-4 h-4 shrink-0" />
        Share with Members
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                Share BUMSA Nagongera Platform
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-zinc-800"
                aria-label="Close share dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-stone-600 dark:text-zinc-300 leading-relaxed">
              When someone clicks this link, it takes them straight to the BUMSA Nagongera Campus
              platform where they can register, browse, and install the app.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={appUrl}
                aria-label="BUMSA Platform URL"
                className="flex-1 px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-700 bg-[#FAF8F4] dark:bg-zinc-900 text-xs font-mono-tabular"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="px-3.5 py-2 rounded-lg bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <a
              href={appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open BUMSA Platform
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full py-2.5 rounded-lg border border-[#14532D] text-[#14532D] dark:text-emerald-400 dark:border-emerald-600 text-center text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
            >
              Share via WhatsApp Group
            </a>
            {isPreviewUrl && (
              <p className="text-[11px] text-stone-500 dark:text-zinc-400 leading-relaxed">
                Note: Once you publish the app, sharing from the published address guarantees every
                student opens it directly with zero extra sign-in.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export interface AppUpdateControlProps {
  compact?: boolean;
  variant?: 'sidebar' | 'banner';
  onForceSync?: () => Promise<{ok: boolean; updated: boolean; message: string}>;
}

export const AppUpdateControl: React.FC<AppUpdateControlProps> = ({
  compact = false,
  variant = 'sidebar',
  onForceSync,
}) => {
  const {isInstalled} = usePWAInstall();
  const isOnline = useOnlineStatus();
  const [autoUpdate, setAutoUpdate] = useState<boolean>(() => readAutoUpdatePref());
  const [status, setStatus] = useState<'idle' | 'updating' | 'done' | 'offline'>('idle');
  const [feedback, setFeedback] = useState<string>('');

  useEffect(() => {
    const syncPref = () => setAutoUpdate(readAutoUpdatePref());
    window.addEventListener('bumsa-auto-update-changed', syncPref);
    window.addEventListener('storage', syncPref);
    return () => {
      window.removeEventListener('bumsa-auto-update-changed', syncPref);
      window.removeEventListener('storage', syncPref);
    };
  }, []);

  if (!isInstalled) return null;

  const handleToggleAutoUpdate = () => {
    const next = !autoUpdate;
    setAutoUpdate(next);
    writeAutoUpdatePref(next);
    setFeedback(next ? 'Auto-Update ON' : 'Auto-Update paused');
    window.setTimeout(() => setFeedback(''), 2200);
  };

  const handleManualUpdate = async () => {
    if (status === 'updating') return;
    setStatus('updating');
    setFeedback('Checking for latest update...');

    try {
      // 1. Always sync latest public state and normalize cached leadership records first
      if (onForceSync) {
        await onForceSync();
      }

      if (!isOnline) {
        setStatus('offline');
        setFeedback('Offline — saved data ready');
        window.setTimeout(() => {
          setStatus('idle');
          setFeedback('');
        }, 3000);
        return;
      }

      // 2. Check active service workers for a newer app build
      let foundWaitingWorker = false;
      if ('serviceWorker' in navigator) {
        try {
          const registrations = await navigator.serviceWorker.getRegistrations();
          await Promise.all(
            registrations.map(async (reg) => {
              await reg.update().catch(() => {});
              const candidate = reg.waiting || reg.installing;
              if (reg.waiting) {
                foundWaitingWorker = true;
                reg.waiting.postMessage({type: 'SKIP_WAITING'});
              } else if (candidate) {
                await new Promise<void>((resolve) => {
                  const timeout = window.setTimeout(resolve, 2500);
                  candidate.addEventListener('statechange', () => {
                    if (candidate.state === 'installed' && reg.waiting) {
                      foundWaitingWorker = true;
                      reg.waiting.postMessage({type: 'SKIP_WAITING'});
                      window.clearTimeout(timeout);
                      resolve();
                    } else if (candidate.state === 'activated' || candidate.state === 'redundant') {
                      window.clearTimeout(timeout);
                      resolve();
                    }
                  });
                });
              }
            })
          );
        } catch {
          // Continue with cache refresh even if SW inspection fails
        }
      }

      // 3. Clear ONLY stale app-shell asset caches — NEVER touch offline Quran audio/text or IndexedDB
      if (typeof caches !== 'undefined') {
        try {
          const cacheKeys = await caches.keys();
          await Promise.all(
            cacheKeys
              .filter(
                (key) =>
                  key.startsWith('bumsa-app-assets-') ||
                  key.startsWith('workbox-precache-')
              )
              .map((key) => caches.delete(key))
          );
        } catch {
          // Ignore cache clear failure
        }
      }

      setStatus('done');
      setFeedback(foundWaitingWorker ? 'Updating app now...' : 'Refreshing to latest...');

      // 4. Reload cleanly so the newest bundle & leadership updates appear immediately
      window.setTimeout(() => {
        window.location.reload();
      }, 350);
    } catch {
      setStatus('idle');
      setFeedback('Could not check updates');
      window.setTimeout(() => setFeedback(''), 2500);
    }
  };

  if (variant === 'banner') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleManualUpdate()}
          disabled={status === 'updating'}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-70"
        >
          {status === 'done' ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <RefreshCw className={`w-4 h-4 shrink-0 ${status === 'updating' ? 'animate-spin' : ''}`} />
          )}
          {status === 'updating'
            ? 'Updating...'
            : status === 'done'
              ? 'Refreshing...'
              : 'Update App'}
        </button>
        <button
          type="button"
          role="switch"
          aria-checked={autoUpdate}
          onClick={handleToggleAutoUpdate}
          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            autoUpdate
              ? 'bg-emerald-500/25 border-emerald-200/50 text-emerald-50 hover:bg-emerald-500/35'
              : 'bg-black/20 border-white/20 text-emerald-100/80 hover:bg-black/30'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${autoUpdate ? 'bg-emerald-300' : 'bg-stone-400'}`}
          />
          Auto-Update: {autoUpdate ? 'ON' : 'OFF'}
        </button>
        {feedback && (
          <span className="text-xs text-emerald-100/95 font-medium">{feedback}</span>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={() => void handleManualUpdate()}
        disabled={status === 'updating'}
        className={`inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-stone-800 dark:text-zinc-100 font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-70 ${
          compact ? 'px-3 py-2 text-xs w-full' : 'px-4 py-2.5 text-sm'
        }`}
      >
        {status === 'done' ? (
          <Check className="w-4 h-4 shrink-0 text-[#14532D] dark:text-emerald-400" />
        ) : (
          <RefreshCw
            className={`w-4 h-4 shrink-0 ${status === 'updating' ? 'animate-spin' : ''}`}
          />
        )}
        {status === 'updating'
          ? 'Updating...'
          : status === 'done'
            ? 'Refreshing...'
            : 'Update App Now'}
      </button>
      <button
        type="button"
        role="switch"
        aria-checked={autoUpdate}
        onClick={handleToggleAutoUpdate}
        className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-700 text-[11px] font-medium text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
      >
        <span>Auto-Update</span>
        <span
          className={`inline-flex items-center gap-1.5 font-semibold ${
            autoUpdate
              ? 'text-[#14532D] dark:text-emerald-400'
              : 'text-stone-500 dark:text-zinc-400'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              autoUpdate ? 'bg-[#14532D] dark:bg-emerald-400' : 'bg-stone-400'
            }`}
          />
          {autoUpdate ? 'ON' : 'OFF'}
        </span>
      </button>
      {feedback && (
        <p className="text-[11px] text-[#14532D] dark:text-emerald-400 px-1 font-medium">
          {feedback}
        </p>
      )}
    </div>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-700 px-3.5 py-2 text-xs font-medium text-white border border-amber-600">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline Mode — App, Constitution, Prayer Times &amp; Saved Quran Ready</span>
    </div>
  );
};
