import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  HardDrive,
  Headphones,
  Home,
  Info,
  Languages,
  List,
  Mic,
  Minus,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Search,
  Settings,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import {
  ARABIC_SCRIPT_OPTIONS,
  areStarterTracksCachedAllReciters,
  countAllCachedAudioFiles,
  countCachedScriptSurahs,
  downloadAllSurahsForReciter,
  downloadFullQuranScriptOffline,
  fetchAndCacheAudioUrl,
  fetchSurahAyahs,
  fetchSurahWordByWord,
  getAyahArabicForScript,
  getAyahAudioUrl,
  getBismillahForScript,
  getCachedAudioObjectUrl,
  getSurahAudioUrl,
  getSurahStartPage,
  isSurahCachedForReciter,
  listCachedSurahNumbersForReciter,
  QURAN_RECITERS,
  QuranWordItem,
  removeSurahFromOfflineCache,
  SURAH_CATALOG,
} from '../data/quranCatalog';
import {getLugandaNkataPartCount} from '../data/lugandaNkataAudio';
import {ArabicScriptStyle, AyahItem, StudentAccount} from '../types/bumsa';
import {
  analyzeArabicForTajweed,
  BISMILLAH_ENGLISH,
  BISMILLAH_LATIN,
  BISMILLAH_TAJWEED,
  extractTajweedRulesForAyah,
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
  onNavigateSalahTimes?: () => void;
}

const OFFLINE_STARTER_SURAHS = [1, 103, 112, 113, 114];
const GUEST_REVISION_KEY = 'bumsa_guest_revised_surahs_v1';
const FONT_STEP_KEY = 'bumsa_quran_font_step_v1';
const SCRIPT_VERSIONS_KEY = 'bumsa_quran_versions_v1';
const LAST_READ_KEY = 'bumsa_quran_last_read_v1';
const WBW_ENABLED_KEY = 'bumsa_quran_wbw_enabled_v1';
const ARABIC_SCRIPT_KEY = 'bumsa_quran_arabic_script_v1';
const QURAN_HOME_BG = '/assets/aistudio/IMG-20261217-WA0007_3342c1ff.jpg';

interface LastReadState {
  surahNumber: number;
  ayahNumber: number;
  page: number;
  mode: 'study' | 'mushaf';
}

interface ScriptVersionsState {
  arabic: boolean;
  latin: boolean;
  english: boolean;
}

interface JuzMeta {
  number: number;
  name: string;
  arabicName: string;
  startSurah: number;
  startAyah: number;
}

const JUZ_CATALOG: JuzMeta[] = [
  {number: 1, name: 'Alif Lam Mim', arabicName: 'الم', startSurah: 1, startAyah: 1},
  {number: 2, name: 'Sayaqul', arabicName: 'سيقول', startSurah: 2, startAyah: 142},
  {number: 3, name: 'Tilkal Rusul', arabicName: 'تلك الرسل', startSurah: 2, startAyah: 253},
  {number: 4, name: 'Lan Tanalu', arabicName: 'لن تنالوا', startSurah: 3, startAyah: 93},
  {number: 5, name: 'Wal Muhsanat', arabicName: 'والمحصنات', startSurah: 4, startAyah: 24},
  {number: 6, name: 'La Yuhibbullah', arabicName: 'لا يحب الله', startSurah: 4, startAyah: 148},
  {number: 7, name: "Wa Iza Sami'u", arabicName: 'وإذا سمعوا', startSurah: 5, startAyah: 82},
  {number: 8, name: 'Wa Law Annana', arabicName: 'ولو أننا', startSurah: 6, startAyah: 111},
  {number: 9, name: 'Qalal Malao', arabicName: 'قال الملأ', startSurah: 7, startAyah: 88},
  {number: 10, name: "Wa A'lamu", arabicName: 'واعلموا', startSurah: 8, startAyah: 41},
  {number: 11, name: "Ya'tazirun", arabicName: 'يعتذرون', startSurah: 9, startAyah: 93},
  {number: 12, name: 'Wa Ma Min Dabbah', arabicName: 'وما من دابة', startSurah: 11, startAyah: 6},
  {number: 13, name: 'Wa Ma Ubarri', arabicName: 'وما أبرئ', startSurah: 12, startAyah: 53},
  {number: 14, name: 'Rubama', arabicName: 'ربما', startSurah: 15, startAyah: 1},
  {number: 15, name: 'Subhanallazi', arabicName: 'سبحان الذي', startSurah: 17, startAyah: 1},
  {number: 16, name: 'Qala Alam', arabicName: 'قال ألم', startSurah: 18, startAyah: 75},
  {number: 17, name: 'Iqtaraba', arabicName: 'اقترب', startSurah: 21, startAyah: 1},
  {number: 18, name: 'Qad Aflaha', arabicName: 'قد أفلح', startSurah: 23, startAyah: 1},
  {number: 19, name: 'Wa Qalallazina', arabicName: 'وقال الذين', startSurah: 25, startAyah: 21},
  {number: 20, name: "A'man Khalaqa", arabicName: 'أمن خلق', startSurah: 27, startAyah: 56},
  {number: 21, name: 'Utlu Ma Uhiya', arabicName: 'اتل ما أوحي', startSurah: 29, startAyah: 46},
  {number: 22, name: 'Wa Man Yaqnut', arabicName: 'ومن يقنت', startSurah: 33, startAyah: 31},
  {number: 23, name: 'Wa Mali', arabicName: 'وما لي', startSurah: 36, startAyah: 28},
  {number: 24, name: 'Faman Azlamu', arabicName: 'فمن أظلم', startSurah: 39, startAyah: 32},
  {number: 25, name: 'Ilayhi Yuraddu', arabicName: 'إليه يرد', startSurah: 41, startAyah: 47},
  {number: 26, name: 'Ha Mim', arabicName: 'حم', startSurah: 46, startAyah: 1},
  {number: 27, name: 'Qala Fama Khatbukum', arabicName: 'قال فما خطبكم', startSurah: 51, startAyah: 31},
  {number: 28, name: "Qad Sami' Allah", arabicName: 'قد سمع الله', startSurah: 58, startAyah: 1},
  {number: 29, name: 'Tabarakallazi', arabicName: 'تبارك الذي', startSurah: 67, startAyah: 1},
  {number: 30, name: "Amma Yatasa'alun", arabicName: 'عم يتساءلون', startSurah: 78, startAyah: 1},
];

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

interface GoldStarBadgeProps {
  number: number;
  active?: boolean;
  size?: 'sm' | 'md';
}

const GoldStarBadge: React.FC<GoldStarBadgeProps> = ({number, active = false, size = 'md'}) => {
  const dims = size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  return (
    <div className={`relative ${dims} shrink-0 flex items-center justify-center`}>
      <svg
        viewBox="0 0 48 48"
        className={`w-full h-full transition-transform duration-200 ${active ? 'scale-105' : ''}`}
        aria-hidden="true"
      >
        <path
          d="M24 2C26.5 13 35 21.5 46 24C35 26.5 26.5 35 24 46C21.5 35 13 26.5 2 24C13 21.5 21.5 13 24 2Z"
          fill={active ? '#DFBD7C' : '#C8A464'}
        />
      </svg>
      <span
        className={`relative z-10 font-mono-tabular font-bold leading-none text-[#1A1610] ${
          number >= 100 ? 'text-[10px]' : size === 'sm' ? 'text-[11px]' : 'text-xs'
        }`}
      >
        {number}
      </span>
    </div>
  );
};

/* Ornate 8-point scalloped ayah medallion matching Screenshot 2 */
const OrnateAyahMedallion: React.FC<{number: number; active?: boolean}> = ({
  number,
  active = false,
}) => (
  <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
      <path
        d="M24 3l4.2 3.8 5.6-.8 2 5.3 5.2 2.2-.8 5.6L44 24l-3.8 4.9.8 5.6-5.2 2.2-2 5.3-5.6-.8L24 45l-4.2-3.8-5.6.8-2-5.3L7 34.5l.8-5.6L4 24l3.8-4.9L7 13.5l5.2-2.2 2-5.3 5.6.8L24 3z"
        fill={active ? 'rgba(200,164,100,0.22)' : 'rgba(200,164,100,0.06)'}
        stroke={active ? '#DFBD7C' : '#9E8558'}
        strokeWidth="1.6"
      />
    </svg>
    <span
      className={`absolute font-mono-tabular text-xs font-semibold ${
        active ? 'text-[#DFBD7C]' : 'text-[#2AA89B] dark:text-[#3CC2B4]'
      }`}
    >
      {number}
    </span>
  </div>
);

/* Stylized open Quran on a rehal stand icon (teal accent matching Screenshot 1) */
const QuranStandIcon: React.FC<{className?: string}> = ({className = 'w-14 h-14'}) => (
  <svg viewBox="0 0 64 52" className={className} fill="none" aria-hidden="true">
    <path
      d="M32 14C25 9 15 8 7 11v20c8-3 18-2 25 3 7-5 17-6 25-3V11c-8-3-18-2-25 3z"
      fill="#26A69A"
      fillOpacity="0.92"
    />
    <path
      d="M32 14C26 10.2 17 9.4 10 11.8v16.4C17 25.9 26 26.7 32 30.8"
      stroke="#A7F3D0"
      strokeOpacity="0.55"
      strokeWidth="1.2"
    />
    <path
      d="M32 14C38 10.2 47 9.4 54 11.8v16.4C47 25.9 38 26.7 32 30.8"
      stroke="#A7F3D0"
      strokeOpacity="0.55"
      strokeWidth="1.2"
    />
    <line x1="32" y1="14" x2="32" y2="34" stroke="#0F4C46" strokeWidth="1.5" />
    <path
      d="M15 31L45 48M49 31L19 48"
      stroke="#1F7A70"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M22 35l10 6 10-6"
      stroke="#36C2B4"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* Revelation city miniature icon for ornate Surah banner */
const RevelationGlyph: React.FC<{type: 'Meccan' | 'Medinan'}> = ({type}) =>
  type === 'Meccan' ? (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
      <path d="M5 9l7-3.5L19 9v9.5l-7 3-7-3V9z" fill="#2A241A" stroke="#DFBD7C" strokeWidth="1.3" />
      <path d="M5 11.5l7 3 7-3" stroke="#DFBD7C" strokeWidth="1.4" />
      <path d="M12 14.5v7" stroke="#DFBD7C" strokeOpacity="0.4" strokeWidth="1" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
      <path d="M6 19h12v-5a6 6 0 00-12 0v5z" fill="#1F3B36" stroke="#DFBD7C" strokeWidth="1.3" />
      <path d="M12 5.5l1 2.2M12 8v1.5" stroke="#DFBD7C" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M4 19h16" stroke="#DFBD7C" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );

/* Ornate gold-and-obsidian Surah title banner matching Screenshots 2 & 3 */
const OrnateSurahBanner: React.FC<{
  nameArabic: string;
  revelationType: 'Meccan' | 'Medinan';
  ayahCount: number;
  variant?: 'verse' | 'mushaf';
}> = ({nameArabic, revelationType, ayahCount, variant = 'verse'}) => {
  if (variant === 'mushaf') {
    return (
      <div className="rounded-lg border border-[#3B3325] bg-[#1D1D1D] px-4 py-2.5 flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-zinc-300 tracking-wide whitespace-nowrap">
          {revelationType}
        </span>
        <div className="px-5 py-1 rounded-full border border-[#8A754B]/70 bg-[#121212] text-center">
          <span className="font-arabic text-2xl leading-none text-[#F4ECDC]">{nameArabic}</span>
        </div>
        <span className="text-xs font-medium text-zinc-300 tabular-nums whitespace-nowrap">
          {ayahCount} {ayahCount === 1 ? 'Verse' : 'Verses'}
        </span>
      </div>
    );
  }

  return (
    <div
      className="relative rounded-xl border border-[#8A754B]/70 overflow-hidden px-3 sm:px-5 py-3 flex items-center justify-between gap-2 sm:gap-4"
      style={{
        backgroundColor: '#121212',
        backgroundImage:
          'repeating-linear-gradient(45deg, rgba(200,164,100,0.14) 0px, rgba(200,164,100,0.14) 1px, transparent 1px, transparent 11px), repeating-linear-gradient(-45deg, rgba(200,164,100,0.12) 0px, rgba(200,164,100,0.12) 1px, transparent 1px, transparent 11px)',
      }}
    >
      <div className="relative z-10 min-w-[78px] sm:min-w-[96px] px-2.5 py-1.5 rounded-full border border-[#9E8558]/80 bg-[#141210]/95 flex flex-col items-center justify-center">
        <RevelationGlyph type={revelationType} />
        <span className="text-[10px] font-medium text-[#DFBD7C] tracking-wide mt-0.5 leading-none">
          {revelationType}
        </span>
      </div>

      <div className="relative z-10 px-5 sm:px-8 py-1.5 rounded-2xl border-2 border-[#B3955C] bg-[#0E0E0D]/95 shadow-inner text-center">
        <p className="font-arabic text-2xl sm:text-3xl leading-snug text-[#FBF5E8]">
          {nameArabic}
        </p>
      </div>

      <div className="relative z-10 min-w-[78px] sm:min-w-[96px] px-2.5 py-1.5 rounded-full border border-[#9E8558]/80 bg-[#141210]/95 text-center leading-tight">
        <span className="block font-mono-tabular text-xs font-bold text-[#FBF5E8]">
          {ayahCount}
        </span>
        <span className="block text-[10px] font-medium text-[#DFBD7C] tracking-wide">
          {ayahCount === 1 ? 'Verse' : 'Verses'}
        </span>
      </div>
    </div>
  );
};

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
                ? `cursor-pointer underline decoration-dotted underline-offset-[5px] ${rule.underlineClass} hover:bg-stone-200/70 dark:hover:bg-zinc-800/80 rounded-xs transition-colors`
                : ''
            } ${
              isHighlighted
                ? `underline decoration-solid decoration-2 underline-offset-[6px] ${rule.underlineClass} bg-amber-200/75 dark:bg-amber-900/65 ring-1 ring-amber-400/80 rounded-xs px-0.5`
                : ''
            }`}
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
  onToggleSaveSurah,
  onMarkSurahRevised,
  onNavigateSalahTimes,
}) => {
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const readerSectionRef = useRef<HTMLDivElement | null>(null);

  // Entry menu matching Screenshot 1 (READ QUR'AN, LAST READ, SEARCH, SALAH TIMES, SETTINGS)
  const [showQuranHome, setShowQuranHome] = useState<boolean>(true);
  const [lastRead, setLastRead] = useState<LastReadState>(() => {
    try {
      const raw = localStorage.getItem(LAST_READ_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<LastReadState>;
        const sNum = Number(parsed.surahNumber);
        if (Number.isInteger(sNum) && sNum >= 1 && sNum <= 114) {
          return {
            surahNumber: sNum,
            ayahNumber: Number(parsed.ayahNumber) || 1,
            page: Number(parsed.page) || getSurahStartPage(sNum),
            mode: parsed.mode === 'mushaf' ? 'mushaf' : 'study',
          };
        }
      }
    } catch {
      // Ignore read error
    }
    return {surahNumber: 1, ayahNumber: 1, page: 1, mode: 'study'};
  });

  const [selectedSurahNum, setSelectedSurahNum] = useState<number>(1);
  const [selectedReciterId, setSelectedReciterId] = useState<string>(QURAN_RECITERS[0].id);
  const [lugandaPart, setLugandaPart] = useState<number>(1);
  const [browseTab, setBrowseTab] = useState<'surah' | 'juz'>('surah');
  const [surahSearch, setSurahSearch] = useState<string>('');
  const [revFilter, setRevFilter] = useState<'All' | 'Meccan' | 'Medinan'>('All');
  const [juzFilter, setJuzFilter] = useState<'All' | number>('All');

  // Mobile-friendly view switch: list vs reader (desktop always shows both side-by-side)
  const [mobilePane, setMobilePane] = useState<'list' | 'reader'>('list');

  // Interactive collapsible panels matching the clean screenshot header
  const [showReciterDrawer, setShowReciterDrawer] = useState<boolean>(false);
  const [showOfflinePanel, setShowOfflinePanel] = useState<boolean>(false);
  const [showAudioPanel, setShowAudioPanel] = useState<boolean>(false);
  const [showReaderTools, setShowReaderTools] = useState<boolean>(false);

  // Word-by-word tile grid toggle (ON by default, loads online & caches safely)
  const [showWordByWord, setShowWordByWord] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(WBW_ENABLED_KEY);
      if (raw === '0') return false;
    } catch {
      // Ignore
    }
    return true;
  });
  const [wordByWordMap, setWordByWordMap] = useState<Record<number, QuranWordItem[]>>({});
  const [activeMushafPage, setActiveMushafPage] = useState<number>(1);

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

  // Arabic script style: Uthmani | Simple | Simple Clean
  const [arabicScript, setArabicScript] = useState<ArabicScriptStyle>(() => {
    try {
      const raw = localStorage.getItem(ARABIC_SCRIPT_KEY);
      if (raw === 'uthmani' || raw === 'simple' || raw === 'simple-clean') {
        return raw;
      }
    } catch {
      // Ignore read error
    }
    return 'uthmani';
  });
  const handleSelectArabicScript = (style: ArabicScriptStyle) => {
    setArabicScript(style);
    try {
      localStorage.setItem(ARABIC_SCRIPT_KEY, style);
    } catch {
      // Ignore storage error
    }
  };
  const arabicFontClass =
    arabicScript === 'uthmani' ? 'font-arabic-uthmani' : 'font-arabic';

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
  const effectiveTajweedEnabled = tajweedEnabled && arabicScript !== 'simple-clean';
  const [showTajweedGuide, setShowTajweedGuide] = useState<boolean>(false);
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
  const pendingAutoPlayRef = useRef<boolean>(false);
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
  const [savingSurahNum, setSavingSurahNum] = useState<number | null>(null);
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

  const lugandaPartCount = useMemo(
    () => (selectedReciter.isLugandaTafsir ? getLugandaNkataPartCount(selectedSurahNum) : 1),
    [selectedReciter.isLugandaTafsir, selectedSurahNum]
  );

  useEffect(() => {
    setLugandaPart(1);
  }, [selectedSurahNum]);

  const isReciterFullyCached = cachedSurahsForReciter.length >= 114;

  const filteredSurahs = useMemo(() => {
    const q = surahSearch.trim().toLowerCase();
    return SURAH_CATALOG.filter((s) => {
      const matchesRev = revFilter === 'All' || s.revelationType === revFilter;
      const matchesJuz = juzFilter === 'All' || surahMatchesJuz(s.juzRange, juzFilter);
      const matchesQuery =
        !q ||
        s.nameEnglish.toLowerCase().includes(q) ||
        s.nameArabic.includes(q) ||
        s.meaning.toLowerCase().includes(q) ||
        String(s.number) === q ||
        `juz ${s.juzRange}`.toLowerCase().includes(q);
      return matchesRev && matchesJuz && matchesQuery;
    });
  }, [surahSearch, revFilter, juzFilter]);

  const filteredJuz = useMemo(() => {
    const q = surahSearch.trim().toLowerCase();
    return JUZ_CATALOG.filter((j) => {
      if (!q) return true;
      return (
        String(j.number) === q ||
        `juz ${j.number}`.includes(q) ||
        j.name.toLowerCase().includes(q) ||
        j.arabicName.includes(q)
      );
    });
  }, [surahSearch]);

  useEffect(() => {
    let cancelled = false;
    setLoadingAyahs(true);
    setAyahLoadNotice('');
    setActiveAyahIndex(0);
    setRevealedAyahs({});
    setInspectedRule(null);
    setAudioError('');
    if (!pendingAutoPlayRef.current) {
      setIsPlaying(false);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    }

    fetchSurahAyahs(selectedSurahNum).then((loaded) => {
      if (cancelled) return;
      setAyahs(loaded);
      const firstPage = loaded[0]?.page ?? getSurahStartPage(selectedSurahNum);
      setActiveMushafPage(firstPage);
      setLoadingAyahs(false);
      setCachedScriptCount(countCachedScriptSurahs());
      if (loaded.length === 0) {
        setAyahLoadNotice(
          'Offline mode: Arabic, Tajweed, Latin Arabic, and English text is available for Surahs you opened online or after saving the Full Quran Script offline.'
        );
      }
    });

    setWordByWordMap({});
    if (showWordByWord) {
      fetchSurahWordByWord(selectedSurahNum).then((words) => {
        if (cancelled) return;
        setWordByWordMap(words);
      });
    }

    return () => {
      cancelled = true;
    };
  }, [selectedSurahNum]);

  useEffect(() => {
    try {
      localStorage.setItem(WBW_ENABLED_KEY, showWordByWord ? '1' : '0');
    } catch {
      // Ignore write error
    }
    if (showWordByWord && Object.keys(wordByWordMap).length === 0) {
      let cancelled = false;
      fetchSurahWordByWord(selectedSurahNum).then((words) => {
        if (!cancelled) setWordByWordMap(words);
      });
      return () => {
        cancelled = true;
      };
    }
  }, [showWordByWord, selectedSurahNum]);

  const persistLastRead = (surahNumber: number, ayahNumber: number, page: number, mode: 'study' | 'mushaf') => {
    const next: LastReadState = {surahNumber, ayahNumber, page, mode};
    setLastRead(next);
    try {
      localStorage.setItem(LAST_READ_KEY, JSON.stringify(next));
    } catch {
      // Ignore write error
    }
  };

  useEffect(() => {
    if (showQuranHome || loadingAyahs || ayahs.length === 0) return;
    const currentAyah = ayahs[activeAyahIndex] ?? ayahs[0];
    const page =
      readerMode === 'mushaf'
        ? activeMushafPage
        : currentAyah?.page ?? getSurahStartPage(selectedSurahNum);
    persistLastRead(
      selectedSurahNum,
      currentAyah?.numberInSurah ?? 1,
      page,
      readerMode === 'mushaf' ? 'mushaf' : 'study'
    );
  }, [selectedSurahNum, activeAyahIndex, activeMushafPage, readerMode, showQuranHome, loadingAyahs]);

  const currentRemoteAudioUrl = useMemo(() => {
    if (playbackMode === 'ayah' && ayahs.length > 0 && ayahs[activeAyahIndex]) {
      return getAyahAudioUrl(
        selectedReciterId,
        selectedSurahNum,
        ayahs[activeAyahIndex].numberInSurah
      );
    }
    return getSurahAudioUrl(selectedReciterId, selectedSurahNum, lugandaPart);
  }, [playbackMode, ayahs, activeAyahIndex, selectedReciterId, selectedSurahNum, lugandaPart]);

  useEffect(() => {
    let cancelled = false;

    const loadAudioSource = async () => {
      const audio = audioRef.current;
      if (!audio) return;

      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }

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
          void fetchAndCacheAudioUrl(currentRemoteAudioUrl).then((ok) => {
            if (ok && !cancelled) {
              void refreshCacheStats(selectedReciterId, selectedSurahNum);
            }
          });
        }
      }

      audio.load();
      const shouldStart = isPlaying || pendingAutoPlayRef.current;
      pendingAutoPlayRef.current = false;
      if (shouldStart) {
        audio
          .play()
          .then(() => {
            setIsPlaying(true);
            setAudioError('');
          })
          .catch(() => {
            setIsPlaying(false);
            setAudioError(
              isOnline
                ? 'Audio stream could not start. Try switching between Full Surah and Ayah-by-Ayah or saving offline.'
                : 'This track is not saved offline yet. Save it while online or pick an offline-ready Surah.'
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
      let resolvedTargetUrl = currentRemoteAudioUrl;
      let cachedBlobUrl = await getCachedAudioObjectUrl(resolvedTargetUrl);

      if (!cachedBlobUrl && !isOnline && playbackMode === 'ayah') {
        const fullSurahUrl = getSurahAudioUrl(selectedReciterId, selectedSurahNum, lugandaPart);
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
          `Offline: ${selectedSurah.nameEnglish} (${selectedReciter.name}) is not downloaded yet.`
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
          : 'Offline playback failed. Re-save this Surah once while online.'
      );
    }
  };

  const handleQuickPlaySurahFromList = (surahNum: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setShowAudioPanel(true);
    if (surahNum === selectedSurahNum && playbackMode === 'surah') {
      void handleTogglePlay();
      return;
    }
    setPlaybackMode('surah');
    pendingAutoPlayRef.current = true;
    setSelectedSurahNum(surahNum);
    setIsPlaying(true);
  };

  const handleSelectSurahToRead = (surahNum: number) => {
    setSelectedSurahNum(surahNum);
    setMobilePane('reader');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.scrollTo({top: 0, behavior: 'smooth'});
    } else if (readerSectionRef.current) {
      readerSectionRef.current.scrollIntoView({behavior: 'smooth', block: 'nearest'});
    }
  };

  const handlePlaySpecificAyah = async (index: number) => {
    setPlaybackMode('ayah');
    setActiveAyahIndex(index);
    setAudioError('');
    setIsPlaying(true);
    setShowAudioPanel(true);
    const audio = audioRef.current;
    const ayah = ayahs[index];
    if (audio && ayah) {
      const remoteUrl = getAyahAudioUrl(selectedReciterId, selectedSurahNum, ayah.numberInSurah);
      let cachedUrl = await getCachedAudioObjectUrl(remoteUrl);
      if (!cachedUrl && !isOnline) {
        const fullSurahUrl = getSurahAudioUrl(selectedReciterId, selectedSurahNum, lugandaPart);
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
    const partTotal = selectedReciter.isLugandaTafsir
      ? getLugandaNkataPartCount(selectedSurahNum)
      : 1;
    const partUrls: string[] = [];
    for (let p = 1; p <= partTotal; p++) {
      partUrls.push(getSurahAudioUrl(selectedReciterId, selectedSurahNum, p));
    }
    const [audioResults] = await Promise.all([
      Promise.all(partUrls.map((url) => fetchAndCacheAudioUrl(url))),
      fetchSurahAyahs(selectedSurahNum),
    ]);
    const savedParts = audioResults.filter(Boolean).length;
    const audioOk = savedParts === partTotal;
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
        ? partTotal > 1
          ? `Saved all ${partTotal} parts of Surah ${selectedSurah.nameEnglish} (${selectedReciter.name}) for offline playback.`
          : `Saved Surah ${selectedSurah.nameEnglish} (${selectedReciter.name}) for offline playback.`
        : savedParts > 0
          ? `Saved ${savedParts}/${partTotal} parts of Surah ${selectedSurah.nameEnglish}. Connect to save the rest.`
          : 'Could not download audio right now. Connect to the internet to save offline.'
    );
  };

  const handleQuickDownloadSurah = async (surahNum: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const surahMeta = SURAH_CATALOG.find((s) => s.number === surahNum);
    const alreadyCached = cachedSurahsForReciter.includes(surahNum);
    setShowOfflinePanel(true);
    if (alreadyCached) {
      await removeSurahFromOfflineCache(selectedReciterId, surahNum);
      await refreshCacheStats(selectedReciterId, selectedSurahNum);
      setOfflineStatusMsg(
        `Removed offline copy of ${surahMeta?.nameEnglish ?? `Surah ${surahNum}`} (${selectedReciter.name}).`
      );
      return;
    }
    if (!isOnline) {
      setOfflineStatusMsg('Connect to the internet once to download this Surah for offline listening.');
      return;
    }
    setSavingSurahNum(surahNum);
    setOfflineStatusMsg(
      `Downloading ${surahMeta?.nameEnglish ?? `Surah ${surahNum}`} (${selectedReciter.name}) for offline listening...`
    );
    const partTotal = selectedReciter.isLugandaTafsir ? getLugandaNkataPartCount(surahNum) : 1;
    const partUrls: string[] = [];
    for (let p = 1; p <= partTotal; p++) {
      partUrls.push(getSurahAudioUrl(selectedReciterId, surahNum, p));
    }
    const [audioResults] = await Promise.all([
      Promise.all(partUrls.map((url) => fetchAndCacheAudioUrl(url))),
      fetchSurahAyahs(surahNum),
    ]);
    const savedParts = audioResults.filter(Boolean).length;
    await refreshCacheStats(selectedReciterId, selectedSurahNum);
    setSavingSurahNum(null);
    setOfflineStatusMsg(
      savedParts === partTotal
        ? partTotal > 1
          ? `Downloaded all ${partTotal} parts of ${surahMeta?.nameEnglish ?? `Surah ${surahNum}`} for offline listening.`
          : `Downloaded ${surahMeta?.nameEnglish ?? `Surah ${surahNum}`} for offline listening.`
        : savedParts > 0
          ? `Downloaded ${savedParts}/${partTotal} parts of ${surahMeta?.nameEnglish ?? `Surah ${surahNum}`}.`
          : `Could not download ${surahMeta?.nameEnglish ?? `Surah ${surahNum}`} right now.`
    );
  };

  const handleDownloadFullReciterOffline = async () => {
    abortFullReciterRef.current = false;
    setReciterPackProgress({done: cachedSurahsForReciter.length, total: 114});
    setOfflineStatusMsg(
      `Downloading complete 114-Surah audio archive for ${selectedReciter.name}...`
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
        `${selectedReciter.name} is now 100% downloaded (114/114 Surahs) for offline playback.`
      );
    } else if (abortFullReciterRef.current) {
      setOfflineStatusMsg(
        `Paused ${selectedReciter.name} download (${res.succeeded}/114 Surahs saved).`
      );
    } else {
      setOfflineStatusMsg(
        `Saved ${res.succeeded}/114 Surahs for ${selectedReciter.name}. Resume anytime online.`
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
    setOfflineStatusMsg('Downloading offline starter pack across all 11 reciters...');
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
      `Offline Starter Pack ready (${succeeded}/${tasks.length} audio tracks cached across all 11 reciters).`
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
    pendingAutoPlayRef.current = isPlaying;
    setSelectedSurahNum((prev) => (prev > 1 ? prev - 1 : 114));
  };

  const handleNextSurah = () => {
    pendingAutoPlayRef.current = isPlaying;
    setSelectedSurahNum((prev) => (prev < 114 ? prev + 1 : 1));
  };

  const handleDownloadFullScriptOffline = async () => {
    setDownloadingScript(true);
    setOfflineStatusMsg('Saving complete 114-Surah Quran script for offline reading...');
    const res = await downloadFullQuranScriptOffline();
    setCachedScriptCount(res.cachedSurahs);
    const reloaded = await fetchSurahAyahs(selectedSurahNum);
    setAyahs(reloaded);
    setDownloadingScript(false);
    setOfflineStatusMsg(
      res.ok
        ? `Full Holy Quran Script saved offline (${res.cachedSurahs}/114 Surahs).`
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
        return prev;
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

  // Precompute all distinct Tajweed rules for every ayah (works online via API tags & offline via full analyzer)
  const ayahTajweedRulesMap = useMemo(() => {
    const map = new Map<number, ReturnType<typeof extractTajweedRulesForAyah>>();
    for (const a of ayahs) {
      map.set(a.numberInSurah, extractTajweedRulesForAyah(a.arabic, a.tajweed, true));
    }
    return map;
  }, [ayahs]);

  // Estimate current ayah while Full Surah audio plays so Tajweed rules update live
  const effectivePlayingAyahIndex = useMemo(() => {
    if (ayahs.length === 0) return 0;
    if (playbackMode === 'ayah') {
      return Math.min(Math.max(activeAyahIndex, 0), ayahs.length - 1);
    }
    if ((isPlaying || currentTime > 0) && duration > 0) {
      const ratio = Math.min(Math.max(currentTime / duration, 0), 0.9999);
      const weights = ayahs.map((a) => Math.max(a.arabic.length, 14));
      const totalWeight = weights.reduce((acc, w) => acc + w, 0);
      let running = 0;
      const target = ratio * totalWeight;
      for (let i = 0; i < weights.length; i++) {
        running += weights[i];
        if (target < running) return i;
      }
      return ayahs.length - 1;
    }
    return Math.min(Math.max(activeAyahIndex, 0), ayahs.length - 1);
  }, [ayahs, playbackMode, activeAyahIndex, isPlaying, currentTime, duration]);

  const activePlayingAyah = ayahs[effectivePlayingAyahIndex] ?? ayahs[0] ?? null;
  const activePlayingAyahRules = activePlayingAyah
    ? ayahTajweedRulesMap.get(activePlayingAyah.numberInSurah) ?? []
    : [];

  const activeAyahJuz =
    (playbackMode === 'ayah' || isPlaying) && activePlayingAyah?.juz
      ? activePlayingAyah.juz
      : ayahs[0]?.juz;

  // Accurate Mushaf pages belonging to the currently selected Surah (1..604)
  const surahMushafPages = useMemo(() => {
    const unique = new Set<number>();
    for (const a of ayahs) {
      if (typeof a.page === 'number' && a.page >= 1) unique.add(a.page);
    }
    if (unique.size === 0) {
      return [getSurahStartPage(selectedSurahNum)];
    }
    return Array.from(unique).sort((a, b) => a - b);
  }, [ayahs, selectedSurahNum]);

  const effectiveMushafPage = surahMushafPages.includes(activeMushafPage)
    ? activeMushafPage
    : surahMushafPages[0];

  const activeAyahPage =
    readerMode === 'mushaf'
      ? effectiveMushafPage
      : (playbackMode === 'ayah' && ayahs[activeAyahIndex]?.page
          ? ayahs[activeAyahIndex].page
          : ayahs[0]?.page) ?? getSurahStartPage(selectedSurahNum);

  const mushafPageAyahs = useMemo(() => {
    if (ayahs.length === 0) return [];
    const hasPerAyahPage = ayahs.some((a) => typeof a.page === 'number' && a.page >= 1);
    if (!hasPerAyahPage) return ayahs;
    const filtered = ayahs.filter((a) => a.page === effectiveMushafPage);
    return filtered.length > 0 ? filtered : ayahs;
  }, [ayahs, effectiveMushafPage]);

  const mushafPageIndex = Math.max(0, surahMushafPages.indexOf(effectiveMushafPage));
  const mushafPageJuz = mushafPageAyahs[0]?.juz ?? activeAyahJuz ?? selectedSurah.juzRange;
  const isFirstMushafPageOfSurah = mushafPageIndex === 0;

  // Aggregate all Tajweed rules appearing on the active Mushaf page
  const mushafPageTajweedRules = useMemo(() => {
    const totals = new Map<string, {rule: TajweedRuleInfo; count: number; sample: string}>();
    for (const a of mushafPageAyahs) {
      const list = ayahTajweedRulesMap.get(a.numberInSurah) ?? [];
      for (const item of list) {
        const prev = totals.get(item.rule.code);
        if (prev) {
          prev.count += item.count;
        } else {
          totals.set(item.rule.code, {rule: item.rule, count: item.count, sample: item.sample});
        }
      }
    }
    return TAJWEED_LEGEND_CODES.filter((c) => totals.has(c)).map((c) => totals.get(c)!);
  }, [mushafPageAyahs, ayahTajweedRulesMap]);

  // Neighbor Surah strip matching Screenshot 2 (e.g., 3. Aal-i-Imraan | 2. Al-Baqara | 1. Al-Faatiha)
  const neighborSurahs = useMemo(() => {
    const start = Math.max(1, selectedSurahNum - 1);
    const end = Math.min(114, selectedSurahNum === 1 ? 3 : selectedSurahNum + 1);
    const list: typeof SURAH_CATALOG = [];
    for (let n = end; n >= start; n--) {
      const meta = SURAH_CATALOG.find((s) => s.number === n);
      if (meta) list.push(meta);
    }
    return list;
  }, [selectedSurahNum]);

  const lastReadSurahMeta = useMemo(
    () => SURAH_CATALOG.find((s) => s.number === lastRead.surahNumber) ?? SURAH_CATALOG[0],
    [lastRead.surahNumber]
  );

  const handleTurnMushafPage = (dir: 'prev' | 'next') => {
    if (dir === 'next') {
      if (mushafPageIndex + 1 < surahMushafPages.length) {
        setActiveMushafPage(surahMushafPages[mushafPageIndex + 1]);
      } else {
        handleNextSurah();
      }
      return;
    }
    if (mushafPageIndex > 0) {
      setActiveMushafPage(surahMushafPages[mushafPageIndex - 1]);
    } else {
      handlePrevSurah();
    }
  };

  if (showQuranHome) {
    return (
      <div className="relative min-h-[76vh] sm:min-h-[80vh] rounded-2xl overflow-hidden border border-stone-800/70 bg-[#0D0F10] flex flex-col items-center justify-center px-5 py-12 shadow-xl">
        {/* Blurred Campus Mosque Backdrop */}
        <img
          src={QURAN_HOME_BG}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center blur-xl scale-110 brightness-[0.36] contrast-[1.08] pointer-events-none select-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/45 to-black/80 pointer-events-none"
        />

        {/* Centered Arabic Calligraphy + Teal Open Quran Emblem */}
        <div className="relative z-10 w-full max-w-[340px] flex flex-col items-center">
          <div className="flex flex-col items-center mb-9 text-center">
            <h1 className="font-arabic text-5xl sm:text-[56px] leading-snug text-[#D8C190] drop-shadow-md select-none">
              القرآن الكريم
            </h1>
            <QuranStandIcon className="w-16 h-12 -mt-1 drop-shadow" />
            <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-stone-300/80 mt-2">
              BUMSA · Nagongera Campus
            </p>
          </div>

          {/* 5 Outlined Menu Buttons Matching Reference Screenshot (No Ads, No Premium) */}
          <div className="w-full flex flex-col gap-3.5">
            <button
              type="button"
              onClick={() => {
                setShowQuranHome(false);
                setMobilePane('list');
              }}
              className="w-full min-h-[54px] px-5 rounded-md border border-white/85 bg-black/25 hover:bg-white/15 active:bg-white/20 text-white text-sm font-semibold tracking-[0.14em] uppercase transition-colors backdrop-blur-[2px]"
            >
              Read Qur&apos;an
            </button>

            <button
              type="button"
              onClick={() => {
                setShowQuranHome(false);
                setSelectedSurahNum(lastRead.surahNumber);
                setReaderMode(lastRead.mode === 'mushaf' ? 'mushaf' : 'study');
                setActiveMushafPage(lastRead.page);
                setMobilePane('reader');
              }}
              className="w-full min-h-[54px] px-5 rounded-md border border-white/85 bg-black/25 hover:bg-white/15 active:bg-white/20 text-white transition-colors backdrop-blur-[2px] flex flex-col items-center justify-center py-2"
            >
              <span className="text-sm font-semibold tracking-[0.14em] uppercase leading-tight">
                Last Read
              </span>
              <span className="text-[11px] font-normal text-[#DFBD7C] tracking-wide mt-0.5 tabular-nums">
                {lastReadSurahMeta.nameEnglish} · Page {lastRead.page}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowQuranHome(false);
                setMobilePane('list');
                window.setTimeout(() => {
                  searchInputRef.current?.focus();
                  searchInputRef.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'});
                }, 120);
              }}
              className="w-full min-h-[54px] px-5 rounded-md border border-white/85 bg-black/25 hover:bg-white/15 active:bg-white/20 text-white text-sm font-semibold tracking-[0.14em] uppercase transition-colors backdrop-blur-[2px]"
            >
              Search
            </button>

            <button
              type="button"
              onClick={() => {
                if (onNavigateSalahTimes) {
                  onNavigateSalahTimes();
                }
              }}
              className="w-full min-h-[54px] px-5 rounded-md border border-white/85 bg-black/25 hover:bg-white/15 active:bg-white/20 text-white text-sm font-semibold tracking-[0.14em] uppercase transition-colors backdrop-blur-[2px]"
            >
              Salah Times
            </button>

            <button
              type="button"
              onClick={() => {
                setShowQuranHome(false);
                setShowOfflinePanel(true);
                setMobilePane('list');
              }}
              className="w-full min-h-[54px] px-5 rounded-md border border-[#DFBD7C]/85 bg-[#C8A464]/20 hover:bg-[#C8A464]/30 active:bg-[#C8A464]/35 text-[#F6E3B8] text-sm font-semibold tracking-[0.12em] uppercase transition-colors backdrop-blur-[2px] inline-flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>Download for Offline</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowQuranHome(false);
                setShowReaderTools(true);
                setMobilePane('reader');
              }}
              className="w-full min-h-[54px] px-5 rounded-md border border-white/85 bg-black/25 hover:bg-white/15 active:bg-white/20 text-white text-sm font-semibold tracking-[0.14em] uppercase transition-colors backdrop-blur-[2px]"
            >
              Settings
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-6">
      {/* Shared HTML5 Audio Element */}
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

      {/* Main App-Style Quran Workspace: Left Surah/Juz Navigator | Right Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Screenshot-Inspired Interactive "Read Qur'an" Browser */}
        <section
          className={`lg:col-span-5 xl:col-span-4 rounded-2xl overflow-hidden border border-stone-200 dark:border-[#2A2A2A] bg-white dark:bg-[#141414] shadow-sm ${
            mobilePane === 'reader' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Compact Top App Header */}
          <div className="px-4 h-14 flex items-center justify-between gap-2 bg-stone-50 dark:bg-[#1A1A1A] border-b border-stone-200 dark:border-[#2A2A2A]">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setShowQuranHome(true)}
                aria-label="Back to Qur'an Home Menu"
                title="Qur'an Home"
                className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-stone-600 dark:text-zinc-300 hover:bg-stone-200/70 dark:hover:bg-zinc-800 transition-colors shrink-0"
              >
                <Home className="w-4 h-4" />
              </button>
              <div className="w-8 h-8 rounded-lg bg-[#C8A464]/15 text-[#A07A35] dark:text-[#DFBD7C] flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <h1 className="font-display text-lg font-semibold tracking-tight text-stone-950 dark:text-white truncate">
                Read Qur&apos;an
              </h1>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowAudioPanel((v) => !v)}
                aria-label="Toggle Audio Player"
                title="Audio Player"
                className={`w-10 h-10 rounded-lg inline-flex items-center justify-center transition-colors ${
                  showAudioPanel || isPlaying
                    ? 'text-[#A07A35] dark:text-[#DFBD7C] bg-[#C8A464]/15'
                    : 'text-stone-600 dark:text-zinc-300 hover:bg-stone-200/70 dark:hover:bg-zinc-800'
                }`}
              >
                <Headphones className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  searchInputRef.current?.focus();
                  searchInputRef.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'});
                }}
                aria-label="Search Surahs"
                title="Search Surahs"
                className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-stone-600 dark:text-zinc-300 hover:bg-stone-200/70 dark:hover:bg-zinc-800 transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setShowOfflinePanel((v) => !v)}
                aria-label="Offline Library & Downloads"
                title="Offline Library & Downloads"
                className={`w-10 h-10 rounded-lg inline-flex items-center justify-center transition-colors ${
                  showOfflinePanel
                    ? 'text-[#A07A35] dark:text-[#DFBD7C] bg-[#C8A464]/15'
                    : 'text-stone-600 dark:text-zinc-300 hover:bg-stone-200/70 dark:hover:bg-zinc-800'
                }`}
              >
                {isOnline ? (
                  <HardDrive className="w-5 h-5" />
                ) : (
                  <WifiOff className="w-5 h-5 text-amber-500" />
                )}
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="p-3 bg-stone-50/70 dark:bg-[#161616]">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={surahSearch}
                onChange={(e) => setSurahSearch(e.target.value)}
                placeholder={
                  browseTab === 'surah' ? 'Search Surah...' : 'Search Juz (1–30)...'
                }
                aria-label={browseTab === 'surah' ? 'Search Surah' : 'Search Juz'}
                className="w-full h-11 pl-10 pr-9 rounded-xl border border-stone-300 dark:border-[#3A3A3A] bg-white dark:bg-[#141414] text-sm text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#C8A464]"
              />
              {surahSearch && (
                <button
                  type="button"
                  onClick={() => setSurahSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md inline-flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Reciter Bar ("Reciter: Mishary Rashid Alafasy   Change ▾") */}
          <button
            type="button"
            onClick={() => setShowReciterDrawer((v) => !v)}
            className="w-full px-4 py-2.5 flex items-center justify-between gap-2 bg-stone-100/80 dark:bg-[#222222] border-y border-stone-200 dark:border-[#2E2E2E] text-left hover:bg-stone-100 dark:hover:bg-[#282828] transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0 text-xs sm:text-[13px]">
              <Mic className="w-4 h-4 text-[#A07A35] dark:text-[#C8A464] shrink-0" />
              <span className="text-stone-600 dark:text-zinc-300 shrink-0">Reciter:</span>
              <span className="font-semibold text-[#8E6B28] dark:text-[#DFBD7C] truncate">
                {selectedReciter.name}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-700 dark:text-zinc-200 shrink-0 whitespace-nowrap">
              <span>{showReciterDrawer ? 'Done' : 'Change'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  showReciterDrawer ? 'rotate-180' : ''
                }`}
              />
            </span>
          </button>

          {/* Luganda Tafsir Note + Multi-Part Selector */}
          {selectedReciter.isLugandaTafsir && (
            <div className="px-4 py-2 bg-[#C8A464]/10 dark:bg-[#231F18] border-b border-stone-200 dark:border-[#2E2E2E] space-y-1.5">
              <p className="text-[11px] leading-snug text-stone-700 dark:text-zinc-300">
                Luganda interpretation by Sheikh Ismail Nkata with Sheikh Abdul Rahman As-Sudais.
                Downloadable for offline listening.
              </p>
              {lugandaPartCount > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[#8E6B28] dark:text-[#DFBD7C]">
                    {selectedSurah.nameEnglish}:
                  </span>
                  {Array.from({length: lugandaPartCount}, (_, i) => i + 1).map((part) => (
                    <button
                      key={part}
                      type="button"
                      onClick={() => {
                        setPlaybackMode('surah');
                        setLugandaPart(part);
                      }}
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                        lugandaPart === part
                          ? 'bg-[#C8A464] text-[#1A1610]'
                          : 'bg-white/80 dark:bg-[#2B2B2B] text-stone-700 dark:text-zinc-200 border border-stone-300 dark:border-zinc-700 hover:border-[#C8A464]'
                      }`}
                    >
                      Part {part}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Expandable 11-Reciter Selector */}
          {showReciterDrawer && (
            <div className="p-2.5 bg-stone-50 dark:bg-[#191919] border-b border-stone-200 dark:border-[#2E2E2E] max-h-[280px] overflow-y-auto space-y-1">
              {QURAN_RECITERS.map((reciter, idx) => {
                const active = reciter.id === selectedReciterId;
                return (
                  <button
                    key={reciter.id}
                    type="button"
                    onClick={() => {
                      setSelectedReciterId(reciter.id);
                      setShowReciterDrawer(false);
                    }}
                    className={`w-full px-3 py-2 rounded-lg text-left transition-colors flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#C8A464]/20 text-stone-950 dark:text-[#DFBD7C] border border-[#C8A464]/50'
                        : 'hover:bg-stone-200/60 dark:hover:bg-[#252525] text-stone-800 dark:text-zinc-200 border border-transparent'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">
                        {String(idx + 1).padStart(2, '0')}. {reciter.name}
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-zinc-400 truncate">
                        {reciter.style} · {reciter.country}
                      </p>
                    </div>
                    <span className="font-arabic text-sm text-[#8E6B28] dark:text-[#C8A464] shrink-0">
                      {reciter.arabicName}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Expandable Offline Downloads Panel */}
          {showOfflinePanel && (
            <div className="p-3.5 bg-stone-50 dark:bg-[#191919] border-b border-stone-200 dark:border-[#2E2E2E] space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-stone-900 dark:text-white inline-flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-[#A07A35] dark:text-[#DFBD7C]" />
                  Offline Library
                </span>
                <span className="font-mono-tabular text-[11px] text-stone-500 dark:text-zinc-400">
                  {cachedScriptCount}/114 Script · {cachedSurahsForReciter.length}/114 Audio
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {cachedScriptCount >= 114 ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-[#14532D] dark:text-emerald-300 font-semibold">
                    <Check className="w-3 h-3" />
                    Script Ready Offline
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={downloadingScript || !isOnline}
                    onClick={handleDownloadFullScriptOffline}
                    className="px-2.5 py-1.5 rounded-lg border border-[#C8A464] text-[#8E6B28] dark:text-[#DFBD7C] hover:bg-[#C8A464]/10 disabled:opacity-50 font-semibold inline-flex items-center gap-1"
                  >
                    <BookOpen className="w-3 h-3" />
                    {downloadingScript ? 'Saving Script...' : 'Save 114 Script'}
                  </button>
                )}

                {isReciterFullyCached ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#C8A464] text-[#1A1610] font-semibold">
                    <Check className="w-3 h-3" />
                    All 114 Offline
                  </span>
                ) : (
                  <>
                    {isCurrentSurahCached ? (
                      <button
                        type="button"
                        onClick={handleRemoveSurahOffline}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:text-red-500 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove {selectedSurah.nameEnglish}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={savingSurah || !isOnline}
                        onClick={handleSaveCurrentSurahOffline}
                        className="px-2.5 py-1.5 rounded-lg bg-[#C8A464] hover:bg-[#B89352] disabled:opacity-50 text-[#1A1610] font-semibold inline-flex items-center gap-1"
                      >
                        <Download className="w-3 h-3" />
                        {savingSurah ? 'Saving...' : `Save ${selectedSurah.nameEnglish}`}
                      </button>
                    )}

                    {reciterPackProgress ? (
                      <button
                        type="button"
                        onClick={() => {
                          abortFullReciterRef.current = true;
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-amber-400 text-amber-700 dark:text-amber-300 font-semibold"
                      >
                        {reciterPackProgress.done}/{reciterPackProgress.total} (Pause)
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!isOnline}
                        onClick={handleDownloadFullReciterOffline}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-50 font-medium inline-flex items-center gap-1"
                      >
                        <Download className="w-3 h-3" />
                        All 114 ({selectedReciter.name.split(' ').slice(-1)[0]})
                      </button>
                    )}
                  </>
                )}

                {!allStarterCached && !isReciterFullyCached && (
                  <button
                    type="button"
                    disabled={Boolean(packProgress) || !isOnline}
                    onClick={handleDownloadStarterPackAllReciters}
                    className="px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-50 font-medium"
                  >
                    {packProgress
                      ? `Pack ${packProgress.done}/${packProgress.total}...`
                      : 'Starter Pack (11 Qaris)'}
                  </button>
                )}
              </div>
              <p className="text-[11px] text-stone-500 dark:text-zinc-400 font-mono-tabular">
                {totalCachedFiles} cached audio files on this device.
              </p>
              {offlineStatusMsg && (
                <p className="text-[11px] font-medium text-[#8E6B28] dark:text-[#DFBD7C]">
                  {offlineStatusMsg}
                </p>
              )}
            </div>
          )}

          {/* SURAH | JUZ Underline Tab Switcher */}
          <div className="grid grid-cols-2 bg-stone-50 dark:bg-[#1E1E1E] border-b border-stone-200 dark:border-[#2C2C2C]">
            <button
              type="button"
              onClick={() => {
                setBrowseTab('surah');
                setJuzFilter('All');
              }}
              className={`py-3 text-xs font-semibold tracking-wider uppercase transition-colors border-b-2 ${
                browseTab === 'surah'
                  ? 'border-[#C8A464] text-stone-950 dark:text-white'
                  : 'border-transparent text-stone-500 dark:text-zinc-400 hover:text-stone-800 dark:hover:text-zinc-200'
              }`}
            >
              Surah
            </button>
            <button
              type="button"
              onClick={() => setBrowseTab('juz')}
              className={`py-3 text-xs font-semibold tracking-wider uppercase transition-colors border-b-2 ${
                browseTab === 'juz'
                  ? 'border-[#C8A464] text-stone-950 dark:text-white'
                  : 'border-transparent text-stone-500 dark:text-zinc-400 hover:text-stone-800 dark:hover:text-zinc-200'
              }`}
            >
              Juz
            </button>
          </div>

          {/* Subtle Revelation Filter Row (Surah tab only) */}
          {browseTab === 'surah' && (
            <div className="px-4 py-2 flex items-center justify-between gap-2 bg-stone-50/50 dark:bg-[#161616] border-b border-stone-200/80 dark:border-[#262626] text-[11px]">
              <div className="flex items-center gap-3">
                {(
                  [
                    {id: 'All', label: 'All 114'},
                    {id: 'Meccan', label: 'Meccan'},
                    {id: 'Medinan', label: 'Medinan'},
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRevFilter(item.id)}
                    className={`font-semibold transition-colors whitespace-nowrap ${
                      revFilter === item.id
                        ? 'text-[#8E6B28] dark:text-[#DFBD7C]'
                        : 'text-stone-500 dark:text-zinc-500 hover:text-stone-800 dark:hover:text-zinc-300'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              {juzFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setJuzFilter('All')}
                  className="text-[#8E6B28] dark:text-[#DFBD7C] font-semibold hover:underline"
                >
                  Juz {juzFilter} ×
                </button>
              )}
            </div>
          )}

          {/* Scrollable Interactive List: SURAH or JUZ */}
          <div className="max-h-[68vh] lg:max-h-[620px] overflow-y-auto divide-y divide-stone-200/90 dark:divide-[#262626]">
            {browseTab === 'surah' ? (
              filteredSurahs.length === 0 ? (
                <div className="py-10 px-6 text-center text-xs text-stone-500 dark:text-zinc-400">
                  No Surahs match &ldquo;{surahSearch}&rdquo;.
                </div>
              ) : (
                filteredSurahs.map((surah) => {
                  const active = surah.number === selectedSurahNum;
                  const playingThis =
                    active && isPlaying && playbackMode === 'surah';
                  const cachedOffline = cachedSurahsForReciter.includes(surah.number);
                  return (
                    <div
                      key={surah.number}
                      onClick={() => handleSelectSurahToRead(surah.number)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectSurahToRead(surah.number);
                        }
                      }}
                      className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors min-h-[68px] ${
                        active
                          ? 'bg-[#C8A464]/12 dark:bg-[#231F18]'
                          : 'hover:bg-stone-50 dark:hover:bg-[#1C1C1C]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <GoldStarBadge number={surah.number} active={active} />
                        <div className="min-w-0">
                          <p
                            className={`text-[15px] font-semibold leading-snug truncate ${
                              active
                                ? 'text-[#7A5B1F] dark:text-[#F3DFB4]'
                                : 'text-stone-950 dark:text-white'
                            }`}
                          >
                            {surah.nameEnglish}
                          </p>
                          <p className="text-[11px] font-medium tracking-wide uppercase text-[#9A7A3C] dark:text-[#C4A874] mt-0.5 truncate">
                            {surah.revelationType === 'Meccan' ? 'Meccan' : 'Medinan'} |{' '}
                            {surah.ayahCount} Verses
                            {cachedOffline ? ' · Offline' : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <span className="font-arabic text-xl sm:text-2xl text-stone-900 dark:text-zinc-100 leading-none mr-1">
                          {surah.nameArabic}
                        </span>
                        <button
                          type="button"
                          disabled={savingSurahNum === surah.number}
                          onClick={(e) => void handleQuickDownloadSurah(surah.number, e)}
                          aria-label={
                            cachedOffline
                              ? `${surah.nameEnglish} saved offline (tap to remove)`
                              : `Download ${surah.nameEnglish} for offline listening`
                          }
                          title={
                            cachedOffline
                              ? 'Saved offline (tap to remove)'
                              : 'Download for offline listening'
                          }
                          className={`w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors disabled:opacity-50 ${
                            cachedOffline
                              ? 'bg-emerald-100 dark:bg-emerald-950/70 text-[#14532D] dark:text-emerald-300'
                              : 'text-stone-500 dark:text-zinc-400 hover:bg-[#C8A464]/15 hover:text-[#8E6B28] dark:hover:text-[#DFBD7C]'
                          }`}
                        >
                          {cachedOffline ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Download className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleQuickPlaySurahFromList(surah.number, e)}
                          aria-label={
                            playingThis
                              ? `Pause ${surah.nameEnglish}`
                              : `Play ${surah.nameEnglish}`
                          }
                          title={
                            playingThis
                              ? `Pause ${surah.nameEnglish}`
                              : `Play ${surah.nameEnglish}`
                          }
                          className={`w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors ${
                            playingThis
                              ? 'bg-[#C8A464] text-[#1A1610]'
                              : 'text-stone-500 dark:text-zinc-400 hover:bg-[#C8A464]/15 hover:text-[#8E6B28] dark:hover:text-[#DFBD7C]'
                          }`}
                        >
                          {playingThis ? (
                            <Pause className="w-4 h-4" />
                          ) : (
                            <Volume2 className="w-[18px] h-[18px]" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              )
            ) : filteredJuz.length === 0 ? (
              <div className="py-10 px-6 text-center text-xs text-stone-500 dark:text-zinc-400">
                No Juz match &ldquo;{surahSearch}&rdquo;.
              </div>
            ) : (
              filteredJuz.map((juz) => {
                const startMeta = SURAH_CATALOG.find((s) => s.number === juz.startSurah);
                const active = juzFilter === juz.number;
                return (
                  <button
                    key={juz.number}
                    type="button"
                    onClick={() => {
                      setJuzFilter(juz.number);
                      setBrowseTab('surah');
                      handleSelectSurahToRead(juz.startSurah);
                    }}
                    className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors min-h-[68px] ${
                      active
                        ? 'bg-[#C8A464]/12 dark:bg-[#231F18]'
                        : 'hover:bg-stone-50 dark:hover:bg-[#1C1C1C]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <GoldStarBadge number={juz.number} active={active} />
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold text-stone-950 dark:text-white truncate">
                          Juz {juz.number} · {juz.name}
                        </p>
                        <p className="text-[11px] font-medium tracking-wide uppercase text-[#9A7A3C] dark:text-[#C4A874] mt-0.5 truncate">
                          Starts at {startMeta?.nameEnglish ?? `Surah ${juz.startSurah}`} :{' '}
                          {juz.startAyah}
                        </p>
                      </div>
                    </div>
                    <span className="font-arabic text-xl text-stone-900 dark:text-zinc-100 shrink-0">
                      {juz.arabicName}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: Interactive Surah Reader & Tajweed Workspace */}
        <section
          ref={readerSectionRef}
          className={`lg:col-span-7 xl:col-span-8 space-y-4 ${
            mobilePane === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Reader Top Header Card */}
          <div className="rounded-2xl overflow-hidden border border-stone-200 dark:border-[#2A2A2A] bg-white dark:bg-[#161616] shadow-sm">
            {/* Compact Reader Header Matching Screenshots 2 & 3 with Page & Juz */}
            <div className="px-4 sm:px-6 py-3.5 bg-[#121212] text-white border-b border-[#2A2A2A] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                      setMobilePane('list');
                    } else {
                      setShowQuranHome(true);
                    }
                  }}
                  aria-label="Back"
                  title="Back"
                  className="w-9 h-9 rounded-lg hover:bg-white/10 inline-flex items-center justify-center text-white shrink-0 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="w-9 h-9 rounded-full bg-[#228B7E] text-[#E6FFF9] flex items-center justify-center shrink-0 border border-[#4AD1BE]/40">
                  <span className="font-arabic text-base leading-none">ق</span>
                </div>

                <div className="min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="font-mono-tabular text-sm sm:text-base font-semibold text-white">
                      Page {activeAyahPage}
                    </span>
                    <span className="text-xs text-[#DFBD7C] hidden sm:inline">
                      · {selectedSurah.nameEnglish}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-zinc-400 tabular-nums mt-0.5 truncate">
                    Juz {readerMode === 'mushaf' ? mushafPageJuz : (activeAyahJuz ?? selectedSurah.juzRange)}
                    {playingOfflineBlob ? ' · Playing Offline' : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setShowAudioPanel(true);
                    void handleTogglePlay();
                  }}
                  className="px-3 py-2 rounded-lg bg-[#C8A464] hover:bg-[#B89352] text-[#1A1610] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying ? 'Pause' : 'Listen'}
                </button>
                <button
                  type="button"
                  disabled={savingSurah || (!isCurrentSurahCached && !isOnline)}
                  onClick={() => {
                    if (isCurrentSurahCached) {
                      void handleRemoveSurahOffline();
                    } else {
                      void handleSaveCurrentSurahOffline();
                    }
                  }}
                  title={
                    isCurrentSurahCached
                      ? `Saved offline for ${selectedReciter.name} (tap to remove)`
                      : `Download ${selectedSurah.nameEnglish} to listen offline`
                  }
                  className={`px-2.5 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-50 ${
                    isCurrentSurahCached
                      ? 'border-emerald-400/70 bg-emerald-950/60 text-emerald-300'
                      : 'border-white/25 text-white hover:bg-white/10'
                  }`}
                >
                  {isCurrentSurahCached ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">
                    {savingSurah
                      ? 'Downloading...'
                      : isCurrentSurahCached
                        ? 'Offline Ready'
                        : 'Download'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setReaderMode((m) => (m === 'mushaf' ? 'study' : 'mushaf'))}
                  aria-label={readerMode === 'mushaf' ? 'Switch to Verse-by-Verse view' : 'Switch to Ruled Mushaf Lines view'}
                  title={readerMode === 'mushaf' ? 'Verse-by-Verse' : 'Mushaf Lines'}
                  className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors ${
                    readerMode === 'mushaf'
                      ? 'border-[#DFBD7C] bg-[#C8A464]/20 text-[#DFBD7C]'
                      : 'border-white/20 text-zinc-200 hover:bg-white/10'
                  }`}
                >
                  {readerMode === 'mushaf' ? (
                    <List className="w-4 h-4" />
                  ) : (
                    <BookOpen className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowReaderTools((v) => !v)}
                  aria-label="Reader Display Settings"
                  title="Font Size, Script, Word-by-Word & Tajweed"
                  className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors ${
                    showReaderTools
                      ? 'border-[#DFBD7C] bg-[#C8A464]/20 text-[#DFBD7C]'
                      : 'border-white/20 text-zinc-200 hover:bg-white/10'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                </button>
                {currentUser && (
                  <button
                    type="button"
                    onClick={() => onToggleSaveSurah(selectedSurahNum)}
                    aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark Surah'}
                    className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors ${
                      isBookmarked
                        ? 'border-[#DFBD7C] bg-[#C8A464]/20 text-[#DFBD7C]'
                        : 'border-white/20 text-zinc-200 hover:bg-white/10'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Sub-bar: Neighbor Surah Tabs (Verse-by-Verse) OR Surah: Name | Juz (Mushaf) */}
            {readerMode === 'mushaf' ? (
              <div className="px-4 sm:px-6 py-2 bg-[#1A1A1A] border-b border-[#2A2A2A] flex items-center justify-between gap-3 text-xs text-zinc-300">
                <span className="font-medium truncate">
                  Surah {selectedSurah.number}: {selectedSurah.nameEnglish}
                </span>
                <span className="font-mono-tabular text-zinc-300 shrink-0">
                  Juz {mushafPageJuz}
                </span>
              </div>
            ) : (
              <div className="px-2 sm:px-4 bg-[#181818] border-b border-[#2A2A2A] flex items-stretch overflow-x-auto">
                {neighborSurahs.map((s) => {
                  const isCurrent = s.number === selectedSurahNum;
                  return (
                    <button
                      key={s.number}
                      type="button"
                      onClick={() => handleSelectSurahToRead(s.number)}
                      className={`flex-1 min-w-[116px] px-3 py-2.5 text-xs font-medium text-center border-b-2 transition-colors whitespace-nowrap ${
                        isCurrent
                          ? 'border-[#C8A464] text-white font-semibold'
                          : 'border-transparent text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {s.number}. {s.nameEnglish}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Clean Underline Reader Modes Bar */}
            <div className="px-4 sm:px-6 flex items-center justify-between gap-3 border-b border-stone-200 dark:border-[#262626] overflow-x-auto">
              <div className="flex items-center gap-5 shrink-0">
                {(
                  [
                    {id: 'study', label: 'Study & Audio'},
                    {id: 'mushaf', label: 'Mushaf Script'},
                    {id: 'revision', label: `Hifdh (${revisedSurahCount}/114)`},
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setReaderMode(tab.id)}
                    className={`py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                      readerMode === tab.id
                        ? 'border-[#C8A464] text-stone-950 dark:text-white'
                        : 'border-transparent text-stone-500 dark:text-zinc-400 hover:text-stone-800 dark:hover:text-zinc-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <select
                  value={arabicScript}
                  onChange={(e) =>
                    handleSelectArabicScript(e.target.value as ArabicScriptStyle)
                  }
                  aria-label="Choose Arabic script"
                  title="Choose Arabic script"
                  className="px-2 py-1 rounded-md border border-stone-300 dark:border-zinc-700 bg-white dark:bg-[#151515] text-[11px] font-semibold text-stone-700 dark:text-zinc-200 focus:outline-none focus:border-[#C8A464]"
                >
                  {ARABIC_SCRIPT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    if (!tajweedEnabled) {
                      setTajweedEnabled(true);
                    } else {
                      setTajweedEnabled(false);
                    }
                  }}
                  title="Toggle colored Tajweed rules"
                  className={`text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap px-2 py-1 rounded-md border transition-colors ${
                    tajweedEnabled
                      ? 'border-[#C8A464]/60 bg-[#C8A464]/15 text-[#7A5B1F] dark:text-[#DFBD7C]'
                      : 'border-stone-300 dark:border-zinc-700 text-stone-500 dark:text-zinc-400'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  Tajweed {tajweedEnabled ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={handleMarkRevised}
                  className={`text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    revisedDateForSurah
                      ? 'text-[#14532D] dark:text-emerald-400'
                      : 'text-stone-500 dark:text-zinc-400 hover:text-[#8E6B28] dark:hover:text-[#DFBD7C]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  {revisedDateForSurah ? `Revised` : 'Mark Revised'}
                </button>
              </div>
            </div>

            {/* Expandable Display, Script Versions, Font Size & Tajweed Controls */}
            {showReaderTools && (
              <div className="px-4 sm:px-6 py-4 bg-stone-50/70 dark:bg-[#1A1A1A] border-b border-stone-200 dark:border-[#2A2A2A] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Script Version Presets */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400 mr-1">
                      Script:
                    </span>
                    <div className="flex items-center gap-1 p-0.5 bg-stone-200/70 dark:bg-[#121212] rounded-lg">
                      {(
                        [
                          {id: 'all', label: 'All 3', active: isAllVersions},
                          {id: 'arabic', label: 'Arabic', active: isArabicOnly},
                          {id: 'latin', label: 'Latin', active: isLatinOnly},
                          {id: 'english', label: 'English', active: isEnglishOnly},
                        ] as const
                      ).map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => selectSingleVersionPreset(preset.id)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                            preset.active
                              ? 'bg-[#C8A464] text-[#1A1610]'
                              : 'text-stone-600 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1 text-[11px]">
                      {(
                        [
                          {key: 'arabic', label: 'AR'},
                          {key: 'latin', label: 'TR'},
                          {key: 'english', label: 'EN'},
                        ] as const
                      ).map((layer) => (
                        <button
                          key={layer.key}
                          type="button"
                          onClick={() => toggleVersionLayer(layer.key)}
                          aria-pressed={versions[layer.key]}
                          className={`px-2 py-1 rounded border font-semibold transition-colors ${
                            versions[layer.key]
                              ? 'border-[#C8A464]/60 bg-[#C8A464]/15 text-[#7A5B1F] dark:text-[#DFBD7C]'
                              : 'border-stone-300 dark:border-zinc-700 text-stone-400 dark:text-zinc-500'
                          }`}
                        >
                          {layer.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Arabic Script Selector: Uthmani | Simple | Simple Clean */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                      Arabic Script:
                    </span>
                    <div className="flex items-center gap-1 p-0.5 bg-stone-200/70 dark:bg-[#121212] rounded-lg">
                      {ARABIC_SCRIPT_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectArabicScript(opt.id)}
                          title={opt.hint}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                            arabicScript === opt.id
                              ? 'bg-[#C8A464] text-[#1A1610]'
                              : 'text-stone-600 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Font Size + Tajweed */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 border border-stone-200 dark:border-[#333] rounded-lg p-1 bg-white dark:bg-[#121212]">
                      <Type className="w-3.5 h-3.5 text-stone-500 ml-1" />
                      <button
                        type="button"
                        onClick={() => setFontStep((s) => Math.max(0, s - 1))}
                        disabled={fontStep === 0}
                        aria-label="Decrease script font size"
                        className="p-1 rounded hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-40"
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
                              ? 'bg-[#C8A464] text-[#1A1610]'
                              : 'text-stone-600 dark:text-zinc-300'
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
                        className="p-1 rounded hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowWordByWord((v) => !v)}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 ${
                        showWordByWord
                          ? 'border-[#2AA89B]/70 bg-[#2AA89B]/15 text-[#14635B] dark:text-[#4AD1BE]'
                          : 'border-stone-300 dark:border-zinc-700 text-stone-600 dark:text-zinc-300'
                      }`}
                    >
                      <Languages className="w-3.5 h-3.5" />
                      Word-by-Word {showWordByWord ? 'On' : 'Off'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setTajweedEnabled((v) => !v)}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 ${
                        tajweedEnabled
                          ? 'border-[#C8A464]/70 bg-[#C8A464]/15 text-[#7A5B1F] dark:text-[#DFBD7C]'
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
                        className="px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-medium text-stone-600 dark:text-zinc-300 inline-flex items-center gap-1"
                      >
                        <Info className="w-3.5 h-3.5" />
                        {showTajweedGuide ? 'Hide Rules' : 'Rules'}
                      </button>
                    )}
                  </div>
                </div>
                {tajweedEnabled && arabicScript === 'simple-clean' && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-400">
                    Simple Clean hides vowel marks. Switch to <strong>Uthmani</strong> or{' '}
                    <strong>Simple</strong> script to see colored Tajweed rules.
                  </p>
                )}
              </div>
            )}

            {/* Audio Player Bar (Shown when opened or playing) */}
            {(showAudioPanel || isPlaying || audioError) && (
              <div className="px-4 sm:px-6 py-3.5 bg-stone-50/90 dark:bg-[#1E1E1E] border-b border-stone-200 dark:border-[#2E2E2E] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrevSurah}
                      aria-label="Previous Surah"
                      className="w-9 h-9 rounded-lg border border-stone-300 dark:border-[#3A3A3A] inline-flex items-center justify-center hover:bg-stone-100 dark:hover:bg-[#2A2A2A]"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                      className="w-10 h-10 rounded-full bg-[#C8A464] hover:bg-[#B89352] text-[#1A1610] inline-flex items-center justify-center transition-colors"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={handleNextSurah}
                      aria-label="Next Surah"
                      className="w-9 h-9 rounded-lg border border-stone-300 dark:border-[#3A3A3A] inline-flex items-center justify-center hover:bg-stone-100 dark:hover:bg-[#2A2A2A]"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setRepeatMode((r) => !r)}
                      aria-label="Toggle repeat"
                      title="Repeat"
                      className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors ${
                        repeatMode
                          ? 'border-[#C8A464] bg-[#C8A464]/15 text-[#8E6B28] dark:text-[#DFBD7C]'
                          : 'border-stone-300 dark:border-[#3A3A3A] text-stone-600 dark:text-zinc-300'
                      }`}
                    >
                      <Repeat className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-stone-200/70 dark:bg-[#121212]">
                      <button
                        type="button"
                        onClick={() => setPlaybackMode('surah')}
                        className={`px-2 py-1 rounded text-[11px] font-semibold ${
                          playbackMode === 'surah'
                            ? 'bg-white dark:bg-[#2A2A2A] text-stone-950 dark:text-white'
                            : 'text-stone-500 dark:text-zinc-400'
                        }`}
                      >
                        Full Surah
                      </button>
                      <button
                        type="button"
                        onClick={() => setPlaybackMode('ayah')}
                        className={`px-2 py-1 rounded text-[11px] font-semibold ${
                          playbackMode === 'ayah'
                            ? 'bg-white dark:bg-[#2A2A2A] text-stone-950 dark:text-white'
                            : 'text-stone-500 dark:text-zinc-400'
                        }`}
                      >
                        Ayah
                      </button>
                    </div>
                    <span className="hidden sm:inline text-[#8E6B28] dark:text-[#DFBD7C] font-medium truncate max-w-[160px]">
                      {selectedReciter.name}
                    </span>
                  </div>
                </div>

                {selectedReciter.isLugandaTafsir &&
                  playbackMode === 'surah' &&
                  lugandaPartCount > 1 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-semibold text-[#8E6B28] dark:text-[#DFBD7C]">
                        Luganda Audio Part:
                      </span>
                      {Array.from({length: lugandaPartCount}, (_, i) => i + 1).map((part) => (
                        <button
                          key={part}
                          type="button"
                          onClick={() => {
                            pendingAutoPlayRef.current = isPlaying;
                            setLugandaPart(part);
                          }}
                          className={`px-2 py-0.5 rounded font-semibold transition-colors ${
                            lugandaPart === part
                              ? 'bg-[#C8A464] text-[#1A1610]'
                              : 'bg-stone-200/70 dark:bg-[#2B2B2B] text-stone-700 dark:text-zinc-200 hover:bg-stone-300/70 dark:hover:bg-[#353535]'
                          }`}
                        >
                          Part {part}
                        </button>
                      ))}
                    </div>
                  )}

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
                    className="flex-1 accent-[#C8A464]"
                  />
                  <span className="font-mono-tabular text-[11px] text-stone-500 dark:text-zinc-400 w-10 text-right">
                    {formatAudioTime(duration)}
                  </span>
                </div>

                {/* Live Tajweed Rules Tracking Strip While Audio Plays */}
                {tajweedEnabled && activePlayingAyah && (
                  <div className="pt-2.5 border-t border-stone-200 dark:border-[#2E2E2E] space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-stone-700 dark:text-zinc-200 inline-flex items-center gap-1.5">
                        <Sparkles className="w-3 h-3 text-[#8E6B28] dark:text-[#DFBD7C]" />
                        Live Tajweed · Ayah {selectedSurahNum}:{activePlayingAyah.numberInSurah}
                        {playbackMode === 'surah' && isPlaying ? ' (synced)' : ''}
                      </span>
                      <div className="flex items-center gap-2">
                        {playbackMode === 'surah' && (
                          <button
                            type="button"
                            onClick={() => void handlePlaySpecificAyah(effectivePlayingAyahIndex)}
                            className="text-[11px] font-semibold text-[#8E6B28] dark:text-[#DFBD7C] hover:underline"
                          >
                            Exact Ayah Sync
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowTajweedGuide((v) => !v)}
                          className="text-[11px] font-medium text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white"
                        >
                          {showTajweedGuide ? 'Hide Key' : 'All Rules'}
                        </button>
                      </div>
                    </div>

                    {activePlayingAyahRules.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {activePlayingAyahRules.map((item) => {
                          const isSelected = inspectedRule?.rule.code === item.rule.code;
                          return (
                            <button
                              key={item.rule.code}
                              type="button"
                              onClick={() =>
                                isSelected
                                  ? setInspectedRule(null)
                                  : handleInspectRule(item.rule, item.sample)
                              }
                              className={`px-2 py-1 rounded-md border text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
                                isSelected
                                  ? `${item.rule.badgeClass} ring-1 ring-current`
                                  : 'border-stone-200 dark:border-[#3A3A3A] bg-white dark:bg-[#141414] text-stone-700 dark:text-zinc-200 hover:border-[#C8A464]'
                              }`}
                            >
                              <span
                                className={`w-2 h-2 rounded-full shrink-0 ${item.rule.swatchClass}`}
                              />
                              <span>{item.rule.name.split(' (')[0]}</span>
                              <span className="font-mono-tabular opacity-70">×{item.count}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                        No special Tajweed holds in this verse — read cleanly with natural vowels.
                      </p>
                    )}
                  </div>
                )}

                {audioError && (
                  <p className="text-xs text-amber-700 dark:text-amber-400">{audioError}</p>
                )}
              </div>
            )}

            {/* Main Reading Canvas */}
            <div className="p-5 sm:p-8 space-y-6">
              {/* Always-Visible Active Tajweed Rule Card (when any letter or rule chip is tapped) */}
              {tajweedEnabled && inspectedRule && !showTajweedGuide && (
                <div
                  className={`p-3.5 rounded-xl border ${inspectedRule.rule.badgeClass} flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${inspectedRule.rule.swatchClass}`}
                      />
                      <span className="text-xs font-bold">{inspectedRule.rule.name}</span>
                      <span className="font-arabic text-sm">{inspectedRule.rule.arabicName}</span>
                      <span className="text-[11px] font-semibold">
                        · {inspectedRule.rule.timing}
                      </span>
                    </div>
                    <p className="text-xs opacity-90">{inspectedRule.rule.description}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                    <p className={`font-arabic text-2xl ${inspectedRule.rule.textClass}`}>
                      {inspectedRule.sample}
                    </p>
                    <button
                      type="button"
                      onClick={() => setInspectedRule(null)}
                      aria-label="Clear Tajweed rule highlight"
                      className="w-7 h-7 rounded-md inline-flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Interactive Tajweed Color Guide & Live Rule Inspector */}
              {tajweedEnabled && showTajweedGuide && (
                <div className="p-4 rounded-xl bg-stone-50 dark:bg-[#1D1D1D] border border-stone-200 dark:border-[#2E2E2E] space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-stone-900 dark:text-white">
                        Tajweed Color Key &amp; Live Rule Identifier
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                        Tap or hover any colored letter to inspect its rule and timing.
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
                          <span className="font-arabic text-sm">
                            {inspectedRule.rule.arabicName}
                          </span>
                          <span className="text-[11px] font-semibold">
                            · {inspectedRule.rule.timing}
                          </span>
                        </div>
                        <p className="text-xs opacity-90">{inspectedRule.rule.description}</p>
                      </div>
                      <p
                        className={`font-arabic text-2xl shrink-0 ${inspectedRule.rule.textClass}`}
                      >
                        {inspectedRule.sample}
                      </p>
                    </div>
                  ) : null}

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5">
                    {TAJWEED_LEGEND_CODES.map((code) => {
                      const rule = getTajweedRule(code);
                      if (!rule) return null;
                      const active = inspectedRule?.rule.code === rule.code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() =>
                            active
                              ? setInspectedRule(null)
                              : handleInspectRule(rule, rule.exampleArabic)
                          }
                          className={`px-2.5 py-1.5 rounded-lg border text-left transition-colors flex items-center gap-2 ${
                            active
                              ? rule.badgeClass
                              : 'border-stone-200 dark:border-[#333] bg-white dark:bg-[#141414] hover:border-stone-300 dark:hover:border-zinc-600'
                          }`}
                        >
                          <span
                            className={`w-2.5 h-2.5 rounded-full shrink-0 ${rule.swatchClass}`}
                          />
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

              {/* Ornate Surah Title Banner matching Screenshots 2 & 3 */}
              {(readerMode !== 'mushaf' || isFirstMushafPageOfSurah) && (
                <OrnateSurahBanner
                  nameArabic={selectedSurah.nameArabic}
                  revelationType={selectedSurah.revelationType}
                  ayahCount={selectedSurah.ayahCount}
                  variant={readerMode === 'mushaf' ? 'mushaf' : 'verse'}
                />
              )}

              {/* Bismillah Header (Surahs 2–114 except 9) */}
              {selectedSurahNum !== 1 &&
                selectedSurahNum !== 9 &&
                (readerMode !== 'mushaf' || isFirstMushafPageOfSurah) && (
                  <div className="pb-5 border-b border-stone-200 dark:border-[#2A2A2A] text-center space-y-1.5">
                    {versions.arabic && (
                      <p
                        dir="rtl"
                        className={`${arabicFontClass} text-[#8E6B28] dark:text-[#DFBD7C] ${currentFontScale.arabicClass}`}
                      >
                        <TajweedArabicText
                          arabicText={getBismillahForScript(arabicScript)}
                          tajweedText={
                            arabicScript === 'uthmani' ? BISMILLAH_TAJWEED : undefined
                          }
                          tajweedEnabled={effectiveTajweedEnabled}
                          highlightedRuleCode={inspectedRule?.rule.code}
                          onInspectRule={handleInspectRule}
                        />
                      </p>
                    )}
                    {versions.latin && (
                      <p
                        className={`italic font-medium text-[#8E6B28] dark:text-[#C8A464] ${currentFontScale.latinClass}`}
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

              {/* Verses Content */}
              {loadingAyahs ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-20 rounded-xl bg-stone-100 dark:bg-[#222] animate-pulse"
                    />
                  ))}
                </div>
              ) : ayahs.length === 0 ? (
                <div className="text-center py-10 space-y-3">
                  <p className="text-sm text-stone-600 dark:text-zinc-300 max-w-md mx-auto">
                    {ayahLoadNotice || 'No verses available.'}
                  </p>
                  {isOnline && cachedScriptCount < 114 && (
                    <button
                      type="button"
                      onClick={handleDownloadFullScriptOffline}
                      className="px-4 py-2 rounded-lg bg-[#C8A464] hover:bg-[#B89352] text-[#1A1610] text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Save Full Quran Script Offline
                    </button>
                  )}
                </div>
              ) : readerMode === 'mushaf' ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-stone-500 dark:text-zinc-400">
                      <span className="font-mono-tabular font-semibold text-[#8E6B28] dark:text-[#DFBD7C]">
                        Page {effectiveMushafPage}
                      </span>
                      {' · '}
                      {mushafTapMode === 'play'
                        ? 'Tap any verse to listen.'
                        : 'Tap any colored letter to inspect its Tajweed rule.'}
                    </p>
                    {versions.arabic && tajweedEnabled && (
                      <div className="flex items-center gap-0.5 p-0.5 bg-stone-100 dark:bg-[#1E1E1E] rounded-lg border border-stone-200 dark:border-[#333] text-[11px]">
                        <button
                          type="button"
                          onClick={() => setMushafTapMode('play')}
                          className={`px-2.5 py-1 rounded font-semibold ${
                            mushafTapMode === 'play'
                              ? 'bg-[#C8A464] text-[#1A1610]'
                              : 'text-stone-500 dark:text-zinc-400'
                          }`}
                        >
                          Tap: Audio
                        </button>
                        <button
                          type="button"
                          onClick={() => setMushafTapMode('tajweed')}
                          className={`px-2.5 py-1 rounded font-semibold ${
                            mushafTapMode === 'tajweed'
                              ? 'bg-[#C8A464] text-[#1A1610]'
                              : 'text-stone-500 dark:text-zinc-400'
                          }`}
                        >
                          Tap: Tajweed
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Unified Mushaf Page: Arabic Ruled Lines + Latin + English on the SAME Page */}
                  <div className="rounded-2xl bg-stone-50 dark:bg-[#0E0E0E] border border-stone-200 dark:border-[#2C2C2C] overflow-hidden">
                    {versions.arabic && (
                      <div
                        dir="rtl"
                        className={`p-5 sm:p-8 ${arabicFontClass} text-justify text-stone-950 dark:text-[#FAF6ED] ${currentFontScale.arabicClass}`}
                      >
                        <div className="pb-2 leading-[2.45em] bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(2.45em_-_1px),rgba(148,163,184,0.28)_calc(2.45em_-_1px),rgba(148,163,184,0.28)_2.45em)]">
                          {mushafPageAyahs.map((ayah) => {
                            const globalIdx = ayahs.findIndex(
                              (a) => a.numberInSurah === ayah.numberInSurah
                            );
                            const isActive = isPlaying && globalIdx === effectivePlayingAyahIndex;
                            return (
                              <span
                                key={ayah.numberInSurah}
                                role={mushafTapMode === 'play' ? 'button' : undefined}
                                tabIndex={mushafTapMode === 'play' ? 0 : undefined}
                                onClick={() => {
                                  if (mushafTapMode === 'play' && globalIdx >= 0) {
                                    void handlePlaySpecificAyah(globalIdx);
                                  }
                                }}
                                onKeyDown={(e) => {
                                  if (
                                    mushafTapMode === 'play' &&
                                    globalIdx >= 0 &&
                                    (e.key === 'Enter' || e.key === ' ')
                                  ) {
                                    e.preventDefault();
                                    void handlePlaySpecificAyah(globalIdx);
                                  }
                                }}
                                className={`inline transition-colors rounded px-0.5 ${
                                  mushafTapMode === 'play' ? 'cursor-pointer' : ''
                                } ${
                                  isActive
                                    ? 'bg-[#C8A464]/25 text-stone-950 dark:text-[#F5E3BD]'
                                    : 'hover:bg-[#C8A464]/10'
                                }`}
                              >
                                <TajweedArabicText
                                  arabicText={getAyahArabicForScript(ayah, arabicScript)}
                                  tajweedText={
                                    arabicScript === 'uthmani' ? ayah.tajweed : undefined
                                  }
                                  tajweedEnabled={effectiveTajweedEnabled}
                                  highlightedRuleCode={inspectedRule?.rule.code}
                                  interactiveMode={mushafTapMode === 'tajweed'}
                                  onInspectRule={handleInspectRule}
                                />{' '}
                                <span className="text-[#9A7A3C] dark:text-[#DFBD7C] text-[0.72em] mx-1">
                                  ﴿{toArabicNumerals(ayah.numberInSurah)}﴾
                                </span>{' '}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* All Tajweed Rules Active on This Mushaf Page */}
                    {tajweedEnabled && mushafPageTajweedRules.length > 0 && (
                      <div className="px-5 sm:px-8 py-3.5 border-t border-stone-200 dark:border-[#242424] bg-white/60 dark:bg-[#131313] space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8E6B28] dark:text-[#DFBD7C]">
                            Tajweed Rules on Page {effectiveMushafPage} ({mushafPageTajweedRules.length})
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowTajweedGuide((v) => !v)}
                            className="text-[11px] font-medium text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white"
                          >
                            {showTajweedGuide ? 'Hide Full Key' : 'All 17 Rules'}
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {mushafPageTajweedRules.map((item) => {
                            const isSelected = inspectedRule?.rule.code === item.rule.code;
                            return (
                              <button
                                key={item.rule.code}
                                type="button"
                                onClick={() =>
                                  isSelected
                                    ? setInspectedRule(null)
                                    : handleInspectRule(item.rule, item.sample)
                                }
                                className={`px-2 py-0.5 rounded-md border text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                                  isSelected
                                    ? `${item.rule.badgeClass} ring-1 ring-current`
                                    : 'border-stone-200 dark:border-[#303030] bg-white dark:bg-[#191919] text-stone-700 dark:text-zinc-200 hover:border-[#C8A464]'
                                }`}
                              >
                                <span
                                  className={`w-2 h-2 rounded-full shrink-0 ${item.rule.swatchClass}`}
                                />
                                <span>{item.rule.name.split(' (')[0]}</span>
                                <span className="font-mono-tabular opacity-65">×{item.count}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Latin & English Translation Directly Under the Arabic Script on the SAME Page */}
                    {(versions.latin || versions.english) && (
                      <div className="px-5 sm:px-8 py-5 border-t border-stone-200 dark:border-[#2A2A2A] bg-stone-100/60 dark:bg-[#141414] space-y-4">
                        {versions.latin && (
                          <div className={`space-y-1.5 ${currentFontScale.latinClass}`}>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D7F75] dark:text-[#44BFB2]">
                              Latin Arabic (Transliteration)
                            </p>
                            <p className="text-stone-900 dark:text-zinc-100 leading-relaxed">
                              {mushafPageAyahs.map((ayah) => {
                                const globalIdx = ayahs.findIndex(
                                  (a) => a.numberInSurah === ayah.numberInSurah
                                );
                                const isActive = isPlaying && globalIdx === effectivePlayingAyahIndex;
                                return (
                                  <button
                                    key={ayah.numberInSurah}
                                    type="button"
                                    onClick={() => globalIdx >= 0 && handlePlaySpecificAyah(globalIdx)}
                                    className={`inline text-left transition-colors mr-1.5 rounded px-0.5 ${
                                      isActive
                                        ? 'bg-[#C8A464]/20 text-[#8E6B28] dark:text-[#F5E3BD]'
                                        : 'hover:text-[#1D7F75] dark:hover:text-[#44BFB2]'
                                    }`}
                                  >
                                    <span>{ayah.latin || '—'}</span>{' '}
                                    <span className="font-mono-tabular text-[0.8em] text-[#9A7A3C] dark:text-[#DFBD7C] font-semibold">
                                      ({ayah.numberInSurah})
                                    </span>
                                  </button>
                                );
                              })}
                            </p>
                          </div>
                        )}

                        {versions.english && (
                          <div
                            className={`space-y-1.5 ${
                              versions.latin ? 'pt-4 border-t border-stone-200 dark:border-[#262626]' : ''
                            } ${currentFontScale.englishClass}`}
                          >
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                              English Translation (Sahih International)
                            </p>
                            <p className="text-stone-800 dark:text-zinc-200 leading-relaxed">
                              {mushafPageAyahs.map((ayah) => {
                                const globalIdx = ayahs.findIndex(
                                  (a) => a.numberInSurah === ayah.numberInSurah
                                );
                                const isActive = isPlaying && globalIdx === effectivePlayingAyahIndex;
                                return (
                                  <button
                                    key={ayah.numberInSurah}
                                    type="button"
                                    onClick={() => globalIdx >= 0 && handlePlaySpecificAyah(globalIdx)}
                                    className={`inline text-left transition-colors mr-1.5 rounded px-0.5 ${
                                      isActive
                                        ? 'bg-[#C8A464]/20 text-stone-950 dark:text-[#F5E3BD]'
                                        : 'hover:text-[#8E6B28] dark:hover:text-[#DFBD7C]'
                                    }`}
                                  >
                                    <span>{ayah.english}</span>{' '}
                                    <span className="font-mono-tabular text-[0.8em] text-stone-500 dark:text-zinc-400 font-semibold">
                                      ({ayah.numberInSurah})
                                    </span>
                                  </button>
                                );
                              })}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    <p
                      dir="ltr"
                      className="text-center font-mono-tabular text-[11px] font-medium text-stone-500 dark:text-zinc-400 py-3 border-t border-stone-200 dark:border-[#242424] bg-stone-50 dark:bg-[#0E0E0E]"
                    >
                      Page {effectiveMushafPage} · Juz {mushafPageJuz}
                    </p>
                  </div>

                  {/* Mushaf Page-by-Page Navigation Bar */}
                  <div className="flex items-center justify-between gap-3 px-2 py-2 rounded-xl bg-stone-50 dark:bg-[#181818] border border-stone-200 dark:border-[#2A2A2A]">
                    <button
                      type="button"
                      onClick={() => handleTurnMushafPage('prev')}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-stone-300 dark:border-[#3A3A3A] hover:border-[#C8A464] text-xs font-semibold text-stone-700 dark:text-zinc-200 inline-flex items-center gap-1.5"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Prev Page
                    </button>

                    <span className="text-xs font-mono-tabular font-semibold text-stone-700 dark:text-zinc-200">
                      Page {effectiveMushafPage}
                      {surahMushafPages.length > 1
                        ? ` (${mushafPageIndex + 1}/${surahMushafPages.length})`
                        : ''}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleTurnMushafPage('next')}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-stone-300 dark:border-[#3A3A3A] hover:border-[#C8A464] text-xs font-semibold text-stone-700 dark:text-zinc-200 inline-flex items-center gap-1.5"
                    >
                      Next Page
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : readerMode === 'revision' ? (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-stone-50 dark:bg-[#1E1E1E] border border-stone-200 dark:border-[#2E2E2E]">
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-stone-900 dark:text-white">
                        Memorization &amp; Revision Test
                      </p>
                      <p className="text-xs text-stone-500 dark:text-zinc-400">
                        Mask verses to recite from memory. Tajweed rule cues stay visible while revising.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setTajweedEnabled((v) => !v)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 ${
                          tajweedEnabled
                            ? 'border-[#C8A464]/70 bg-[#C8A464]/15 text-[#7A5B1F] dark:text-[#DFBD7C]'
                            : 'border-stone-300 dark:border-[#3A3A3A] text-stone-600 dark:text-zinc-300'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Tajweed {tajweedEnabled ? 'On' : 'Off'}
                      </button>
                      {tajweedEnabled && (
                        <button
                          type="button"
                          onClick={() => setShowTajweedGuide((v) => !v)}
                          className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-[#3A3A3A] text-xs font-semibold inline-flex items-center gap-1 text-stone-700 dark:text-zinc-200"
                        >
                          <Info className="w-3.5 h-3.5" />
                          {showTajweedGuide ? 'Hide Key' : 'Rules Key'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setHideAllForRevision((v) => !v);
                          setRevealedAyahs({});
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#C8A464] text-[#1A1610] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        {hideAllForRevision ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            Show All
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            Mask Verses
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRevealedAyahs({})}
                        className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-[#3A3A3A] text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset
                      </button>
                    </div>
                  </div>

                  <div className="divide-y divide-stone-200 dark:divide-[#262626]">
                    {ayahs.map((ayah, idx) => {
                      const isVisible =
                        !hideAllForRevision || Boolean(revealedAyahs[ayah.numberInSurah]);
                      const isPlayingThis = isPlaying && idx === effectivePlayingAyahIndex;
                      const verseRules = ayahTajweedRulesMap.get(ayah.numberInSurah) ?? [];
                      return (
                        <div
                          key={ayah.numberInSurah}
                          className={`py-4 first:pt-0 last:pb-0 space-y-2.5 rounded-xl transition-colors ${
                            isPlayingThis ? 'bg-[#C8A464]/10 dark:bg-[#231F18] px-3 -mx-3' : ''
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono-tabular text-xs font-semibold text-[#9A7A3C] dark:text-[#DFBD7C]">
                              {selectedSurahNum}:{ayah.numberInSurah}
                              {ayah.juz ? ` · Juz ${ayah.juz}` : ''}
                              {isPlayingThis ? ' · Playing' : ''}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handlePlaySpecificAyah(idx)}
                                className={`text-xs font-medium inline-flex items-center gap-1 px-2.5 py-1 rounded-md border transition-colors ${
                                  isPlayingThis
                                    ? 'border-[#C8A464] bg-[#C8A464] text-[#1A1610]'
                                    : 'border-transparent text-[#8E6B28] dark:text-[#DFBD7C] hover:underline'
                                }`}
                              >
                                {isPlayingThis ? (
                                  <Pause className="w-3 h-3" />
                                ) : (
                                  <Play className="w-3 h-3" />
                                )}
                                {isPlayingThis ? 'Listening' : 'Prompt'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedAyahs((prev) => ({
                                    ...prev,
                                    [ayah.numberInSurah]: !isVisible,
                                  }))
                                }
                                className="px-2.5 py-1 rounded-md border border-stone-300 dark:border-[#3A3A3A] text-xs font-semibold"
                              >
                                {isVisible ? 'Hide' : 'Reveal'}
                              </button>
                            </div>
                          </div>

                          {/* Tajweed Rule Cues — Visible Both When Masked (Study Cue) & Revealed */}
                          {tajweedEnabled && verseRules.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {verseRules.map((item) => {
                                const isSelected = inspectedRule?.rule.code === item.rule.code;
                                return (
                                  <button
                                    key={item.rule.code}
                                    type="button"
                                    onClick={() =>
                                      isSelected
                                        ? setInspectedRule(null)
                                        : handleInspectRule(item.rule, item.sample)
                                    }
                                    className={`px-2 py-0.5 rounded-md border text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                                      isSelected
                                        ? `${item.rule.badgeClass} ring-1 ring-current`
                                        : 'border-stone-200 dark:border-[#323232] bg-stone-50 dark:bg-[#191919] text-stone-600 dark:text-zinc-300 hover:border-[#C8A464]'
                                    }`}
                                  >
                                    <span
                                      className={`w-2 h-2 rounded-full shrink-0 ${item.rule.swatchClass}`}
                                    />
                                    <span>{item.rule.name.split(' (')[0]}</span>
                                    <span className="font-mono-tabular opacity-65">
                                      ×{item.count}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {isVisible ? (
                            <div className="space-y-2">
                              {versions.arabic && (
                                <p
                                  dir="rtl"
                                  className={`${arabicFontClass} text-stone-950 dark:text-white text-right ${currentFontScale.arabicClass}`}
                                >
                                  <TajweedArabicText
                                    arabicText={getAyahArabicForScript(ayah, arabicScript)}
                                    tajweedText={
                                      arabicScript === 'uthmani' ? ayah.tajweed : undefined
                                    }
                                    tajweedEnabled={effectiveTajweedEnabled}
                                    highlightedRuleCode={inspectedRule?.rule.code}
                                    onInspectRule={handleInspectRule}
                                  />
                                </p>
                              )}
                              {versions.latin && ayah.latin && (
                                <p
                                  className={`font-medium text-[#1D7F75] dark:text-[#44BFB2] ${currentFontScale.latinClass}`}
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
                              className="w-full py-5 rounded-xl border border-dashed border-stone-300 dark:border-[#383838] bg-stone-50 dark:bg-[#1B1B1B] text-xs text-stone-500 dark:text-zinc-400 hover:border-[#C8A464]"
                            >
                              Recite Ayah {selectedSurahNum}:{ayah.numberInSurah} from memory — tap
                              to reveal
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-stone-200 dark:divide-[#262626]">
                  {ayahs.map((ayah, idx) => {
                    const isActiveAyah = isPlaying && idx === effectivePlayingAyahIndex;
                    const verseRules = ayahTajweedRulesMap.get(ayah.numberInSurah) ?? [];
                    const prevJuz = idx > 0 ? ayahs[idx - 1]?.juz : ayah.juz;
                    const showJuzTransition =
                      idx > 0 && ayah.juz && prevJuz && ayah.juz !== prevJuz;
                    const currentPage = ayah.page ?? getSurahStartPage(selectedSurahNum);
                    const prevPage =
                      idx > 0 ? ayahs[idx - 1]?.page ?? currentPage : undefined;
                    const showPageDivider = idx === 0 || (prevPage !== undefined && currentPage !== prevPage);
                    const verseWords = wordByWordMap[ayah.numberInSurah];

                    return (
                      <React.Fragment key={ayah.numberInSurah}>
                        {showPageDivider && (
                          <div className="py-2 flex items-center gap-3 text-[11px] font-mono-tabular font-semibold text-stone-500 dark:text-zinc-400">
                            <span className="h-px flex-1 bg-stone-200 dark:bg-[#2A2A2A]" />
                            <span className="px-2.5 py-0.5 rounded border border-stone-200 dark:border-[#303030] bg-stone-50 dark:bg-[#191919] text-[#8E6B28] dark:text-[#DFBD7C]">
                              Page {currentPage}
                            </span>
                            <span className="h-px flex-1 bg-stone-200 dark:bg-[#2A2A2A]" />
                          </div>
                        )}
                        {showJuzTransition && (
                          <div className="py-2.5 px-3 bg-[#C8A464]/12 rounded-lg my-2 text-xs font-semibold text-[#7A5B1F] dark:text-[#DFBD7C] flex flex-wrap items-center justify-between gap-2">
                            <span>
                              Surah {selectedSurah.nameEnglish} · Juz {ayah.juz} ·{' '}
                              {formatPlaceOfRevelation(selectedSurah.revelationType)}
                            </span>
                            <span>Beginning of Juz {ayah.juz}</span>
                          </div>
                        )}
                        <div
                          className={`py-5 first:pt-0 last:pb-0 transition-colors rounded-xl px-3 -mx-3 ${
                            isActiveAyah ? 'bg-[#C8A464]/12 dark:bg-[#231F18]' : ''
                          }`}
                        >
                          <div className="flex items-start gap-3 sm:gap-4">
                            {/* Left Ornate Ayah Medallion & Audio Control */}
                            <div className="flex flex-col items-center gap-1.5 shrink-0 pt-0.5">
                              <OrnateAyahMedallion
                                number={ayah.numberInSurah}
                                active={isActiveAyah}
                              />
                              <button
                                type="button"
                                onClick={() => handlePlaySpecificAyah(idx)}
                                aria-label={`Play Ayah ${ayah.numberInSurah}`}
                                className={`w-8 h-8 rounded-full inline-flex items-center justify-center transition-colors ${
                                  isActiveAyah
                                    ? 'bg-[#C8A464] text-[#1A1610]'
                                    : 'text-stone-500 dark:text-zinc-400 hover:bg-[#C8A464]/15 hover:text-[#8E6B28] dark:hover:text-[#DFBD7C]'
                                }`}
                              >
                                {isActiveAyah ? (
                                  <Pause className="w-3.5 h-3.5" />
                                ) : (
                                  <Volume2 className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>

                            {/* Right Verse Content: Arabic, Transliteration, Translation, Word-by-Word */}
                            <div className="min-w-0 flex-1 space-y-2.5">
                              {versions.arabic && (
                                <p
                                  dir="rtl"
                                  className={`${arabicFontClass} text-stone-950 dark:text-white text-right ${currentFontScale.arabicClass}`}
                                >
                                  <TajweedArabicText
                                    arabicText={getAyahArabicForScript(ayah, arabicScript)}
                                    tajweedText={
                                      arabicScript === 'uthmani' ? ayah.tajweed : undefined
                                    }
                                    tajweedEnabled={effectiveTajweedEnabled}
                                    highlightedRuleCode={inspectedRule?.rule.code}
                                    onInspectRule={handleInspectRule}
                                  />{' '}
                                  <span className="text-[#9A7A3C] dark:text-[#DFBD7C] text-[0.72em] mx-1">
                                    ﴿{toArabicNumerals(ayah.numberInSurah)}﴾
                                  </span>
                                </p>
                              )}

                              {versions.latin && (
                                <p
                                  className={`font-medium text-[#1D7F75] dark:text-[#44BFB2] ${currentFontScale.latinClass}`}
                                >
                                  {ayah.latin || 'Latin Arabic transliteration loads once online.'}
                                </p>
                              )}

                              {versions.english && (
                                <p
                                  className={`text-stone-700 dark:text-zinc-200 ${currentFontScale.englishClass}`}
                                >
                                  {ayah.english}
                                </p>
                              )}

                              {/* Inline Tajweed Rule Chips shown on every verse when Tajweed is enabled */}
                              {tajweedEnabled && verseRules.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                  {verseRules.map((item) => {
                                    const isSelected = inspectedRule?.rule.code === item.rule.code;
                                    return (
                                      <button
                                        key={item.rule.code}
                                        type="button"
                                        onClick={() =>
                                          isSelected
                                            ? setInspectedRule(null)
                                            : handleInspectRule(item.rule, item.sample)
                                        }
                                        className={`px-2 py-0.5 rounded-md border text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                                          isSelected
                                            ? `${item.rule.badgeClass} ring-1 ring-current`
                                            : 'border-stone-200 dark:border-[#323232] bg-stone-50 dark:bg-[#191919] text-stone-600 dark:text-zinc-300 hover:border-[#C8A464]'
                                        }`}
                                      >
                                        <span
                                          className={`w-2 h-2 rounded-full shrink-0 ${item.rule.swatchClass}`}
                                        />
                                        <span>{item.rule.name.split(' (')[0]}</span>
                                        <span className="font-mono-tabular opacity-65">
                                          ×{item.count}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}

                              {/* Word-by-Word Tiles (matching Screenshot 2) */}
                              {showWordByWord && verseWords && verseWords.length > 0 && (
                                <div
                                  dir="rtl"
                                  className="flex flex-wrap gap-2 pt-2"
                                  aria-label={`Word by word meaning for Ayah ${ayah.numberInSurah}`}
                                >
                                  {verseWords.map((word, wIdx) => (
                                    <div
                                      key={wIdx}
                                      className="rounded-xl border border-stone-200 dark:border-[#2C2C2C] bg-stone-50 dark:bg-[#1E1E1E] px-3 py-2 text-center min-w-[74px] max-w-[160px]"
                                    >
                                      <p className="font-arabic text-lg sm:text-xl leading-snug text-stone-950 dark:text-[#EFE4CE]">
                                        {word.arabic}
                                      </p>
                                      {word.translation && (
                                        <p
                                          dir="ltr"
                                          className="text-[11px] leading-tight text-stone-500 dark:text-zinc-400 mt-1"
                                        >
                                          {word.translation}
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              )}

              {/* Bottom Prev / Next Surah Navigation */}
              <div className="pt-5 border-t border-stone-200 dark:border-[#2A2A2A] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePrevSurah}
                  className="px-4 py-2 rounded-lg border border-stone-300 dark:border-[#3A3A3A] hover:border-[#C8A464] text-xs font-semibold text-stone-700 dark:text-zinc-200 inline-flex items-center gap-1.5"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                  Previous
                </button>
                <span className="text-xs font-mono-tabular text-stone-500 dark:text-zinc-400">
                  {selectedSurah.number} / 114
                </span>
                <button
                  type="button"
                  onClick={handleNextSurah}
                  className="px-4 py-2 rounded-lg border border-stone-300 dark:border-[#3A3A3A] hover:border-[#C8A464] text-xs font-semibold text-stone-700 dark:text-zinc-200 inline-flex items-center gap-1.5"
                >
                  Next
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
