import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  BookOpen,
  Bookmark,
  Check,
  Download,
  Eye,
  EyeOff,
  HardDrive,
  Info,
  Minus,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Sparkles,
  Trash2,
  Type,
  Volume2,
  WifiOff,
} from 'lucide-react';
import {
  areStarterTracksCachedAllReciters,
  countAllCachedAudioFiles,
  countCachedScriptSurahs,
  downloadAllSurahsForReciter,
  downloadFullQuranScriptOffline,
  fetchAndCacheAudioUrl,
  fetchSurahAyahs,
  getAyahAudioUrl,
  getCachedAudioObjectUrl,
  getSurahAudioUrl,
  isSurahCachedForReciter,
  listCachedSurahNumbersForReciter,
  QURAN_RECITERS,
  removeSurahFromOfflineCache,
  SURAH_CATALOG,
} from '../data/quranCatalog';
import {QURAN_BANNER_IMAGE} from '../data/seedData';
import {AyahItem, StudentAccount} from '../types/bumsa';
import {
  analyzeArabicForTajweed,
  BISMILLAH_ENGLISH,
  BISMILLAH_LATIN,
  BISMILLAH_TAJWEED,
  getTajweedRule,
  parseTajweedText,
  TAJWEED_LEGEND_CODES,
  TajweedRuleInfo,
  TajweedSegment,
} from '../utils/tajweed';

interface HolyQuranHubProps {
  currentUser: StudentAccount | null;
  bannerUrl?: string;
  onToggleSaveSurah: (surahNumber: number) => void;
  onMarkSurahRevised?: (surahNumber: number) => void;
}

const OFFLINE_STARTER_SURAHS = [1, 103, 112, 113, 114];
const GUEST_REVISION_KEY = 'bumsa_guest_revised_surahs_v1';
const FONT_STEP_KEY = 'bumsa_quran_font_step_v1';
const SCRIPT_VERSIONS_KEY = 'bumsa_quran_versions_v1';

interface ScriptVersionsState {
  arabic: boolean;
  latin: boolean;
  english: boolean;
}

const FONT_SCALE_STEPS = [
  {
    label: 'XS',
    pxLabel: '18px',
    arabicClass: 'text-lg leading-[2.1]',
    latinClass: 'text-xs leading-relaxed',
    englishClass: 'text-xs leading-relaxed',
  },
  {
    label: 'S',
    pxLabel: '20px',
    arabicClass: 'text-xl leading-[2.2]',
    latinClass: 'text-sm leading-relaxed',
    englishClass: 'text-xs sm:text-sm leading-relaxed',
  },
  {
    label: 'M',
    pxLabel: '24px',
    arabicClass: 'text-2xl leading-[2.3]',
    latinClass: 'text-sm sm:text-base leading-relaxed',
    englishClass: 'text-sm leading-relaxed',
  },
  {
    label: 'L',
    pxLabel: '30px',
    arabicClass: 'text-3xl leading-[2.45]',
    latinClass: 'text-base sm:text-lg leading-relaxed',
    englishClass: 'text-sm sm:text-base leading-relaxed',
  },
  {
    label: 'XL',
    pxLabel: '36px',
    arabicClass: 'text-4xl leading-[2.55]',
    latinClass: 'text-lg sm:text-xl leading-relaxed',
    englishClass: 'text-base sm:text-lg leading-relaxed',
  },
  {
    label: '2XL',
    pxLabel: '48px',
    arabicClass: 'text-5xl leading-[2.65]',
    latinClass: 'text-xl sm:text-2xl leading-relaxed',
    englishClass: 'text-lg sm:text-xl leading-relaxed',
  },
] as const;

function toArabicNumerals(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num)
    .split('')
    .map((d) => digits[Number(d)] ?? d)
    .join('');
}

function formatAudioTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function surahMatchesJuz(juzRange: string, targetJuz: number): boolean {
  const parts = juzRange.split('-').map((n) => Number.parseInt(n, 10));
  if (parts.length === 1) return parts[0] === targetJuz;
  return targetJuz >= parts[0] && targetJuz <= parts[1];
}

function formatPlaceOfRevelation(revelationType: 'Meccan' | 'Medinan'): string {
  return revelationType === 'Meccan' ? 'Makkah (Meccan)' : 'Madinah (Medinan)';
}

interface TajweedArabicTextProps {
  arabicText: string;
  tajweedText?: string;
  tajweedEnabled: boolean;
  highlightedRuleCode?: string | null;
  interactiveMode?: boolean;
  onInspectRule: (rule: TajweedRuleInfo, matchedText: string) => void;
}

const TajweedArabicText: React.FC<TajweedArabicTextProps> = ({
  arabicText,
  tajweedText,
  tajweedEnabled,
  highlightedRuleCode,
  interactiveMode = true,
  onInspectRule,
}) => {
  const segments: TajweedSegment[] = useMemo(() => {
    if (!tajweedEnabled) {
      return [{text: arabicText}];
    }
    if (tajweedText && tajweedText.includes('[')) {
      return parseTajweedText(tajweedText);
    }
    return analyzeArabicForTajweed(arabicText);
  }, [arabicText, tajweedText, tajweedEnabled]);

  if (!tajweedEnabled) {
    return <>{arabicText}</>;
  }

  return (
    <>
      {segments.map((seg, i) => {
        const rule = getTajweedRule(seg.ruleCode);
        if (!rule) {
          return <React.Fragment key={i}>{seg.text}</React.Fragment>;
        }
        const isHighlighted = highlightedRuleCode === rule.code;
        return (
          <span
            key={i}
            role={interactiveMode ? 'button' : undefined}
            tabIndex={interactiveMode ? 0 : undefined}
            title={`${rule.name} (${rule.arabicName}) — ${rule.timing}`}
            onMouseEnter={() => onInspectRule(rule, seg.text)}
            onFocus={() => onInspectRule(rule, seg.text)}
            onClick={(e) => {
              if (!interactiveMode) return;
              e.stopPropagation();
              onInspectRule(rule, seg.text);
            }}
            onKeyDown={(e) => {
              if (!interactiveMode) return;
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onInspectRule(rule, seg.text);
              }
            }}
            className={`${rule.textClass} ${
              interactiveMode
                ? `cursor-pointer underline decoration-dotted underline-offset-4 ${rule.underlineClass} hover:bg-stone-200/70 dark:hover:bg-zinc-800/80 rounded-xs transition-colors`
                : ''
            } ${isHighlighted ? 'bg-amber-100/80 dark:bg-amber-900/50 ring-1 ring-amber-400/70 rounded-xs' : ''}`}
          >
            {seg.text}
          </span>
        );
      })}
    </>
  );
};

export const HolyQuranHub: React.FC<HolyQuranHubProps> = ({
  currentUser,
  bannerUrl,
  onToggleSaveSurah,
  onMarkSurahRevised,
}) => {
  const [selectedSurahNum, setSelectedSurahNum] = useState<number>(1);
  const [selectedReciterId, setSelectedReciterId] = useState<string>(QURAN_RECITERS[0].id);
  const [surahSearch, setSurahSearch] = useState<string>('');
  const [revFilter, setRevFilter] = useState<'All' | 'Meccan' | 'Medinan'>('All');
  const [juzFilter, setJuzFilter] = useState<'All' | number>('All');
  const [bannerFailed, setBannerFailed] = useState<boolean>(false);

  useEffect(() => {
    setBannerFailed(false);
  }, [bannerUrl]);

  // 3-Version Script Switcher: Arabic, Latin Arabic, English
  const [versions, setVersions] = useState<ScriptVersionsState>(() => {
    try {
      const raw = localStorage.getItem(SCRIPT_VERSIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ScriptVersionsState>;
        if (parsed.arabic || parsed.latin || parsed.english) {
          return {
            arabic: Boolean(parsed.arabic),
            latin: Boolean(parsed.latin),
            english: Boolean(parsed.english),
          };
        }
      }
    } catch {
      // Ignore read error
    }
    return {arabic: true, latin: true, english: true};
  });

  // Font Size Step (0..5 -> 18px..48px)
  const [fontStep, setFontStep] = useState<number>(() => {
    try {
      const raw = Number(localStorage.getItem(FONT_STEP_KEY));
      if (Number.isInteger(raw) && raw >= 0 && raw < FONT_SCALE_STEPS.length) {
        return raw;
      }
    } catch {
      // Ignore read error
    }
    return 3; // Default 'L' (30px)
  });

  // Tajweed Coloring & Identification State
  const [tajweedEnabled, setTajweedEnabled] = useState<boolean>(true);
  const [showTajweedGuide, setShowTajweedGuide] = useState<boolean>(true);
  const [inspectedRule, setInspectedRule] = useState<{
    rule: TajweedRuleInfo;
    sample: string;
  } | null>(null);
  const [mushafTapMode, setMushafTapMode] = useState<'play' | 'tajweed'>('play');

  // Reader Mode: Study & Audio | Mushaf Script | Hifdh Revision
  const [readerMode, setReaderMode] = useState<'study' | 'mushaf' | 'revision'>('study');
  const [hideAllForRevision, setHideAllForRevision] = useState<boolean>(true);
  const [revealedAyahs, setRevealedAyahs] = useState<Record<number, boolean>>({});
  const [guestRevisedMap, setGuestRevisedMap] = useState<Record<number, string>>(() => {
    try {
      const raw = localStorage.getItem(GUEST_REVISION_KEY);
      return raw ? (JSON.parse(raw) as Record<number, string>) : {};
    } catch {
      return {};
    }
  });
  const [cachedScriptCount, setCachedScriptCount] = useState<number>(() =>
    countCachedScriptSurahs()
  );
  const [downloadingScript, setDownloadingScript] = useState<boolean>(false);

  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
  const [loadingAyahs, setLoadingAyahs] = useState<boolean>(true);
  const [ayahLoadNotice, setAyahLoadNotice] = useState<string>('');

  // Audio playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const abortFullReciterRef = useRef<boolean>(false);
  const [playbackMode, setPlaybackMode] = useState<'ayah' | 'surah'>('surah');
  const [activeAyahIndex, setActiveAyahIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [audioError, setAudioError] = useState<string>('');

  // Offline caching state
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isCurrentSurahCached, setIsCurrentSurahCached] = useState<boolean>(false);
  const [cachedSurahsForReciter, setCachedSurahsForReciter] = useState<number[]>([]);
  const [allStarterCached, setAllStarterCached] = useState<boolean>(false);
  const [totalCachedFiles, setTotalCachedFiles] = useState<number>(0);
  const [playingOfflineBlob, setPlayingOfflineBlob] = useState<boolean>(false);
  const [savingSurah, setSavingSurah] = useState<boolean>(false);
  const [reciterPackProgress, setReciterPackProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const [packProgress, setPackProgress] = useState<{done: number; total: number} | null>(null);
  const [offlineStatusMsg, setOfflineStatusMsg] = useState<string>('');

  const currentFontScale = FONT_SCALE_STEPS[fontStep] ?? FONT_SCALE_STEPS[3];

  useEffect(() => {
    try {
      localStorage.setItem(FONT_STEP_KEY, String(fontStep));
    } catch {
      // Ignore write error
    }
  }, [fontStep]);

  useEffect(() => {
    try {
      localStorage.setItem(SCRIPT_VERSIONS_KEY, JSON.stringify(versions));
    } catch {
      // Ignore write error
    }
  }, [versions]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const refreshCacheStats = async (reciterId: string, surahNum: number) => {
    const [cached, list, count, starterDone] = await Promise.all([
      isSurahCachedForReciter(reciterId, surahNum),
      listCachedSurahNumbersForReciter(reciterId),
      countAllCachedAudioFiles(),
      areStarterTracksCachedAllReciters(OFFLINE_STARTER_SURAHS),
    ]);
    setIsCurrentSurahCached(cached);
    setCachedSurahsForReciter(list);
    setTotalCachedFiles(count);
    setAllStarterCached(starterDone);
  };

  useEffect(() => {
    void refreshCacheStats(selectedReciterId, selectedSurahNum);
  }, [selectedReciterId, selectedSurahNum]);

  useEffect(() => {
    const handleSyncUpdate = () => {
      setCachedScriptCount(countCachedScriptSurahs());
      void refreshCacheStats(selectedReciterId, selectedSurahNum);
    };
    window.addEventListener('bumsa-offline-sync-updated', handleSyncUpdate);
    return () => window.removeEventListener('bumsa-offline-sync-updated', handleSyncUpdate);
  }, [selectedReciterId, selectedSurahNum]);

  const selectedSurah = useMemo(
    () => SURAH_CATALOG.find((s) => s.number === selectedSurahNum) ?? SURAH_CATALOG[0],
    [selectedSurahNum]
  );

  const selectedReciter = useMemo(
    () => QURAN_RECITERS.find((r) => r.id === selectedReciterId) ?? QURAN_RECITERS[0],
    [selectedReciterId]
  );

  const isReciterFullyCached = cachedSurahsForReciter.length >= 114;

  const filteredSurahs = useMemo(() => {
    const q = surahSearch.trim().toLowerCase();
    return SURAH_CATALOG.filter((s) => {
      const matchesRev = revFilter === 'All' || s.revelationType === revFilter;
      const matchesJuz = juzFilter === 'All' || surahMatchesJuz(s.juzRange, juzFilter);
      const matchesQuery =
        !q ||
        s.nameEnglish.toLowerCase().includes(q) ||
        s.meaning.toLowerCase().includes(q) ||
        String(s.number) === q ||
        `juz ${s.juzRange}`.toLowerCase().includes(q);
      return matchesRev && matchesJuz && matchesQuery;
    });
  }, [surahSearch, revFilter, juzFilter]);

  useEffect(() => {
    let cancelled = false;
    setLoadingAyahs(true);
    setAyahLoadNotice('');
    setActiveAyahIndex(0);
    setRevealedAyahs({});
    setInspectedRule(null);
    setIsPlaying(false);
    setAudioError('');
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    fetchSurahAyahs(selectedSurahNum).then((loaded) => {
      if (cancelled) return;
      setAyahs(loaded);
      setLoadingAyahs(false);
      setCachedScriptCount(countCachedScriptSurahs());
      if (loaded.length === 0) {
        setAyahLoadNotice(
          'Offline mode: Arabic, Tajweed, Latin Arabic, and English text is available for Surahs you opened online or after saving the Full Quran Script offline.'
        );
      }
    });

    return () => {
      cancelled = true;
    };
  }, [selectedSurahNum]);

  const currentRemoteAudioUrl = useMemo(() => {
    if (playbackMode === 'ayah' && ayahs.length > 0 && ayahs[activeAyahIndex]) {
      return getAyahAudioUrl(
        selectedReciterId,
        selectedSurahNum,
        ayahs[activeAyahIndex].numberInSurah
      );
    }
    return getSurahAudioUrl(selectedReciterId, selectedSurahNum);
  }, [playbackMode, ayahs, activeAyahIndex, selectedReciterId, selectedSurahNum]);

  useEffect(() => {
    let cancelled = false;

    const loadAudioSource = async () => {
      const audio = audioRef.current;
      if (!audio) return;

      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }

      // Always play strictly from IndexedDB/CacheStorage if cached (no download needed)
      const cachedBlobUrl = await getCachedAudioObjectUrl(currentRemoteAudioUrl);
      if (cancelled) {
        if (cachedBlobUrl) URL.revokeObjectURL(cachedBlobUrl);
        return;
      }

      if (cachedBlobUrl) {
        blobUrlRef.current = cachedBlobUrl;
        audio.src = cachedBlobUrl;
        setPlayingOfflineBlob(true);
      } else {
        audio.src = currentRemoteAudioUrl;
        setPlayingOfflineBlob(false);
        if (isOnline) {
          // Cache once so subsequent plays require zero download and work offline
          void fetchAndCacheAudioUrl(currentRemoteAudioUrl).then((ok) => {
            if (ok && !cancelled) {
              void refreshCacheStats(selectedReciterId, selectedSurahNum);
            }
          });
        }
      }

      audio.load();
      if (isPlaying) {
        audio
          .play()
          .then(() => setAudioError(''))
          .catch(() => {
            setIsPlaying(false);
            setAudioError(
              isOnline
                ? 'Audio stream could not start. Try switching between Full Surah and Ayah-by-Ayah or saving offline.'
                : 'This track is not saved offline yet. Select one of your saved offline Surahs below.'
            );
          });
      }
    };

    void loadAudioSource();

    return () => {
      cancelled = true;
    };
  }, [currentRemoteAudioUrl]);

  useEffect(() => {
    return () => {
      abortFullReciterRef.current = true;
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
      }
    };
  }, []);

  const handleTogglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError('');
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      // Ensure cached offline audio blob is loaded before calling play()
      let resolvedTargetUrl = currentRemoteAudioUrl;
      let cachedBlobUrl = await getCachedAudioObjectUrl(resolvedTargetUrl);

      if (!cachedBlobUrl && !isOnline && playbackMode === 'ayah') {
        const fullSurahUrl = getSurahAudioUrl(selectedReciterId, selectedSurahNum);
        const fullSurahBlob = await getCachedAudioObjectUrl(fullSurahUrl);
        if (fullSurahBlob) {
          cachedBlobUrl = fullSurahBlob;
          resolvedTargetUrl = fullSurahUrl;
          setPlaybackMode('surah');
          setOfflineStatusMsg(
            `Switched to offline Full Surah audio for ${selectedSurah.nameEnglish} (${selectedReciter.name}).`
          );
        }
      }

      if (cachedBlobUrl) {
        if (!blobUrlRef.current || !audio.src.startsWith('blob:') || audio.error) {
          if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
          blobUrlRef.current = cachedBlobUrl;
          audio.src = cachedBlobUrl;
          audio.load();
          setPlayingOfflineBlob(true);
        } else {
          URL.revokeObjectURL(cachedBlobUrl);
        }
      } else if (!isOnline) {
        setIsPlaying(false);
        setAudioError(
          `Offline: ${selectedSurah.nameEnglish} (${selectedReciter.name}) is not downloaded yet. Choose one of your saved offline Surahs below.`
        );
        return;
      } else if (!audio.src || audio.error) {
        audio.src = resolvedTargetUrl;
        audio.load();
        setPlayingOfflineBlob(false);
      }

      await audio.play();
      setIsPlaying(true);
      if (isOnline && !cachedBlobUrl && !isCurrentSurahCached) {
        void fetchAndCacheAudioUrl(resolvedTargetUrl).then(() => {
          void refreshCacheStats(selectedReciterId, selectedSurahNum);
        });
      }
    } catch {
      setIsPlaying(false);
      setAudioError(
        isOnline
          ? 'Could not start playback. Check your connection or switch Qari.'
          : 'Offline playback failed. Re-save this Surah once while online to refresh its offline audio copy.'
      );
    }
  };

  const handlePlaySpecificAyah = async (index: number) => {
    setPlaybackMode('ayah');
    setActiveAyahIndex(index);
    setAudioError('');
    setIsPlaying(true);
    const audio = audioRef.current;
    const ayah = ayahs[index];
    if (audio && ayah) {
      const remoteUrl = getAyahAudioUrl(selectedReciterId, selectedSurahNum, ayah.numberInSurah);
      let cachedUrl = await getCachedAudioObjectUrl(remoteUrl);
      if (!cachedUrl && !isOnline) {
        const fullSurahUrl = getSurahAudioUrl(selectedReciterId, selectedSurahNum);
        const fullSurahBlob = await getCachedAudioObjectUrl(fullSurahUrl);
        if (fullSurahBlob) {
          cachedUrl = fullSurahBlob;
          setPlaybackMode('surah');
          setOfflineStatusMsg(
            `Switched to saved offline Full Surah audio for ${selectedSurah.nameEnglish}.`
          );
        }
      }
      if (cachedUrl) {
        if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = cachedUrl;
        audio.src = cachedUrl;
        audio.load();
        setPlayingOfflineBlob(true);
      } else {
        audio.src = remoteUrl;
        audio.load();
        setPlayingOfflineBlob(false);
        if (isOnline) {
          void fetchAndCacheAudioUrl(remoteUrl);
        }
      }
      try {
        await audio.play();
      } catch {
        setIsPlaying(false);
        setAudioError(
          isOnline
            ? 'Could not play this ayah stream.'
            : 'This ayah is not cached offline yet. Switch to Full Surah or connect once.'
        );
      }
    }
  };

  const handleSaveCurrentSurahOffline = async () => {
    setSavingSurah(true);
    setOfflineStatusMsg('');
    const surahUrl = getSurahAudioUrl(selectedReciterId, selectedSurahNum);
    const [audioOk] = await Promise.all([
      fetchAndCacheAudioUrl(surahUrl),
      fetchSurahAyahs(selectedSurahNum),
    ]);
    const sampleAyahs = ayahs.slice(0, 15);
    await Promise.all(
      sampleAyahs.map((a) =>
        fetchAndCacheAudioUrl(getAyahAudioUrl(selectedReciterId, selectedSurahNum, a.numberInSurah))
      )
    );
    await refreshCacheStats(selectedReciterId, selectedSurahNum);
    setSavingSurah(false);
    setOfflineStatusMsg(
      audioOk
        ? `Saved Surah ${selectedSurah.nameEnglish} (${selectedReciter.name}) for offline playback. Future plays require no download.`
        : 'Could not download audio right now. Connect to the internet to save for offline playback.'
    );
  };

  const handleDownloadFullReciterOffline = async () => {
    abortFullReciterRef.current = false;
    setReciterPackProgress({done: cachedSurahsForReciter.length, total: 114});
    setOfflineStatusMsg(
      `Downloading complete 114-Surah audio archive for ${selectedReciter.name} for full offline playback...`
    );

    const res = await downloadAllSurahsForReciter(
      selectedReciterId,
      (done, total) => setReciterPackProgress({done, total}),
      () => abortFullReciterRef.current
    );

    await refreshCacheStats(selectedReciterId, selectedSurahNum);
    setReciterPackProgress(null);

    if (res.succeeded >= 114) {
      setOfflineStatusMsg(
        `${selectedReciter.name} is now 100% downloaded (114/114 Surahs). It works completely offline with no further downloads needed.`
      );
    } else if (abortFullReciterRef.current) {
      setOfflineStatusMsg(
        `Paused ${selectedReciter.name} offline download (${res.succeeded}/114 Surahs saved so far).`
      );
    } else {
      setOfflineStatusMsg(
        `Saved ${res.succeeded}/114 Surahs for ${selectedReciter.name}. Connect and resume anytime to finish remaining Surahs.`
      );
    }
  };

  const handleRemoveSurahOffline = async () => {
    await removeSurahFromOfflineCache(selectedReciterId, selectedSurahNum);
    await refreshCacheStats(selectedReciterId, selectedSurahNum);
    setOfflineStatusMsg(
      `Removed offline copy of ${selectedSurah.nameEnglish} for ${selectedReciter.name}.`
    );
  };

  const handleDownloadStarterPackAllReciters = async () => {
    const tasks: Array<{reciterId: string; surahNum: number}> = [];
    for (const r of QURAN_RECITERS) {
      for (const s of OFFLINE_STARTER_SURAHS) {
        tasks.push({reciterId: r.id, surahNum: s});
      }
    }
    setPackProgress({done: 0, total: tasks.length});
    setOfflineStatusMsg('Downloading offline starter pack across all 10 reciters...');
    let completed = 0;
    let succeeded = 0;

    for (let i = 0; i < tasks.length; i += 5) {
      const batch = tasks.slice(i, i + 5);
      const results = await Promise.all(
        batch.map((t) => fetchAndCacheAudioUrl(getSurahAudioUrl(t.reciterId, t.surahNum)))
      );
      succeeded += results.filter(Boolean).length;
      completed += batch.length;
      setPackProgress({done: completed, total: tasks.length});
    }

    await Promise.all(OFFLINE_STARTER_SURAHS.map((s) => fetchSurahAyahs(s)));
    await refreshCacheStats(selectedReciterId, selectedSurahNum);
    setPackProgress(null);
    setOfflineStatusMsg(
      `Offline Starter Pack ready (${succeeded}/${tasks.length} audio tracks cached across all 10 reciters including Ali Jaber, Minshawi & Shuraim).`
    );
  };

  const handleAudioEnded = () => {
    if (playbackMode === 'ayah' && ayahs.length > 0) {
      if (activeAyahIndex + 1 < ayahs.length) {
        setActiveAyahIndex((prev) => prev + 1);
        setIsPlaying(true);
        return;
      }
      if (repeatMode) {
        setActiveAyahIndex(0);
        setIsPlaying(true);
        return;
      }
    } else if (repeatMode && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => setIsPlaying(false));
      return;
    }
    setIsPlaying(false);
  };

  const handlePrevSurah = () => {
    setSelectedSurahNum((prev) => (prev > 1 ? prev - 1 : 114));
  };

  const handleNextSurah = () => {
    setSelectedSurahNum((prev) => (prev < 114 ? prev + 1 : 1));
  };

  const handleDownloadFullScriptOffline = async () => {
    setDownloadingScript(true);
    setOfflineStatusMsg(
      'Saving complete 114-Surah Quran script (Arabic, Tajweed, Latin Arabic & English) for offline reading...'
    );
    const res = await downloadFullQuranScriptOffline();
    setCachedScriptCount(res.cachedSurahs);
    const reloaded = await fetchSurahAyahs(selectedSurahNum);
    setAyahs(reloaded);
    setDownloadingScript(false);
    setOfflineStatusMsg(
      res.ok
        ? `Full Holy Quran Script saved offline (${res.cachedSurahs}/114 Surahs with Arabic, Tajweed, Latin Arabic & English).`
        : 'Could not download full Quran script right now. Connect to the internet and try again.'
    );
  };

  const handleMarkRevised = () => {
    const today = new Date().toISOString().slice(0, 10);
    if (currentUser && onMarkSurahRevised) {
      onMarkSurahRevised(selectedSurahNum);
    } else {
      const next = {...guestRevisedMap, [selectedSurahNum]: today};
      setGuestRevisedMap(next);
      try {
        localStorage.setItem(GUEST_REVISION_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
    }
  };

  const toggleVersionLayer = (key: keyof ScriptVersionsState) => {
    setVersions((prev) => {
      const next = {...prev, [key]: !prev[key]};
      if (!next.arabic && !next.latin && !next.english) {
        return prev; // Keep at least one script version active
      }
      return next;
    });
  };

  const selectSingleVersionPreset = (preset: 'all' | 'arabic' | 'latin' | 'english') => {
    if (preset === 'all') {
      setVersions({arabic: true, latin: true, english: true});
    } else {
      setVersions({
        arabic: preset === 'arabic',
        latin: preset === 'latin',
        english: preset === 'english',
      });
    }
  };

  const handleInspectRule = (rule: TajweedRuleInfo, sample: string) => {
    setInspectedRule({rule, sample});
  };

  const isBookmarked = currentUser?.savedSurahs.includes(selectedSurahNum) ?? false;
  const revisedMap = currentUser?.revisedSurahs ?? guestRevisedMap;
  const revisedDateForSurah = revisedMap[selectedSurahNum];
  const revisedSurahCount = Object.keys(revisedMap).length;
  const isAllVersions = versions.arabic && versions.latin && versions.english;
  const isArabicOnly = versions.arabic && !versions.latin && !versions.english;
  const isLatinOnly = !versions.arabic && versions.latin && !versions.english;
  const isEnglishOnly = !versions.arabic && !versions.latin && versions.english;

  const activeAyahJuz =
    playbackMode === 'ayah' && ayahs[activeAyahIndex]?.juz
      ? ayahs[activeAyahIndex].juz
      : ayahs[0]?.juz;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-stone-200 dark:border-zinc-800 bg-stone-900 min-h-[180px] flex items-end">
        {!bannerFailed && (
          <img
            src={bannerUrl || QURAN_BANNER_IMAGE}
            alt="Illuminated Holy Quran on carved wooden stand"
            referrerPolicy="no-referrer"
            onError={() => setBannerFailed(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="relative z-10 w-full bg-gradient-to-t from-black/85 via-black/55 to-black/25 p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-emerald-200">
              Al-Qur&apos;an Al-Kareem · Tajweed Color Script · Arabic, Latin &amp; English · 10
              Reciters
            </p>
            <h1 className="font-display text-3xl font-semibold text-white">
              Holy Quran &amp; Offline Tajweed Library
            </h1>
          </div>
          <p className="font-arabic text-2xl text-emerald-100">
            وَرَتِّلِ ٱلْقُرْءَانَ تَرْتِيلًا
          </p>
        </div>
      </section>

      {/* Main Split: Left 114 Surah/Juz/Place Navigator | Right Audio + Single-Page Script Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Surah Directory (1. Surah · 2. Juz · 3. Place of Revelation) */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={surahSearch}
                onChange={(e) => setSurahSearch(e.target.value)}
                placeholder="Search Surah name, number, or Juz..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-700 bg-[#FAF8F4] dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2">
              <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-zinc-900 rounded-lg border border-stone-200 dark:border-zinc-800">
                {(
                  [
                    {id: 'All', label: 'All'},
                    {id: 'Meccan', label: 'Makkah'},
                    {id: 'Medinan', label: 'Madinah'},
                  ] as const
                ).map((rev) => (
                  <button
                    key={rev.id}
                    type="button"
                    onClick={() => setRevFilter(rev.id)}
                    className={`flex-1 py-1.5 px-1.5 rounded-md text-[11px] font-medium transition-colors ${
                      revFilter === rev.id
                        ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                        : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white'
                    }`}
                  >
                    {rev.label}
                  </button>
                ))}
              </div>

              <select
                value={juzFilter}
                onChange={(e) =>
                  setJuzFilter(e.target.value === 'All' ? 'All' : Number(e.target.value))
                }
                aria-label="Filter by Juz"
                className="px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-700 bg-[#FAF8F4] dark:bg-zinc-900 text-xs font-medium text-stone-800 dark:text-zinc-200"
              >
                <option value="All">All Juz (1–30)</option>
                {Array.from({length: 30}, (_, i) => i + 1).map((j) => (
                  <option key={j} value={j}>
                    Juz {j}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="max-h-[620px] overflow-y-auto divide-y divide-stone-200 dark:divide-zinc-800 pr-1">
            {filteredSurahs.map((surah) => {
              const active = surah.number === selectedSurahNum;
              const cachedOffline = cachedSurahsForReciter.includes(surah.number);
              return (
                <button
                  key={surah.number}
                  type="button"
                  onClick={() => setSelectedSurahNum(surah.number)}
                  className={`w-full py-3 px-3 flex items-center justify-between gap-3 text-left transition-colors rounded-lg ${
                    active
                      ? 'bg-[#14532D] text-white'
                      : 'hover:bg-stone-50 dark:hover:bg-zinc-900 text-stone-900 dark:text-zinc-100'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`font-mono-tabular text-xs font-semibold w-7 text-center shrink-0 ${
                        active ? 'text-emerald-200' : 'text-stone-500 dark:text-zinc-400'
                      }`}
                    >
                      {String(surah.number).padStart(3, '0')}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">
                        {surah.nameEnglish}
                        {cachedOffline ? ' · Offline' : ''}
                      </p>
                      <p
                        className={`text-[11px] truncate ${
                          active ? 'text-emerald-100' : 'text-stone-500 dark:text-zinc-400'
                        }`}
                      >
                        1. Surah {surah.number} · 2. Juz {surah.juzRange} · 3.{' '}
                        {surah.revelationType === 'Meccan' ? 'Makkah' : 'Madinah'}
                      </p>
                    </div>
                  </div>
                  <span className="font-arabic text-lg shrink-0">{surah.nameArabic}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Audio Player + Offline Manager + Single-Page Tajweed Script Reader */}
        <section className="lg:col-span-8 space-y-6">
          {/* 10-Reciter Audio Console */}
          <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-5">
            <audio
              ref={audioRef}
              crossOrigin="anonymous"
              preload="metadata"
              onTimeUpdate={() => {
                if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
              }}
              onLoadedMetadata={() => {
                if (audioRef.current) setDuration(audioRef.current.duration);
              }}
              onEnded={handleAudioEnded}
              onError={() => {
                if (isPlaying) {
                  setIsPlaying(false);
                  setAudioError(
                    isOnline
                      ? 'Unable to stream this audio segment. Switch between Full Surah and Ayah-by-Ayah or choose another Qari.'
                      : 'Offline: choose a Surah saved offline for this reciter.'
                  );
                }
              }}
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-zinc-800">
              <div>
                <p className="text-xs text-stone-500 dark:text-zinc-400">
                  1. Surah {selectedSurah.number} · 2. Juz {activeAyahJuz ?? selectedSurah.juzRange}{' '}
                  · 3. {formatPlaceOfRevelation(selectedSurah.revelationType)} ·{' '}
                  {selectedSurah.ayahCount} Ayahs
                  {playingOfflineBlob ? ' · Playing Offline (No Download)' : ''}
                </p>
                <h2 className="font-display text-2xl font-semibold text-stone-950 dark:text-white mt-0.5">
                  {selectedSurah.nameEnglish}{' '}
                  <span className="font-arabic text-2xl font-normal text-[#14532D] dark:text-emerald-400 ml-2">
                    {selectedSurah.nameArabic}
                  </span>
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {currentUser && (
                  <button
                    type="button"
                    onClick={() => onToggleSaveSurah(selectedSurahNum)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap ${
                      isBookmarked
                        ? 'border-[#14532D] bg-emerald-50 text-[#14532D] dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-zinc-200'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                  </button>
                )}
              </div>
            </div>

            {/* Offline & Online Audio + Script Storage Bar (Hides download buttons once fully cached!) */}
            <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  {isOnline ? (
                    <HardDrive className="w-4 h-4 text-[#14532D] dark:text-emerald-400 shrink-0" />
                  ) : (
                    <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
                  )}
                  <span className="font-semibold text-stone-800 dark:text-zinc-200">
                    Offline Library ·{' '}
                    <span className="font-mono-tabular">
                      {cachedScriptCount}/114 Script Surahs · {cachedSurahsForReciter.length}/114{' '}
                      {selectedReciter.name} · {totalCachedFiles} Audio files
                    </span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Script Offline Status — hides download button once 114/114 Surahs are cached */}
                  {cachedScriptCount >= 114 ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/70 text-[#14532D] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold">
                      <Check className="w-3.5 h-3.5" />
                      114/114 Script Ready Offline
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={downloadingScript || !isOnline}
                      onClick={handleDownloadFullScriptOffline}
                      className="px-3 py-1.5 rounded-lg border border-[#14532D] text-[#14532D] dark:border-emerald-500 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 disabled:opacity-50 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      {downloadingScript
                        ? 'Saving 114 Surahs...'
                        : 'Save All 114 Surahs Script Offline'}
                    </button>
                  )}

                  {/* Per-Reciter Full Audio & Per-Surah Audio — hides download buttons once fully downloaded */}
                  {isReciterFullyCached ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14532D] text-white text-xs font-semibold">
                      <Check className="w-3.5 h-3.5" />
                      {selectedReciter.name} · Full Offline Ready (114/114)
                    </span>
                  ) : (
                    <>
                      {isCurrentSurahCached ? (
                        <>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/70 text-[#14532D] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold">
                            <Check className="w-3.5 h-3.5" />
                            Surah Audio Offline
                          </span>
                          <button
                            type="button"
                            onClick={handleRemoveSurahOffline}
                            className="p-1.5 rounded-md border border-stone-300 dark:border-zinc-700 text-stone-500 hover:text-red-600"
                            title="Remove offline copy"
                            aria-label="Remove offline copy"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={savingSurah || !isOnline}
                          onClick={handleSaveCurrentSurahOffline}
                          className="px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          {savingSurah ? 'Saving Audio...' : `Save ${selectedSurah.nameEnglish}`}
                        </button>
                      )}

                      {reciterPackProgress ? (
                        <button
                          type="button"
                          onClick={() => {
                            abortFullReciterRef.current = true;
                          }}
                          className="px-3 py-1.5 rounded-lg border border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-xs font-semibold whitespace-nowrap"
                        >
                          Downloading {reciterPackProgress.done}/{reciterPackProgress.total} (Pause)
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!isOnline}
                          onClick={handleDownloadFullReciterOffline}
                          className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-white dark:hover:bg-zinc-800 disabled:opacity-50 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download All 114 ({selectedReciter.name.split(' ').slice(-1)[0]})
                        </button>
                      )}
                    </>
                  )}

                  {!allStarterCached && !isReciterFullyCached && (
                    <button
                      type="button"
                      disabled={Boolean(packProgress) || !isOnline}
                      onClick={handleDownloadStarterPackAllReciters}
                      className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-white dark:hover:bg-zinc-800 disabled:opacity-50 text-xs font-semibold whitespace-nowrap"
                    >
                      {packProgress
                        ? `Downloading ${packProgress.done}/${packProgress.total}...`
                        : 'Audio Starter Pack (10 Qaris)'}
                    </button>
                  )}
                </div>
              </div>

              {offlineStatusMsg && (
                <p className="text-xs text-[#14532D] dark:text-emerald-400">{offlineStatusMsg}</p>
              )}

              {cachedSurahsForReciter.length > 0 && !isReciterFullyCached && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                  <span className="text-stone-500 dark:text-zinc-400">
                    Offline-ready for {selectedReciter.name}:
                  </span>
                  {cachedSurahsForReciter.slice(0, 12).map((sNum) => {
                    const meta = SURAH_CATALOG.find((s) => s.number === sNum);
                    return (
                      <button
                        key={sNum}
                        type="button"
                        onClick={() => setSelectedSurahNum(sNum)}
                        className="px-2 py-0.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 font-medium hover:border-[#14532D]"
                      >
                        {meta ? meta.nameEnglish : `Surah ${sNum}`}
                      </button>
                    );
                  })}
                  {cachedSurahsForReciter.length > 12 && (
                    <span className="text-stone-500 dark:text-zinc-400">
                      +{cachedSurahsForReciter.length - 12} more
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* 10 Reciters Selector Grid */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                  Select Reciter (10 Qaris · Plays Online &amp; Offline)
                </label>
                <div className="flex items-center gap-1 p-0.5 bg-stone-100 dark:bg-zinc-900 rounded-md border border-stone-200 dark:border-zinc-800 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPlaybackMode('surah')}
                    className={`px-2 py-1 rounded font-medium ${
                      playbackMode === 'surah'
                        ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                        : 'text-stone-500 dark:text-zinc-400'
                    }`}
                  >
                    Full Surah
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlaybackMode('ayah')}
                    className={`px-2 py-1 rounded font-medium ${
                      playbackMode === 'ayah'
                        ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                        : 'text-stone-500 dark:text-zinc-400'
                    }`}
                  >
                    Ayah-by-Ayah
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {QURAN_RECITERS.map((reciter, idx) => {
                  const active = reciter.id === selectedReciterId;
                  return (
                    <button
                      key={reciter.id}
                      type="button"
                      onClick={() => setSelectedReciterId(reciter.id)}
                      className={`px-3 py-2 rounded-lg border text-left transition-colors flex items-center justify-between gap-2 ${
                        active
                          ? 'border-[#14532D] bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/50'
                          : 'border-stone-200 dark:border-zinc-800 hover:bg-stone-50 dark:hover:bg-zinc-900'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-stone-900 dark:text-white truncate">
                          {String(idx + 1).padStart(2, '0')}. {reciter.name}
                        </p>
                        <p className="text-[11px] text-stone-500 dark:text-zinc-400 truncate">
                          {reciter.style} · {reciter.country}
                        </p>
                      </div>
                      <span className="font-arabic text-sm text-[#14532D] dark:text-emerald-400 shrink-0">
                        {reciter.arabicName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Playback Controls */}
            <div className="pt-2 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrevSurah}
                    className="p-2 rounded-lg border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800"
                    aria-label="Previous Surah"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {isPlaying
                      ? 'Pause Recitation'
                      : playbackMode === 'ayah' && ayahs[activeAyahIndex]
                        ? `Play Ayah ${ayahs[activeAyahIndex].numberInSurah}`
                        : `Play ${selectedSurah.nameEnglish}`}
                  </button>
                  <button
                    type="button"
                    onClick={handleNextSurah}
                    className="p-2 rounded-lg border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800"
                    aria-label="Next Surah"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRepeatMode((r) => !r)}
                    className={`p-2 rounded-lg border transition-colors ${
                      repeatMode
                        ? 'border-[#14532D] bg-emerald-50 text-[#14532D] dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300'
                    }`}
                    aria-label="Toggle repeat"
                    title="Repeat Surah"
                  >
                    <Repeat className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
                  <Volume2 className="w-4 h-4" />
                  <span>{selectedReciter.name}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono-tabular text-[11px] text-stone-500 dark:text-zinc-400 w-10">
                  {formatAudioTime(currentTime)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  value={currentTime}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    if (audioRef.current) audioRef.current.currentTime = next;
                    setCurrentTime(next);
                  }}
                  aria-label="Audio playback progress"
                  className="flex-1 accent-[#14532D]"
                />
                <span className="font-mono-tabular text-[11px] text-stone-500 dark:text-zinc-400 w-10 text-right">
                  {formatAudioTime(duration)}
                </span>
              </div>

              {audioError && (
                <p className="text-xs text-amber-700 dark:text-amber-400">{audioError}</p>
              )}
            </div>
          </div>

          {/* Single-Page Quran Script Card: 1. Surah · 2. Juz · 3. Place of Revelation */}
          <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 space-y-6">
            {/* Numbered 1. Surah · 2. Juz · 3. Place of Revelation Format Header */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                  1. Surah
                </p>
                <p className="text-sm font-semibold text-stone-950 dark:text-white mt-0.5">
                  {selectedSurah.number}. {selectedSurah.nameEnglish}{' '}
                  <span className="font-arabic text-base font-normal text-[#14532D] dark:text-emerald-400">
                    ({selectedSurah.nameArabic})
                  </span>
                </p>
                <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                  {selectedSurah.meaning} · {selectedSurah.ayahCount} Ayahs
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                  2. Juz
                </p>
                <p className="text-sm font-semibold text-stone-950 dark:text-white mt-0.5">
                  Juz {selectedSurah.juzRange}
                </p>
                <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                  {activeAyahJuz ? `Reading Ayah in Juz ${activeAyahJuz}` : 'Full Surah on 1 page'}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                  3. Place of Revelation
                </p>
                <p className="text-sm font-semibold text-stone-950 dark:text-white mt-0.5">
                  {formatPlaceOfRevelation(selectedSurah.revelationType)}
                </p>
                <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                  {selectedSurah.revelationType === 'Meccan'
                    ? 'Revealed in Makkah before Hijrah'
                    : 'Revealed in Madinah after Hijrah'}
                </p>
              </div>
            </div>

            {/* Reader Mode, 3-Version Script Switcher, Font Size & Tajweed Controls */}
            <div className="space-y-4 pb-4 border-b border-stone-200 dark:border-zinc-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 dark:bg-zinc-900 rounded-lg border border-stone-200 dark:border-zinc-800 w-fit">
                  <button
                    type="button"
                    onClick={() => setReaderMode('study')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      readerMode === 'study'
                        ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                        : 'text-stone-600 dark:text-zinc-400'
                    }`}
                  >
                    Study &amp; Audio
                  </button>
                  <button
                    type="button"
                    onClick={() => setReaderMode('mushaf')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      readerMode === 'mushaf'
                        ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                        : 'text-stone-600 dark:text-zinc-400'
                    }`}
                  >
                    Mushaf Script (Read)
                  </button>
                  <button
                    type="button"
                    onClick={() => setReaderMode('revision')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      readerMode === 'revision'
                        ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                        : 'text-stone-600 dark:text-zinc-400'
                    }`}
                  >
                    Hifdh &amp; Revision ({revisedSurahCount}/114)
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleMarkRevised}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap w-fit ${
                    revisedDateForSurah
                      ? 'border-[#14532D] bg-emerald-50 text-[#14532D] dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  {revisedDateForSurah ? `Revised (${revisedDateForSurah})` : 'Mark Surah Revised'}
                </button>
              </div>

              {/* 3-Version Script Switcher (Arabic | Latin Arabic | English) + Font Size + Tajweed Toggle */}
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                {/* 3 Versions Control */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                    Script Version:
                  </span>
                  <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 dark:bg-zinc-900 rounded-lg border border-stone-200 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={() => selectSingleVersionPreset('all')}
                      className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                        isAllVersions
                          ? 'bg-[#14532D] text-white'
                          : 'text-stone-600 dark:text-zinc-300 hover:bg-white/60 dark:hover:bg-zinc-800'
                      }`}
                    >
                      All 3
                    </button>
                    <button
                      type="button"
                      onClick={() => selectSingleVersionPreset('arabic')}
                      className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                        isArabicOnly
                          ? 'bg-[#14532D] text-white'
                          : 'text-stone-600 dark:text-zinc-300 hover:bg-white/60 dark:hover:bg-zinc-800'
                      }`}
                    >
                      Arabic
                    </button>
                    <button
                      type="button"
                      onClick={() => selectSingleVersionPreset('latin')}
                      className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                        isLatinOnly
                          ? 'bg-[#14532D] text-white'
                          : 'text-stone-600 dark:text-zinc-300 hover:bg-white/60 dark:hover:bg-zinc-800'
                      }`}
                    >
                      Latin Arabic
                    </button>
                    <button
                      type="button"
                      onClick={() => selectSingleVersionPreset('english')}
                      className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                        isEnglishOnly
                          ? 'bg-[#14532D] text-white'
                          : 'text-stone-600 dark:text-zinc-300 hover:bg-white/60 dark:hover:bg-zinc-800'
                      }`}
                    >
                      English
                    </button>
                  </div>

                  {/* Mix-and-match toggles */}
                  <div className="flex items-center gap-1 text-[11px]">
                    {(
                      [
                        {key: 'arabic', label: 'Arabic'},
                        {key: 'latin', label: 'Latin'},
                        {key: 'english', label: 'English'},
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => toggleVersionLayer(item.key)}
                        aria-pressed={versions[item.key]}
                        className={`px-2 py-1 rounded border font-medium transition-colors ${
                          versions[item.key]
                            ? 'border-emerald-300 bg-emerald-50 text-[#14532D] dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'border-stone-200 dark:border-zinc-700 text-stone-400 dark:text-zinc-500'
                        }`}
                      >
                        {versions[item.key] ? '✓ ' : ''}
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Size + Tajweed Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 border border-stone-200 dark:border-zinc-700 rounded-lg p-1 bg-[#FAF8F4] dark:bg-zinc-900">
                    <Type className="w-3.5 h-3.5 text-stone-500 ml-1" />
                    <button
                      type="button"
                      onClick={() => setFontStep((s) => Math.max(0, s - 1))}
                      disabled={fontStep === 0}
                      aria-label="Decrease script font size"
                      className="p-1 rounded hover:bg-stone-200 dark:hover:bg-zinc-800 disabled:opacity-40"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    {FONT_SCALE_STEPS.map((step, idx) => (
                      <button
                        key={step.label}
                        type="button"
                        onClick={() => setFontStep(idx)}
                        className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                          fontStep === idx
                            ? 'bg-[#14532D] text-white'
                            : 'text-stone-600 dark:text-zinc-300 hover:bg-stone-200/70 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {step.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setFontStep((s) => Math.min(FONT_SCALE_STEPS.length - 1, s + 1))
                      }
                      disabled={fontStep === FONT_SCALE_STEPS.length - 1}
                      aria-label="Increase script font size"
                      className="p-1 rounded hover:bg-stone-200 dark:hover:bg-zinc-800 disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono-tabular text-[11px] text-stone-500 dark:text-zinc-400 px-1">
                      {currentFontScale.pxLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setTajweedEnabled((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 ${
                      tajweedEnabled
                        ? 'border-[#14532D] bg-emerald-50 text-[#14532D] dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-stone-300 dark:border-zinc-700 text-stone-600 dark:text-zinc-300'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Tajweed {tajweedEnabled ? 'On' : 'Off'}
                  </button>

                  {tajweedEnabled && (
                    <button
                      type="button"
                      onClick={() => setShowTajweedGuide((v) => !v)}
                      className="px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-700 text-xs font-medium text-stone-600 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1"
                    >
                      <Info className="w-3.5 h-3.5" />
                      {showTajweedGuide ? 'Hide Rules' : 'Tajweed Guide'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive Tajweed Color Guide & Live Rule Inspector */}
            {tajweedEnabled && showTajweedGuide && (
              <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-stone-900 dark:text-white">
                      Tajweed Color Key &amp; Live Rule Identifier
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                      Tap or hover any colored letter in the Quran text (or pick a rule below) to
                      see its rule, Arabic term, and count timing while reading.
                    </p>
                  </div>
                  {inspectedRule && (
                    <button
                      type="button"
                      onClick={() => setInspectedRule(null)}
                      className="text-[11px] font-medium text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-white self-start sm:self-center"
                    >
                      Clear highlight
                    </button>
                  )}
                </div>

                {/* Live Rule Callout when reader hovers/taps a Tajweed letter */}
                {inspectedRule ? (
                  <div
                    className={`p-3 rounded-lg border ${inspectedRule.rule.badgeClass} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${inspectedRule.rule.swatchClass}`}
                        />
                        <span className="text-xs font-bold">{inspectedRule.rule.name}</span>
                        <span className="font-arabic text-sm">{inspectedRule.rule.arabicName}</span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/70 dark:bg-black/30">
                          {inspectedRule.rule.timing}
                        </span>
                      </div>
                      <p className="text-xs opacity-90">{inspectedRule.rule.description}</p>
                    </div>
                    <div className="shrink-0 text-right bg-white/70 dark:bg-black/30 px-3 py-1.5 rounded-lg">
                      <p className="text-[10px] uppercase tracking-wider opacity-75">Matched</p>
                      <p className={`font-arabic text-2xl ${inspectedRule.rule.textClass}`}>
                        {inspectedRule.sample}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-stone-500 dark:text-zinc-400 italic">
                    Tap any colored Tajweed letter inside an ayah to inspect its pronunciation rule
                    right here.
                  </p>
                )}

                {/* Interactive Legend Chips */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5">
                  {TAJWEED_LEGEND_CODES.map((code) => {
                    const rule = getTajweedRule(code);
                    if (!rule) return null;
                    const active = inspectedRule?.rule.code === rule.code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => handleInspectRule(rule, rule.exampleArabic)}
                        className={`px-2.5 py-1.5 rounded-lg border text-left transition-colors flex items-center gap-2 ${
                          active
                            ? rule.badgeClass
                            : 'border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/50 hover:border-stone-300 dark:hover:border-zinc-700'
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${rule.swatchClass}`} />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-stone-900 dark:text-zinc-100 truncate">
                            {rule.name.split(' (')[0]}
                          </p>
                          <p className="text-[10px] text-stone-500 dark:text-zinc-400 truncate">
                            {rule.timing}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bismillah Header (Surahs 2–114 except 9) */}
            {selectedSurahNum !== 1 && selectedSurahNum !== 9 && (
              <div className="pb-5 border-b border-stone-200 dark:border-zinc-800 text-center space-y-1.5">
                {versions.arabic && (
                  <p
                    dir="rtl"
                    className={`font-arabic text-[#14532D] dark:text-emerald-300 ${currentFontScale.arabicClass}`}
                  >
                    <TajweedArabicText
                      arabicText="بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ"
                      tajweedText={BISMILLAH_TAJWEED}
                      tajweedEnabled={tajweedEnabled}
                      highlightedRuleCode={inspectedRule?.rule.code}
                      onInspectRule={handleInspectRule}
                    />
                  </p>
                )}
                {versions.latin && (
                  <p
                    className={`italic font-medium text-[#14532D] dark:text-emerald-400 ${currentFontScale.latinClass}`}
                  >
                    {BISMILLAH_LATIN}
                  </p>
                )}
                {versions.english && (
                  <p className={`text-stone-600 dark:text-zinc-300 ${currentFontScale.englishClass}`}>
                    {BISMILLAH_ENGLISH}
                  </p>
                )}
              </div>
            )}

            {loadingAyahs ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-20 rounded-xl bg-stone-100 dark:bg-zinc-900 animate-pulse"
                  />
                ))}
              </div>
            ) : ayahs.length === 0 ? (
              <p className="text-sm text-stone-600 dark:text-zinc-300 text-center py-8">
                {ayahLoadNotice || 'No verses available.'}
              </p>
            ) : readerMode === 'mushaf' ? (
              /* Continuous Mushaf Page View (Arabic Tajweed, Latin Arabic, or English) */
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-stone-500 dark:text-zinc-400">
                    Single-Page Mushaf Script —{' '}
                    {mushafTapMode === 'play'
                      ? 'Tap any verse to listen (hover colored letters for Tajweed)'
                      : 'Tap any colored letter to inspect its Tajweed rule'}
                    .
                  </p>
                  {versions.arabic && tajweedEnabled && (
                    <div className="flex items-center gap-1 p-0.5 bg-stone-100 dark:bg-zinc-900 rounded-md border border-stone-200 dark:border-zinc-800 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setMushafTapMode('play')}
                        className={`px-2 py-1 rounded font-medium ${
                          mushafTapMode === 'play'
                            ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                            : 'text-stone-500 dark:text-zinc-400'
                        }`}
                      >
                        Tap Verse: Audio
                      </button>
                      <button
                        type="button"
                        onClick={() => setMushafTapMode('tajweed')}
                        className={`px-2 py-1 rounded font-medium ${
                          mushafTapMode === 'tajweed'
                            ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                            : 'text-stone-500 dark:text-zinc-400'
                        }`}
                      >
                        Tap Letter: Tajweed
                      </button>
                    </div>
                  )}
                </div>

                {versions.arabic && (
                  <div
                    dir="rtl"
                    className={`p-6 sm:p-8 rounded-2xl bg-[#FAF8F4] dark:bg-zinc-900/70 border border-stone-200 dark:border-zinc-800 font-arabic text-right text-stone-950 dark:text-white ${currentFontScale.arabicClass}`}
                  >
                    {ayahs.map((ayah, idx) => {
                      const isActive =
                        playbackMode === 'ayah' && idx === activeAyahIndex && isPlaying;
                      return (
                        <span
                          key={ayah.numberInSurah}
                          role={mushafTapMode === 'play' ? 'button' : undefined}
                          tabIndex={mushafTapMode === 'play' ? 0 : undefined}
                          onClick={() => {
                            if (mushafTapMode === 'play') {
                              void handlePlaySpecificAyah(idx);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (
                              mushafTapMode === 'play' &&
                              (e.key === 'Enter' || e.key === ' ')
                            ) {
                              e.preventDefault();
                              void handlePlaySpecificAyah(idx);
                            }
                          }}
                          className={`inline text-right transition-colors rounded px-1 ${
                            mushafTapMode === 'play' ? 'cursor-pointer' : ''
                          } ${
                            isActive
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-[#14532D] dark:text-emerald-200'
                              : 'hover:bg-emerald-50/60 dark:hover:bg-emerald-950/30'
                          }`}
                        >
                          <TajweedArabicText
                            arabicText={ayah.arabic}
                            tajweedText={ayah.tajweed}
                            tajweedEnabled={tajweedEnabled}
                            highlightedRuleCode={inspectedRule?.rule.code}
                            interactiveMode={mushafTapMode === 'tajweed'}
                            onInspectRule={handleInspectRule}
                          />{' '}
                          <span className="text-[#14532D] dark:text-emerald-400 text-[0.75em] mx-1">
                            ﴿{toArabicNumerals(ayah.numberInSurah)}﴾
                          </span>{' '}
                        </span>
                      );
                    })}
                  </div>
                )}

                {versions.latin && (
                  <div
                    className={`p-6 rounded-2xl bg-[#FAF8F4] dark:bg-zinc-900/70 border border-stone-200 dark:border-zinc-800 text-stone-900 dark:text-zinc-100 space-y-2 ${currentFontScale.latinClass}`}
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#14532D] dark:text-emerald-400">
                      Latin Arabic (Transliteration)
                    </p>
                    <p>
                      {ayahs.map((ayah, idx) => (
                        <button
                          key={ayah.numberInSurah}
                          type="button"
                          onClick={() => handlePlaySpecificAyah(idx)}
                          className="inline text-left hover:text-[#14532D] dark:hover:text-emerald-300 transition-colors mr-1.5"
                        >
                          <span>{ayah.latin || '—'}</span>{' '}
                          <span className="font-mono-tabular text-[0.8em] text-[#14532D] dark:text-emerald-400 font-semibold">
                            ({ayah.numberInSurah})
                          </span>
                        </button>
                      ))}
                    </p>
                  </div>
                )}

                {versions.english && (
                  <div
                    className={`p-6 rounded-2xl bg-[#FAF8F4] dark:bg-zinc-900/70 border border-stone-200 dark:border-zinc-800 text-stone-800 dark:text-zinc-200 space-y-2 ${currentFontScale.englishClass}`}
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                      English Translation (Sahih International)
                    </p>
                    <p>
                      {ayahs.map((ayah, idx) => (
                        <button
                          key={ayah.numberInSurah}
                          type="button"
                          onClick={() => handlePlaySpecificAyah(idx)}
                          className="inline text-left hover:text-[#14532D] dark:hover:text-emerald-300 transition-colors mr-1.5"
                        >
                          <span>{ayah.english}</span>{' '}
                          <span className="font-mono-tabular text-[0.8em] text-stone-500 dark:text-zinc-400 font-semibold">
                            ({ayah.numberInSurah})
                          </span>
                        </button>
                      ))}
                    </p>
                  </div>
                )}
              </div>
            ) : readerMode === 'revision' ? (
              /* Interactive Hifdh & Revision Mode */
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-stone-900 dark:text-white">
                      Memorization &amp; Revision Test
                    </p>
                    <p className="text-xs text-stone-500 dark:text-zinc-400">
                      Mask verses to recite from memory, then tap any ayah to reveal Arabic
                      (Tajweed), Latin Arabic &amp; English.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setHideAllForRevision((v) => !v);
                        setRevealedAyahs({});
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      {hideAllForRevision ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          Show All Verses
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          Mask Verses to Revise
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRevealedAyahs({})}
                      className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Mask
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-stone-200 dark:divide-zinc-800">
                  {ayahs.map((ayah, idx) => {
                    const isVisible =
                      !hideAllForRevision || Boolean(revealedAyahs[ayah.numberInSurah]);
                    return (
                      <div key={ayah.numberInSurah} className="py-4 first:pt-0 last:pb-0 space-y-2">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono-tabular text-xs font-semibold text-stone-500 dark:text-zinc-400">
                            Ayah {selectedSurahNum}:{ayah.numberInSurah}
                            {ayah.juz ? ` · Juz ${ayah.juz}` : ''}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handlePlaySpecificAyah(idx)}
                              className="text-xs font-medium text-[#14532D] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                            >
                              <Play className="w-3 h-3" />
                              Listen Prompt
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedAyahs((prev) => ({
                                  ...prev,
                                  [ayah.numberInSurah]: !isVisible,
                                }))
                              }
                              className="px-2.5 py-1 rounded-md border border-stone-300 dark:border-zinc-700 text-xs font-semibold"
                            >
                              {isVisible ? 'Hide' : 'Reveal Ayah'}
                            </button>
                          </div>
                        </div>

                        {isVisible ? (
                          <div className="space-y-2">
                            {versions.arabic && (
                              <p
                                dir="rtl"
                                className={`font-arabic text-stone-950 dark:text-white text-right ${currentFontScale.arabicClass}`}
                              >
                                <TajweedArabicText
                                  arabicText={ayah.arabic}
                                  tajweedText={ayah.tajweed}
                                  tajweedEnabled={tajweedEnabled}
                                  highlightedRuleCode={inspectedRule?.rule.code}
                                  onInspectRule={handleInspectRule}
                                />
                              </p>
                            )}
                            {versions.latin && ayah.latin && (
                              <p
                                className={`italic font-medium text-[#14532D] dark:text-emerald-400 ${currentFontScale.latinClass}`}
                              >
                                {ayah.latin}
                              </p>
                            )}
                            {versions.english && (
                              <p
                                className={`text-stone-600 dark:text-zinc-300 ${currentFontScale.englishClass}`}
                              >
                                {ayah.english}
                              </p>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedAyahs((prev) => ({
                                ...prev,
                                [ayah.numberInSurah]: true,
                              }))
                            }
                            className="w-full py-5 rounded-xl border border-dashed border-stone-300 dark:border-zinc-700 bg-[#FAF8F4] dark:bg-zinc-900/50 text-xs text-stone-500 dark:text-zinc-400 hover:border-[#14532D]"
                          >
                            Recite Ayah {selectedSurahNum}:{ayah.numberInSurah} from memory — click
                            to reveal &amp; verify
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Study & Audio Single-Page View with Tajweed, Latin Arabic, English & Juz Headers */
              <div className="divide-y divide-stone-200 dark:divide-zinc-800">
                {ayahs.map((ayah, idx) => {
                  const isActiveAyah =
                    playbackMode === 'ayah' && idx === activeAyahIndex && isPlaying;
                  const prevJuz = idx > 0 ? ayahs[idx - 1]?.juz : ayah.juz;
                  const showJuzTransition = idx > 0 && ayah.juz && prevJuz && ayah.juz !== prevJuz;

                  return (
                    <React.Fragment key={ayah.numberInSurah}>
                      {showJuzTransition && (
                        <div className="py-2.5 px-3 bg-emerald-50/80 dark:bg-emerald-950/40 rounded-lg my-2 text-xs font-semibold text-[#14532D] dark:text-emerald-300 flex flex-wrap items-center justify-between gap-2">
                          <span>
                            1. Surah {selectedSurah.nameEnglish} · 2. Juz {ayah.juz} · 3.{' '}
                            {formatPlaceOfRevelation(selectedSurah.revelationType)}
                          </span>
                          <span>Beginning of Juz {ayah.juz}</span>
                        </div>
                      )}
                      <div
                        className={`py-5 first:pt-0 last:pb-0 transition-colors rounded-xl px-3 -mx-3 ${
                          isActiveAyah ? 'bg-emerald-50/70 dark:bg-emerald-950/30' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4 mb-3">
                          <span className="font-mono-tabular text-xs font-semibold text-stone-500 dark:text-zinc-400">
                            {selectedSurahNum}:{ayah.numberInSurah}
                            {ayah.juz ? ` · Juz ${ayah.juz}` : ''}
                          </span>
                          <button
                            type="button"
                            onClick={() => handlePlaySpecificAyah(idx)}
                            className="text-xs font-medium text-[#14532D] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                          >
                            <Play className="w-3 h-3" />
                            Listen
                          </button>
                        </div>

                        {versions.arabic && (
                          <p
                            dir="rtl"
                            className={`font-arabic text-stone-950 dark:text-white text-right ${currentFontScale.arabicClass}`}
                          >
                            <TajweedArabicText
                              arabicText={ayah.arabic}
                              tajweedText={ayah.tajweed}
                              tajweedEnabled={tajweedEnabled}
                              highlightedRuleCode={inspectedRule?.rule.code}
                              onInspectRule={handleInspectRule}
                            />{' '}
                            <span className="text-[#14532D] dark:text-emerald-400 text-[0.72em] mx-1">
                              ﴿{toArabicNumerals(ayah.numberInSurah)}﴾
                            </span>
                          </p>
                        )}

                        {versions.latin && (
                          <p
                            className={`italic font-medium text-[#14532D] dark:text-emerald-400 mt-3 ${currentFontScale.latinClass}`}
                          >
                            {ayah.latin || 'Latin Arabic transliteration loads once online.'}
                          </p>
                        )}

                        {versions.english && (
                          <p
                            className={`text-stone-600 dark:text-zinc-300 mt-2 ${currentFontScale.englishClass}`}
                          >
                            {ayah.english}
                          </p>
                        )}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
