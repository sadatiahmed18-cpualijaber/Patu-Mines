import {ArabicScriptStyle, AyahItem, QuranReciter, SurahMeta} from '../types/bumsa';
import {
  getLugandaNkataAudioUrl,
  getLugandaNkataPartCount,
  LUGANDA_NKATA_RECITER_ID,
} from './lugandaNkataAudio';

export const ARABIC_SCRIPT_OPTIONS: ReadonlyArray<{
  id: ArabicScriptStyle;
  label: string;
  shortLabel: string;
  hint: string;
}> = [
  {
    id: 'uthmani',
    label: 'Uthmani',
    shortLabel: 'Uthmani',
    hint: 'Classic Madinah Mushaf script with full Uthmani signs and Tajweed',
  },
  {
    id: 'simple',
    label: 'Simple',
    shortLabel: 'Simple',
    hint: 'Modern Arabic spelling with vowel marks (tashkeel)',
  },
  {
    id: 'simple-clean',
    label: 'Simple Clean',
    shortLabel: 'Clean',
    hint: 'Plain clean Arabic letters without vowel marks',
  },
];

export function stripArabicDiacritics(text: string): string {
  return text
    .replace(/\u0671/g, 'ا')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getAyahArabicForScript(ayah: AyahItem, script: ArabicScriptStyle): string {
  if (script === 'simple') {
    return ayah.arabicSimple && ayah.arabicSimple.trim() ? ayah.arabicSimple : ayah.arabic;
  }
  if (script === 'simple-clean') {
    return ayah.arabicSimpleClean && ayah.arabicSimpleClean.trim()
      ? ayah.arabicSimpleClean
      : stripArabicDiacritics(ayah.arabicSimple || ayah.arabic);
  }
  return ayah.arabic;
}

export function getBismillahForScript(script: ArabicScriptStyle): string {
  if (script === 'simple') {
    return 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
  }
  if (script === 'simple-clean') {
    return 'بسم الله الرحمن الرحيم';
  }
  return 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
}

export const QURAN_RECITERS: QuranReciter[] = [
  {
    id: LUGANDA_NKATA_RECITER_ID,
    everyAyahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
    quranicAudioFolder: 'luganda-nkata-sudais',
    name: 'Sheikh Ismail Nkata (Luganda · Sh. As-Sudais)',
    arabicName: 'تفسير لوغندا · نكاتا والسديس',
    style: 'Luganda Tafsir + Sudais',
    country: 'Uganda · Makkah',
    isLugandaTafsir: true,
  },
  {
    id: 'alafasy',
    everyAyahFolder: 'Alafasy_128kbps',
    quranicAudioFolder: 'mishaari_raashid_al_3afaasee',
    name: 'Mishary Rashid Alafasy',
    arabicName: 'مشاري راشد العفاسي',
    style: 'Murattal',
    country: 'Kuwait',
  },
  {
    id: 'alijaber',
    everyAyahFolder: 'Ali_Jaber_64kbps',
    quranicAudioFolder: 'ali_jaber',
    name: 'Ali Abdullah Jaber',
    arabicName: 'علي عبد الله جابر',
    style: 'Murattal · Makkah',
    country: 'Saudi Arabia',
  },
  {
    id: 'minshawi',
    everyAyahFolder: 'Minshawy_Murattal_128kbps',
    quranicAudioFolder: 'muhammad_siddeeq_al-minshaawee',
    name: 'Mohamed Siddiq Al-Minshawi',
    arabicName: 'محمد صديق المنشاوي',
    style: 'Murattal',
    country: 'Egypt',
  },
  {
    id: 'shuraim',
    everyAyahFolder: 'Saood_ash-Shuraym_128kbps',
    quranicAudioFolder: 'sa3ood_al-shuraym',
    name: 'Saud Al-Shuraim',
    arabicName: 'سعود الشريم',
    style: 'Murattal · Makkah',
    country: 'Saudi Arabia',
  },
  {
    id: 'abdulbasit',
    everyAyahFolder: 'Abdul_Basit_Murattal_192kbps',
    quranicAudioFolder: 'abdul_basit_murattal',
    name: 'Abdul Basit Abdul Samad',
    arabicName: 'عبد الباسط عبد الصمد',
    style: 'Murattal',
    country: 'Egypt',
  },
  {
    id: 'sudais',
    everyAyahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
    quranicAudioFolder: 'abdurrahmaan_as-sudays',
    name: 'Abdurrahman As-Sudais',
    arabicName: 'عبد الرحمن السديس',
    style: 'Murattal · Makkah',
    country: 'Saudi Arabia',
  },
  {
    id: 'muaiqly',
    everyAyahFolder: 'MaherAlMuaiqly128kbps',
    quranicAudioFolder: 'maher_256',
    name: 'Maher Al-Muaiqly',
    arabicName: 'ماهر المعيقلي',
    style: 'Murattal · Makkah',
    country: 'Saudi Arabia',
  },
  {
    id: 'husary',
    everyAyahFolder: 'Husary_128kbps',
    quranicAudioFolder: 'mahmood_khaleel_al-husaree',
    name: 'Mahmoud Khalil Al-Husary',
    arabicName: 'محمود خليل الحصري',
    style: 'Murattal · Tajweed',
    country: 'Egypt',
  },
  {
    id: 'shaatree',
    everyAyahFolder: 'Abu_Bakr_Ash-Shaatree_128kbps',
    quranicAudioFolder: 'abu_bakr_ash-shaatree',
    name: 'Abu Bakr Ash-Shaatree',
    arabicName: 'أبو بكر الشاطري',
    style: 'Murattal',
    country: 'Saudi Arabia',
  },
  {
    id: 'hudhaify',
    everyAyahFolder: 'Hudhaify_128kbps',
    quranicAudioFolder: 'huthayfi',
    name: 'Ali Al-Hudhaify',
    arabicName: 'علي بن عبد الرحمن الحذيفي',
    style: 'Murattal · Madinah',
    country: 'Saudi Arabia',
  },
];

export const SURAH_CATALOG: SurahMeta[] = [
  {number: 1, nameArabic: 'الفاتحة', nameEnglish: 'Al-Fatihah', meaning: 'The Opening', ayahCount: 7, revelationType: 'Meccan', juzRange: '1'},
  {number: 2, nameArabic: 'البقرة', nameEnglish: 'Al-Baqarah', meaning: 'The Cow', ayahCount: 286, revelationType: 'Medinan', juzRange: '1-3'},
  {number: 3, nameArabic: 'آل عمران', nameEnglish: 'Ali Imran', meaning: 'Family of Imran', ayahCount: 200, revelationType: 'Medinan', juzRange: '3-4'},
  {number: 4, nameArabic: 'النساء', nameEnglish: 'An-Nisa', meaning: 'The Women', ayahCount: 176, revelationType: 'Medinan', juzRange: '4-6'},
  {number: 5, nameArabic: 'المائدة', nameEnglish: "Al-Ma'idah", meaning: 'The Table Spread', ayahCount: 120, revelationType: 'Medinan', juzRange: '6-7'},
  {number: 6, nameArabic: 'الأنعام', nameEnglish: "Al-An'am", meaning: 'The Cattle', ayahCount: 165, revelationType: 'Meccan', juzRange: '7-8'},
  {number: 7, nameArabic: 'الأعراف', nameEnglish: "Al-A'raf", meaning: 'The Heights', ayahCount: 206, revelationType: 'Meccan', juzRange: '8-9'},
  {number: 8, nameArabic: 'الأنفال', nameEnglish: 'Al-Anfal', meaning: 'The Spoils of War', ayahCount: 75, revelationType: 'Medinan', juzRange: '9-10'},
  {number: 9, nameArabic: 'التوبة', nameEnglish: 'At-Tawbah', meaning: 'The Repentance', ayahCount: 129, revelationType: 'Medinan', juzRange: '10-11'},
  {number: 10, nameArabic: 'يونس', nameEnglish: 'Yunus', meaning: 'Jonah', ayahCount: 109, revelationType: 'Meccan', juzRange: '11'},
  {number: 11, nameArabic: 'هود', nameEnglish: 'Hud', meaning: 'Hud', ayahCount: 123, revelationType: 'Meccan', juzRange: '11-12'},
  {number: 12, nameArabic: 'يوسف', nameEnglish: 'Yusuf', meaning: 'Joseph', ayahCount: 111, revelationType: 'Meccan', juzRange: '12-13'},
  {number: 13, nameArabic: 'الرعد', nameEnglish: "Ar-Ra'd", meaning: 'The Thunder', ayahCount: 43, revelationType: 'Medinan', juzRange: '13'},
  {number: 14, nameArabic: 'إبراهيم', nameEnglish: 'Ibrahim', meaning: 'Abraham', ayahCount: 52, revelationType: 'Meccan', juzRange: '13'},
  {number: 15, nameArabic: 'الحجر', nameEnglish: 'Al-Hijr', meaning: 'The Rocky Tract', ayahCount: 99, revelationType: 'Meccan', juzRange: '14'},
  {number: 16, nameArabic: 'النحل', nameEnglish: 'An-Nahl', meaning: 'The Bee', ayahCount: 128, revelationType: 'Meccan', juzRange: '14'},
  {number: 17, nameArabic: 'الإسراء', nameEnglish: 'Al-Isra', meaning: 'The Night Journey', ayahCount: 111, revelationType: 'Meccan', juzRange: '15'},
  {number: 18, nameArabic: 'الكهف', nameEnglish: 'Al-Kahf', meaning: 'The Cave', ayahCount: 110, revelationType: 'Meccan', juzRange: '15-16'},
  {number: 19, nameArabic: 'مريم', nameEnglish: 'Maryam', meaning: 'Mary', ayahCount: 98, revelationType: 'Meccan', juzRange: '16'},
  {number: 20, nameArabic: 'طه', nameEnglish: 'Taha', meaning: 'Ta-Ha', ayahCount: 135, revelationType: 'Meccan', juzRange: '16'},
  {number: 21, nameArabic: 'الأنبياء', nameEnglish: 'Al-Anbiya', meaning: 'The Prophets', ayahCount: 112, revelationType: 'Meccan', juzRange: '17'},
  {number: 22, nameArabic: 'الحج', nameEnglish: 'Al-Hajj', meaning: 'The Pilgrimage', ayahCount: 78, revelationType: 'Medinan', juzRange: '17'},
  {number: 23, nameArabic: 'المؤمنون', nameEnglish: "Al-Mu'minun", meaning: 'The Believers', ayahCount: 118, revelationType: 'Meccan', juzRange: '18'},
  {number: 24, nameArabic: 'النور', nameEnglish: 'An-Nur', meaning: 'The Light', ayahCount: 64, revelationType: 'Medinan', juzRange: '18'},
  {number: 25, nameArabic: 'الفرقان', nameEnglish: 'Al-Furqan', meaning: 'The Criterion', ayahCount: 77, revelationType: 'Meccan', juzRange: '18-19'},
  {number: 26, nameArabic: 'الشعراء', nameEnglish: "Ash-Shu'ara", meaning: 'The Poets', ayahCount: 227, revelationType: 'Meccan', juzRange: '19'},
  {number: 27, nameArabic: 'النمل', nameEnglish: 'An-Naml', meaning: 'The Ant', ayahCount: 93, revelationType: 'Meccan', juzRange: '19-20'},
  {number: 28, nameArabic: 'القصص', nameEnglish: 'Al-Qasas', meaning: 'The Stories', ayahCount: 88, revelationType: 'Meccan', juzRange: '20'},
  {number: 29, nameArabic: 'العنكبوت', nameEnglish: 'Al-Ankabut', meaning: 'The Spider', ayahCount: 69, revelationType: 'Meccan', juzRange: '20-21'},
  {number: 30, nameArabic: 'الروم', nameEnglish: 'Ar-Rum', meaning: 'The Romans', ayahCount: 60, revelationType: 'Meccan', juzRange: '21'},
  {number: 31, nameArabic: 'لقمان', nameEnglish: 'Luqman', meaning: 'Luqman', ayahCount: 34, revelationType: 'Meccan', juzRange: '21'},
  {number: 32, nameArabic: 'السجدة', nameEnglish: 'As-Sajdah', meaning: 'The Prostration', ayahCount: 30, revelationType: 'Meccan', juzRange: '21'},
  {number: 33, nameArabic: 'الأحزاب', nameEnglish: 'Al-Ahzab', meaning: 'The Combined Forces', ayahCount: 73, revelationType: 'Medinan', juzRange: '21-22'},
  {number: 34, nameArabic: 'سبأ', nameEnglish: 'Saba', meaning: 'Sheba', ayahCount: 54, revelationType: 'Meccan', juzRange: '22'},
  {number: 35, nameArabic: 'فاطر', nameEnglish: 'Fatir', meaning: 'Originator', ayahCount: 45, revelationType: 'Meccan', juzRange: '22'},
  {number: 36, nameArabic: 'يس', nameEnglish: 'Ya-Sin', meaning: 'Ya Sin', ayahCount: 83, revelationType: 'Meccan', juzRange: '22-23'},
  {number: 37, nameArabic: 'الصافات', nameEnglish: 'As-Saffat', meaning: 'Those Who Set the Ranks', ayahCount: 182, revelationType: 'Meccan', juzRange: '23'},
  {number: 38, nameArabic: 'ص', nameEnglish: 'Sad', meaning: 'The Letter Sad', ayahCount: 88, revelationType: 'Meccan', juzRange: '23'},
  {number: 39, nameArabic: 'الزمر', nameEnglish: 'Az-Zumar', meaning: 'The Troops', ayahCount: 75, revelationType: 'Meccan', juzRange: '23-24'},
  {number: 40, nameArabic: 'غافر', nameEnglish: 'Ghafir', meaning: 'The Forgiver', ayahCount: 85, revelationType: 'Meccan', juzRange: '24'},
  {number: 41, nameArabic: 'فصلت', nameEnglish: 'Fussilat', meaning: 'Explained in Detail', ayahCount: 54, revelationType: 'Meccan', juzRange: '24-25'},
  {number: 42, nameArabic: 'الشورى', nameEnglish: 'Ash-Shuraa', meaning: 'The Consultation', ayahCount: 53, revelationType: 'Meccan', juzRange: '25'},
  {number: 43, nameArabic: 'الزخرف', nameEnglish: 'Az-Zukhruf', meaning: 'The Ornaments of Gold', ayahCount: 89, revelationType: 'Meccan', juzRange: '25'},
  {number: 44, nameArabic: 'الدخان', nameEnglish: 'Ad-Dukhan', meaning: 'The Smoke', ayahCount: 59, revelationType: 'Meccan', juzRange: '25'},
  {number: 45, nameArabic: 'الجاثية', nameEnglish: 'Al-Jathiyah', meaning: 'The Crouching', ayahCount: 37, revelationType: 'Meccan', juzRange: '25'},
  {number: 46, nameArabic: 'الأحقاف', nameEnglish: 'Al-Ahqaf', meaning: 'The Wind-Curved Sandhills', ayahCount: 35, revelationType: 'Meccan', juzRange: '26'},
  {number: 47, nameArabic: 'محمد', nameEnglish: 'Muhammad', meaning: 'Muhammad', ayahCount: 38, revelationType: 'Medinan', juzRange: '26'},
  {number: 48, nameArabic: 'الفتح', nameEnglish: 'Al-Fath', meaning: 'The Victory', ayahCount: 29, revelationType: 'Medinan', juzRange: '26'},
  {number: 49, nameArabic: 'الحجرات', nameEnglish: 'Al-Hujurat', meaning: 'The Rooms', ayahCount: 18, revelationType: 'Medinan', juzRange: '26'},
  {number: 50, nameArabic: 'ق', nameEnglish: 'Qaf', meaning: 'The Letter Qaf', ayahCount: 45, revelationType: 'Meccan', juzRange: '26'},
  {number: 51, nameArabic: 'الذاريات', nameEnglish: 'Adh-Dhariyat', meaning: 'The Winnowing Winds', ayahCount: 60, revelationType: 'Meccan', juzRange: '26-27'},
  {number: 52, nameArabic: 'الطور', nameEnglish: 'At-Tur', meaning: 'The Mount', ayahCount: 49, revelationType: 'Meccan', juzRange: '27'},
  {number: 53, nameArabic: 'النجم', nameEnglish: 'An-Najm', meaning: 'The Star', ayahCount: 62, revelationType: 'Meccan', juzRange: '27'},
  {number: 54, nameArabic: 'القمر', nameEnglish: 'Al-Qamar', meaning: 'The Moon', ayahCount: 55, revelationType: 'Meccan', juzRange: '27'},
  {number: 55, nameArabic: 'الرحمن', nameEnglish: 'Ar-Rahman', meaning: 'The Beneficent', ayahCount: 78, revelationType: 'Medinan', juzRange: '27'},
  {number: 56, nameArabic: 'الواقعة', nameEnglish: "Al-Waqi'ah", meaning: 'The Inevitable', ayahCount: 96, revelationType: 'Meccan', juzRange: '27'},
  {number: 57, nameArabic: 'الحديد', nameEnglish: 'Al-Hadid', meaning: 'The Iron', ayahCount: 29, revelationType: 'Medinan', juzRange: '27'},
  {number: 58, nameArabic: 'المجادلة', nameEnglish: 'Al-Mujadila', meaning: 'The Pleading Woman', ayahCount: 22, revelationType: 'Medinan', juzRange: '28'},
  {number: 59, nameArabic: 'الحشر', nameEnglish: 'Al-Hashr', meaning: 'The Exile', ayahCount: 24, revelationType: 'Medinan', juzRange: '28'},
  {number: 60, nameArabic: 'الممتحنة', nameEnglish: 'Al-Mumtahanah', meaning: 'She That Is to Be Examined', ayahCount: 13, revelationType: 'Medinan', juzRange: '28'},
  {number: 61, nameArabic: 'الصف', nameEnglish: 'As-Saf', meaning: 'The Ranks', ayahCount: 14, revelationType: 'Medinan', juzRange: '28'},
  {number: 62, nameArabic: 'الجمعة', nameEnglish: "Al-Jumu'ah", meaning: 'The Congregation, Friday', ayahCount: 11, revelationType: 'Medinan', juzRange: '28'},
  {number: 63, nameArabic: 'المنافقون', nameEnglish: 'Al-Munafiqun', meaning: 'The Hypocrites', ayahCount: 11, revelationType: 'Medinan', juzRange: '28'},
  {number: 64, nameArabic: 'التغابن', nameEnglish: 'At-Taghabun', meaning: 'The Mutual Disillusion', ayahCount: 18, revelationType: 'Medinan', juzRange: '28'},
  {number: 65, nameArabic: 'الطلاق', nameEnglish: 'At-Talaq', meaning: 'The Divorce', ayahCount: 12, revelationType: 'Medinan', juzRange: '28'},
  {number: 66, nameArabic: 'التحريم', nameEnglish: 'At-Tahrim', meaning: 'The Prohibition', ayahCount: 12, revelationType: 'Medinan', juzRange: '28'},
  {number: 67, nameArabic: 'الملك', nameEnglish: 'Al-Mulk', meaning: 'The Sovereignty', ayahCount: 30, revelationType: 'Meccan', juzRange: '29'},
  {number: 68, nameArabic: 'القلم', nameEnglish: 'Al-Qalam', meaning: 'The Pen', ayahCount: 52, revelationType: 'Meccan', juzRange: '29'},
  {number: 69, nameArabic: 'الحاقة', nameEnglish: 'Al-Haqqah', meaning: 'The Reality', ayahCount: 52, revelationType: 'Meccan', juzRange: '29'},
  {number: 70, nameArabic: 'المعارج', nameEnglish: "Al-Ma'arij", meaning: 'The Ascending Stairways', ayahCount: 44, revelationType: 'Meccan', juzRange: '29'},
  {number: 71, nameArabic: 'نوح', nameEnglish: 'Nuh', meaning: 'Noah', ayahCount: 28, revelationType: 'Meccan', juzRange: '29'},
  {number: 72, nameArabic: 'الجن', nameEnglish: 'Al-Jinn', meaning: 'The Jinn', ayahCount: 28, revelationType: 'Meccan', juzRange: '29'},
  {number: 73, nameArabic: 'المزمل', nameEnglish: 'Al-Muzzammil', meaning: 'The Enshrouded One', ayahCount: 20, revelationType: 'Meccan', juzRange: '29'},
  {number: 74, nameArabic: 'المدثر', nameEnglish: 'Al-Muddaththir', meaning: 'The Cloaked One', ayahCount: 56, revelationType: 'Meccan', juzRange: '29'},
  {number: 75, nameArabic: 'القيامة', nameEnglish: 'Al-Qiyamah', meaning: 'The Resurrection', ayahCount: 40, revelationType: 'Meccan', juzRange: '29'},
  {number: 76, nameArabic: 'الإنسان', nameEnglish: 'Al-Insan', meaning: 'The Man', ayahCount: 31, revelationType: 'Medinan', juzRange: '29'},
  {number: 77, nameArabic: 'المرسلات', nameEnglish: 'Al-Mursalat', meaning: 'The Emissaries', ayahCount: 50, revelationType: 'Meccan', juzRange: '29'},
  {number: 78, nameArabic: 'النبأ', nameEnglish: 'An-Naba', meaning: 'The Tidings', ayahCount: 40, revelationType: 'Meccan', juzRange: '30'},
  {number: 79, nameArabic: 'النازعات', nameEnglish: "An-Nazi'at", meaning: 'Those Who Drag Forth', ayahCount: 46, revelationType: 'Meccan', juzRange: '30'},
  {number: 80, nameArabic: 'عبس', nameEnglish: "'Abasa", meaning: 'He Frowned', ayahCount: 42, revelationType: 'Meccan', juzRange: '30'},
  {number: 81, nameArabic: 'التكوير', nameEnglish: 'At-Takwir', meaning: 'The Overthrowing', ayahCount: 29, revelationType: 'Meccan', juzRange: '30'},
  {number: 82, nameArabic: 'الإنفطار', nameEnglish: 'Al-Infitar', meaning: 'The Cleaving', ayahCount: 19, revelationType: 'Meccan', juzRange: '30'},
  {number: 83, nameArabic: 'المطففين', nameEnglish: 'Al-Mutaffifin', meaning: 'The Defrauding', ayahCount: 36, revelationType: 'Meccan', juzRange: '30'},
  {number: 84, nameArabic: 'الإنشقاق', nameEnglish: 'Al-Inshiqaq', meaning: 'The Sundering', ayahCount: 25, revelationType: 'Meccan', juzRange: '30'},
  {number: 85, nameArabic: 'البروج', nameEnglish: 'Al-Buruj', meaning: 'The Mansions of the Stars', ayahCount: 22, revelationType: 'Meccan', juzRange: '30'},
  {number: 86, nameArabic: 'الطارق', nameEnglish: 'At-Tariq', meaning: 'The Nightcomer', ayahCount: 17, revelationType: 'Meccan', juzRange: '30'},
  {number: 87, nameArabic: 'الأعلى', nameEnglish: "Al-A'la", meaning: 'The Most High', ayahCount: 19, revelationType: 'Meccan', juzRange: '30'},
  {number: 88, nameArabic: 'الغاشية', nameEnglish: 'Al-Ghashiyah', meaning: 'The Overwhelming', ayahCount: 26, revelationType: 'Meccan', juzRange: '30'},
  {number: 89, nameArabic: 'الفجر', nameEnglish: 'Al-Fajr', meaning: 'The Dawn', ayahCount: 30, revelationType: 'Meccan', juzRange: '30'},
  {number: 90, nameArabic: 'البلد', nameEnglish: 'Al-Balad', meaning: 'The City', ayahCount: 20, revelationType: 'Meccan', juzRange: '30'},
  {number: 91, nameArabic: 'الشمس', nameEnglish: 'Ash-Shams', meaning: 'The Sun', ayahCount: 15, revelationType: 'Meccan', juzRange: '30'},
  {number: 92, nameArabic: 'الليل', nameEnglish: 'Al-Layl', meaning: 'The Night', ayahCount: 21, revelationType: 'Meccan', juzRange: '30'},
  {number: 93, nameArabic: 'الضحى', nameEnglish: 'Ad-Duhaa', meaning: 'The Morning Hours', ayahCount: 11, revelationType: 'Meccan', juzRange: '30'},
  {number: 94, nameArabic: 'الشرح', nameEnglish: 'Ash-Sharh', meaning: 'The Relief', ayahCount: 8, revelationType: 'Meccan', juzRange: '30'},
  {number: 95, nameArabic: 'التين', nameEnglish: 'At-Tin', meaning: 'The Fig', ayahCount: 8, revelationType: 'Meccan', juzRange: '30'},
  {number: 96, nameArabic: 'العلق', nameEnglish: 'Al-Alaq', meaning: 'The Clot', ayahCount: 19, revelationType: 'Meccan', juzRange: '30'},
  {number: 97, nameArabic: 'القدر', nameEnglish: 'Al-Qadr', meaning: 'The Power', ayahCount: 5, revelationType: 'Meccan', juzRange: '30'},
  {number: 98, nameArabic: 'البينة', nameEnglish: 'Al-Bayyinah', meaning: 'The Clear Proof', ayahCount: 8, revelationType: 'Medinan', juzRange: '30'},
  {number: 99, nameArabic: 'الزلزلة', nameEnglish: 'Az-Zalzalah', meaning: 'The Earthquake', ayahCount: 8, revelationType: 'Medinan', juzRange: '30'},
  {number: 100, nameArabic: 'العاديات', nameEnglish: 'Al-Adiyat', meaning: 'The Courser', ayahCount: 11, revelationType: 'Meccan', juzRange: '30'},
  {number: 101, nameArabic: 'القارعة', nameEnglish: "Al-Qari'ah", meaning: 'The Calamity', ayahCount: 11, revelationType: 'Meccan', juzRange: '30'},
  {number: 102, nameArabic: 'التكاثر', nameEnglish: 'At-Takathur', meaning: 'The Rivalry in World Increase', ayahCount: 8, revelationType: 'Meccan', juzRange: '30'},
  {number: 103, nameArabic: 'العصر', nameEnglish: 'Al-Asr', meaning: 'The Declining Day', ayahCount: 3, revelationType: 'Meccan', juzRange: '30'},
  {number: 104, nameArabic: 'الهمزة', nameEnglish: 'Al-Humazah', meaning: 'The Traducer', ayahCount: 9, revelationType: 'Meccan', juzRange: '30'},
  {number: 105, nameArabic: 'الفيل', nameEnglish: 'Al-Fil', meaning: 'The Elephant', ayahCount: 5, revelationType: 'Meccan', juzRange: '30'},
  {number: 106, nameArabic: 'قريش', nameEnglish: 'Quraysh', meaning: 'Quraysh', ayahCount: 4, revelationType: 'Meccan', juzRange: '30'},
  {number: 107, nameArabic: 'الماعون', nameEnglish: "Al-Ma'un", meaning: 'The Small Kindnesses', ayahCount: 7, revelationType: 'Meccan', juzRange: '30'},
  {number: 108, nameArabic: 'الكوثر', nameEnglish: 'Al-Kawthar', meaning: 'The Abundance', ayahCount: 3, revelationType: 'Meccan', juzRange: '30'},
  {number: 109, nameArabic: 'الكافرون', nameEnglish: 'Al-Kafirun', meaning: 'The Disbelievers', ayahCount: 6, revelationType: 'Meccan', juzRange: '30'},
  {number: 110, nameArabic: 'النصر', nameEnglish: 'An-Nasr', meaning: 'The Divine Support', ayahCount: 3, revelationType: 'Medinan', juzRange: '30'},
  {number: 111, nameArabic: 'المسد', nameEnglish: 'Al-Masad', meaning: 'The Palm Fiber', ayahCount: 5, revelationType: 'Meccan', juzRange: '30'},
  {number: 112, nameArabic: 'الإخلاص', nameEnglish: 'Al-Ikhlas', meaning: 'The Sincerity', ayahCount: 4, revelationType: 'Meccan', juzRange: '30'},
  {number: 113, nameArabic: 'الفلق', nameEnglish: 'Al-Falaq', meaning: 'The Daybreak', ayahCount: 5, revelationType: 'Meccan', juzRange: '30'},
  {number: 114, nameArabic: 'الناس', nameEnglish: 'An-Nas', meaning: 'Mankind', ayahCount: 6, revelationType: 'Meccan', juzRange: '30'},
];

export const FALLBACK_SURAHS: Record<number, AyahItem[]> = {
  1: [
    {
      numberInSurah: 1,
      globalNumber: 1,
      juz: 1,
      arabic: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
      tajweed: 'بِسْمِ [h:1[ٱ]للَّهِ [h:2[ٱ][l[ل]رَّحْمَ[n[ـٰ]نِ [h:3[ٱ][l[ل]رَّح[p[ِي]مِ',
      latin: 'Bismillaahir Rahmaanir Raheem',
      english: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
    },
    {
      numberInSurah: 2,
      globalNumber: 2,
      juz: 1,
      arabic: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ',
      tajweed: 'ٱلْحَمْدُ لِلَّهِ رَبِّ [h:4[ٱ]لْعَ[n[ـٰ]لَم[p[ِي]نَ',
      latin: "Alhamdu lillaahi Rabbil 'aalameen",
      english: 'All praise is due to Allah, Lord of the worlds.',
    },
    {
      numberInSurah: 3,
      globalNumber: 3,
      juz: 1,
      arabic: 'ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
      tajweed: 'ٱ[l[ل]رَّحْمَ[n[ـٰ]نِ [h:3[ٱ][l[ل]رَّح[p[ِي]مِ',
      latin: 'Ar-Rahmaanir-Raheem',
      english: 'The Entirely Merciful, the Especially Merciful,',
    },
    {
      numberInSurah: 4,
      globalNumber: 4,
      juz: 1,
      arabic: 'مَٰلِكِ يَوْمِ ٱلدِّينِ',
      tajweed: 'مَ[n[ـٰ]لِكِ يَوْمِ [h:5[ٱ][l[ل]دّ[p[ِي]نِ',
      latin: 'Maaliki Yawmid-Deen',
      english: 'Sovereign of the Day of Recompense.',
    },
    {
      numberInSurah: 5,
      globalNumber: 5,
      juz: 1,
      arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
      tajweed: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَع[p[ِي]نُ',
      latin: "Iyyaaka na'budu wa lyyaaka nasta'een",
      english: 'It is You we worship and You we ask for help.',
    },
    {
      numberInSurah: 6,
      globalNumber: 6,
      juz: 1,
      arabic: 'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ',
      tajweed: 'ٱهْدِنَا [h:6[ٱ][l[ل]صِّر[n[َٲ]طَ [h:7[ٱ]لْمُسْتَق[p[ِي]مَ',
      latin: 'Ihdinas-Siraatal-Mustaqeem',
      english: 'Guide us to the straight path —',
    },
    {
      numberInSurah: 7,
      globalNumber: 7,
      juz: 1,
      arabic: 'صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ',
      tajweed:
        'صِر[n[َٲ]طَ [h:8[ٱ]لَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ [h:9[ٱ]لْمَغْضُوبِ عَلَيْهِمْ وَلَا [h:10[ٱ][l[ل]ضّ[m[َا]ٓلّ[p[ِي]نَ',
      latin: "Siraatal-lazeena an'amta 'alaihim ghayril-maghdoobi 'alaihim wa lad-daaalleen",
      english:
        'The path of those upon whom You have bestowed favor, not of those who have evoked anger or of those who are astray.',
    },
  ],
  103: [
    {
      numberInSurah: 1,
      globalNumber: 6177,
      juz: 30,
      arabic: 'وَٱلْعَصْرِ',
      tajweed: 'وَ[h:9999[ٱ]لْعَصْرِ',
      latin: "Wal' asr",
      english: 'By time,',
    },
    {
      numberInSurah: 2,
      globalNumber: 6178,
      juz: 30,
      arabic: 'إِنَّ ٱلْإِنسَٰنَ لَفِى خُسْرٍ',
      tajweed: 'إِ[g[نّ]َ [h:7137[ٱ]لْإِ[f:5969[نس]َ[n[ـٰ]نَ لَفِى خُسْرٍ',
      latin: 'Innal insaana lafee khusr',
      english: 'Indeed, mankind is in loss,',
    },
    {
      numberInSurah: 3,
      globalNumber: 6179,
      juz: 30,
      arabic:
        'إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّٰلِحَٰتِ وَتَوَاصَوْا۟ بِٱلْحَقِّ وَتَوَاصَوْا۟ بِٱلصَّبْرِ',
      tajweed:
        'إِلَّا [h:778[ٱ]لَّذِينَ ءَامَنُو[s[اْ] وَعَمِلُو[s[اْ] [h:118[ٱ][l[ل]صَّ[n[ـٰ]لِحَ[n[ـٰ]تِ وَتَوَاصَوْ[s[اْ] بِ[h:370[ٱ]لْحَقِّ وَتَوَاصَوْ[s[اْ] بِ[h:223[ٱ][l[ل]صَّ[q:223[بْ]رِ',
      latin: "Il lal lazeena aamanu wa 'amilus saali haati wa tawa saw bil haqqi wa tawa saw bis sabr",
      english:
        'Except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience.',
    },
  ],
  108: [
    {
      numberInSurah: 1,
      globalNumber: 6205,
      juz: 30,
      arabic: 'إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ',
      tajweed: 'إِ[g[نّ][o[َآ] أَعْطَيْنَ[n[ـٰ]كَ [h:14659[ٱ]لْكَوْثَرَ',
      latin: "Innaa a'taina kal kauthar",
      english: 'Indeed, We have granted you Al-Kawthar.',
    },
    {
      numberInSurah: 2,
      globalNumber: 6206,
      juz: 30,
      arabic: 'فَصَلِّ لِرَبِّكَ وَٱنْحَرْ',
      tajweed: 'فَصَلِّ لِرَبِّكَ وَ[h:14660[ٱ]نْحَرْ',
      latin: 'Fa salli li rabbika wanhar',
      english: 'So pray to your Lord and sacrifice.',
    },
    {
      numberInSurah: 3,
      globalNumber: 6207,
      juz: 30,
      arabic: 'إِنَّ شَانِئَكَ هُوَ ٱلْأَبْتَرُ',
      tajweed: 'إِ[g[نّ]َ شَانِئَكَ هُوَ [h:14661[ٱ]لْأَ[q:14662[بْ]تَرُ',
      latin: 'Inna shani-aka huwal abtar',
      english: 'Indeed, your enemy is the one cut off.',
    },
  ],
  112: [
    {
      numberInSurah: 1,
      globalNumber: 6222,
      juz: 30,
      arabic: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ',
      tajweed: 'قُلْ هُوَ [h:8078[ٱ]للَّهُ أَحَ[q[د]ٌ',
      latin: 'Qul huwal laahu ahad',
      english: 'Say, "He is Allah, [who is] One,',
    },
    {
      numberInSurah: 2,
      globalNumber: 6223,
      juz: 30,
      arabic: 'ٱللَّهُ ٱلصَّمَدُ',
      tajweed: 'ٱللَّهُ [h:14675[ٱ][l[ل]صَّمَ[q[د]ُ',
      latin: 'Allah hus-samad',
      english: 'Allah, the Eternal Refuge.',
    },
    {
      numberInSurah: 3,
      globalNumber: 6224,
      juz: 30,
      arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ',
      tajweed: 'لَمْ يَلِ[q:14676[دْ] وَلَمْ يُولَ[q:14677[دْ]',
      latin: 'Lam yalid wa lam yoolad',
      english: 'He neither begets nor is born,',
    },
    {
      numberInSurah: 4,
      globalNumber: 6225,
      juz: 30,
      arabic: 'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ',
      tajweed: 'وَلَمْ يَك[u:2596[ُن ل]َّهُ[n[ۥ] كُفُوًا أَحَ[q[د]ُۢ',
      latin: 'Wa lam yakul-lahu kufuwan ahad',
      english: 'Nor is there to Him any equivalent."',
    },
  ],
  113: [
    {
      numberInSurah: 1,
      globalNumber: 6226,
      juz: 30,
      arabic: 'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ',
      tajweed: 'قُلْ أَعُوذُ بِرَبِّ [h:14678[ٱ]لْفَلَ[q[ق]ِ',
      latin: "Qul a'uzoo bi rabbil-falaq",
      english: 'Say, "I seek refuge in the Lord of daybreak',
    },
    {
      numberInSurah: 2,
      globalNumber: 6227,
      juz: 30,
      arabic: 'مِن شَرِّ مَا خَلَقَ',
      tajweed: 'مِ[f:14679[ن ش]َرِّ مَا خَلَ[q[ق]َ',
      latin: 'Min sharri ma khalaq',
      english: 'From the evil of that which He created',
    },
    {
      numberInSurah: 3,
      globalNumber: 6228,
      juz: 30,
      arabic: 'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ',
      tajweed: 'وَمِ[f:14680[ن ش]َرِّ غَاسِقٍ إِذَا وَقَ[q[ب]َ',
      latin: 'Wa min sharri ghasiqin iza waqab',
      english: 'And from the evil of darkness when it settles',
    },
    {
      numberInSurah: 4,
      globalNumber: 6229,
      juz: 30,
      arabic: 'وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ',
      tajweed: 'وَمِ[f:14680[ن ش]َرِّ [h:14681[ٱ][l[ل][g[نّ]َفَّ[n[ـٰ]ثَ[n[ـٰ]تِ فِى [h:14682[ٱ]لْعُقَ[q[د]ِ',
      latin: "Wa min sharrin-naffaa-thaati fil 'uqad",
      english: 'And from the evil of the blowers in knots',
    },
    {
      numberInSurah: 5,
      globalNumber: 6230,
      juz: 30,
      arabic: 'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ',
      tajweed: 'وَمِ[f:14680[ن ش]َرِّ حَاسِدٍ إِذَا حَسَ[q[د]َ',
      latin: 'Wa min shar ri haasidin iza hasad',
      english: 'And from the evil of an envier when he envies."',
    },
  ],
  114: [
    {
      numberInSurah: 1,
      globalNumber: 6231,
      juz: 30,
      arabic: 'قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ',
      tajweed: 'قُلْ أَعُوذُ بِرَبِّ [h:14683[ٱ][l[ل][g[نّ][p[َا]سِ',
      latin: "Qul a'uzu birabbin naas",
      english: 'Say, "I seek refuge in the Lord of mankind,',
    },
    {
      numberInSurah: 2,
      globalNumber: 6232,
      juz: 30,
      arabic: 'مَلِكِ ٱلنَّاسِ',
      tajweed: 'مَلِكِ [h:14684[ٱ][l[ل][g[نّ][p[َا]سِ',
      latin: 'Malikin naas',
      english: 'The Sovereign of mankind,',
    },
    {
      numberInSurah: 3,
      globalNumber: 6233,
      juz: 30,
      arabic: 'إِلَٰهِ ٱلنَّاسِ',
      tajweed: 'إِلَ[n[ـٰ]هِ [h:14685[ٱ][l[ل][g[نّ][p[َا]سِ',
      latin: 'Ilaahin naas',
      english: 'The God of mankind,',
    },
    {
      numberInSurah: 4,
      globalNumber: 6234,
      juz: 30,
      arabic: 'مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ',
      tajweed: 'مِ[f:14679[ن ش]َرِّ [h:14686[ٱ]لْوَسْوَاسِ [h:14687[ٱ]لْخَ[g[نّ][p[َا]سِ',
      latin: 'Min sharril was waasil khannaas',
      english: 'From the evil of the retreating whisperer',
    },
    {
      numberInSurah: 5,
      globalNumber: 6235,
      juz: 30,
      arabic: 'ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ',
      tajweed: 'ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ [h:14688[ٱ][l[ل][g[نّ][p[َا]سِ',
      latin: 'Al lazee yuwas wisu fee sudoorin naas',
      english: 'Who whispers [evil] into the breasts of mankind —',
    },
    {
      numberInSurah: 6,
      globalNumber: 6236,
      juz: 30,
      arabic: 'مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ',
      tajweed: 'مِنَ [h:6531[ٱ]لْجِ[g[نّ]َةِ وَ[h:824[ٱ][l[ل][g[نّ][p[َا]سِ',
      latin: 'Minal jinnati wan naas',
      english: 'From among the jinn and mankind."',
    },
  ],
};

const SURAH_CACHE_PREFIX = 'bumsa_surah_cache_v1_';
const SCRIPT_INDEX_KEY = 'bumsa_script_index_v2';
const SCRIPT_IDB_NAME = 'bumsa_quran_script_idb_v1';
const SCRIPT_IDB_STORE = 'surahs';
const AUDIO_IDB_STORE = 'audioBlobs';

function openScriptDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(SCRIPT_IDB_NAME, 2);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(SCRIPT_IDB_STORE)) {
          db.createObjectStore(SCRIPT_IDB_STORE);
        }
        if (!db.objectStoreNames.contains(AUDIO_IDB_STORE)) {
          db.createObjectStore(AUDIO_IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readSurahFromIdb(surahNumber: number): Promise<AyahItem[] | null> {
  const db = await openScriptDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SCRIPT_IDB_STORE, 'readonly');
      const store = tx.objectStore(SCRIPT_IDB_STORE);
      const req = store.get(surahNumber);
      req.onsuccess = () => {
        const res = req.result as AyahItem[] | undefined;
        resolve(Array.isArray(res) && res.length > 0 ? res : null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeSurahToIdb(surahNumber: number, ayahs: AyahItem[]): Promise<boolean> {
  const db = await openScriptDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SCRIPT_IDB_STORE, 'readwrite');
      const store = tx.objectStore(SCRIPT_IDB_STORE);
      store.put(ayahs, surahNumber);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function writeAllSurahsToIdb(entries: Array<{surahNumber: number; ayahs: AyahItem[]}>): Promise<boolean> {
  const db = await openScriptDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SCRIPT_IDB_STORE, 'readwrite');
      const store = tx.objectStore(SCRIPT_IDB_STORE);
      for (const entry of entries) {
        store.put(entry.ayahs, entry.surahNumber);
      }
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

function getIndexedSurahNumbers(): Set<number> {
  const set = new Set<number>();
  try {
    const raw = localStorage.getItem(SCRIPT_INDEX_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as number[];
      if (Array.isArray(parsed)) {
        for (const n of parsed) set.add(n);
      }
    }
  } catch {
    // Ignore read error
  }
  return set;
}

function markSurahInIndex(surahNumbers: number[]): void {
  try {
    const set = getIndexedSurahNumbers();
    for (const n of surahNumbers) set.add(n);
    localStorage.setItem(SCRIPT_INDEX_KEY, JSON.stringify([...set]));
  } catch {
    // Ignore storage error
  }
}

const BISMILLAH_PREFIXES = [
  'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
  'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  'بسم الله الرحمن الرحيم',
];

function stripLeadingBismillah(text: string, surahNumber: number, ayahNumber: number): string {
  const clean = text.replace(/^\uFEFF/, '');
  if (surahNumber === 1 || surahNumber === 9 || ayahNumber !== 1) return clean;
  for (const prefix of BISMILLAH_PREFIXES) {
    if (clean.startsWith(prefix)) {
      return clean.slice(prefix.length).trim();
    }
  }
  return clean;
}

function stripLeadingBismillahTajweed(
  text: string,
  surahNumber: number,
  ayahNumber: number
): string {
  if (!text || surahNumber === 1 || surahNumber === 9 || ayahNumber !== 1) return text;
  const clean = text.replace(/^\uFEFF/, '');
  const tajweedPrefix = /^بِسْمِ\s+\[h:\d+\[ٱ\]للَّهِ\s+\[h:\d+\[ٱ\]\[l\[ل\]رَّحْمَ\[n\[ـٰ\]نِ\s+\[h:\d+\[ٱ\]\[l\[ل\]رَّح\[p\[ِي\]مِ\s*/;
  if (tajweedPrefix.test(clean)) {
    return clean.replace(tajweedPrefix, '').trim();
  }
  return stripLeadingBismillah(clean, surahNumber, ayahNumber);
}

function hasCompleteEditions(ayahs: AyahItem[]): boolean {
  if (ayahs.length === 0) return false;
  const first = ayahs[0];
  return Boolean(
    first.tajweed &&
      first.latin &&
      first.juz &&
      first.page &&
      first.arabicSimple &&
      first.arabicSimpleClean
  );
}

export async function fetchSurahAyahs(surahNumber: number): Promise<AyahItem[]> {
  let cachedFallback: AyahItem[] | null = null;

  // 1. Check IndexedDB first
  const idbCached = await readSurahFromIdb(surahNumber);
  if (idbCached) {
    if (hasCompleteEditions(idbCached)) {
      markSurahInIndex([surahNumber]);
      return idbCached;
    }
    cachedFallback = idbCached;
  }

  // 2. Check legacy localStorage cache
  const cacheKey = `${SURAH_CACHE_PREFIX}${surahNumber}`;
  if (!cachedFallback) {
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw) as AyahItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          if (hasCompleteEditions(parsed)) {
            void writeSurahToIdb(surahNumber, parsed);
            markSurahInIndex([surahNumber]);
            return parsed;
          }
          cachedFallback = parsed;
        }
      }
    } catch {
      // Ignore storage read error
    }
  }

  // 3. Fetch full 6-edition bundle (Uthmani, Tajweed, Latin Arabic, English, Simple, Simple Clean + Juz/Page)
  try {
    const response = await fetch(
      `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,quran-tajweed,en.transliteration,en.sahih,quran-simple,quran-simple-clean`
    );
    if (response.ok) {
      const payload = await response.json();
      if (
        payload?.code === 200 &&
        Array.isArray(payload.data) &&
        payload.data.length >= 4
      ) {
        const arabicEdition = payload.data[0];
        const tajweedEdition = payload.data[1];
        const latinEdition = payload.data[2];
        const englishEdition = payload.data[3];
        const simpleEdition = payload.data[4];
        const simpleCleanEdition = payload.data[5];
        const ayahs: AyahItem[] = arabicEdition.ayahs.map(
          (
            a: {
              numberInSurah: number;
              number: number;
              juz?: number;
              page?: number;
              text: string;
            },
            idx: number
          ) => {
            const uthmaniText = stripLeadingBismillah(a.text, surahNumber, a.numberInSurah);
            const simpleRaw = simpleEdition?.ayahs?.[idx]?.text ?? '';
            const simpleCleanRaw = simpleCleanEdition?.ayahs?.[idx]?.text ?? '';
            return {
              numberInSurah: a.numberInSurah,
              globalNumber: a.number,
              juz: a.juz,
              page: a.page,
              arabic: uthmaniText,
              arabicSimple: simpleRaw
                ? stripLeadingBismillah(simpleRaw, surahNumber, a.numberInSurah)
                : undefined,
              arabicSimpleClean: simpleCleanRaw
                ? stripLeadingBismillah(simpleCleanRaw, surahNumber, a.numberInSurah)
                : stripArabicDiacritics(uthmaniText),
              tajweed: stripLeadingBismillahTajweed(
                tajweedEdition.ayahs[idx]?.text ?? '',
                surahNumber,
                a.numberInSurah
              ),
              latin: latinEdition.ayahs[idx]?.text ?? '',
              english: englishEdition.ayahs[idx]?.text ?? '',
            };
          }
        );
        await writeSurahToIdb(surahNumber, ayahs);
        markSurahInIndex([surahNumber]);
        return ayahs;
      }
    }
  } catch {
    // Network unreachable — fall back cleanly
  }

  if (FALLBACK_SURAHS[surahNumber]) {
    return FALLBACK_SURAHS[surahNumber];
  }

  if (cachedFallback) {
    return cachedFallback;
  }

  return [];
}

export function countCachedScriptSurahs(): number {
  const indexed = getIndexedSurahNumbers();
  let count = 0;
  for (let n = 1; n <= 114; n++) {
    if (indexed.has(n) || FALLBACK_SURAHS[n]) {
      count++;
      continue;
    }
    try {
      if (localStorage.getItem(`${SURAH_CACHE_PREFIX}${n}`)) {
        count++;
      }
    } catch {
      // Ignore storage error
    }
  }
  return count;
}

export async function downloadFullQuranScriptOffline(): Promise<{
  ok: boolean;
  cachedSurahs: number;
}> {
  try {
    const [arRes, tjRes, laRes, enRes, siRes, scRes] = await Promise.all([
      fetch('https://api.alquran.cloud/v1/quran/quran-uthmani'),
      fetch('https://api.alquran.cloud/v1/quran/quran-tajweed'),
      fetch('https://api.alquran.cloud/v1/quran/en.transliteration'),
      fetch('https://api.alquran.cloud/v1/quran/en.sahih'),
      fetch('https://api.alquran.cloud/v1/quran/quran-simple').catch(() => null),
      fetch('https://api.alquran.cloud/v1/quran/quran-simple-clean').catch(() => null),
    ]);
    if (!arRes.ok || !tjRes.ok || !laRes.ok || !enRes.ok) {
      return {ok: false, cachedSurahs: countCachedScriptSurahs()};
    }
    const [arJson, tjJson, laJson, enJson, siJson, scJson] = await Promise.all([
      arRes.json(),
      tjRes.json(),
      laRes.json(),
      enRes.json(),
      siRes && siRes.ok ? siRes.json().catch(() => null) : Promise.resolve(null),
      scRes && scRes.ok ? scRes.json().catch(() => null) : Promise.resolve(null),
    ]);
    const arSurahs = arJson?.data?.surahs;
    const tjSurahs = tjJson?.data?.surahs;
    const laSurahs = laJson?.data?.surahs;
    const enSurahs = enJson?.data?.surahs;
    const siSurahs = siJson?.data?.surahs;
    const scSurahs = scJson?.data?.surahs;
    if (
      !Array.isArray(arSurahs) ||
      !Array.isArray(tjSurahs) ||
      !Array.isArray(laSurahs) ||
      !Array.isArray(enSurahs)
    ) {
      return {ok: false, cachedSurahs: countCachedScriptSurahs()};
    }

    const entries: Array<{surahNumber: number; ayahs: AyahItem[]}> = [];
    const savedNums: number[] = [];

    for (let i = 0; i < arSurahs.length; i++) {
      const arSurah = arSurahs[i];
      const tjSurah = tjSurahs[i];
      const laSurah = laSurahs[i];
      const enSurah = enSurahs[i];
      const siSurah = Array.isArray(siSurahs) ? siSurahs[i] : undefined;
      const scSurah = Array.isArray(scSurahs) ? scSurahs[i] : undefined;
      const surahNum = Number(arSurah?.number);
      if (!surahNum || !Array.isArray(arSurah?.ayahs)) continue;
      const ayahs: AyahItem[] = arSurah.ayahs.map(
        (
          a: {
            numberInSurah: number;
            number: number;
            juz?: number;
            page?: number;
            text: string;
          },
          idx: number
        ) => {
          const uthmaniText = stripLeadingBismillah(a.text, surahNum, a.numberInSurah);
          const simpleRaw = siSurah?.ayahs?.[idx]?.text ?? '';
          const simpleCleanRaw = scSurah?.ayahs?.[idx]?.text ?? '';
          return {
            numberInSurah: a.numberInSurah,
            globalNumber: a.number,
            juz: a.juz,
            page: a.page,
            arabic: uthmaniText,
            arabicSimple: simpleRaw
              ? stripLeadingBismillah(simpleRaw, surahNum, a.numberInSurah)
              : undefined,
            arabicSimpleClean: simpleCleanRaw
              ? stripLeadingBismillah(simpleCleanRaw, surahNum, a.numberInSurah)
              : stripArabicDiacritics(uthmaniText),
            tajweed: stripLeadingBismillahTajweed(
              tjSurah?.ayahs?.[idx]?.text ?? '',
              surahNum,
              a.numberInSurah
            ),
            latin: laSurah?.ayahs?.[idx]?.text ?? '',
            english: enSurah?.ayahs?.[idx]?.text ?? '',
          };
        }
      );
      entries.push({surahNumber: surahNum, ayahs});
      savedNums.push(surahNum);
    }

    const wroteIdb = await writeAllSurahsToIdb(entries);
    if (wroteIdb) {
      markSurahInIndex(savedNums);
    }
    return {ok: wroteIdb && savedNums.length > 0, cachedSurahs: countCachedScriptSurahs()};
  } catch {
    return {ok: false, cachedSurahs: countCachedScriptSurahs()};
  }
}

export const AUDIO_CACHE_NAME = 'bumsa-quran-audio-v1';

function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

export function getSurahAudioUrl(
  reciterId: string,
  surahNumber: number,
  part = 1
): string {
  if (reciterId === LUGANDA_NKATA_RECITER_ID) {
    return getLugandaNkataAudioUrl(surahNumber, part);
  }
  const reciter = QURAN_RECITERS.find((r) => r.id === reciterId) ?? QURAN_RECITERS[0];
  return `https://download.quranicaudio.com/quran/${reciter.quranicAudioFolder}/${pad3(surahNumber)}.mp3`;
}

export function getAyahAudioUrl(
  reciterId: string,
  surahNumber: number,
  ayahInSurah: number
): string {
  const reciter = QURAN_RECITERS.find((r) => r.id === reciterId) ?? QURAN_RECITERS[0];
  return `https://everyayah.com/data/${reciter.everyAyahFolder}/${pad3(surahNumber)}${pad3(ayahInSurah)}.mp3`;
}

async function readAudioBufferFromIdb(url: string): Promise<ArrayBuffer | null> {
  const db = await openScriptDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(AUDIO_IDB_STORE, 'readonly');
      const store = tx.objectStore(AUDIO_IDB_STORE);
      const req = store.get(url);
      req.onsuccess = () => {
        const res = req.result;
        if (res instanceof ArrayBuffer && res.byteLength >= 1024) {
          resolve(res);
          return;
        }
        resolve(null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeAudioBufferToIdb(url: string, buffer: ArrayBuffer): Promise<boolean> {
  if (buffer.byteLength < 1024) return false;
  const db = await openScriptDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(AUDIO_IDB_STORE, 'readwrite');
      const store = tx.objectStore(AUDIO_IDB_STORE);
      store.put(buffer, url);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function deleteAudioBufferFromIdb(url: string): Promise<void> {
  const db = await openScriptDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(AUDIO_IDB_STORE, 'readwrite');
      tx.objectStore(AUDIO_IDB_STORE).delete(url);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function listAudioKeysFromIdb(): Promise<string[]> {
  const db = await openScriptDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(AUDIO_IDB_STORE, 'readonly');
      const store = tx.objectStore(AUDIO_IDB_STORE);
      const req = store.getAllKeys();
      req.onsuccess = () => {
        const keys = Array.isArray(req.result)
          ? req.result.filter((k): k is string => typeof k === 'string')
          : [];
        resolve(keys);
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function getCachedAudioObjectUrl(remoteUrl: string): Promise<string | null> {
  try {
    const idbBuf = await readAudioBufferFromIdb(remoteUrl);
    if (idbBuf) {
      return URL.createObjectURL(new Blob([idbBuf], {type: 'audio/mpeg'}));
    }

    if (typeof caches !== 'undefined') {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const match = await cache.match(remoteUrl);
      if (match) {
        if (match.type === 'opaque' || match.status !== 200) {
          await cache.delete(remoteUrl);
          return null;
        }
        const buf = await match.arrayBuffer();
        if (buf.byteLength < 1024) {
          await cache.delete(remoteUrl);
          return null;
        }
        void writeAudioBufferToIdb(remoteUrl, buf);
        return URL.createObjectURL(new Blob([buf], {type: 'audio/mpeg'}));
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchAndCacheAudioUrl(remoteUrl: string): Promise<boolean> {
  try {
    const idbBuf = await readAudioBufferFromIdb(remoteUrl);
    if (idbBuf) return true;

    if (typeof caches !== 'undefined') {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const existing = await cache.match(remoteUrl);
      if (existing) {
        if (existing.type !== 'opaque' && existing.status === 200) {
          const existingBuf = await existing.arrayBuffer();
          if (existingBuf.byteLength >= 1024) {
            await writeAudioBufferToIdb(remoteUrl, existingBuf);
            return true;
          }
        }
        await cache.delete(remoteUrl);
      }
    }

    const isSameOrigin = remoteUrl.startsWith('/');
    const response = await fetch(
      remoteUrl,
      isSameOrigin ? {cache: 'no-store'} : {mode: 'cors', cache: 'no-store'}
    );
    if (!response.ok || response.status !== 200) return false;
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength < 1024) return false;

    const idbSaved = await writeAudioBufferToIdb(remoteUrl, buffer);
    let cacheSaved = false;
    if (typeof caches !== 'undefined') {
      try {
        const cache = await caches.open(AUDIO_CACHE_NAME);
        await cache.put(
          remoteUrl,
          new Response(buffer, {
            status: 200,
            headers: {
              'Content-Type': 'audio/mpeg',
              'Content-Length': String(buffer.byteLength),
            },
          })
        );
        cacheSaved = true;
      } catch {
        // IndexedDB still persisted the full MP3 audio cleanly
      }
    }
    return idbSaved || cacheSaved;
  } catch {
    return false;
  }
}

async function hasValidCachedAudioUrl(remoteUrl: string): Promise<boolean> {
  const idbBuf = await readAudioBufferFromIdb(remoteUrl);
  if (idbBuf) return true;
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const match = await cache.match(remoteUrl);
    if (!match) return false;
    if (match.type === 'opaque' || match.status !== 200) {
      await cache.delete(remoteUrl);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function isSurahCachedForReciter(
  reciterId: string,
  surahNumber: number
): Promise<boolean> {
  return hasValidCachedAudioUrl(getSurahAudioUrl(reciterId, surahNumber));
}

export async function removeSurahFromOfflineCache(
  reciterId: string,
  surahNumber: number
): Promise<void> {
  const partCount =
    reciterId === LUGANDA_NKATA_RECITER_ID ? getLugandaNkataPartCount(surahNumber) : 1;
  const urls: string[] = [];
  for (let p = 1; p <= partCount; p++) {
    urls.push(getSurahAudioUrl(reciterId, surahNumber, p));
  }
  await Promise.all(urls.map((url) => deleteAudioBufferFromIdb(url)));
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      await Promise.all(urls.map((url) => cache.delete(url)));
    } catch {
      // Ignore cache delete error
    }
  }
}

export async function listCachedSurahNumbersForReciter(reciterId: string): Promise<number[]> {
  try {
    const reciter = QURAN_RECITERS.find((r) => r.id === reciterId);
    if (!reciter) return [];
    const isLuganda = reciterId === LUGANDA_NKATA_RECITER_ID;
    const prefix = isLuganda
      ? '/api/quran/luganda/'
      : `https://download.quranicaudio.com/quran/${reciter.quranicAudioFolder}/`;
    const cachedSet = new Set<number>();

    const parseSurahFromUrl = (rawUrl: string): number | null => {
      if (isLuganda) {
        const idx = rawUrl.indexOf('/api/quran/luganda/');
        if (idx === -1) return null;
        const tail = rawUrl.slice(idx + '/api/quran/luganda/'.length);
        const m = /^(\d{3})(?:-p\d)?\.mp3$/.exec(tail);
        if (!m) return null;
        const n = Number.parseInt(m[1], 10);
        return n >= 1 && n <= 114 ? n : null;
      }
      if (rawUrl.startsWith(prefix) && rawUrl.endsWith('.mp3')) {
        const parsed = Number.parseInt(rawUrl.slice(prefix.length, -4), 10);
        return Number.isFinite(parsed) && parsed >= 1 && parsed <= 114 ? parsed : null;
      }
      return null;
    };

    const idbKeys = await listAudioKeysFromIdb();
    for (const url of idbKeys) {
      const parsed = parseSurahFromUrl(url);
      if (parsed) cachedSet.add(parsed);
    }

    if (typeof caches !== 'undefined') {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const keys = await cache.keys();
      for (const req of keys) {
        const parsed = parseSurahFromUrl(req.url);
        if (!parsed) continue;
        const match = await cache.match(req);
        if (match && match.type !== 'opaque' && match.status === 200) {
          cachedSet.add(parsed);
        }
      }
    }

    return Array.from(cachedSet).sort((a, b) => a - b);
  } catch {
    return [];
  }
}

export async function downloadAllSurahsForReciter(
  reciterId: string,
  onProgress: (done: number, total: number) => void,
  shouldStop?: () => boolean
): Promise<{done: number; succeeded: number; total: number}> {
  const total = 114;
  const alreadyCached = new Set(await listCachedSurahNumbersForReciter(reciterId));
  let done = alreadyCached.size;
  let succeeded = alreadyCached.size;
  onProgress(done, total);

  const missing: number[] = [];
  for (let s = 1; s <= 114; s++) {
    if (!alreadyCached.has(s)) missing.push(s);
  }

  for (let i = 0; i < missing.length; i += 4) {
    if (shouldStop?.()) break;
    const batch = missing.slice(i, i + 4);
    const results = await Promise.all(
      batch.map(async (s) => {
        const partCount =
          reciterId === LUGANDA_NKATA_RECITER_ID ? getLugandaNkataPartCount(s) : 1;
        let allOk = true;
        for (let p = 1; p <= partCount; p++) {
          const ok = await fetchAndCacheAudioUrl(getSurahAudioUrl(reciterId, s, p));
          if (!ok) allOk = false;
        }
        return allOk;
      })
    );
    succeeded += results.filter(Boolean).length;
    done += batch.length;
    onProgress(Math.min(done, total), total);
  }

  return {done, succeeded, total};
}

export async function areStarterTracksCachedAllReciters(
  starterSurahs: number[]
): Promise<boolean> {
  try {
    for (const r of QURAN_RECITERS) {
      for (const s of starterSurahs) {
        const hit = await hasValidCachedAudioUrl(getSurahAudioUrl(r.id, s));
        if (!hit) return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

export async function countAllCachedAudioFiles(): Promise<number> {
  try {
    const urlSet = new Set<string>(await listAudioKeysFromIdb());
    if (typeof caches !== 'undefined') {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const keys = await cache.keys();
      for (const req of keys) {
        urlSet.add(req.url);
      }
    }
    return urlSet.size;
  } catch {
    return 0;
  }
}

// Accurate Madani Mushaf starting page (1..604) for all 114 Surahs (offline fallback)
export const SURAH_START_PAGE: Record<number, number> = {
  1: 1, 2: 2, 3: 50, 4: 77, 5: 106, 6: 128, 7: 151, 8: 177, 9: 187, 10: 208,
  11: 221, 12: 235, 13: 249, 14: 255, 15: 262, 16: 267, 17: 282, 18: 293, 19: 305, 20: 312,
  21: 322, 22: 332, 23: 342, 24: 350, 25: 359, 26: 367, 27: 377, 28: 385, 29: 396, 30: 404,
  31: 411, 32: 415, 33: 418, 34: 428, 35: 434, 36: 440, 37: 446, 38: 453, 39: 458, 40: 467,
  41: 477, 42: 483, 43: 489, 44: 496, 45: 499, 46: 502, 47: 507, 48: 511, 49: 515, 50: 518,
  51: 520, 52: 523, 53: 526, 54: 528, 55: 531, 56: 534, 57: 537, 58: 542, 59: 545, 60: 549,
  61: 551, 62: 553, 63: 554, 64: 556, 65: 558, 66: 560, 67: 562, 68: 564, 69: 566, 70: 568,
  71: 570, 72: 572, 73: 574, 74: 575, 75: 577, 76: 578, 77: 580, 78: 582, 79: 583, 80: 585,
  81: 586, 82: 587, 83: 587, 84: 589, 85: 590, 86: 591, 87: 591, 88: 592, 89: 593, 90: 594,
  91: 595, 92: 595, 93: 596, 94: 596, 95: 597, 96: 597, 97: 598, 98: 598, 99: 599, 100: 599,
  101: 600, 102: 600, 103: 601, 104: 601, 105: 601, 106: 602, 107: 602, 108: 602, 109: 603, 110: 603,
  111: 603, 112: 604, 113: 604, 114: 604,
};

export function getSurahStartPage(surahNumber: number): number {
  return SURAH_START_PAGE[surahNumber] ?? 1;
}

export interface QuranWordItem {
  arabic: string;
  translation: string;
  transliteration?: string;
}

const wbwMemoryCache = new Map<number, Record<number, QuranWordItem[]>>();
const WBW_CACHE_PREFIX = 'bumsa_quran_wbw_v1_';

export async function fetchSurahWordByWord(
  surahNumber: number
): Promise<Record<number, QuranWordItem[]>> {
  const memHit = wbwMemoryCache.get(surahNumber);
  if (memHit) return memHit;

  try {
    const raw = localStorage.getItem(`${WBW_CACHE_PREFIX}${surahNumber}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<number, QuranWordItem[]>;
      if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
        wbwMemoryCache.set(surahNumber, parsed);
        return parsed;
      }
    }
  } catch {
    // Ignore storage read error
  }

  try {
    const res = await fetch(
      `https://api.quran.com/api/v4/verses/by_chapter/${surahNumber}?words=true&word_fields=text_uthmani,transliteration&per_page=300`
    );
    if (!res.ok) return {};
    const data = await res.json();
    const verses = data?.verses;
    if (!Array.isArray(verses)) return {};

    const result: Record<number, QuranWordItem[]> = {};
    for (const v of verses) {
      const verseNum = Number(v?.verse_number);
      if (!verseNum || !Array.isArray(v?.words)) continue;
      const words: QuranWordItem[] = [];
      for (const w of v.words) {
        if (w?.char_type_name && w.char_type_name !== 'word') continue;
        const arabic = String(w?.text_uthmani ?? w?.text ?? '').trim();
        const translation = String(w?.translation?.text ?? '').trim();
        const transliteration = String(w?.transliteration?.text ?? '').trim();
        if (arabic) {
          words.push({
            arabic,
            translation,
            transliteration: transliteration || undefined,
          });
        }
      }
      if (words.length > 0) {
        result[verseNum] = words;
      }
    }

    if (Object.keys(result).length > 0) {
      wbwMemoryCache.set(surahNumber, result);
      try {
        localStorage.setItem(`${WBW_CACHE_PREFIX}${surahNumber}`, JSON.stringify(result));
      } catch {
        // Ignore quota errors on large surahs
      }
    }
    return result;
  } catch {
    return {};
  }
}

