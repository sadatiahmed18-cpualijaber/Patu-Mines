import {DailyReminder} from '../types/bumsa';

export interface RamadanQuranVerse extends Omit<DailyReminder, 'date'> {
  day: number;
  verseKey: string;
}

export interface BookHadithEntry {
  number: number;
  totalCount?: number;
  idInBook?: number;
  title: string;
  collectionPart: string;
  bookTitle?: string;
  chapterLabel?: string;
  arabic: string;
  latin: string;
  english: string;
  narrator: string;
  source: string;
  grade?: string;
  isValid?: boolean;
  meaning: string;
  lessons: string[];
}

export const RAMADAN_QURAN_VERSES: ReadonlyArray<RamadanQuranVerse> = [
  {
    "id": "ramadan-quran-01",
    "day": 1,
    "verseKey": "2:183",
    "title": "The Prescription of Fasting for Taqwa",
    "arabicText": "يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ كُتِبَ عَلَيْكُمُ ٱلصِّيَامُ كَمَا كُتِبَ عَلَى ٱلَّذِينَ مِن قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ",
    "translation": "O you who have believed, decreed upon you is fasting as it was decreed upon those before you that you may become righteous -",
    "source": "Surah Al-Baqarah (2:183) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir explains that Allah commands the believers to fast just as He commanded the nations before them, so that fasting purifies the body and weakens the avenues of Shaytan, leading the servant directly to Taqwa (God-consciousness).",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-02",
    "day": 2,
    "verseKey": "2:184",
    "title": "Fasting a Fixed Number of Days",
    "arabicText": "أَيَّامًا مَّعْدُودَٰتٍ ۚ فَمَن كَانَ مِنكُم مَّرِيضًا أَوْ عَلَىٰ سَفَرٍ فَعِدَّةٌ مِّنْ أَيَّامٍ أُخَرَ ۚ وَعَلَى ٱلَّذِينَ يُطِيقُونَهُۥ فِدْيَةٌ طَعَامُ مِسْكِينٍ ۖ فَمَن تَطَوَّعَ خَيْرًا فَهُوَ خَيْرٌ لَّهُۥ ۚ وَأَن تَصُومُوا۟ خَيْرٌ لَّكُمْ ۖ إِن كُنتُمْ تَعْلَمُونَ",
    "translation": "[Fasting for] a limited number of days. So whoever among you is ill or on a journey [during them] - then an equal number of other days [are to be made up]. And upon those who are able [to fast, but with hardship] - a ransom [as substitute] of feeding a poor person [each day]. And whoever volunteers good [i.e., excess] - it is better for him. But to fast is best for you, if you only knew.",
    "source": "Surah Al-Baqarah (2:184) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir notes that Allah made fasting easy and merciful: it is only a set number of days, and those who are ill or traveling may make them up later—while the elderly or chronically unable feed a needy person for each day.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-03",
    "day": 3,
    "verseKey": "2:185",
    "title": "Ramadan — The Month of the Qur’an",
    "arabicText": "شَهْرُ رَمَضَانَ ٱلَّذِىٓ أُنزِلَ فِيهِ ٱلْقُرْءَانُ هُدًى لِّلنَّاسِ وَبَيِّنَـٰتٍ مِّنَ ٱلْهُدَىٰ وَٱلْفُرْقَانِ ۚ فَمَن شَهِدَ مِنكُمُ ٱلشَّهْرَ فَلْيَصُمْهُ ۖ وَمَن كَانَ مَرِيضًا أَوْ عَلَىٰ سَفَرٍ فَعِدَّةٌ مِّنْ أَيَّامٍ أُخَرَ ۗ يُرِيدُ ٱللَّهُ بِكُمُ ٱلْيُسْرَ وَلَا يُرِيدُ بِكُمُ ٱلْعُسْرَ وَلِتُكْمِلُوا۟ ٱلْعِدَّةَ وَلِتُكَبِّرُوا۟ ٱللَّهَ عَلَىٰ مَا هَدَىٰكُمْ وَلَعَلَّكُمْ تَشْكُرُونَ",
    "translation": "The month of Ramaḍān [is that] in which was revealed the Qur’ān, a guidance for the people and clear proofs of guidance and criterion. So whoever sights [the crescent of] the month, let him fast it; and whoever is ill or on a journey - then an equal number of other days. Allāh intends for you ease and does not intend for you hardship and [wants] for you to complete the period and to glorify Allāh for that [to] which He has guided you; and perhaps you will be grateful.",
    "source": "Surah Al-Baqarah (2:185) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir highlights the immense honor of Ramadan because Allah chose it to reveal the Qur’an as guidance for mankind. Allah desires ease for His servants, not hardship, so they complete the month magnifying Him with gratitude.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-04",
    "day": 4,
    "verseKey": "2:186",
    "title": "Allah Is Near to Answer the Fasting Person",
    "arabicText": "وَإِذَا سَأَلَكَ عِبَادِى عَنِّى فَإِنِّى قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ ٱلدَّاعِ إِذَا دَعَانِ ۖ فَلْيَسْتَجِيبُوا۟ لِى وَلْيُؤْمِنُوا۟ بِى لَعَلَّهُمْ يَرْشُدُونَ",
    "translation": "And when My servants ask you, [O Muḥammad], concerning Me - indeed I am near. I respond to the invocation of the supplicant when he calls upon Me. So let them respond to Me [by obedience] and believe in Me that they may be [rightly] guided.",
    "source": "Surah Al-Baqarah (2:186) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir draws attention to why Allah placed this verse of Du‘a right inside the verses of fasting: to encourage abundant supplication throughout Ramadan and especially at the completion of each day’s fast, when Allah answers His servants directly.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-05",
    "day": 5,
    "verseKey": "2:187",
    "title": "Suhoor, Dawn, and Completing the Fast at Night",
    "arabicText": "أُحِلَّ لَكُمْ لَيْلَةَ ٱلصِّيَامِ ٱلرَّفَثُ إِلَىٰ نِسَآئِكُمْ ۚ هُنَّ لِبَاسٌ لَّكُمْ وَأَنتُمْ لِبَاسٌ لَّهُنَّ ۗ عَلِمَ ٱللَّهُ أَنَّكُمْ كُنتُمْ تَخْتَانُونَ أَنفُسَكُمْ فَتَابَ عَلَيْكُمْ وَعَفَا عَنكُمْ ۖ فَٱلْـَٔـٰنَ بَـٰشِرُوهُنَّ وَٱبْتَغُوا۟ مَا كَتَبَ ٱللَّهُ لَكُمْ ۚ وَكُلُوا۟ وَٱشْرَبُوا۟ حَتَّىٰ يَتَبَيَّنَ لَكُمُ ٱلْخَيْطُ ٱلْأَبْيَضُ مِنَ ٱلْخَيْطِ ٱلْأَسْوَدِ مِنَ ٱلْفَجْرِ ۖ ثُمَّ أَتِمُّوا۟ ٱلصِّيَامَ إِلَى ٱلَّيْلِ ۚ وَلَا تُبَـٰشِرُوهُنَّ وَأَنتُمْ عَـٰكِفُونَ فِى ٱلْمَسَـٰجِدِ ۗ تِلْكَ حُدُودُ ٱللَّهِ فَلَا تَقْرَبُوهَا ۗ كَذَٰلِكَ يُبَيِّنُ ٱللَّهُ ءَايَـٰتِهِۦ لِلنَّاسِ لَعَلَّهُمْ يَتَّقُونَ",
    "translation": "It has been made permissible for you the night preceding fasting to go to your wives [for sexual relations]. They are a clothing for you and you are a clothing for them. Allāh knows that you used to deceive yourselves, so He accepted your repentance and forgave you. So now, have relations with them and seek that which Allāh has decreed for you [i.e., offspring]. And eat and drink until the white thread of dawn becomes distinct to you from the black thread [of night]. Then complete the fast until the night [i.e., sunset]. And do not have relations with them as long as you are staying for worship in the mosques. These are the limits [set by] Allāh, so do not approach them. Thus does Allāh make clear His verses [i.e., ordinances] to the people that they may become righteous.",
    "source": "Surah Al-Baqarah (2:187) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir clarifies the lawful bounds of Ramadan nights: eat and drink until the white thread of dawn becomes distinct from the black thread of night, then complete the fast strictly until sunset, and honor I‘tikaf in the mosques.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-06",
    "day": 6,
    "verseKey": "97:1",
    "title": "Revealed on the Night of Decree",
    "arabicText": "إِنَّآ أَنزَلْنَـٰهُ فِى لَيْلَةِ ٱلْقَدْرِ",
    "translation": "Indeed, We sent it [i.e., the Qur’ān] down during the Night of Decree.",
    "source": "Surah Al-Qadr (97:1) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir explains that Allah sent the entire Qur’an down to Bayt al-‘Izzah in the lowest heaven during Laylatul Qadr in Ramadan, marking the night of unmatched honor and mercy.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-07",
    "day": 7,
    "verseKey": "97:2",
    "title": "The Grandeur of Laylatul Qadr",
    "arabicText": "وَمَآ أَدْرَىٰكَ مَا لَيْلَةُ ٱلْقَدْرِ",
    "translation": "And what can make you know what is the Night of Decree?",
    "source": "Surah Al-Qadr (97:2) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir notes that Allah poses this question to magnify the tremendous rank and spiritual reward of Laylatul Qadr, urging believers to seek it earnestly in the last ten nights of Ramadan.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-08",
    "day": 8,
    "verseKey": "97:3",
    "title": "Better Than a Thousand Months",
    "arabicText": "لَيْلَةُ ٱلْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ",
    "translation": "The Night of Decree is better than a thousand months.",
    "source": "Surah Al-Qadr (97:3) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir states that righteous worship, prayer, Qur’an, and remembrance performed on Laylatul Qadr carry a greater reward than worshipping for more than eighty-three years (a thousand months).",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-09",
    "day": 9,
    "verseKey": "97:4",
    "title": "Angels Descend With Mercy and Decree",
    "arabicText": "تَنَزَّلُ ٱلْمَلَـٰٓئِكَةُ وَٱلرُّوحُ فِيهَا بِإِذْنِ رَبِّهِم مِّن كُلِّ أَمْرٍ",
    "translation": "The angels and the Spirit [i.e., Gabriel] descend therein by permission of their Lord for every matter.",
    "source": "Surah Al-Qadr (97:4) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir explains that angels descend in vast numbers on Laylatul Qadr alongside Jibril (AS), bringing blessings, mercy, and the decrees of the coming year.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-10",
    "day": 10,
    "verseKey": "97:5",
    "title": "Peace Until the Emergence of Dawn",
    "arabicText": "سَلَـٰمٌ هِىَ حَتَّىٰ مَطْلَعِ ٱلْفَجْرِ",
    "translation": "Peace it is until the emergence of dawn.",
    "source": "Surah Al-Qadr (97:5) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir explains that the entire night of Laylatul Qadr is filled with peace and safety from harm until dawn breaks, rewarding those who stand in sincere prayer and faith.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-11",
    "day": 11,
    "verseKey": "44:3",
    "title": "Sent Down During a Blessed Night",
    "arabicText": "إِنَّآ أَنزَلْنَـٰهُ فِى لَيْلَةٍ مُّبَـٰرَكَةٍ ۚ إِنَّا كُنَّا مُنذِرِينَ",
    "translation": "Indeed, We sent it down during a blessed night. Indeed, We were to warn [mankind].",
    "source": "Surah Ad-Dukhan (44:3) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir affirms that the Blessed Night referred to here is Laylatul Qadr in Ramadan, when Allah began revealing the Qur’an as a warning and mercy for humanity.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-12",
    "day": 12,
    "verseKey": "33:35",
    "title": "Forgiveness for Fasting Men and Women",
    "arabicText": "إِنَّ ٱلْمُسْلِمِينَ وَٱلْمُسْلِمَـٰتِ وَٱلْمُؤْمِنِينَ وَٱلْمُؤْمِنَـٰتِ وَٱلْقَـٰنِتِينَ وَٱلْقَـٰنِتَـٰتِ وَٱلصَّـٰدِقِينَ وَٱلصَّـٰدِقَـٰتِ وَٱلصَّـٰبِرِينَ وَٱلصَّـٰبِرَٰتِ وَٱلْخَـٰشِعِينَ وَٱلْخَـٰشِعَـٰتِ وَٱلْمُتَصَدِّقِينَ وَٱلْمُتَصَدِّقَـٰتِ وَٱلصَّـٰٓئِمِينَ وَٱلصَّـٰٓئِمَـٰتِ وَٱلْحَـٰفِظِينَ فُرُوجَهُمْ وَٱلْحَـٰفِظَـٰتِ وَٱلذَّٰكِرِينَ ٱللَّهَ كَثِيرًا وَٱلذَّٰكِرَٰتِ أَعَدَّ ٱللَّهُ لَهُم مَّغْفِرَةً وَأَجْرًا عَظِيمًا",
    "translation": "Indeed, the Muslim men and Muslim women, the believing men and believing women, the obedient men and obedient women, the truthful men and truthful women, the patient men and patient women, the humble men and humble women, the charitable men and charitable women, the fasting men and fasting women, the men who guard their private parts and the women who do so, and the men who remember Allāh often and the women who do so - for them Allāh has prepared forgiveness and a great reward.",
    "source": "Surah Al-Ahzab (33:35) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir explains that Allah explicitly honors both fasting men and fasting women alongside truth, patience, humility, charity, and remembrance—promising them forgiveness and a great reward.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-13",
    "day": 13,
    "verseKey": "9:112",
    "title": "Those Who Fast and Guard Allah’s Limits",
    "arabicText": "ٱلتَّـٰٓئِبُونَ ٱلْعَـٰبِدُونَ ٱلْحَـٰمِدُونَ ٱلسَّـٰٓئِحُونَ ٱلرَّٰكِعُونَ ٱلسَّـٰجِدُونَ ٱلْـَٔامِرُونَ بِٱلْمَعْرُوفِ وَٱلنَّاهُونَ عَنِ ٱلْمُنكَرِ وَٱلْحَـٰفِظُونَ لِحُدُودِ ٱللَّهِ ۗ وَبَشِّرِ ٱلْمُؤْمِنِينَ",
    "translation": "[Such believers are] the repentant, the worshippers, the praisers [of Allāh], the travelers [for His cause], those who bow and prostrate [in prayer], those who enjoin what is right and forbid what is wrong, and those who observe the limits [set by] Allāh. And give good tidings to the believers.",
    "source": "Surah At-Tawbah (9:112) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir mentions that the scholars explained “as-sa’ihun” in this praiseworthy description of the believers as those who regularly fast—keeping worship and moral limits firm.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-14",
    "day": 14,
    "verseKey": "76:8",
    "title": "Feeding the Poor at Iftar",
    "arabicText": "وَيُطْعِمُونَ ٱلطَّعَامَ عَلَىٰ حُبِّهِۦ مِسْكِينًا وَيَتِيمًا وَأَسِيرًا",
    "translation": "And they give food in spite of love for it to the needy, the orphan, and the captive,",
    "source": "Surah Al-Insan (76:8) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir comments that feeding the hungry, orphans, and needy even from food one loves—such as sharing Iftar meals in Ramadan—earns Allah’s shade and protection from the hardship of the Hereafter.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-15",
    "day": 15,
    "verseKey": "2:153",
    "title": "Ramadan — The Month of Patience and Prayer",
    "arabicText": "يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱسْتَعِينُوا۟ بِٱلصَّبْرِ وَٱلصَّلَوٰةِ ۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّـٰبِرِينَ",
    "translation": "O you who have believed, seek help through patience and prayer. Indeed, Allāh is with the patient.",
    "source": "Surah Al-Baqarah (2:153) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir cites Mujahid and classical scholars who explained that “patience” in this verse includes fasting—which is why Ramadan is famously known as the Month of Patience.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-16",
    "day": 16,
    "verseKey": "39:10",
    "title": "Fasting’s Reward Without Measure",
    "arabicText": "قُلْ يَـٰعِبَادِ ٱلَّذِينَ ءَامَنُوا۟ ٱتَّقُوا۟ رَبَّكُمْ ۚ لِلَّذِينَ أَحْسَنُوا۟ فِى هَـٰذِهِ ٱلدُّنْيَا حَسَنَةٌ ۗ وَأَرْضُ ٱللَّهِ وَٰسِعَةٌ ۗ إِنَّمَا يُوَفَّى ٱلصَّـٰبِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ",
    "translation": "Say, \"O My servants who have believed, fear your Lord. For those who do good in this world is good, and the earth of Allāh is spacious. Indeed, the patient will be given their reward without account [i.e., limit].\"",
    "source": "Surah Az-Zumar (39:10) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir links this verse to the immense reward of those who endure patiently in obedience—and fasting unites all three forms of patience: obedience, restraint from desire, and physical endurance.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-17",
    "day": 17,
    "verseKey": "51:17",
    "title": "Rising in the Night During Ramadan",
    "arabicText": "كَانُوا۟ قَلِيلًا مِّنَ ٱلَّيْلِ مَا يَهْجَعُونَ",
    "translation": "They used to sleep but little of the night,",
    "source": "Surah Adh-Dhariyat (51:17) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir explains that the righteous sleep little of the night because they stand humbly before their Lord in Tahajjud and Tarawih, ending the night before dawn in sincere seeking of forgiveness.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-18",
    "day": 18,
    "verseKey": "51:18",
    "title": "Seeking Forgiveness at the Time of Suhoor",
    "arabicText": "وَبِٱلْأَسْحَارِ هُمْ يَسْتَغْفِرُونَ",
    "translation": "And in the hours before dawn they would ask forgiveness,",
    "source": "Surah Adh-Dhariyat (51:18) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir emphasizes the blessed moments just before dawn (as-sahar): while eating Suhoor during Ramadan, combine nourishment with sincere Istighfar and quiet Du‘a.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-19",
    "day": 19,
    "verseKey": "25:64",
    "title": "Spending Ramadan Nights in Prostration",
    "arabicText": "وَٱلَّذِينَ يَبِيتُونَ لِرَبِّهِمْ سُجَّدًا وَقِيَـٰمًا",
    "translation": "And those who spend [part of] the night to their Lord prostrating and standing [in prayer]",
    "source": "Surah Al-Furqan (25:64) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir praises the servants of the Most Merciful who dedicate portions of the night to bowing, prostrating, and remembering Allah—a hallmark of every blessed Ramadan night.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-20",
    "day": 20,
    "verseKey": "73:2",
    "title": "Standing in Prayer Through the Night",
    "arabicText": "قُمِ ٱلَّيْلَ إِلَّا قَلِيلًا",
    "translation": "Arise [to pray] the night, except for a little -",
    "source": "Surah Al-Muzzammil (73:2) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir explains that night prayer strengthens the heart, steadies the tongue, and nurtures sincerity—making Tarawih and Qiyamul Layl the spiritual anchor of Ramadan.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-21",
    "day": 21,
    "verseKey": "73:20",
    "title": "Recite What Is Easy of the Qur’an",
    "arabicText": "۞ إِنَّ رَبَّكَ يَعْلَمُ أَنَّكَ تَقُومُ أَدْنَىٰ مِن ثُلُثَىِ ٱلَّيْلِ وَنِصْفَهُۥ وَثُلُثَهُۥ وَطَآئِفَةٌ مِّنَ ٱلَّذِينَ مَعَكَ ۚ وَٱللَّهُ يُقَدِّرُ ٱلَّيْلَ وَٱلنَّهَارَ ۚ عَلِمَ أَن لَّن تُحْصُوهُ فَتَابَ عَلَيْكُمْ ۖ فَٱقْرَءُوا۟ مَا تَيَسَّرَ مِنَ ٱلْقُرْءَانِ ۚ عَلِمَ أَن سَيَكُونُ مِنكُم مَّرْضَىٰ ۙ وَءَاخَرُونَ يَضْرِبُونَ فِى ٱلْأَرْضِ يَبْتَغُونَ مِن فَضْلِ ٱللَّهِ ۙ وَءَاخَرُونَ يُقَـٰتِلُونَ فِى سَبِيلِ ٱللَّهِ ۖ فَٱقْرَءُوا۟ مَا تَيَسَّرَ مِنْهُ ۚ وَأَقِيمُوا۟ ٱلصَّلَوٰةَ وَءَاتُوا۟ ٱلزَّكَوٰةَ وَأَقْرِضُوا۟ ٱللَّهَ قَرْضًا حَسَنًا ۚ وَمَا تُقَدِّمُوا۟ لِأَنفُسِكُم مِّنْ خَيْرٍ تَجِدُوهُ عِندَ ٱللَّهِ هُوَ خَيْرًا وَأَعْظَمَ أَجْرًا ۚ وَٱسْتَغْفِرُوا۟ ٱللَّهَ ۖ إِنَّ ٱللَّهَ غَفُورٌ رَّحِيمٌۢ",
    "translation": "Indeed, your Lord knows, [O Muḥammad], that you stand [in prayer] almost two thirds of the night or half of it or a third of it, and [so do] a group of those with you. And Allāh determines [the extent of] the night and the day. He has known that you [Muslims] will not be able to do it and has turned to you in forgiveness, so recite what is easy [for you] of the Qur’ān. He has known that there will be among you those who are ill and others traveling throughout the land seeking [something] of the bounty of Allāh and others fighting for the cause of Allāh. So recite what is easy from it and establish prayer and give zakāh and loan Allāh a goodly loan. And whatever good you put forward for yourselves - you will find it with Allāh. It is better and greater in reward. And seek forgiveness of Allāh. Indeed, Allāh is Forgiving and Merciful.",
    "source": "Surah Al-Muzzammil (73:20) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir highlights Allah’s mercy in easing night prayer and urging believers to recite whatever is easy of the Qur’an, establish prayer, give charity, and seek Allah’s forgiveness.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-22",
    "day": 22,
    "verseKey": "2:196",
    "title": "Fasting as an Alternative Worship in Hajj",
    "arabicText": "وَأَتِمُّوا۟ ٱلْحَجَّ وَٱلْعُمْرَةَ لِلَّهِ ۚ فَإِنْ أُحْصِرْتُمْ فَمَا ٱسْتَيْسَرَ مِنَ ٱلْهَدْىِ ۖ وَلَا تَحْلِقُوا۟ رُءُوسَكُمْ حَتَّىٰ يَبْلُغَ ٱلْهَدْىُ مَحِلَّهُۥ ۚ فَمَن كَانَ مِنكُم مَّرِيضًا أَوْ بِهِۦٓ أَذًى مِّن رَّأْسِهِۦ فَفِدْيَةٌ مِّن صِيَامٍ أَوْ صَدَقَةٍ أَوْ نُسُكٍ ۚ فَإِذَآ أَمِنتُمْ فَمَن تَمَتَّعَ بِٱلْعُمْرَةِ إِلَى ٱلْحَجِّ فَمَا ٱسْتَيْسَرَ مِنَ ٱلْهَدْىِ ۚ فَمَن لَّمْ يَجِدْ فَصِيَامُ ثَلَـٰثَةِ أَيَّامٍ فِى ٱلْحَجِّ وَسَبْعَةٍ إِذَا رَجَعْتُمْ ۗ تِلْكَ عَشَرَةٌ كَامِلَةٌ ۗ ذَٰلِكَ لِمَن لَّمْ يَكُنْ أَهْلُهُۥ حَاضِرِى ٱلْمَسْجِدِ ٱلْحَرَامِ ۚ وَٱتَّقُوا۟ ٱللَّهَ وَٱعْلَمُوٓا۟ أَنَّ ٱللَّهَ شَدِيدُ ٱلْعِقَابِ",
    "translation": "And complete the ḥajj and ʿumrah for Allāh. But if you are prevented, then [offer] what can be obtained with ease of sacrificial animals. And do not shave your heads until the sacrificial animal has reached its place of slaughter. And whoever among you is ill or has an ailment of the head [making shaving necessary must offer] a ransom of fasting [three days] or charity or sacrifice. And when you are secure, then whoever performs ʿumrah [during the ḥajj months] followed by ḥajj [offers] what can be obtained with ease of sacrificial animals. And whoever cannot find [or afford such an animal] - then a fast of three days during ḥajj and of seven when you have returned [home]. Those are ten complete [days]. This is for those whose family is not in the area of al-Masjid al-Ḥarām. And fear Allāh and know that Allāh is severe in penalty.",
    "source": "Surah Al-Baqarah (2:196) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir details Allah’s jurisprudence of fasting as a valid substitute in Hajj Tamattu‘ for whoever cannot afford the sacrificial animal—showing fasting’s high standing in Islamic law.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-23",
    "day": 23,
    "verseKey": "5:89",
    "title": "Fasting as Expiation for Broken Oaths",
    "arabicText": "لَا يُؤَاخِذُكُمُ ٱللَّهُ بِٱللَّغْوِ فِىٓ أَيْمَـٰنِكُمْ وَلَـٰكِن يُؤَاخِذُكُم بِمَا عَقَّدتُّمُ ٱلْأَيْمَـٰنَ ۖ فَكَفَّـٰرَتُهُۥٓ إِطْعَامُ عَشَرَةِ مَسَـٰكِينَ مِنْ أَوْسَطِ مَا تُطْعِمُونَ أَهْلِيكُمْ أَوْ كِسْوَتُهُمْ أَوْ تَحْرِيرُ رَقَبَةٍ ۖ فَمَن لَّمْ يَجِدْ فَصِيَامُ ثَلَـٰثَةِ أَيَّامٍ ۚ ذَٰلِكَ كَفَّـٰرَةُ أَيْمَـٰنِكُمْ إِذَا حَلَفْتُمْ ۚ وَٱحْفَظُوٓا۟ أَيْمَـٰنَكُمْ ۚ كَذَٰلِكَ يُبَيِّنُ ٱللَّهُ لَكُمْ ءَايَـٰتِهِۦ لَعَلَّكُمْ تَشْكُرُونَ",
    "translation": "Allāh will not impose blame upon you for what is meaningless in your oaths, but He will impose blame upon you for [breaking] what you intended of oaths. So its expiation is the feeding of ten needy people from the average of that which you feed your [own] families or clothing them or the freeing of a slave. But whoever cannot find [or afford it] - then a fast of three days [is required]. That is the expiation for oaths when you have sworn. But guard your oaths. Thus does Allāh make clear to you His verses [i.e., revealed law] that you may be grateful.",
    "source": "Surah Al-Ma'idah (5:89) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir explains that when a believer cannot free a slave or feed/clothe ten needy people for a broken oath, three days of fasting serve as expiation before Allah.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-24",
    "day": 24,
    "verseKey": "66:8",
    "title": "Sincere Repentance in the Month of Mercy",
    "arabicText": "يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ تُوبُوٓا۟ إِلَى ٱللَّهِ تَوْبَةً نَّصُوحًا عَسَىٰ رَبُّكُمْ أَن يُكَفِّرَ عَنكُمْ سَيِّـَٔاتِكُمْ وَيُدْخِلَكُمْ جَنَّـٰتٍ تَجْرِى مِن تَحْتِهَا ٱلْأَنْهَـٰرُ يَوْمَ لَا يُخْزِى ٱللَّهُ ٱلنَّبِىَّ وَٱلَّذِينَ ءَامَنُوا۟ مَعَهُۥ ۖ نُورُهُمْ يَسْعَىٰ بَيْنَ أَيْدِيهِمْ وَبِأَيْمَـٰنِهِمْ يَقُولُونَ رَبَّنَآ أَتْمِمْ لَنَا نُورَنَا وَٱغْفِرْ لَنَآ ۖ إِنَّكَ عَلَىٰ كُلِّ شَىْءٍ قَدِيرٌ",
    "translation": "O you who have believed, repent to Allāh with sincere repentance. Perhaps your Lord will remove from you your misdeeds and admit you into gardens beneath which rivers flow [on] the Day when Allāh will not disgrace the Prophet and those who believed with him. Their light will proceed before them and on their right; they will say, \"Our Lord, perfect for us our light and forgive us. Indeed, You are over all things competent.\"",
    "source": "Surah At-Tahrim (66:8) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir describes sincere Tawbah as turning fully from sin with firm resolve never to return—Ramadan is the golden season to cleanse the record and start anew.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-25",
    "day": 25,
    "verseKey": "3:133",
    "title": "Racing Toward Forgiveness",
    "arabicText": "۞ وَسَارِعُوٓا۟ إِلَىٰ مَغْفِرَةٍ مِّن رَّبِّكُمْ وَجَنَّةٍ عَرْضُهَا ٱلسَّمَـٰوَٰتُ وَٱلْأَرْضُ أُعِدَّتْ لِلْمُتَّقِينَ",
    "translation": "And hasten to forgiveness from your Lord and a garden [i.e., Paradise] as wide as the heavens and earth, prepared for the righteous",
    "source": "Surah Ali 'Imran (3:133) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir encourages believers to compete earnestly in acts of worship, fasting, charity, and mercy—racing toward a forgiveness and Paradise as vast as the heavens and earth.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-26",
    "day": 26,
    "verseKey": "3:134",
    "title": "Restraining Anger While Fasting",
    "arabicText": "ٱلَّذِينَ يُنفِقُونَ فِى ٱلسَّرَّآءِ وَٱلضَّرَّآءِ وَٱلْكَـٰظِمِينَ ٱلْغَيْظَ وَٱلْعَافِينَ عَنِ ٱلنَّاسِ ۗ وَٱللَّهُ يُحِبُّ ٱلْمُحْسِنِينَ",
    "translation": "Who spend [in the cause of Allāh] during ease and hardship and who restrain anger and who pardon the people - and Allāh loves the doers of good;",
    "source": "Surah Ali 'Imran (3:134) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir explains that true Taqwa is displayed in spending during ease and hardship, suppressing anger, and pardoning others—the very character that fasting is meant to cultivate.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-27",
    "day": 27,
    "verseKey": "2:261",
    "title": "Multiplied Reward of Ramadan Charity",
    "arabicText": "مَّثَلُ ٱلَّذِينَ يُنفِقُونَ أَمْوَٰلَهُمْ فِى سَبِيلِ ٱللَّهِ كَمَثَلِ حَبَّةٍ أَنۢبَتَتْ سَبْعَ سَنَابِلَ فِى كُلِّ سُنۢبُلَةٍ مِّا۟ئَةُ حَبَّةٍ ۗ وَٱللَّهُ يُضَـٰعِفُ لِمَن يَشَآءُ ۗ وَٱللَّهُ وَٰسِعٌ عَلِيمٌ",
    "translation": "The example of those who spend their wealth in the way of Allāh is like a seed [of grain] which grows seven spikes; in each spike is a hundred grains. And Allāh multiplies [His reward] for whom He wills. And Allāh is all-Encompassing and Knowing.",
    "source": "Surah Al-Baqarah (2:261) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir illustrates how spending in Allah’s path grows like a single grain sprouting seven ears of a hundred grains each—and charity given during Ramadan carries even greater honor.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-28",
    "day": 28,
    "verseKey": "2:274",
    "title": "Giving Secretly and Openly in Ramadan",
    "arabicText": "ٱلَّذِينَ يُنفِقُونَ أَمْوَٰلَهُم بِٱلَّيْلِ وَٱلنَّهَارِ سِرًّا وَعَلَانِيَةً فَلَهُمْ أَجْرُهُمْ عِندَ رَبِّهِمْ وَلَا خَوْفٌ عَلَيْهِمْ وَلَا هُمْ يَحْزَنُونَ",
    "translation": "Those who spend their wealth [in Allāh's way] by night and by day, secretly and publicly - they will have their reward with their Lord. And no fear will there be concerning them, nor will they grieve.",
    "source": "Surah Al-Baqarah (2:274) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir comments that those who give charity by night and day, in secret and openly, earn lasting peace from fear and grief as they support the needy throughout Ramadan.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-29",
    "day": 29,
    "verseKey": "59:18",
    "title": "Preparing Good Deeds for Tomorrow",
    "arabicText": "يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱتَّقُوا۟ ٱللَّهَ وَلْتَنظُرْ نَفْسٌ مَّا قَدَّمَتْ لِغَدٍ ۖ وَٱتَّقُوا۟ ٱللَّهَ ۚ إِنَّ ٱللَّهَ خَبِيرٌۢ بِمَا تَعْمَلُونَ",
    "translation": "O you who have believed, fear Allāh. And let every soul look to what it has put forth for tomorrow - and fear Allāh. Indeed, Allāh is Aware of what you do.",
    "source": "Surah Al-Hashr (59:18) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir reminds every believer to take account of their deeds daily—asking during Ramadan what fasting, Qur’an, and kindness they have sent forward for the Hereafter.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  },
  {
    "id": "ramadan-quran-30",
    "day": 30,
    "verseKey": "2:185",
    "title": "Gratitude Upon Completing the Fast",
    "arabicText": "شَهْرُ رَمَضَانَ ٱلَّذِىٓ أُنزِلَ فِيهِ ٱلْقُرْءَانُ هُدًى لِّلنَّاسِ وَبَيِّنَـٰتٍ مِّنَ ٱلْهُدَىٰ وَٱلْفُرْقَانِ ۚ فَمَن شَهِدَ مِنكُمُ ٱلشَّهْرَ فَلْيَصُمْهُ ۖ وَمَن كَانَ مَرِيضًا أَوْ عَلَىٰ سَفَرٍ فَعِدَّةٌ مِّنْ أَيَّامٍ أُخَرَ ۗ يُرِيدُ ٱللَّهُ بِكُمُ ٱلْيُسْرَ وَلَا يُرِيدُ بِكُمُ ٱلْعُسْرَ وَلِتُكْمِلُوا۟ ٱلْعِدَّةَ وَلِتُكَبِّرُوا۟ ٱللَّهَ عَلَىٰ مَا هَدَىٰكُمْ وَلَعَلَّكُمْ تَشْكُرُونَ",
    "translation": "The month of Ramaḍān [is that] in which was revealed the Qur’ān, a guidance for the people and clear proofs of guidance and criterion. So whoever sights [the crescent of] the month, let him fast it; and whoever is ill or on a journey - then an equal number of other days. Allāh intends for you ease and does not intend for you hardship and [wants] for you to complete the period and to glorify Allāh for that [to] which He has guided you; and perhaps you will be grateful.",
    "source": "Surah Al-Baqarah (2:185) — Tafsir Ibn Kathir (Ramadan Fasting)",
    "reflection": "Ibn Kathir notes that Allah concludes the main verses of Ramadan by reminding believers to complete the prescribed days, glorify Allah (Takbir) on Eid, and express heartfelt gratitude for His guidance.",
    "category": "Quran",
    "author": "Ramadan Fasting · Tafsir Ibn Kathir"
  }
];

export const BULUGH_RAMADAN_VALID_HADITHS: ReadonlyArray<BookHadithEntry> = [
  {
    "number": 1,
    "totalCount": 30,
    "idInBook": 758,
    "title": "Do Not Precede Ramadan by Fasting Early",
    "collectionPart": "Bulugh al-Maram · Fasting (#758)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "عَنْ أَبِي هُرَيْرَةَ - رضى الله عنه - قَالَ: قَالَ رَسُولُ اَللَّهِ - صلى الله عليه وسلم -{ لَا تَقَدَّمُوا رَمَضَانَ بِصَوْمِ يَوْمٍ وَلَا يَوْمَيْنِ, إِلَّا رَجُلٌ كَانَ يَصُومُ صَوْمًا, فَلْيَصُمْهُ } مُتَّفَقٌ عَلَيْهِ",
    "latin": "‘an abī hurayrah — raḍiyallāhu ‘anhu — qāla: qāla rasūlullāhi — ṣallallāhu ‘alayhi wa sallam — “lā taqaddamū ramaḍāna biṣawmi yawmin walā yawmayni, illā rajulun kāna yaṣūmu ṣawman, falyaṣumhu” muttafaqun ‘alayhi",
    "english": "\"None of you should fast a day or two before the (beginning of the) month of Ramadan, unless it is a day on which one is in the habit of fasting (i.e. voluntary fasting that coincides with that day).” Agreed upon..\"",
    "narrator": "Abu Hurairah (RA)",
    "source": "Agreed upon · Bulugh al-Maram #758",
    "grade": "Muttafaqun 'Alayh (Sahih)",
    "isValid": true,
    "meaning": "The Prophet ﷺ prohibited starting Ramadan prematurely by fasting a day or two before it begins, except for someone maintaining an established voluntary fasting habit.",
    "lessons": [
      "Honor the clear boundary between Sha‘ban and Ramadan.",
      "Maintain regular voluntary fasts like Mondays and Thursdays when they coincide.",
      "Avoid adding personal precautions beyond Prophetic guidance."
    ]
  },
  {
    "number": 2,
    "totalCount": 30,
    "idInBook": 759,
    "title": "Avoid Fasting on the Day of Doubt",
    "collectionPart": "Bulugh al-Maram · Fasting (#759)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ عَمَّارِ بْنِ يَاسِرٍ - رضى الله عنه - قَالَ: { مَنْ صَامَ اَلْيَوْمَ اَلَّذِي يُشَكُّ فِيهِ فَقَدْ عَصَى أَبَا اَلْقَاسِمِ - صلى الله عليه وسلم -} وَذَكَرَهُ اَلْبُخَارِيُّ تَعْلِيقًا, وَوَصَلَهُ اَلْخَمْسَةُ, وَصَحَّحَهُ اِبْنُ خُزَيْمَةَ, وَابْنُ حِبَّانَ",
    "latin": "Wa ‘an ‘ammāri bni yāsirin — raḍiyallāhu ‘anhu — qāla: “man ṣāma alyawma alladhī yushakku fīhi faqad ‘aṣā abā alqāsimi — ṣallallāhu ‘alayhi wa sallam -” wadhakarahu albukhāriyyu ta‘līqan, wawaṣalahu al-khamsah, wa ṣaḥḥaḥahu ibnu khuzaymah, wa ibnu ḥibbāna",
    "english": "’Ammar bin Yasir (RA) narrated, ‘Whoever fasts the day of doubt he has then disobeyed Abu al-Qasim (the Prophet).’ Related by the five Imams, and Ibn Khuzaimah and Ibn Hibban graded it as Sahih",
    "narrator": "’Ammar bin Yasir (RA)",
    "source": "Related by the five Imams, and Ibn Khuzaimah and Ibn Hibban graded it as Sahih · Bulugh al-Maram #759",
    "grade": "Sahih (Authentic)",
    "isValid": true,
    "meaning": "‘Ammar ibn Yasir (RA) warned that fasting on Yawm al-Shakk (when the crescent of Ramadan is uncertain) disobeys the Prophetic command to confirm the month first.",
    "lessons": [
      "Begin Ramadan strictly on verified moon sighting or completing 30 days of Sha‘ban.",
      "Protect religious boundaries from doubt and exaggeration.",
      "Follow the trusted leadership and crescent announcement of the community."
    ]
  },
  {
    "number": 3,
    "totalCount": 30,
    "idInBook": 760,
    "title": "Begin and End Ramadan With the Crescent",
    "collectionPart": "Bulugh al-Maram · Fasting (#760)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنِ اِبْنِ عُمَرَ رَضِيَ اَللَّهُ عَنْهُمَا : سَمِعْتُ رَسُولَ اَللَّهِ - صلى الله عليه وسلم -يَقُولُ: { إِذَا رَأَيْتُمُوهُ فَصُومُوا, وَإِذَا رَأَيْتُمُوهُ فَأَفْطِرُوا, فَإِنْ غُمَّ عَلَيْكُمْ فَاقْدُرُوا لَهُ } مُتَّفَقٌ عَلَيْهِ. وَلِمُسْلِمٍ: { فَإِنْ أُغْمِيَ عَلَيْكُمْ فَاقْدُرُوا. ثَلَاثِينَ }. وَلِلْبُخَارِيِّ: { فَأَكْمِلُوا اَلْعِدَّةَ ثَلَاثِينَ }",
    "latin": "Wa ‘an ibni ‘umara raḍiya alllahu ‘anhumā: sami‘tu rasūla alllahi — ṣallallāhu ‘alayhi wa sallam — yaqūlu: “idhā raaytumūhu faṣūmū, waidhā raaytumūhu faafṭirū, fain ghumma ‘alaykum fāqdurū lahu” muttafaqun ‘alayhi. walimuslimin: “fain aughmiya ‘alaykum fāqdurū. thalāthīna”. walilbukhāriyyi: “faakmilū al‘iddah thalāthīna”",
    "english": "Ibn 'Umar (RA) narrated, ‘I heard the Messenger of Allah (ﷺ) say, \"Start fasting after you have seen it (i.e. the new crescent) and end the fast (at the end of the month) when you see it. If it is overcast and cannot be seen, then estimate its sighting (i.e. presume that Sha‘ban lasted for thirty days).\" Agreed upon. Muslim narrated, \"If it is too overcast to be seen then presume that it (Sha'ban) lasted for thirty days.\"In another narration by al-Bukhari, \"wait, until thirty days of it (Sha’ban) have passed.\"",
    "narrator": "Ibn 'Umar (RA)",
    "source": "Bulugh al-Maram #760",
    "grade": "Muttafaqun 'Alayh (Sahih)",
    "isValid": true,
    "meaning": "Fasting begins upon sighting the new moon of Ramadan and ends upon sighting the new moon of Shawwal; if clouds obscure it, estimate thirty days.",
    "lessons": [
      "Base the start and end of Ramadan on lunar sighting, not guesswork.",
      "Complete Sha‘ban as thirty days when the crescent cannot be seen.",
      "Keep the Muslim community united in its sacred calendar."
    ]
  },
  {
    "number": 4,
    "totalCount": 30,
    "idInBook": 761,
    "title": "Complete Sha‘ban as Thirty Days",
    "collectionPart": "Bulugh al-Maram · Fasting (#761)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَلَهُ فِي حَدِيثِ أَبِي هُرَيْرَةَ - رضى الله عنه - { فَأَكْمِلُوا عِدَّةَ شَعْبَانَ ثَلَاثِينَ }",
    "latin": "Walahu fī ḥadīthi abī hurayrah — raḍiyallāhu ‘anhu — “faakmilū ‘iddah sha‘bāna thalāthīna”",
    "english": "Al-Bukhari reported on the authority of Abu Hurairah, “Complete the days of Sha’ban as thirty days.”",
    "narrator": "Companion (RA)",
    "source": "Bulugh al-Maram #761",
    "grade": "Sahih (Authentic)",
    "isValid": true,
    "meaning": "When visibility is blocked by clouds, the Prophet ﷺ instructed believers to complete Sha‘ban as thirty full days before starting Ramadan.",
    "lessons": [
      "Islam provides clear, simple solutions for every uncertain situation.",
      "Clarity in worship prevents disputes among believers.",
      "Patience until the confirmed first day brings peace of mind."
    ]
  },
  {
    "number": 5,
    "totalCount": 30,
    "idInBook": 762,
    "title": "Witnessing the Crescent of Ramadan",
    "collectionPart": "Bulugh al-Maram · Fasting (#762)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنِ اِبْنِ عُمَرَ رَضِيَ اَللَّهُ عَنْهُمَا قَالَ: { تَرَاءَى اَلنَّاسُ اَلْهِلَالَ, فَأَخْبَرْتُ رَسُولَ اَللَّهِ - صلى الله عليه وسلم -أَنِّي رَأَيْتُهُ, فَصَامَ, وَأَمَرَ اَلنَّاسَ بِصِيَامِهِ } رَوَاهُ أَبُو دَاوُدَ, وَصَحَّحَهُ اِبْنُ حِبَّانَ, وَالْحَاكِمُ",
    "latin": "Wa ‘an ibni ‘umara raḍiya Allāhu ‘anhumā qāla: “tarā’ā alnnāsu al-hilāla, faakhbartu rasūlallāhi — ṣallallāhu ‘alayhi wa sallam — annī raaytuhu, faṣāma, waamara alnnāsa biṣiyāmihi” rawāhu abū dāwuda, wa ṣaḥḥaḥahu ibnu ḥibbāna, wal-ḥākimu",
    "english": "Ibn ’Umar (RA) narrated, ‘The people were trying to sight the new moon (of Ramadan.) and when I reported to the Messenger of Allah (ﷺ) that I had seen it, he fasted and commanded people to fast.’ Related by Abu Dawud, and Al-Hakim and Ibn Hibban graded it as Sahih.",
    "narrator": "Ibn ’Umar (RA)",
    "source": "Related by Abu Dawud, and Al-Hakim and Ibn Hibban graded it as Sahih · Bulugh al-Maram #762",
    "grade": "Sahih (Authentic)",
    "isValid": true,
    "meaning": "Ibn ‘Umar (RA) informed the Prophet ﷺ that he sighted the new crescent of Ramadan; the Prophet ﷺ fasted and commanded the people to fast.",
    "lessons": [
      "Sincere testimony of a trustworthy Muslim establishes the start of Ramadan.",
      "Promptly convey verified announcements to the wider community.",
      "Respond swiftly to the call to begin obligatory worship."
    ]
  },
  {
    "number": 6,
    "totalCount": 30,
    "idInBook": 764,
    "title": "Intention (Niyyah) Before Fajr",
    "collectionPart": "Bulugh al-Maram · Fasting (#764)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ حَفْصَةَ أُمِّ اَلْمُؤْمِنِينَ رَضِيَ اَللَّهُ عَنْهَا, عَنِ اَلنَّبِيِّ - صلى الله عليه وسلم -قَالَ: { مَنْ لَمْ يُبَيِّتِ اَلصِّيَامَ قَبْلَ اَلْفَجْرِ فَلَا صِيَامَ لَهُ } رَوَاهُ اَلْخَمْسَةُ, وَمَالَ النَّسَائِيُّ وَاَلتِّرْمِذِيُّ إِلَى تَرْجِيحِ وَقْفِهِ, وَصَحَّحَهُ مَرْفُوعًا اِبْنُ خُزَيْمَةَ وَابْنُ حِبَّانَ. وَلِلدَّارَقُطْنِيِّ: { لَا صِيَامَ لِمَنْ لَمْ يَفْرِضْهُ مِنَ اَللَّيْلِ }",
    "latin": "Wa ‘an ḥafṣah aummi almu’minīna raḍiya alllahu ‘anhā, ‘ani an-nabiyyi — ṣallallāhu ‘alayhi wa sallam — qāla: “man lam yubayyiti alṣṣiyāma qabla alfajri falā ṣiyāma lahu” rawāhu al-khamsah, wamāla an-nasā’iyyu wālttirmidhiyyu ilā tarjīḥi waqfihi, wa ṣaḥḥaḥahu marfuw‘anā ibnu khuzaymah wa ibnu ḥibbāna. walilddāraquṭniyyi: “lā ṣiyāma liman lam yafriḍhu mina alllayli”",
    "english": "“Whoever does not form his intention to fast before to fajr, his fasting will not be accepted.” Related by the five Imams, but At-Tirmidhi and An-Nasa’i consider it to be related by Hafsah and not connected to the Prophet (ﷺ). Imam Ad-Daraqutni transmitted, \"No fasting is accepted for one who does not form the intention (to fast) the night before.”",
    "narrator": "The mother of the believers, Hafsah (RA)",
    "source": "Bulugh al-Maram #764",
    "grade": "Sahih (Authentic)",
    "isValid": true,
    "meaning": "For obligatory Ramadan fasts, the intention to fast must be firmly established in the heart during the night before Fajr begins.",
    "lessons": [
      "Every obligatory fast requires a prior intention before dawn.",
      "Intention lives in the heart—no need for spoken formulas.",
      "Renew awareness each night that tomorrow’s fast is solely for Allah."
    ]
  },
  {
    "number": 7,
    "totalCount": 30,
    "idInBook": 765,
    "title": "Flexibility of Voluntary Fasts",
    "collectionPart": "Bulugh al-Maram · Fasting (#765)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ عَائِشَةَ رَضِيَ اَللَّهُ عَنْهَا قَالَتْ: { دَخَلَ عَلَيَّ اَلنَّبِيُّ - صلى الله عليه وسلم -ذَاتَ يَوْمٍ. فَقَالَ: \" هَلْ عِنْدَكُمْ شَيْءٌ? \" قُلْنَا: لَا. قَالَ: \" فَإِنِّي إِذًا صَائِمٌ \" ثُمَّ أَتَانَا يَوْمًا آخَرَ, فَقُلْنَا: أُهْدِيَ لَنَا حَيْسٌ, فَقَالَ: \" أَرِينِيهِ, فَلَقَدْ أَصْبَحْتُ صَائِمًا \" فَأَكَلَ } رَوَاهُ مُسْلِمٌ",
    "latin": "Wa ‘an ‘ā’ishah raḍiya Allāhu ‘anhā qālat: “dakhala ‘alayya alnnabiyyu — ṣallallāhu ‘alayhi wa sallam — dhāta yawmin. faqāla: \" hal ‘indakum shay’un? \" qulnā: lā. qāla: \" fainnī idhan ṣā’imun \" thumma atānā yawman ākhara, faqulnā: auhdiya lan ḥaysun, faqāla: \" arīnīhi, falaqad aṣbaḥtu ṣā’iman \" faakala” rawāhu muslimun",
    "english": "'A’isha (RA) narrated, ‘One day the Messenger of Allah (ﷺ) entered my house and said, “ls there anything here (to eat)?\" I said, ‘NO,’ He said, “I shall then be fasting (today).\" Then he came to us another day and we said to him, 'Someone has offered us some hais as a gift.’ He then said, \"Show it to me. I had been fasting since this morning, “and he ate from it ( as it was a voluntary fast and not during the obligatory fasting of Ramadan). Related by Muslim.",
    "narrator": "'A’isha (RA)",
    "source": "Related by Muslim · Bulugh al-Maram #765",
    "grade": "Sahih (Authentic)",
    "isValid": true,
    "meaning": "Unlike Ramadan’s obligatory fast, a person may form the intention for a voluntary fast in the morning if they have not yet eaten or broken it.",
    "lessons": [
      "Allah made voluntary worship flexible and merciful.",
      "Turn mornings without food into rewarded voluntary fasts.",
      "Understand the legal distinction between Fard and Nafl fasts."
    ]
  },
  {
    "number": 8,
    "totalCount": 30,
    "idInBook": 766,
    "title": "Hastening to Break the Fast (Iftar)",
    "collectionPart": "Bulugh al-Maram · Fasting (#766)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ سَهْلِ بْنِ سَعْدٍ رَضِيَ اَللَّهُ عَنْهُمَا, أَنَّ رَسُولَ اَللَّهِ - صلى الله عليه وسلم -قَالَ: { لَا يَزَالُ اَلنَّاسُ بِخَيْرٍ مَا عَجَّلُوا اَلْفِطْرَ } مُتَّفَقٌ عَلَيْهِ",
    "latin": "Wa ‘an sahli bni sa‘din raḍiya Allāhu ‘anhumā, anna rasūlallāhi — ṣallallāhu ‘alayhi wa sallam — qāla: “lā yazālu alnnāsu bikhayrin mā ‘ajjalū alfiṭra” muttafaqun ‘alayhi",
    "english": "\"People will always be fine (on the right path, or following the Sunnah) as long as they hasten to break their fast (in Ramadan).\" Agreed upon..\"",
    "narrator": "Sahl bin Sa'd (RA)",
    "source": "Agreed upon · Bulugh al-Maram #766",
    "grade": "Muttafaqun 'Alayh (Sahih)",
    "isValid": true,
    "meaning": "The Muslim Ummah remains upon goodness and prophetic Sunnah so long as they hasten to break their fast once sunset is certain.",
    "lessons": [
      "Break your fast promptly at Maghrib without unnecessary delay.",
      "Following the Sunnah in small acts preserves goodness in the community.",
      "Avoid harshness that contradicts Prophetic ease and mercy."
    ]
  },
  {
    "number": 9,
    "totalCount": 30,
    "idInBook": 768,
    "title": "The Blessing (Barakah) of Suhoor",
    "collectionPart": "Bulugh al-Maram · Fasting (#768)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ أَنَسِ بْنِ مَالِكٍ - رضى الله عنه - قَالَ: قَالَ رَسُولُ اَللَّهِ - صلى الله عليه وسلم -{ تَسَحَّرُوا فَإِنَّ فِي اَلسَّحُورِ بَرَكَةً } مُتَّفَقٌ عَلَيْهِ",
    "latin": "Wa ‘an anasi bni mālikin — raḍiyallāhu ‘anhu — qāla: qāla rasūlullāhi — ṣallallāhu ‘alayhi wa sallam — “tasaḥḥarū fa-inna fī as-saḥūri barakatan” muttafaqun ‘alayhi",
    "english": "“Eat the suhur (pre-dawn meal), for there are blessings in this meal.” Agreed upon.",
    "narrator": "Anas (RA)",
    "source": "Agreed upon · Bulugh al-Maram #768",
    "grade": "Muttafaqun 'Alayh (Sahih)",
    "isValid": true,
    "meaning": "The Prophet ﷺ urged believers to take the pre-dawn meal (Suhoor), affirming that it carries immense physical and spiritual blessing.",
    "lessons": [
      "Do not skip Suhoor even if only with water and dates.",
      "Suhoor strengthens your body for daytime worship and lectures.",
      "Wake early to combine Suhoor with Istighfar and Du‘a before Fajr."
    ]
  },
  {
    "number": 10,
    "totalCount": 30,
    "idInBook": 770,
    "title": "Prohibition of Continuous Fasting (Wisal)",
    "collectionPart": "Bulugh al-Maram · Fasting (#770)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ أَبِي هُرَيْرَةَ - رضى الله عنه - قَالَ: { نَهَى رَسُولُ اَللَّهِ - صلى الله عليه وسلم -عَنِ اَلْوِصَالِ, فَقَالَ رَجُلٌ مِنَ اَلْمُسْلِمِينَ: فَإِنَّكَ يَا رَسُولَ اَللَّهِ تُوَاصِلُ? قَالَ: \" وَأَيُّكُمْ مِثْلِي? إِنِّي أَبِيتُ يُطْعِمُنِي رَبِّي وَيَسْقِينِي \". فَلَمَّا أَبَوْا أَنْ يَنْتَهُوا عَنِ اَلْوِصَالِ وَاصَلَ بِهِمْ يَوْمًا, ثُمَّ يَوْمًا, ثُمَّ رَأَوُا اَلْهِلَالَ, فَقَالَ: \" لَوْ تَأَخَّرَ اَلْهِلَالُ لَزِدْتُكُمْ \" كَالْمُنَكِّلِ لَهُمْ حِينَ أَبَوْا أَنْ يَنْتَهُوا } مُتَّفَقٌ عَلَيْهِ",
    "latin": "Wa ‘an abī hurayrah — raḍiyallāhu ‘anhu — qāla: “nahā rasūlullāhi — ṣallallāhu ‘alayhi wa sallam -‘ani alwiṣāli, faqāla rajulun mina almuslimīna: fainnaka yā rasūlallāhi tuwāṣilu? qāla: \" waayyukum mithlī? innī abītu yuṭ‘imunī rabbī wayasqīnī \". falammā abawā an yantahū ‘ani alwiṣāli wāṣala bihim yawman, thumma yawman, thumma raawuā al-hilāla, faqāla: \" law taakhkhara alhilālu lazidtukum \" kālmunakkili lahum ḥīna abawā an yantahū” muttafaqun ‘alayhi",
    "english": "Abu Hurairah (RA) narrated, The Messenger of Allah (ﷺ) forbade us from practicing wisal in fasting (i.e. fasting continuously without breaking one’s fast in the evening or eating before the following dawn). So a man said to him, ‘But you practice wisal O Messenger of Allah!’ The Prophet Allah (ﷺ) replied, “Which one of you is like me? I am given food and drink during my sleep by Allah.\" So when people refused to stop wisal, the Prophet fasted day and night continuously along with them for a day and then another day and then they saw the crescent (of the new month of Shawwal). The Prophet said to them, \"If the crescent had not appeared, I would have made you fast for a longer period.\" That was a punishment for them because they refused to stop (practicing Wisal). Agreed upon.",
    "narrator": "Abu Hurairah (RA)",
    "source": "Agreed upon · Bulugh al-Maram #770",
    "grade": "Muttafaqun 'Alayh (Sahih)",
    "isValid": true,
    "meaning": "The Prophet ﷺ forbade Wisal—joining two or more consecutive days of fasting without eating or drinking at sunset and dawn.",
    "lessons": [
      "Break your fast every evening rather than pushing past sunset.",
      "Follow the Prophet’s Sunnah in moderation rather than extreme strain.",
      "Take care of your body while striving in worship."
    ]
  },
  {
    "number": 11,
    "totalCount": 30,
    "idInBook": 771,
    "title": "Guarding Speech and Character While Fasting",
    "collectionPart": "Bulugh al-Maram · Fasting (#771)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْهُ قَالَ: قَالَ رَسُولُ اَللَّهِ - صلى الله عليه وسلم -{ مَنْ لَمْ يَدَعْ قَوْلَ اَلزُّورِ وَالْعَمَلَ بِهِ, وَالْجَهْلَ, فَلَيْسَ لِلَّهِ حَاجَةٌ فِي أَنْ يَدَعَ طَعَامَهُ وَشَرَابَهُ } رَوَاهُ اَلْبُخَارِيُّ, وَأَبُو دَاوُدَ وَاللَّفْظُ لَهُ",
    "latin": "Wa‘anhu qāla: qāla rasūlullāhi — ṣallallāhu ‘alayhi wa sallam — “man lam yada‘ qawla alzzūri wal-‘amala bihi, wal-jahla, falaysa lillahi ḥājatun fī an yada‘a ṭa‘āmahu washarābahu” rawāhu albukhāriyyu, waabū dāwuda wal-llafẓu lahu",
    "english": "“Whoever does not give up forged speech and evil actions and does not abandon foolishness, Allah is not in need of his leaving food and drink (i.e. Allah will not accept his FASTING).” Related by Al-Bukhari and Abu Dawud, and the wording is from the latter.",
    "narrator": "Abu Hurairah (RA)",
    "source": "Related by Al-Bukhari and Abu Dawud, and the wording is from the latter · Bulugh al-Maram #771",
    "grade": "Sahih (Authentic)",
    "isValid": true,
    "meaning": "Whoever does not abandon false speech, deceit, and ignorant behavior gains nothing spiritually from merely abstaining from food and drink.",
    "lessons": [
      "Fasting is a discipline for the tongue, eyes, and character—not just the stomach.",
      "Avoid gossip, arguments, lying, and harsh language in Ramadan.",
      "Pair hunger with gentleness, honesty, and self-restraint."
    ]
  },
  {
    "number": 12,
    "totalCount": 30,
    "idInBook": 772,
    "title": "Mercy and Self-Control in Married Life",
    "collectionPart": "Bulugh al-Maram · Fasting (#772)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ عَائِشَةَ رَضِيَ اَللَّهُ عَنْهَا قَالَتْ: { كَانَ رَسُولُ اَللَّهِ - صلى الله عليه وسلم -يُقَبِّلُ وَهُوَ صَائِمٌ, وَيُبَاشِرُ وَهُوَ صَائِمٌ, وَلَكِنَّهُ أَمْلَكُكُمْ لِإِرْبِهِ } مُتَّفَقٌ عَلَيْهِ, وَاللَّفْظُ لِمُسْلِمٍ. وَزَادَ فِي رِوَايَةٍ: { فِي رَمَضَانَ }",
    "latin": "Wa ‘an ‘ā’ishah raḍiya alllahu ‘anhā qālat: “kāna rasūlu alllahi — ṣallallāhu ‘alayhi wa sallam — yuqabbilu wahuwa ṣā’imun, wayubāshiru wahuwa ṣā’imun, walakinnahu amlakukum liirbihi” muttafaqun ‘alayhi, wal-llafẓu limuslimin. wazāda fī riwāyatin: “fī ramaḍāna”",
    "english": "'A’isha (RA) narrated that The Messenger of Allah (ﷺ) would kiss and embrace (his wives) while fasting, for he had the most control of all of you over his desires.’ Agreed upon and the wording is from Muslim, who added in a narration, ‘In Ramadan.",
    "narrator": "'A’isha (RA)",
    "source": "Agreed upon and the wording is from Muslim, who added in a narration, ‘In Ramadan · Bulugh al-Maram #772",
    "grade": "Muttafaqun 'Alayh (Sahih)",
    "isValid": true,
    "meaning": "‘A’ishah (RA) noted that the Prophet ﷺ showed affection to his wives while fasting, possessing complete mastery over his desires.",
    "lessons": [
      "Prophetic worship balances devotion with warm, respectful family life.",
      "Self-control (taqwa) is the true strength required during fasting.",
      "Those who fear slipping should keep prudent boundaries during the day."
    ]
  },
  {
    "number": 13,
    "totalCount": 30,
    "idInBook": 773,
    "title": "Cupping (Hijama) While Fasting",
    "collectionPart": "Bulugh al-Maram · Fasting (#773)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنِ اِبْنِ عَبَّاسٍ رَضِيَ اَللَّهُ عَنْهُمَا; { أَنَّ اَلنَّبِيَّ - صلى الله عليه وسلم -اِحْتَجَمَ وَهُوَ مُحْرِمٌ, وَاحْتَجَمَ وَهُوَ صَائِمٌ } رَوَاهُ اَلْبُخَارِيُّ",
    "latin": "Wa ‘an ibni ‘abbāsin raḍiya Allāhu ‘anhumā; “anna alnnabiyya — ṣallallāhu ‘alayhi wa sallam -āḥtajama wahuwa muḥrimun, wāḥtajama wahuwa ṣā’imun” rawāhu albukhāriyyu",
    "english": "Ibn 'Abbas (RA) narrated that The Messenger of Allah (ﷺ) had himself cupped while he was in a state of Ihram, and had himself cupped while he was fasting.’’ Related by Al-Bukhari.",
    "narrator": "Ibn 'Abbas (RA)",
    "source": "Related by Al-Bukhari · Bulugh al-Maram #773",
    "grade": "Sahih (Authentic)",
    "isValid": true,
    "meaning": "Ibn ‘Abbas (RA) reported that the Prophet ﷺ had cupping performed while fasting, indicating the permissibility where it does not weaken the fast.",
    "lessons": [
      "Understand authentic Fiqh nuances with calm scholarship.",
      "Avoid weakening yourself unnecessarily while fasting on hot days.",
      "Seek knowledgeable scholars on medical procedures during Ramadan."
    ]
  },
  {
    "number": 14,
    "totalCount": 30,
    "idInBook": 777,
    "title": "Eating or Drinking Out of Forgetfulness",
    "collectionPart": "Bulugh al-Maram · Fasting (#777)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ أَبِي هُرَيْرَةَ - رضى الله عنه - قَالَ: قَالَ رَسُولُ اَللَّهِ - صلى الله عليه وسلم -{ مَنْ نَسِيَ وَهُوَ صَائِمٌ, فَأَكَلَ أَوْ شَرِبَ, فَلْيُتِمَّ صَوْمَهُ, فَإِنَّمَا أَطْعَمَهُ اَللَّهُ وَسَقَاهُ } مُتَّفَقٌ عَلَيْهِ",
    "latin": "Wa ‘an abī hurayrah — raḍiyallāhu ‘anhu — qāla: qāla rasūlullāhi — ṣallallāhu ‘alayhi wa sallam — “man nasiya wahuwa ṣā’imun, faakala aw shariba, falyutimma ṣawmahu, fainnamā aṭ‘amahu Allāhu wasaqāhu” muttafaqun ‘alayhi",
    "english": "‘Whoever forgets that he is fasting, and eats or drinks is to complete his fast, as it was Allah who fed him and gave him something to drink.\" Agreed upon.",
    "narrator": "Abu Hurairah (RA)",
    "source": "Agreed upon · Bulugh al-Maram #777",
    "grade": "Muttafaqun 'Alayh (Sahih)",
    "isValid": true,
    "meaning": "Anyone who forgets they are fasting and eats or drinks should simply resume and complete the fast—it is provision directly from Allah.",
    "lessons": [
      "A forgetful mistake does not invalidate your fast or require Qada.",
      "Stop as soon as you remember and continue fasting with gratitude.",
      "Allah’s mercy excuses genuine human forgetfulness."
    ]
  },
  {
    "number": 15,
    "totalCount": 30,
    "idInBook": 778,
    "title": "No Penalty for Genuine Forgetfulness",
    "collectionPart": "Bulugh al-Maram · Fasting (#778)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَلِلْحَاكِمِ: { مَنْ أَفْطَرَ فِي رَمَضَانَ نَاسِيًا فَلَا قَضَاءَ عَلَيْهِ وَلَا كَفَّارَةَ } وَهُوَ صَحِيحٌ",
    "latin": "Walilḥākimi: “man afṭara fī ramaḍāna nāsiyan falā qaḍā’a ‘alayhi walā kaffārah” wahuwa ṣaḥīḥun",
    "english": "Al-Hakim transmitted on the authority of Abu Hurairah, “Whoever breaks his fast during Ramadan due to forgetfulness is not to make up for the day later or perform an expiation.” It is a sound hadith.",
    "narrator": "Companion (RA)",
    "source": "Bulugh al-Maram #778",
    "grade": "Hasan (Good / Valid)",
    "isValid": true,
    "meaning": "Confirming the same mercy, whoever breaks their fast in Ramadan unintentionally through forgetfulness owes neither a make-up day nor expiation.",
    "lessons": [
      "Do not let unnecessary guilt spoil a valid fast.",
      "Teach fellow students this reassuring Prophetic ruling.",
      "Thank Allah for a religion built on mercy and ease."
    ]
  },
  {
    "number": 16,
    "totalCount": 30,
    "idInBook": 779,
    "title": "Involuntary vs. Intentional Vomiting",
    "collectionPart": "Bulugh al-Maram · Fasting (#779)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ أَبِي هُرَيْرَةَ قَالَ: قَالَ رَسُولُ اَللَّهِ - صلى الله عليه وسلم -{ مَنْ ذَرَعَهُ اَلْقَيْءُ فَلَا قَضَاءَ عَلَيْهِ, وَمَنْ اسْتَقَاءَ فَعَلَيْهِ اَلْقَضَاءُ } رَوَاهُ اَلْخَمْسَةُ. وَأَعَلَّهُ أَحْمَدُ. وَقَوَّاهُ اَلدَّارَقُطْنِيُّ",
    "latin": "Wa ‘an abī hurayrah qāla: qāla rasūlu alllahi — ṣallallāhu ‘alayhi wa sallam — “man dhara‘ahu alqay’u falā qaḍā’a ‘alayhi, waman astaqā’a fa‘alayhi alqaḍā’u” rawāhu al-khamsah. waa‘allahu aḥmadu. waqawwāhu alddāraquṭniyyu",
    "english": "“Whoever is overcome and vomits is not to make up for the day, but whoever vomits intentionally must make up the day.” Related by the five Imams.",
    "narrator": "Abu Hurairah (RA)",
    "source": "Related by the five Imams · Bulugh al-Maram #779",
    "grade": "Sahih (Authentic)",
    "isValid": true,
    "meaning": "Whoever is overcome by involuntary vomiting completes their fast without making it up, whereas deliberate vomiting breaks the fast and requires Qada.",
    "lessons": [
      "Illness and events beyond your control do not ruin your fast.",
      "Preserve your fast from any deliberate act that breaks it.",
      "Respect the clear fairness between accidental and intentional acts."
    ]
  },
  {
    "number": 17,
    "totalCount": 30,
    "idInBook": 780,
    "title": "The Ease of Not Fasting While Traveling",
    "collectionPart": "Bulugh al-Maram · Fasting (#780)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ جَابِرِ بْنِ عَبْدِ اَللَّهِ رَضِيَ اَللَّهُ عَنْهُمَا; { أَنَّ رَسُولَ اَللَّهِ - صلى الله عليه وسلم -خَرَجَ عَامَ اَلْفَتْحِ إِلَى مَكَّةَ فِي رَمَضَانَ, فَصَامَ حَتَّى بَلَغَ كُرَاعَ الْغَمِيمِ, فَصَامَ اَلنَّاسُ, ثُمَّ دَعَا بِقَدَحٍ مِنْ مَاءٍ فَرَفَعَهُ, حَتَّى نَظَرَ اَلنَّاسُ إِلَيْهِ, ثُمَّ شَرِبَ, فَقِيلَ لَهُ بَعْدَ ذَلِكَ: إِنَّ بَعْضَ اَلنَّاسِ قَدْ صَامَ. قَالَ: \"أُولَئِكَ اَلْعُصَاةُ, أُولَئِكَ اَلْعُصَاةُ\" }",
    "latin": "Wa ‘an jābiri bni ‘abdi Allāhi raḍiya Allāhu ‘anhumā; “anna rasūlallāhi — ṣallallāhu ‘alayhi wa sallam — kharaja ‘āma alfatḥi ilā makkah fī ramaḍāna, faṣāma ḥattā balagha kurā‘a al-ghamīmi, faṣāma alnnāsu, thumma da‘ā biqadaḥin min mā’in farafa‘ahu, ḥattā naẓara alnnāsu ilayhi, thumma shariba, faqīla lahu ba‘da dhalika: inna ba‘ḍa an-nāsi qad ṣāma. qāla: \"aūla’ika al‘uṣāh, aūla’ika al‘uṣāh\"”",
    "english": "Jabir (RA) narrated, ‘The Messenger of Allah (ﷺ) left for Makkah during the year of the conquest (of Makkah) in Ramadan and he and the people with him fasted until he reached the valley of Kura Al-Ghamim. He then called for a cup of water, which he elevated so that the people could see it, and then he drank. After-wards, he was told that some people had continued to fast, and he then said, \"Those are the disobedient ones! Those are the disobedient ones!”",
    "narrator": "Jabir (RA)",
    "source": "Bulugh al-Maram #780",
    "grade": "Sahih (Authentic)",
    "isValid": true,
    "meaning": "During a difficult journey in Ramadan, the Prophet ﷺ drank water openly so the companions would follow Allah’s concession instead of harming themselves.",
    "lessons": [
      "Accepting Allah’s concessions (rukhsah) is part of obedience.",
      "Do not boast of hardship when Islam grants ease to the traveler.",
      "Balance courage with wisdom during travel and strain."
    ]
  },
  {
    "number": 18,
    "totalCount": 30,
    "idInBook": 781,
    "title": "Leading by Example in Mercy",
    "collectionPart": "Bulugh al-Maram · Fasting (#781)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَفِي لَفْظٍ: { فَقِيلَ لَهُ: إِنَّ اَلنَّاسَ قَدْ شَقَّ عَلَيْهِمُ اَلصِّيَامُ, وَإِنَّمَا يَنْظُرُونَ فِيمَا فَعَلْتَ، فَدَعَا بِقَدَحٍ مِنْ مَاءٍ بَعْدَ اَلْعَصْرِ، فَشَرِبَ } رَوَاهُ مُسْلِمٌ",
    "latin": "Wafī lafẓin: “faqīla lahu: inna alnnāsa qad shaqqa ‘alayhimu alṣṣiyāmu, wainnamā yanẓurūna fīmā fa‘alta, fada‘ā biqadaḥin min mā’in ba‘da al‘aṣri, fashariba” rawāhu muslimun",
    "english": "In another narration, ‘He was told that people are finding it difficult to fast (during the journey) and they are waiting to see what the Prophet (ﷺ) will do. So he called for a cup of water after the Asr (afternoon) prayer and drank it.’ Related by Muslim.",
    "narrator": "Companion (RA)",
    "source": "Related by Muslim · Bulugh al-Maram #781",
    "grade": "Hasan (Good / Valid)",
    "isValid": true,
    "meaning": "When told people were struggling to fast during travel, the Prophet ﷺ called for water after ‘Asr and drank openly to relieve their burden.",
    "lessons": [
      "Good leaders make righteous ease visible to those around them.",
      "Allah loves when His concessions are gratefully accepted.",
      "Prioritize health and safety when travel turns strenuous."
    ]
  },
  {
    "number": 19,
    "totalCount": 30,
    "idInBook": 782,
    "title": "Choice to Fast or Break During Travel",
    "collectionPart": "Bulugh al-Maram · Fasting (#782)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ حَمْزَةَ بْنِ عَمْرٍو الْأَسْلَمِيِّ رِضَى اَللَّهُ عَنْهُ; أَنَّهُ قَالَ: { يَا رَسُولَ اَللَّهِ! أَجِدُ بِي قُوَّةً عَلَى اَلصِّيَامِ فِي اَلسَّفَرِ, فَهَلْ عَلَيَّ جُنَاحٌ? فَقَالَ رَسُولُ اَللَّهِ - صلى الله عليه وسلم - \" هِيَ رُخْصَةٌ مِنَ اَللَّهِ, فَمَنْ أَخَذَ بِهَا فَحَسَنٌ, وَمَنْ أَحَبَّ أَنْ يَصُومَ فَلَا جُنَاحَ عَلَيْهِ \" } رَوَاهُ مُسْلِمٌ",
    "latin": "Wa ‘an ḥamzah bni ‘amrinw al-aslamiyyi riḍā Allāhu ‘anhu; annahu qāla: “yā rasūlallāhi! ajidu bī qūwatan ‘alā alṣṣiyāmi fī alssafari, fahal ‘alayya junāḥun? faqāla rasūlullāhi — ṣallallāhu ‘alayhi wa sallam — \" hiya rukhṣatun mina Allāhi, faman akhadha bihā faḥasanun, waman aḥabba an yaṣūma falā junāḥa ‘alayhi \"” rawāhu muslimun",
    "english": "Hamzah bin ’Amro Al-Aslami (RA) narrated, ‘I said to the Messenger of Allah (ﷺ) ‘O Messenger of Allah (ﷺ)! I find within me the strength to fast while traveling. Would there be any blame upon me if I were to do so?’ The Messenger of Allah (ﷺ) said to him, \"It is a concession from Allah. Whoever takes it has done well. Whoever likes to fast, there is no blame upon him.\"Related by Muslim.",
    "narrator": "Hamzah bin ’Amro Al-Aslami (RA)",
    "source": "Related by Muslim · Bulugh al-Maram #782",
    "grade": "Sahih (Authentic)",
    "isValid": true,
    "meaning": "Asked about fasting while traveling frequently, the Prophet ﷺ told Hamzah al-Aslami (RA): whoever takes the concession does well, and whoever fasts bears no blame.",
    "lessons": [
      "Evaluate your personal strength honestly when traveling in Ramadan.",
      "Respect other Muslims who choose either valid option.",
      "Remember that ease and devotion coexist in Islamic law."
    ]
  },
  {
    "number": 20,
    "totalCount": 30,
    "idInBook": 784,
    "title": "Fidyah for the Elderly Unable to Fast",
    "collectionPart": "Bulugh al-Maram · Fasting (#784)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنِ اِبْنِ عَبَّاسٍ -رَضِيَ اَللَّهُ عَنْهُمَا- قَالَ: { رُخِّصَ لِلشَّيْخِ اَلْكَبِيرِ أَنْ يُفْطِرَ, وَيُطْعِمَ عَنْ كُلِّ يَوْمٍ مِسْكِينًا, وَلَا قَضَاءَ عَلَيْهِ } رَوَاهُ اَلدَّارَقُطْنِيُّ, وَالْحَاكِمُ, وَصَحَّحَاهُ",
    "latin": "Wa ‘an ibni ‘abbāsin -raḍiya Allāhu ‘anhumā qāla: “rukhkhiṣa lilshshaykhi alkabīri an yufṭira, wayuṭ‘ima ‘an kulli yawmin miskīnan, walā qaḍā’a ‘alayhi” rawāhu alddāraquṭniyyu, wal-ḥākimu, waṣaḥḥaḥāhu",
    "english": "Ibn ’Abbas (RA) narrated, ‘An elderly man is permitted to break his fast, but he must feed a poor person daily, and he does not have to make up for it.’ Related by Ad-Daraqutni and Al- hakim, who rendered it to be Sahih",
    "narrator": "Ibn ’Abbas (RA)",
    "source": "Related by Ad-Daraqutni and Al- hakim, who rendered it to be Sahih · Bulugh al-Maram #784",
    "grade": "Sahih (Authentic)",
    "isValid": true,
    "meaning": "Ibn ‘Abbas (RA) explained that an elderly person unable to endure fasting may break the fast and feed one needy person for each missed day without making it up.",
    "lessons": [
      "Islam relieves burdens from the elderly and chronically ill.",
      "Feeding the poor (Fidyah) preserves the blessing of Ramadan for them.",
      "Never pressure vulnerable elders to risk their health by fasting."
    ]
  },
  {
    "number": 21,
    "totalCount": 30,
    "idInBook": 785,
    "title": "Expiation (Kaffarah) for Breaking a Fast",
    "collectionPart": "Bulugh al-Maram · Fasting (#785)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ أَبِي هُرَيْرَةَ - رضى الله عنه - قَالَ: { جَاءَ رَجُلٌ إِلَى اَلنَّبِيِّ - صلى الله عليه وسلم -فَقَالَ: هَلَكْتُ يَا رَسُولَ اَللَّهِ. قَالَ: \" وَمَا أَهْلَكَكَ ? \" قَالَ: وَقَعْتُ عَلَى اِمْرَأَتِي فِي رَمَضَانَ، فَقَالَ: \" هَلْ تَجِدُ مَا تَعْتِقُ رَقَبَةً? \" قَالَ: لَا. قَالَ: \" فَهَلْ تَسْتَطِيعُ أَنْ تَصُومَ شَهْرَيْنِ مُتَتَابِعَيْنِ? \" قَالَ: لَا. قَالَ: \" فَهَلْ تَجِدُ مَا تُطْعِمُ سِتِّينَ مِسْكِينًا? \" قَالَ: لَا, ثُمَّ جَلَسَ, فَأُتِي اَلنَّبِيُّ - صلى الله عليه وسلم -بِعَرَقٍ فِيهِ تَمْرٌ. فَقَالَ: \" تَصَدَّقْ بِهَذَا \", فَقَالَ: أَعَلَى أَفْقَرَ مِنَّا? فَمَا بَيْنَ لَابَتَيْهَا أَهْلُ بَيْتٍ أَحْوَجُ إِلَيْهِ مِنَّا, فَضَحِكَ اَلنَّبِيُّ - صلى الله عليه وسلم -حَتَّى بَدَتْ أَنْيَابُهُ، ثُمَّ قَالَ: \"اذْهَبْ فَأَطْعِمْهُ أَهْلَكَ \" } رَوَاهُ اَلسَّبْعَةُ, وَاللَّفْظُ لِمُسْلِمٍ",
    "latin": "Wa ‘an abī hurayrah — raḍiyallāhu ‘anhu — qāla: “jā’a rajulun ilā an-nabiyyi — ṣallallāhu ‘alayhi wa sallam — faqāla: halaktu yā rasūlallāhi. qāla: \" wamā ahlakaka? \" qāla: waqa‘tu ‘alā imraatī fī ramaḍāna, faqāla: \" hal tajidu mā ta‘tiqu raqabatan? \" qāla: lā. qāla: \" fahal tastaṭiy‘u an taṣūma shahrayni mutatābi‘ayni? \" qāla: lā. qāla: \" fahal tajidu mā tuṭ‘imu sittīna miskīnan? \" qāla: lā, thumma jalasa, fautī alnnabiyyu — ṣallallāhu ‘alayhi wa sallam — bi‘araqin fīhi tamrun. faqāla: \" taṣaddaq bihadhā \", faqāla: a‘alā afqara minnā? famā bayna lābatayhā ahlu baytin aḥwaju ilayhi minnā, faḍaḥika alnnabiyyu — ṣallallāhu ‘alayhi wa sallam -ḥattā badat anyābuhu, thumma qāla: \"ādhhab faaṭ‘imhu ahlaka \"” rawāhu alssab‘ah, wal-llafẓu limuslimin",
    "english": "Abu Hurairah (RA) narrated that A man came to the Messenger of Allah (ﷺ) and said, “l am ruined O Messenger of Allah (ﷺ)!\" The Messenger of Allah (ﷺ) asked him, “What has ruined you?\" The man replied, ‘I had intercourse with my wife during the day in Ramadan while fasting)’ The Prophet said to him, \"Are you able to free a slave?\" The man said, ‘No.’ The Prophet said, \"Can you fast for two consecutive months?\" He said, ‘NO.' The Prophet then asked him, \"Can you provide food for sixty poor people?\" He said, ‘No.’ Then the man sat down. A basket of dates was brought to the Prophet and he said to the man, “Give this as Sadaqah (voluntary charity)” The man said, ‘To someone who is poorer than us!’ There is no one in this city (Al-Madinah) who is in need of these dates more than us!’ The Prophet laughed until his molar teeth could be seen and said to the man, “Go and feed your family with these dates.” Related by the seven Imams and the wording is from Muslim.",
    "narrator": "Abu Hurairah (RA)",
    "source": "Related by the seven Imams and the wording is from Muslim · Bulugh al-Maram #785",
    "grade": "Sahih (Authentic)",
    "isValid": true,
    "meaning": "A man came grieving after deliberately violating his Ramadan fast. The Prophet ﷺ instructed him through the ordered expiation and gave dates to feed his needy family.",
    "lessons": [
      "Sincere repentance moves a believer to seek correction immediately.",
      "Ramadan fasts carry immense sanctity and must not be violated lightly.",
      "The Prophet ﷺ balanced firm law with deep compassion for the poor."
    ]
  },
  {
    "number": 22,
    "totalCount": 30,
    "idInBook": 786,
    "title": "Major Impurity at Fajr Does Not Ruin the Fast",
    "collectionPart": "Bulugh al-Maram · Fasting (#786)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "677 678- وَعَنْ عَائِشَةَ وَأُمِّ سَلَمَةَ رَضِيَ اَللَّهُ عَنْهُمَا { أَنَّ اَلنَّبِيَّ - صلى الله عليه وسلم -كَانَ يُصْبِحُ جُنُبًا مِنْ جِمَاعٍ, ثُمَّ يَغْتَسِلُ وَيَصُومُ } مُتَّفَقٌ عَلَيْهِ. زَادَ مُسْلِمٌ فِي حَدِيثِ أُمِّ سَلَمَةَ: لَا يَقْضِي",
    "latin": "677 678- wa ‘an ‘ā’ishah waummi salamah raḍiya alllahu ‘anhumā “anna alnnabiyya — ṣallallāhu ‘alayhi wa sallam — kāna yuṣbiḥu junuban min jimā‘in, thumma yaghtasilu wayaṣūmu” muttafaqun ‘alayhi. zāda muslimun fī ḥadīthi aummi salamah: lā yaqḍī",
    "english": "'A’isha and Umm Salamah (RA) narrated, The Messenger of Allah (ﷺ) would rise in the morning (when it is already Fajr time) while he was Junub (in a state of major ritual impurity due to intercourse) on a day in Ramadan. He would then perform Ghusl and fast. Agreed upon. In the narration of Muslim on the authority of Umm Salamah, ‘And he would not make up for it (that day).’",
    "narrator": "'A’isha and Umm Salamah (RA)",
    "source": "Bulugh al-Maram #786",
    "grade": "Muttafaqun 'Alayh (Sahih)",
    "isValid": true,
    "meaning": "The Prophet ﷺ would sometimes enter dawn (Fajr) in a state of major impurity from his spouse, then perform Ghusl and complete a fully valid fast.",
    "lessons": [
      "Perform Ghusl promptly to catch Fajr prayer without delaying.",
      "A fast remains valid even if Ghusl is completed just after dawn.",
      "Learn everyday rulings accurately so worship stays free of anxiety."
    ]
  },
  {
    "number": 23,
    "totalCount": 30,
    "idInBook": 787,
    "title": "Making Up Fasts for a Deceased Relative",
    "collectionPart": "Bulugh al-Maram · Fasting (#787)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ عَائِشَةَ رَضِيَ اَللَّهُ عَنْهَا; أَنَّ رَسُولَ اَللَّهِ - صلى الله عليه وسلم -قَالَ: { مَنْ مَاتَ وَعَلَيْهِ صِيَامٌ صَامَ عَنْهُ وَلِيُّهُ } مُتَّفَقٌ عَلَيْهِ",
    "latin": "Wa ‘an ‘ā’ishah raḍiya Allāhu ‘anhā; anna rasūlallāhi — ṣallallāhu ‘alayhi wa sallam — qāla: “man māta wa‘alayhi ṣiyāmun ṣāma ‘anhu waliyyuhu” muttafaqun ‘alayhi",
    "english": "\"Whoever dies while he still has some fasts to make up (of the days of Ramadan), then his heir (any of them) should fast on his behalf.” Agreed upon..\"",
    "narrator": "'A’isha (RA)",
    "source": "Agreed upon · Bulugh al-Maram #787",
    "grade": "Muttafaqun 'Alayh (Sahih)",
    "isValid": true,
    "meaning": "Whoever passes away owing obligatory Ramadan fasts, their close heir may fast those days on their behalf as an act of love and fulfillment.",
    "lessons": [
      "Honoring missed obligations of departed loved ones is noble.",
      "Make up missed Ramadan fasts promptly while you have health.",
      "Family mercy extends even beyond this worldly life."
    ]
  },
  {
    "number": 24,
    "totalCount": 30,
    "idInBook": 788,
    "title": "The Weekly Sunnah of Mondays",
    "collectionPart": "Bulugh al-Maram · Fasting (#788)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "عَنْ أَبِي قَتَادَةَ اَلْأَنْصَارِيِّ - رضى الله عنه - { أَنَّ رَسُولَ اَللَّهِ - صلى الله عليه وسلم -سُئِلَ عَنْ صَوْمِ يَوْمِ عَرَفَةَ. قَالَ: \" يُكَفِّرُ اَلسَّنَةَ اَلْمَاضِيَةَ وَالْبَاقِيَةَ \", وَسُئِلَ عَنْ صِيَامِ يَوْمِ عَاشُورَاءَ. قَالَ: \" يُكَفِّرُ اَلسَّنَةَ اَلْمَاضِيَةَ \" وَسُئِلَ عَنْ صَوْمِ يَوْمِ اَلِاثْنَيْنِ, قَالَ: \" ذَاكَ يَوْمٌ وُلِدْتُ فِيهِ, وَبُعِثْتُ فِيهِ, أَوْ أُنْزِلَ عَلَيَّ فِيهِ \" } رَوَاهُ مُسْلِمٌ",
    "latin": "‘an abī qatādah alanṣāriyyi — raḍiyallāhu ‘anhu — “anna rasūlallāhi — ṣallallāhu ‘alayhi wa sallam — su’ila ‘an ṣawmi yawmi ‘arafah. qāla: \" yukaffiru alssanah almāḍiyah wal-bāqiyah \", wasu’ila ‘an ṣiyāmi yawmi ‘āshūrā’a. qāla: \" yukaffiru alssanah almāḍiyah \" wasu’ila ‘an ṣawmi yawmi aliāthnayni, qāla: \" dhāka yawmun wulidtu fīhi, wabu‘ithtu fīhi, aw aunzila ‘alayya fīhi \"” rawāhu muslimun",
    "english": "Abu Qatadah Al-Ansari (RA) narrated, ‘The Messenger of Allah (ﷺ) was asked about fasting on the day of Arafah (the 9th of the month of Dhul Hijjah). He replied, \"Fasting on the day of Arafah is an expiation for the preceding year and the following year.” He was also asked about fasting on the day of Ashura (the 10th of the month of Muharram). He replied, “Fasting on the day of Ashura is an expiation for the preceding year.” The Messenger of Allah (ﷺ) was also asked about fasting on Monday, and he replied, \"This is the day on which I was born and the day on which I was sent (with the Message of Islam) and the day on which I received revelation.\" Related by Muslim.",
    "narrator": "Abu Qatadah Al-Ansari (RA)",
    "source": "Related by Muslim · Bulugh al-Maram #788",
    "grade": "Sahih (Authentic)",
    "isValid": true,
    "meaning": "Asked why he fasted on Mondays, the Prophet ﷺ replied: “That is the day I was born, the day I was sent, and the day revelation began to descend upon me.”",
    "lessons": [
      "Keep the spirit of Ramadan alive all year by fasting Mondays.",
      "Express gratitude for the Prophet’s mission through worship.",
      "Tie weekly habits to reflection on the Qur’an and Seerah."
    ]
  },
  {
    "number": 25,
    "totalCount": 30,
    "idInBook": 789,
    "title": "Six Days of Shawwal After Ramadan",
    "collectionPart": "Bulugh al-Maram · Fasting (#789)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ أَبِي أَيُّوبَ اَلْأَنْصَارِيِّ - رضى الله عنه - أَنَّ رَسُولَ اَللَّهِ - صلى الله عليه وسلم -قَالَ: { مَنْ صَامَ رَمَضَانَ, ثُمَّ أَتْبَعَهُ سِتًّا مِنْ شَوَّالٍ كَانَ كَصِيَامِ اَلدَّهْرِ } رَوَاهُ مُسْلِمٌ",
    "latin": "Wa ‘an abī ayyūba alanṣāriyyi — raḍiyallāhu ‘anhu — anna rasūlallāhi — ṣallallāhu ‘alayhi wa sallam — qāla: “man ṣāma ramaḍāna, thumma atba‘ahu sittan min shawwālin kāna kaṣiyāmi alddahri” rawāhu muslimun",
    "english": "\"Whoever fasts during the month of Ramadan and then follows it with six days of Shawwal will be (rewarded) as if he had fasted the entire year.\" Related by Muslim..\"",
    "narrator": "Abu Aiyub Al-Ansari (RA)",
    "source": "Related by Muslim · Bulugh al-Maram #789",
    "grade": "Sahih (Authentic)",
    "isValid": true,
    "meaning": "Whoever fasts the full month of Ramadan and follows it with six days of Shawwal receives the reward of fasting the entire year.",
    "lessons": [
      "Plan six easy days in Shawwal right after Eid al-Fitr.",
      "Keep consistent worship going after Ramadan concludes.",
      "Good deeds multiplied tenfold turn 36 days into a full year of reward."
    ]
  },
  {
    "number": 26,
    "totalCount": 30,
    "idInBook": 790,
    "title": "Protection From the Fire by Fasting",
    "collectionPart": "Bulugh al-Maram · Fasting (#790)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ أَبِي سَعِيدٍ اَلْخُدْرِيِّ - رضى الله عنه - قَالَ: قَالَ رَسُولُ اَللَّهِ - صلى الله عليه وسلم -{ مَا مِنْ عَبْدٍ يَصُومُ يَوْمًا فِي سَبِيلِ اَللَّهِ إِلَّا بَاعَدَ اَللَّهُ بِذَلِكَ اَلْيَوْمِ عَنْ وَجْهِهِ اَلنَّارَ سَبْعِينَ خَرِيفًا } مُتَّفَقٌ عَلَيْهِ, وَاللَّفْظُ لِمُسْلِمٍ",
    "latin": "Wa ‘an abī sa‘īdin alkhudriyyi — raḍiyallāhu ‘anhu — qāla: qāla rasūlullāhi — ṣallallāhu ‘alayhi wa sallam — “mā min ‘abdin yaṣūmu yawman fī sabīli Allāhi illā bā‘ada Allāhu bidhalika alyawmi ‘an wajhihi alnnāra sab‘īna kharīfan” muttafaqun ‘alayhi, wal-llafẓu limuslimin",
    "english": "“No servant (of Allah) fasts on a day (merely) for the sake of Allah except that Allah pushes the Hellfire seventy years further away from his face, due to fasting on this day.” Agreed upon and the wording is from Muslim.",
    "narrator": "Abu Sa'id Al-Khudri (RA)",
    "source": "Agreed upon and the wording is from Muslim · Bulugh al-Maram #790",
    "grade": "Muttafaqun 'Alayh (Sahih)",
    "isValid": true,
    "meaning": "No servant fasts even a single day sincerely for the sake of Allah except that Allah distances his face from the Hellfire by seventy years.",
    "lessons": [
      "Sincerity (ikhlas) turns a single day of fasting into immense protection.",
      "Do not belittle any extra day fasted solely for Allah.",
      "Let the thought of eternal safety sweeten daytime hunger."
    ]
  },
  {
    "number": 27,
    "totalCount": 30,
    "idInBook": 791,
    "title": "The Prophet’s Voluntary Fasting in Sha‘ban",
    "collectionPart": "Bulugh al-Maram · Fasting (#791)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ عَائِشَةَ رَضِيَ اَللَّهُ عَنْهَا قَالَتْ: { كَانَ رَسُولُ اَللَّهِ - صلى الله عليه وسلم -يَصُومُ حَتَّى نَقُولَ لَا يُفْطِرُ, وَيُفْطِرُ حَتَّى نَقُولَ لَا يَصُومُ, وَمَا رَأَيْتُ رَسُولَ اَللَّهِ - صلى الله عليه وسلم -اِسْتَكْمَلَ صِيَامَ شَهْرٍ قَطُّ إِلَّا رَمَضَانَ, وَمَا رَأَيْتُهُ فِي شَهْرٍ أَكْثَرَ مِنْهُ صِيَامًا فِي شَعْبَانَ } مُتَّفَقٌ عَلَيْهِ، وَاللَّفْظُ لِمُسْلِمٍ",
    "latin": "Wa ‘an ‘ā’ishah raḍiya Allāhu ‘anhā qālat: “kāna rasūlullāhi — ṣallallāhu ‘alayhi wa sallam — yaṣūmu ḥattā naqūla lā yufṭiru, wayufṭiru ḥattā naqūla lā yaṣūmu, wamā raaytu rasūlallāhi — ṣallallāhu ‘alayhi wa sallam -āstakmala ṣiyāma shahrin qaṭṭu illā ramaḍāna, wamā raaytuhu fī shahrin akthara minhu ṣiyāman fī sha‘bāna” muttafaqun ‘alayhi, wal-llafẓu limuslimin",
    "english": "'A’isha (RA) narrated, ‘The Messenger of Allah (ﷺ) used to fast until one would say, he never breaks his fast (i.e. he never stops fasting), and he would abandon fasting (at other times) until one would say that he never fasts. And I never saw the Messenger of Allah (ﷺ) fast for a complete month except for the month of Ramadan, and I never saw him fast in a month more than he did in the month of Sha’ban.” Agreed upon and the wording is from Muslim.",
    "narrator": "'A’isha (RA)",
    "source": "Agreed upon and the wording is from Muslim · Bulugh al-Maram #791",
    "grade": "Muttafaqun 'Alayh (Sahih)",
    "isValid": true,
    "meaning": "‘A’ishah (RA) observed that the Prophet ﷺ never fasted a complete month except Ramadan, and fasted in Sha‘ban more than in any other month.",
    "lessons": [
      "Warm up spiritually before Ramadan by increasing good habits in Sha‘ban.",
      "Ramadan holds a uniquely complete obligatory status in the year.",
      "Consistency in devotion before Ramadan deepens its sweetness."
    ]
  },
  {
    "number": 28,
    "totalCount": 30,
    "idInBook": 792,
    "title": "Fasting the Three White Days (Ayyam al-Bid)",
    "collectionPart": "Bulugh al-Maram · Fasting (#792)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ أَبِي ذَرٍّ - رضى الله عنه - قَالَ: { أَمَرَنَا رَسُولُ اَللَّهِ - صلى الله عليه وسلم -أَنْ نَصُومَ مِنْ اَلشَّهْرِ ثَلَاثَةَ أَيَّامٍ: ثَلَاثَ عَشْرَةَ, وَأَرْبَعَ عَشْرَةَ وَخَمْسَ عَشْرَةَ } رَوَاهُ النَّسَائِيُّ, وَاَلتِّرْمِذِيُّ, وَصَحَّحَهُ اِبْنُ حِبَّانَ",
    "latin": "Wa ‘an abī dharrin — raḍiyallāhu ‘anhu — qāla: “amaran rasūlullāhi — ṣallallāhu ‘alayhi wa sallam — an naṣūma min alshshahri thalāthah ayyāmin: thalātha ‘ashrah, waarba‘a ‘ashrah wakhamsa ‘ashrah” rawāhu an-nasā’iyyu, wālttirmidhiyyu, wa ṣaḥḥaḥahu ibnu ḥibbāna",
    "english": "Abu Dharr (RA) narrated that The Messenger of Allah (ﷺ) commanded us to fast for three days of every month; that is on the days of the full moon; the 13th , 14th , and 15th (of the lunar month).’ Related by An-Nasa’i and At-Tirmidhi and rendered authentic by Ibn Hibban.",
    "narrator": "Abu Dharr (RA)",
    "source": "Related by An-Nasa’i and At-Tirmidhi and rendered authentic by Ibn Hibban · Bulugh al-Maram #792",
    "grade": "Hasan (Good / Valid)",
    "isValid": true,
    "meaning": "The Prophet ﷺ encouraged fasting the thirteenth, fourteenth, and fifteenth of each lunar month—the bright nights of the full moon.",
    "lessons": [
      "Carry Ramadan’s discipline into every month of the campus calendar.",
      "Simple monthly rhythms sustain long-term spiritual growth.",
      "Fasting three days a month equals the reward of fasting continually."
    ]
  },
  {
    "number": 29,
    "totalCount": 30,
    "idInBook": 794,
    "title": "Prohibition of Fasting on the Two Eids",
    "collectionPart": "Bulugh al-Maram · Fasting (#794)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "وَعَنْ أَبِي سَعِيدٍ اَلْخُدْرِيِّ - رضى الله عنه - { أَنَّ رَسُولَ اَللَّهِ - صلى الله عليه وسلم -نَهَى عَنْ صِيَامِ يَوْمَيْنِ: يَوْمِ اَلْفِطْرِ وَيَوْمِ اَلنَّحْرِ } مُتَّفَقٌ عَلَيْهِ",
    "latin": "Wa ‘an abī sa‘īdin alkhudriyyi — raḍiyallāhu ‘anhu — “anna rasūlallāhi — ṣallallāhu ‘alayhi wa sallam — nahā ‘an ṣiyāmi yawmayni: yawmi alfiṭri wayawmi alnnaḥri” muttafaqun ‘alayhi",
    "english": "Abu Sa'id Al-Khudri (RA) narrated. ‘The Messenger of Allah (ﷺ) has prohibited fasting on two days; the day of Fitr (breaking the fast of Ramadan) and on the day of sacrifice ('Idul Adha).’ Agreed upon.",
    "narrator": "Abu Sa'id Al-Khudri (RA)",
    "source": "Agreed upon · Bulugh al-Maram #794",
    "grade": "Muttafaqun 'Alayh (Sahih)",
    "isValid": true,
    "meaning": "The Prophet ﷺ forbade fasting on Eid al-Fitr (1 Shawwal) and Eid al-Adha (10 Dhu al-Hijjah), making them days of gratitude, joy, and celebration.",
    "lessons": [
      "Break the cycle of fasting proudly on Eid al-Fitr to celebrate Allah’s mercy.",
      "Share meals and joy with classmates, family, and the needy on Eid.",
      "Obedience includes knowing when to celebrate as well as when to fast."
    ]
  },
  {
    "number": 30,
    "totalCount": 30,
    "idInBook": 805,
    "title": "Standing in Prayer on Laylatul Qadr",
    "collectionPart": "Bulugh al-Maram · Fasting (#805)",
    "bookTitle": "BULUGH AL-MARAM · RAMADAN",
    "chapterLabel": "Book of Fasting (Kitab al-Siyam)",
    "arabic": "عَنْ أَبِي هُرَيْرَةَ - رضى الله عنه - أَنَّ رَسُولَ اَللَّهِ - صلى الله عليه وسلم -قَالَ: { مَنْ قَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا, غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ } مُتَّفَقٌ عَلَيْهِ",
    "latin": "‘an abī hurayrah — raḍiyallāhu ‘anhu — anna rasūlallāhi — ṣallallāhu ‘alayhi wa sallam — qāla: “man qāma ramaḍāna īmānan wāḥtisāban, ghufira lahu mā taqaddama min dhanbihi” muttafaqun ‘alayhi",
    "english": "“Whoever prays during the night in Ramadan out of sincere faith and seeking its reward from Allah, will have all of his previous sins forgiven.\" Agreed upon.",
    "narrator": "Abu Hurairah",
    "source": "Agreed upon · Bulugh al-Maram #805",
    "grade": "Muttafaqun 'Alayh (Sahih)",
    "isValid": true,
    "meaning": "Whoever stands in prayer during Laylatul Qadr with sincere faith and hope for Allah’s reward will have all of their previous minor sins forgiven.",
    "lessons": [
      "Search actively for Laylatul Qadr across the last ten nights of Ramadan.",
      "Pray Tarawih and Qiyamul Layl with presence of heart and hope.",
      "Combine faith (Iman) with sincere expectation of reward (Ihtisab)."
    ]
  }
];

export function getKampalaDateKeyForRamadan(date: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Kampala',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback
  }
  return date.toISOString().slice(0, 10);
}

export function getRamadanHijriInfo(date: Date = new Date()): {
  isRamadan: boolean;
  hijriDay: number;
  hijriMonth: number;
  hijriYear: number;
} {
  try {
    const fmt = new Intl.DateTimeFormat('en-TN-u-ca-islamic-umalqura', {
      timeZone: 'Africa/Kampala',
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = fmt.formatToParts(date);
    const day = Number(parts.find((p) => p.type === 'day')?.value ?? 1) || 1;
    const month = Number(parts.find((p) => p.type === 'month')?.value ?? 1) || 1;
    const yearStr = parts.find((p) => p.type === 'year')?.value ?? '1448';
    const year = Number(yearStr.replace(/[^\d]/g, '')) || 1448;
    return {isRamadan: month === 9, hijriDay: day, hijriMonth: month, hijriYear: year};
  } catch {
    return {isRamadan: false, hijriDay: 1, hijriMonth: 1, hijriYear: 1448};
  }
}

export function isRamadanMonth(date: Date = new Date()): boolean {
  return getRamadanHijriInfo(date).isRamadan;
}

export function getTodayRamadanQuranReminder(date: Date = new Date()): DailyReminder {
  const {hijriDay} = getRamadanHijriInfo(date);
  const idx = ((Math.max(1, hijriDay) - 1) % RAMADAN_QURAN_VERSES.length);
  const entry = RAMADAN_QURAN_VERSES[idx];
  return {
    id: entry.id,
    title: entry.title,
    arabicText: entry.arabicText,
    translation: entry.translation,
    source: entry.source,
    reflection: entry.reflection,
    category: 'Quran',
    date: getKampalaDateKeyForRamadan(date),
    author: entry.author,
  };
}

export function getTodayRamadanBulughHadith(date: Date = new Date()): {
  hadith: BookHadithEntry;
  dayOfRamadan: number;
  dateKey: string;
} {
  const {hijriDay} = getRamadanHijriInfo(date);
  const day = Math.max(1, hijriDay);
  const idx = (day - 1) % BULUGH_RAMADAN_VALID_HADITHS.length;
  return {
    hadith: BULUGH_RAMADAN_VALID_HADITHS[idx],
    dayOfRamadan: day,
    dateKey: getKampalaDateKeyForRamadan(date),
  };
}
