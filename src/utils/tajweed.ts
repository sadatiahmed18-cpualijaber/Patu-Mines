export interface TajweedRuleInfo {
  code: string;
  name: string;
  arabicName: string;
  category: string;
  timing: string;
  description: string;
  exampleArabic: string;
  textClass: string;
  badgeClass: string;
  swatchClass: string;
  underlineClass: string;
}

export interface TajweedSegment {
  text: string;
  ruleCode?: string;
}

export const TAJWEED_RULE_META: Record<string, TajweedRuleInfo> = {
  g: {
    code: 'g',
    name: 'Ghunnah (Nasalization)',
    arabicName: 'غُنَّة',
    category: 'Noon & Meem Mushaddadah',
    timing: '2 Harakat (counts)',
    description:
      'Hold a clear nasal resonance from the nose for 2 beats on Noon (نّ) or Meem (مّ) carrying a Shaddah.',
    exampleArabic: 'إِنَّ · ثُمَّ',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    badgeClass:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800',
    swatchClass: 'bg-emerald-600 dark:bg-emerald-400',
    underlineClass: 'decoration-emerald-500/60',
  },
  a: {
    code: 'a',
    name: 'Idgham with Ghunnah',
    arabicName: 'إدغام بغنة',
    category: 'Noon Sakinah & Tanween',
    timing: '2 Harakat (counts)',
    description:
      'Merge Noon Sakinah (نْ) or Tanween smoothly into ي، ن، م، و (Yarmaloon with Ghunnah) while holding a 2-count nasal sound.',
    exampleArabic: 'مَن يَقُولُ',
    textClass: 'text-teal-700 dark:text-teal-300',
    badgeClass:
      'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-800',
    swatchClass: 'bg-teal-600 dark:bg-teal-400',
    underlineClass: 'decoration-teal-500/60',
  },
  w: {
    code: 'w',
    name: 'Idgham Shafawi (Labial Merging)',
    arabicName: 'إدغام شفوي',
    category: 'Meem Sakinah',
    timing: '2 Harakat (counts)',
    description:
      'When Meem Sakinah (مْ) is followed by another Meem (م), merge both lips together with a 2-count Ghunnah.',
    exampleArabic: 'لَهُم مَّغْفِرَةٌ',
    textClass: 'text-teal-700 dark:text-teal-300',
    badgeClass:
      'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-800',
    swatchClass: 'bg-teal-600 dark:bg-teal-400',
    underlineClass: 'decoration-teal-500/60',
  },
  u: {
    code: 'u',
    name: 'Idgham without Ghunnah',
    arabicName: 'إدغام بغير غنة',
    category: 'Noon Sakinah & Tanween',
    timing: 'No nasal hold',
    description:
      'Completely merge Noon Sakinah (نْ) or Tanween into Laam (ل) or Raa (ر) cleanly with zero nasalization.',
    exampleArabic: 'مِن رَّبِّهِمْ',
    textClass: 'text-slate-600 dark:text-slate-400',
    badgeClass:
      'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700',
    swatchClass: 'bg-slate-500 dark:bg-slate-400',
    underlineClass: 'decoration-slate-400/70',
  },
  d: {
    code: 'd',
    name: 'Idgham Mutajanisayn',
    arabicName: 'إدغام متجانسين',
    category: 'Consonant Assimilation',
    timing: 'Complete merge',
    description:
      'Merge two letters sharing the same articulation point (e.g., د into ت, or ذ into ظ) cleanly into the second letter.',
    exampleArabic: 'قَد تَّبَيَّنَ',
    textClass: 'text-slate-600 dark:text-slate-400',
    badgeClass:
      'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700',
    swatchClass: 'bg-slate-500 dark:bg-slate-400',
    underlineClass: 'decoration-slate-400/70',
  },
  b: {
    code: 'b',
    name: 'Idgham Mutaqaribayn',
    arabicName: 'إدغام متقاربين',
    category: 'Consonant Assimilation',
    timing: 'Complete merge',
    description:
      'Merge closely articulated letters (such as لْ into ر or قْ into ك) seamlessly into the following letter.',
    exampleArabic: 'قُل رَّبِّ',
    textClass: 'text-slate-600 dark:text-slate-400',
    badgeClass:
      'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700',
    swatchClass: 'bg-slate-500 dark:bg-slate-400',
    underlineClass: 'decoration-slate-400/70',
  },
  f: {
    code: 'f',
    name: 'Ikhfa Haqiqi (Concealment)',
    arabicName: 'إخفاء حقيقي',
    category: 'Noon Sakinah & Tanween',
    timing: '2 Harakat (counts)',
    description:
      'Softly conceal Noon Sakinah or Tanween between clear pronunciation and merging before 15 letters with a 2-count nasal hum.',
    exampleArabic: 'مِن شَرِّ · أُنزِلَ',
    textClass: 'text-rose-700 dark:text-rose-400',
    badgeClass:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800',
    swatchClass: 'bg-rose-600 dark:bg-rose-400',
    underlineClass: 'decoration-rose-500/60',
  },
  c: {
    code: 'c',
    name: 'Ikhfa Shafawi (Labial Concealment)',
    arabicName: 'إخفاء شفوي',
    category: 'Meem Sakinah',
    timing: '2 Harakat (counts)',
    description:
      'Lightly conceal Meem Sakinah (مْ) before Baa (ب) with gentle lip contact and a 2-count Ghunnah.',
    exampleArabic: 'تَرْمِيهِم بِحِجَارَةٍ',
    textClass: 'text-pink-700 dark:text-pink-400',
    badgeClass:
      'bg-pink-50 text-pink-800 border-pink-200 dark:bg-pink-950/70 dark:text-pink-300 dark:border-pink-800',
    swatchClass: 'bg-pink-600 dark:bg-pink-400',
    underlineClass: 'decoration-pink-500/60',
  },
  i: {
    code: 'i',
    name: 'Iqlab (Conversion to Meem)',
    arabicName: 'إقلاب',
    category: 'Noon Sakinah & Tanween',
    timing: '2 Harakat (counts)',
    description:
      'Convert Noon Sakinah or Tanween followed by Baa (ب) into a light hidden Meem (مۢ) held for 2 counts.',
    exampleArabic: 'مِنۢ بَعْدِ',
    textClass: 'text-cyan-700 dark:text-cyan-300',
    badgeClass:
      'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-950/70 dark:text-cyan-300 dark:border-cyan-800',
    swatchClass: 'bg-cyan-600 dark:bg-cyan-400',
    underlineClass: 'decoration-cyan-500/60',
  },
  q: {
    code: 'q',
    name: 'Qalqalah (Echoing Bounce)',
    arabicName: 'قلقلة',
    category: 'Articulation Echo',
    timing: 'Crisp rebound',
    description:
      'Release a clear echoing bounce on ق، ط، ب، ج، د (Qutb Jad) whenever they carry a Sukoon or when stopping upon them.',
    exampleArabic: 'أَحَدٌ · ٱلْفَلَقِ',
    textClass: 'text-blue-700 dark:text-blue-400',
    badgeClass:
      'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800',
    swatchClass: 'bg-blue-600 dark:bg-blue-400',
    underlineClass: 'decoration-blue-500/60',
  },
  m: {
    code: 'm',
    name: 'Madd Lazim (Compulsory Madd)',
    arabicName: 'مد لازم',
    category: 'Prolongation (Madd)',
    timing: '6 Harakat (mandatory)',
    description:
      'Stretch the vowel sound for a full 6 counts because a permanent Sukoon or Shaddah follows the Madd letter.',
    exampleArabic: 'ٱلضَّآلِّينَ · الٓمٓ',
    textClass: 'text-red-800 dark:text-red-400',
    badgeClass:
      'bg-red-50 text-red-900 border-red-200 dark:bg-red-950/70 dark:text-red-300 dark:border-red-800',
    swatchClass: 'bg-red-700 dark:bg-red-400',
    underlineClass: 'decoration-red-600/60',
  },
  o: {
    code: 'o',
    name: "Madd Wajib / Ja'iz (Connected / Separated)",
    arabicName: 'مد واجب / جائز',
    category: 'Prolongation (Madd)',
    timing: '4–5 Harakat',
    description:
      'Prolong the vowel for 4 or 5 counts when a Madd letter is followed by a Hamzah (ء) inside the same word or at the start of the next word.',
    exampleArabic: 'إِنَّآ أَعْطَيْنَـٰكَ',
    textClass: 'text-orange-700 dark:text-orange-400',
    badgeClass:
      'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-800',
    swatchClass: 'bg-orange-600 dark:bg-orange-400',
    underlineClass: 'decoration-orange-500/60',
  },
  p: {
    code: 'p',
    name: 'Madd Arid Lis-Sukoon (Pause Madd)',
    arabicName: 'مد عارض للسكون',
    category: 'Prolongation (Madd)',
    timing: '2, 4, or 6 Harakat',
    description:
      'When pausing at the end of an ayah or word, prolong the final Madd vowel smoothly for 2, 4, or 6 counts (stay consistent while reading).',
    exampleArabic: 'ٱلرَّحِيمِ · نَسْتَعِينُ',
    textClass: 'text-amber-700 dark:text-amber-400',
    badgeClass:
      'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800',
    swatchClass: 'bg-amber-600 dark:bg-amber-400',
    underlineClass: 'decoration-amber-500/60',
  },
  n: {
    code: 'n',
    name: "Madd Tabi'i (Natural Prolongation)",
    arabicName: 'مد طبيعي',
    category: 'Prolongation (Madd)',
    timing: '2 Harakat',
    description:
      'Hold the natural elongated Alif (including dagger Alif ـٰ), Waw, or Yaa cleanly for exactly 2 counts without over-stretching.',
    exampleArabic: 'مَـٰلِكِ · ٱلصَّـٰلِحَـٰتِ',
    textClass: 'text-yellow-700 dark:text-yellow-400',
    badgeClass:
      'bg-yellow-50 text-yellow-900 border-yellow-200 dark:bg-yellow-950/70 dark:text-yellow-300 dark:border-yellow-800',
    swatchClass: 'bg-yellow-600 dark:bg-yellow-400',
    underlineClass: 'decoration-yellow-500/60',
  },
  h: {
    code: 'h',
    name: 'Hamzat al-Wasl (Connecting Alif)',
    arabicName: 'همزة الوصل',
    category: 'Silent When Connecting',
    timing: 'Dropped in flow',
    description:
      'Pronounced only when starting directly on the word; silently skipped when linking from the preceding word.',
    exampleArabic: 'بِسْمِ ٱللَّهِ · وَٱلْعَصْرِ',
    textClass: 'text-stone-400 dark:text-zinc-500',
    badgeClass:
      'bg-stone-100 text-stone-700 border-stone-300 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-700',
    swatchClass: 'bg-stone-400 dark:bg-zinc-500',
    underlineClass: 'decoration-stone-400/60',
  },
  l: {
    code: 'l',
    name: 'Laam Shamsiyyah (Solar Laam)',
    arabicName: 'لام شمسية',
    category: 'Silent / Assimilated',
    timing: 'Silent Laam',
    description:
      'The Laam of "Al-" is silent and completely assimilated into the following Shaddah Sun letter (e.g., Ar-Rahmaan, An-Naas).',
    exampleArabic: 'ٱلرَّحْمَـٰنِ · ٱلنَّاسِ',
    textClass: 'text-stone-400 dark:text-zinc-500',
    badgeClass:
      'bg-stone-100 text-stone-700 border-stone-300 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-700',
    swatchClass: 'bg-stone-400 dark:bg-zinc-500',
    underlineClass: 'decoration-stone-400/60',
  },
  s: {
    code: 's',
    name: 'Silent Letter (Harf Saakit)',
    arabicName: 'حرف صامت',
    category: 'Silent Written Letter',
    timing: 'Not pronounced',
    description:
      'Written in Uthmani orthography (such as the trailing Alif after plural Waw ـواْ) but not voiced during recitation.',
    exampleArabic: 'ءَامَنُواْ · وَعَمِلُواْ',
    textClass: 'text-stone-400 dark:text-zinc-500',
    badgeClass:
      'bg-stone-100 text-stone-700 border-stone-300 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-700',
    swatchClass: 'bg-stone-400 dark:bg-zinc-500',
    underlineClass: 'decoration-stone-400/60',
  },
};

// Curated ordered legend items for the reader legend strip
export const TAJWEED_LEGEND_CODES: string[] = [
  'g',
  'a',
  'u',
  'f',
  'c',
  'i',
  'q',
  'm',
  'o',
  'p',
  'n',
  'h',
];

const TAJWEED_TOKEN_REGEX = /\[([a-z]+)(?::\d+)?\[([^\]]*)\]/g;

export function parseTajweedText(tajweedRaw: string): TajweedSegment[] {
  if (!tajweedRaw) return [];
  const segments: TajweedSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  TAJWEED_TOKEN_REGEX.lastIndex = 0;
  while ((match = TAJWEED_TOKEN_REGEX.exec(tajweedRaw)) !== null) {
    if (match.index > lastIndex) {
      const plain = tajweedRaw.slice(lastIndex, match.index).replace(/[\[\]]/g, '');
      if (plain) {
        segments.push({text: plain});
      }
    }
    const ruleCode = match[1];
    const text = match[2];
    if (text) {
      segments.push({text, ruleCode});
    }
    lastIndex = TAJWEED_TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < tajweedRaw.length) {
    const tail = tajweedRaw.slice(lastIndex).replace(/[\[\]]/g, '');
    if (tail) {
      segments.push({text: tail});
    }
  }

  return segments;
}

const DIACRITIC_RE = /[\u064B-\u065F\u0670\u06D6-\u06ED]/;
const SHADDAH = '\u0651';
const SUKOON = '\u0652';
const SMALL_HIGH_ZERO = '\u06E0';
const MADDAH = '\u0653';
const DAGGER_ALIF = '\u0670';
const QALQALAH_LETTERS = new Set(['ق', 'ط', 'ب', 'ج', 'د']);

/**
 * Offline fallback analyzer for plain Uthmani Arabic text that lacks bracketed Tajweed tags
 * (for example, verses cached before Tajweed metadata was stored).
 */
export function analyzeArabicForTajweed(arabicText: string): TajweedSegment[] {
  if (!arabicText) return [];
  const chars = Array.from(arabicText);
  const clusters: Array<{base: string; marks: string; full: string}> = [];

  for (const ch of chars) {
    if (DIACRITIC_RE.test(ch) && clusters.length > 0 && ch !== DAGGER_ALIF) {
      const last = clusters[clusters.length - 1];
      last.marks += ch;
      last.full += ch;
    } else {
      clusters.push({base: ch, marks: '', full: ch});
    }
  }

  const segments: TajweedSegment[] = [];
  const pushSeg = (text: string, ruleCode?: string) => {
    const prev = segments[segments.length - 1];
    if (prev && prev.ruleCode === ruleCode) {
      prev.text += text;
    } else {
      segments.push({text, ruleCode});
    }
  };

  for (let i = 0; i < clusters.length; i++) {
    const cur = clusters[i];
    let ruleCode: string | undefined;

    if (cur.base === 'ٱ') {
      ruleCode = 'h';
    } else if ((cur.base === 'ن' || cur.base === 'م') && cur.marks.includes(SHADDAH)) {
      ruleCode = 'g';
    } else if (cur.marks.includes(MADDAH)) {
      ruleCode = 'o';
    } else if (cur.base === DAGGER_ALIF) {
      ruleCode = 'n';
    } else if (
      QALQALAH_LETTERS.has(cur.base) &&
      (cur.marks.includes(SUKOON) || cur.marks.includes(SMALL_HIGH_ZERO))
    ) {
      ruleCode = 'q';
    } else if (cur.marks.includes('\u06E2')) {
      ruleCode = 'i';
    }

    pushSeg(cur.full, ruleCode);
  }

  return segments;
}

export function getTajweedRule(code?: string): TajweedRuleInfo | null {
  if (!code) return null;
  return TAJWEED_RULE_META[code] ?? null;
}

export const BISMILLAH_TAJWEED =
  'بِسْمِ [h:1[ٱ]للَّهِ [h:2[ٱ][l[ل]رَّحْمَ[n[ـٰ]نِ [h:3[ٱ][l[ل]رَّح[p[ِي]مِ';
export const BISMILLAH_LATIN = 'Bismillaahir Rahmaanir Raheem';
export const BISMILLAH_ENGLISH =
  'In the name of Allah, the Entirely Merciful, the Especially Merciful.';
