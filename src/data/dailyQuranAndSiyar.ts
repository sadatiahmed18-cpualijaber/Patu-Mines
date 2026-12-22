import {DailyReminder} from '../types/bumsa';

export interface SiyarStory {
  id: string;
  title: string;
  figure: string;
  era: string;
  arabicQuote?: string;
  story: string;
  lesson: string;
  source: string;
}

export interface DailySiyarStory extends SiyarStory {
  date: string;
}

export const DAILY_QURAN_REMINDERS: ReadonlyArray<Omit<DailyReminder, 'date'>> = [
  {
    id: 'dq-01',
    title: 'Ease After Every Hardship',
    arabicText: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    translation: 'For indeed, with hardship [will be] ease. Indeed, with hardship [will be] ease.',
    source: 'Surah Ash-Sharh (94:5–6)',
    reflection:
      'In every demanding week of lectures, labs, or exams, Allah does not merely follow hardship with ease—He places ease right alongside it. Stay patient and keep your prayers firm.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-02',
    title: 'Within Your Capacity',
    arabicText: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    translation: 'Allah does not charge a soul except [with that within] its capacity.',
    source: 'Surah Al-Baqarah (2:286)',
    reflection:
      'Whatever test stands in front of you today—academic, financial, or personal—Allah knows you have the strength to bear it and grow closer to Him through it.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-03',
    title: 'Peace of the Heart',
    arabicText: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    translation: 'Unquestionably, by the remembrance of Allah hearts are assured.',
    source: 'Surah Ar-Ra‘d (13:28)',
    reflection:
      'When anxiety builds up, pause for two minutes of quiet dhikr and Qur’an recitation. True calm enters the heart when it turns back to its Creator.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-04',
    title: 'A Way Out Through Taqwa',
    arabicText: 'وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ۝ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ',
    translation:
      'And whoever fears Allah—He will make for him a way out, and will provide for him from where he does not expect.',
    source: 'Surah At-Talaq (65:2–3)',
    reflection:
      'Hold fast to honesty in exams, integrity in friendships, and care in worship. Taqwa opens doors no worldly calculation can predict.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-05',
    title: 'Do Not Lose Heart',
    arabicText: 'وَلَا تَهِنُوا وَلَا تَحْزَنُوا وَأَنتُمُ الْأَعْلَوْنَ إِن كُنتُم مُّؤْمِنِينَ',
    translation: 'So do not weaken and do not grieve, and you will be superior if you are [true] believers.',
    source: 'Surah Aal-e-Imran (3:139)',
    reflection:
      'A difficult result or setback does not define your future. Renew your faith, revise your plan, and step forward with calm confidence in Allah.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-06',
    title: 'Prayer for Beneficial Knowledge',
    arabicText: 'وَقُل رَّبِّ زِدْنِي عِلْمًا',
    translation: 'And say, "My Lord, increase me in knowledge."',
    source: 'Surah Ta-Ha (20:114)',
    reflection:
      'Begin every lecture and study session by asking Allah for knowledge that brings benefit, humility, and service to your community.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-07',
    title: 'Help Through Patience and Salah',
    arabicText: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    translation:
      'O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient.',
    source: 'Surah Al-Baqarah (2:153)',
    reflection:
      'When your schedule feels overwhelming, do not delay your prayer to finish your work—pray on time and let Salah organize your heart and your day.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-08',
    title: 'Boundless Mercy',
    arabicText: 'لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا',
    translation: 'Do not despair of the mercy of Allah. Indeed, Allah forgives all sins.',
    source: 'Surah Az-Zumar (39:53)',
    reflection:
      'No past mistake is greater than the mercy of Allah. Turn back with sincere tawbah today and start a fresh chapter with hope.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-09',
    title: 'A Good and Blessed Life',
    arabicText: 'مَنْ عَمِلَ صَالِحًا مِّن ذَكَرٍ أَوْ أُنثَىٰ وَهُوَ مُؤْمِنٌ فَلَنُحْيِيَنَّهُ حَيَاةً طَيِّبَةً',
    translation:
      'Whoever does righteousness, whether male or female, while he is a believer—We will surely cause him to live a good life.',
    source: 'Surah An-Nahl (16:97)',
    reflection:
      'A good life is built on contentment, sincerity, and steady righteous action—not merely possessions or status.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-10',
    title: 'Gratitude Multiplies Blessings',
    arabicText: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
    translation: 'If you are grateful, I will surely increase you [in favor].',
    source: 'Surah Ibrahim (14:7)',
    reflection:
      'Thank Allah today for health, education, campus safety, and fellow believers around you. Gratitude turns ordinary days into blessings.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-11',
    title: 'Believers Are Brothers and Sisters',
    arabicText: 'إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ فَأَصْلِحُوا بَيْنَ أَخَوَيْكُمْ',
    translation: 'The believers are but brothers, so make settlement between your brothers.',
    source: 'Surah Al-Hujurat (49:10)',
    reflection:
      'Guard the unity of the Muslim community on campus. Speak gently, forgive quickly, and reconcile misunderstandings before they grow.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-12',
    title: 'Guided Along Allah’s Paths',
    arabicText: 'وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا',
    translation: 'And those who strive for Us—We will surely guide them to Our ways.',
    source: 'Surah Al-‘Ankabut (29:69)',
    reflection:
      'Every honest effort to wake up for Fajr, guard your character, and learn your deen is met by Allah opening new doors of guidance.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-13',
    title: 'Remember Allah Always',
    arabicText: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    translation: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.',
    source: 'Surah Al-Baqarah (2:152)',
    reflection:
      'Walking between lecture halls or waiting in line—fill those silent minutes with SubhanAllah, Alhamdulillah, and Astaghfirullah.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-14',
    title: 'Trust in Allah’s Decree',
    arabicText: 'قُل لَّن يُصِيبَنَا إِلَّا مَا كَتَبَ اللَّهُ لَنَا هُوَ مَوْلَانَا',
    translation: 'Say, "Never will we be struck except by what Allah has decreed for us; He is our protector."',
    source: 'Surah At-Tawbah (9:51)',
    reflection:
      'Work diligently, prepare well, and then rest peacefully knowing that nothing can reach you except what Allah has written for your good.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-15',
    title: 'Reliance After Taking Action',
    arabicText: 'فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ ۚ إِنَّ اللَّهَ يُحِبُّ الْمُتَوَكِّلِينَ',
    translation:
      'And when you have decided, then rely upon Allah. Indeed, Allah loves those who rely [upon Him].',
    source: 'Surah Aal-e-Imran (3:159)',
    reflection:
      'Seek wise counsel, make a clear decision, put in your best effort, and leave the final outcome in the hands of Allah.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-16',
    title: 'Never Alone',
    arabicText: 'وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ ۚ وَاللَّهُ بِمَا تَعْمَلُونَ بَصِيرٌ',
    translation: 'And He is with you wherever you are. And Allah, of what you do, is Seeing.',
    source: 'Surah Al-Hadid (57:4)',
    reflection:
      'Even when you study far from family, you are never alone. Consciousness of Allah brings both comfort in solitude and integrity in private.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-17',
    title: 'Guarding Time With Truth and Patience',
    arabicText: 'وَالْعَصْرِ ۝ إِنَّ الْإِنسَانَ لَفِي خُسْرٍ ۝ إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ',
    translation:
      'By time, indeed, mankind is in loss, except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience.',
    source: 'Surah Al-‘Asr (103:1–3)',
    reflection:
      'University years pass swiftly. Invest your hours in faith, good deeds, sincere friendship, and encouraging one another toward truth.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-18',
    title: 'Kindness and Mercy to Parents',
    arabicText: 'وَقُل رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    translation: 'And say, "My Lord, have mercy upon them as they brought me up [when I was] small."',
    source: 'Surah Al-Isra (17:24)',
    reflection:
      'Call or message your parents today and make sincere du‘a for them. Honoring parents is one of the greatest sources of barakah in your studies.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-19',
    title: 'Light Upon Light',
    arabicText: 'اللَّهُ نُورُ السَّمَاوَاتِ وَالْأَرْضِ',
    translation: 'Allah is the Light of the heavens and the earth.',
    source: 'Surah An-Nur (24:35)',
    reflection:
      'Guard your eyes, your speech, and your heart from what dims faith, and fill your day with the light of the Qur’an and truthful company.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-20',
    title: 'Answer Harshness With Goodness',
    arabicText: 'ادْفَعْ بِالَّتِي هِيَ أَحْسَنُ',
    translation: 'Repel [evil] by that [deed] which is better.',
    source: 'Surah Fussilat (41:34)',
    reflection:
      'Gentle character diffuses tension faster than argument. Choose dignified kindness when provoked and preserve your peace.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-21',
    title: 'Recognizing Endless Favors',
    arabicText: 'فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ',
    translation: 'So which of the favors of your Lord would you deny?',
    source: 'Surah Ar-Rahman (55:13)',
    reflection:
      'Pause before complaining and count the countless blessings sustaining you right now: breath, sight, water, knowledge, and Iman.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-22',
    title: 'Prayer Brings Ease to the Humble',
    arabicText: 'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ وَإِنَّهَا لَكَبِيرَةٌ إِلَّا عَلَى الْخَاشِعِينَ',
    translation:
      'And seek help through patience and prayer, and indeed, it is difficult except for the humbly submissive [to Allah].',
    source: 'Surah Al-Baqarah (2:45)',
    reflection:
      'Slow down in your ruku‘ and sujud today. Even one deeply focused prayer renews clarity for the rest of your day.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-23',
    title: 'Abundant Remembrance',
    arabicText: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اذْكُرُوا اللَّهَ ذِكْرًا كَثِيرًا ۝ وَسَبِّحُوهُ بُكْرَةً وَأَصِيلًا',
    translation:
      'O you who have believed, remember Allah with much remembrance, and exalt Him morning and afternoon.',
    source: 'Surah Al-Ahzab (33:41–42)',
    reflection:
      'Keep your morning and evening adhkar consistent—they are a gentle spiritual shield throughout busy campus days.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-24',
    title: 'Best in Deeds',
    arabicText: 'لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا',
    translation: 'That He may test you [as to] which of you is best in deed.',
    source: 'Surah Al-Mulk (67:2)',
    reflection:
      'Allah looks for sincerity and excellence—not just how much you do, but how truthfully and carefully you do it for His sake.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-25',
    title: 'Hope in Quiet Seasons',
    arabicText: 'مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ ۝ وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ',
    translation:
      'Your Lord has not taken leave of you, [O Muhammad], nor has He detested [you]. And your Lord is going to give you, and you will be satisfied.',
    source: 'Surah Ad-Duha (93:3, 5)',
    reflection:
      'Silent seasons are not abandonment. Keep praying and serving quietly; Allah’s timing brings a relief that truly satisfies the heart.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-26',
    title: 'Success Comes Only Through Allah',
    arabicText: 'وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ ۚ عَلَيْهِ تَوَكَّلْتُ وَإِلَيْهِ أُنِيبُ',
    translation: 'And my success is not but through Allah. Upon Him I have relied, and to Him I return.',
    source: 'Surah Hud (11:88)',
    reflection:
      'Whenever you succeed in an exam, leadership role, or project, attribute the tawfiq to Allah first—it protects the heart from arrogance.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-27',
    title: 'The Du‘a of Righteous Youth',
    arabicText: 'رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا',
    translation: 'Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.',
    source: 'Surah Al-Kahf (18:10)',
    reflection:
      'Make this short, powerful Qur’anic du‘a of the youth of the Cave whenever you face an important decision at university or home.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-28',
    title: 'Steadfastness Together',
    arabicText: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اصْبِرُوا وَصَابِرُوا وَرَابِطُوا وَاتَّقُوا اللَّهَ لَعَلَّكُمْ تُفْلِحُونَ',
    translation:
      'O you who have believed, persevere and endure and remain stationed and fear Allah that you may be successful.',
    source: 'Surah Aal-e-Imran (3:200)',
    reflection:
      'Good habits last longer when practiced in good company. Attend mosque circles and encourage one another to stay steady.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-29',
    title: 'Look to What You Send Forward',
    arabicText: 'وَلْتَنظُرْ نَفْسٌ مَّا قَدَّمَتْ لِغَدٍ',
    translation: 'And let every soul look to what it has put forth for tomorrow.',
    source: 'Surah Al-Hashr (59:18)',
    reflection:
      'Before sleeping tonight, ask yourself one simple question: what good deed did I send ahead today for my Hereafter?',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
  {
    id: 'dq-30',
    title: 'Reward Without Measure',
    arabicText: 'إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ',
    translation: 'Indeed, the patient will be given their reward without account.',
    source: 'Surah Az-Zumar (39:10)',
    reflection:
      'Patience during sacrifice—staying honest, controlling anger, or enduring hardship quietly—carries a reward beyond any human measure.',
    category: 'Quran',
    author: 'Daily Qur’an Reflection',
  },
];

export const SIYAR_ALAM_STORIES: ReadonlyArray<SiyarStory> = [
  {
    id: 'siyar-01',
    title: 'Serving the Vulnerable in Secret',
    figure: 'Abu Bakr as-Siddiq (RA)',
    era: 'Rightly Guided Caliph · Madinah',
    story:
      'In the biography of Abu Bakr as-Siddiq, Imam adh-Dhahabi narrates how an elderly blind woman lived on the outskirts of Madinah. Each morning before dawn, Umar ibn al-Khattab would go to serve her, only to find that someone had already swept her home, prepared her food, and completed her chores. One morning Umar waited earlier and discovered it was the Caliph Abu Bakr himself—serving quietly without wanting anyone to know.',
    lesson:
      'True leadership and charity seek the pleasure of Allah alone, not public applause.',
    source: 'Siyar A‘lam an-Nubala — Biography of Abu Bakr as-Siddiq (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-02',
    title: 'Carrying Flour at Night',
    figure: 'Umar ibn al-Khattab (RA)',
    era: 'Rightly Guided Caliph · Madinah',
    story:
      'While patrolling the outskirts of Madinah at night, Umar ibn al-Khattab encountered a mother boiling water and stones to soothe her hungry children until they fell asleep. Deeply moved, Umar hurried straight to the public storehouse, loaded a heavy sack of flour onto his own back, refused to let his servant carry it—asking who would bear his burden on the Day of Judgment—and cooked the meal himself until the children smiled and fell asleep.',
    lesson:
      'Care for those around you personally; never look down on humble service.',
    source: 'Siyar A‘lam an-Nubala — Biography of Umar ibn al-Khattab (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-03',
    title: 'Purchasing the Well of Rumah',
    figure: 'Uthman ibn Affan (RA)',
    era: 'Rightly Guided Caliph · Madinah',
    story:
      'When the Muslims arrived in Madinah, fresh drinking water was scarce and the Well of Rumah was privately sold at a heavy cost. Hearing the Prophet’s call that whoever bought it would receive a greater spring in Paradise, Uthman ibn Affan spent generously from his own wealth to secure it and made its water freely available to every resident of Madinah without distinction. He also single-handedly outfitted a huge share of the Army of Hardship.',
    lesson:
      'Wealth spent to relieve community hardship becomes lasting Sadaqah Jariyah.',
    source: 'Siyar A‘lam an-Nubala — Biography of Uthman ibn Affan (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-04',
    title: 'The Humility of a Scholar-Statesman',
    figure: 'Ali ibn Abi Talib (RA)',
    era: 'Rightly Guided Caliph · Kufa',
    story:
      'Imam adh-Dhahabi preserves striking reports of Ali ibn Abi Talib’s deep simplicity and humility during his caliphate. Even while governing vast lands, he walked calmly through the marketplace carrying his own humble provisions, repaired his own sandals, and told those who wanted to carry them for him that the head of a household has the greatest right to carry for his own family. When he stood for prayer, his awe of Allah filled the entire room.',
    lesson:
      'High office and learning should deepen humility, never inflate pride.',
    source: 'Siyar A‘lam an-Nubala — Biography of Ali ibn Abi Talib (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-05',
    title: '“Ahad! Ahad!” Under Trial',
    figure: 'Bilal ibn Rabah (RA)',
    era: 'Companion · Makkah & Madinah',
    story:
      'Tortured beneath the scorching heat of Makkah with a heavy stone pressed across his chest, Bilal ibn Rabah was told to renounce his faith in exchange for relief. Yet through parched lips, he repeated only one declaration: “Ahad, Ahad” — Allah is One, Allah is One. After his emancipation by Abu Bakr, that very voice was honored to become the first voice calling the Muslims to prayer across Madinah.',
    lesson:
      'Steadfast conviction in Allah turns today’s trial into tomorrow’s honor.',
    source: 'Siyar A‘lam an-Nubala — Biography of Bilal ibn Rabah (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-06',
    title: 'A Lifelong Journey for Truth',
    figure: 'Salman al-Farisi (RA)',
    era: 'Companion · Persia to Madinah',
    story:
      'Born into comfort in Persia, Salman al-Farisi sacrificed home, status, and safety in a relentless search for the truth. He traveled from teacher to teacher across regions, endured betrayal and enslavement, and kept remembering the signs of the final Prophet until he finally reached Madinah and embraced Islam. When asked whose son he was, he humbly answered: “I am Salman, son of Islam.”',
    lesson:
      'Sincere hunger for guidance and knowledge outweighs every comfort and distance.',
    source: 'Siyar A‘lam an-Nubala — Biography of Salman al-Farisi (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-07',
    title: 'A Servant’s Deep Understanding of Qur’an',
    figure: 'Abdullah ibn Mas‘ud (RA)',
    era: 'Companion · Makkah & Kufa',
    story:
      'Before Islam, Abdullah ibn Mas‘ud was a young shepherd tending flocks outside Makkah. After meeting the Prophet, he dedicated his heart wholly to memorizing, reflecting on, and teaching the Book of Allah. Imam adh-Dhahabi records his famous advice that whoever reads the Qur’an should honor it with humility and act upon its warnings—not treat it like casual poetry rushed through without reflection.',
    lesson:
      'Start from humble beginnings; sincere devotion to the Qur’an raises a person in rank.',
    source: 'Siyar A‘lam an-Nubala — Biography of Abdullah ibn Mas‘ud (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-08',
    title: 'The Power of Sincere Advice',
    figure: 'Mu‘adh ibn Jabal (RA)',
    era: 'Companion · Madinah & Yemen',
    story:
      'Among the youngest yet most learned companions, Mu‘adh ibn Jabal was dispatched by the Prophet to teach the people of Yemen. When the Prophet bade him farewell walking beside his mount, Mu‘adh wept knowing they might not meet again in this world. Imam adh-Dhahabi highlights how Mu‘adh combined deep knowledge of halal and haram with tender devotion and unforgettable humility.',
    lesson:
      'Youth is no barrier to deep scholarship, responsibility, and gentle leadership.',
    source: 'Siyar A‘lam an-Nubala — Biography of Mu‘adh ibn Jabal (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-09',
    title: 'Scholarship and Boundless Generosity',
    figure: 'A’ishah bint Abi Bakr (RA)',
    era: 'Mother of the Believers · Madinah',
    story:
      'Imam adh-Dhahabi devotes an expansive biography to A’ishah bint Abi Bakr, noting that senior companions routinely turned to her to resolve complex questions in jurisprudence, poetry, medicine, and Prophetic tradition. Yet alongside her unmatched intellect stood extraordinary generosity: she would distribute large gifts of wealth to the poor in a single day until nothing remained for her own evening meal.',
    lesson:
      'Knowledge shines brightest when paired with generous, open-handed kindness.',
    source: 'Siyar A‘lam an-Nubala — Biography of A’ishah bint Abi Bakr (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-10',
    title: 'Forty Years Without Missing the Opening Takbir',
    figure: 'Sa‘id ibn al-Musayyib (RH)',
    era: 'Tabi‘i · Madinah',
    story:
      'Among the foremost scholars of the Tabi‘in in Madinah, Sa‘id ibn al-Musayyib guarded congregational prayer with astonishing discipline. Imam adh-Dhahabi reports Sa‘id’s words that for forty years, he never missed the opening Takbir in congregation at the Prophet’s Mosque, and for decades he never looked at the back of another worshipper’s neck—because he was always in the very first row.',
    lesson:
      'Consistency in Salah builds the spiritual backbone for everything else in life.',
    source: 'Siyar A‘lam an-Nubala — Biography of Sa‘id ibn al-Musayyib (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-11',
    title: 'Accounting Oneself Before Tomorrow',
    figure: 'Al-Hasan al-Basri (RH)',
    era: 'Tabi‘i · Basra',
    story:
      'Known across the Muslim world for his fearless honesty and eloquence, Al-Hasan al-Basri reminded students that faith is not wishful thinking or outward appearance, but what settles in the heart and is confirmed by deeds. He told a student: “O son of Adam, you are nothing but a number of days; whenever a single day passes, a part of you passes away with it.”',
    lesson:
      'Guard each day as an irreplaceable trust and match your words with quiet action.',
    source: 'Siyar A‘lam an-Nubala — Biography of Al-Hasan al-Basri (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-12',
    title: 'The State Candle and the Personal Candle',
    figure: 'Umar ibn Abd al-Aziz (RH)',
    era: 'Caliph & Scholar · Damascus',
    story:
      'Imam adh-Dhahabi recounts how Umar ibn Abd al-Aziz stayed up late reviewing public affairs under a candle funded by the public treasury. When a visitor finished discussing state business and shifted to a personal greeting about family, Umar immediately extinguished the public candle and lit his own lamp from home, refusing to spend even a drop of public oil for a private conversation.',
    lesson:
      'Integrity in small trusts protects a leader and a community from great corruption.',
    source: 'Siyar A‘lam an-Nubala — Biography of Umar ibn Abd al-Aziz (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-13',
    title: 'Honesty in the Marketplace',
    figure: 'Imam Abu Hanifa (RH)',
    era: 'Jurist & Merchant · Kufa',
    story:
      'Before becoming widely celebrated as a master jurist, Imam Abu Hanifa worked as a silk merchant. Once, his business partner sold a garment containing a minor flaw without informing the buyer. When Abu Hanifa learned of it, he was deeply troubled, tracked down the matter, and insisted on giving away the entire profit of that trade in charity rather than keep a single doubtful coin.',
    lesson:
      'A spotless conscience and honest earnings outweigh any quick financial gain.',
    source: 'Siyar A‘lam an-Nubala — Biography of Imam Abu Hanifa (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-14',
    title: 'Reverence for the Words of the Prophet',
    figure: 'Imam Malik ibn Anas (RH)',
    era: 'Imam of Madinah · Dar al-Hijrah',
    story:
      'Imam adh-Dhahabi describes the profound etiquette Imam Malik maintained before teaching Hadith. He would perform full ablution, dress in clean garments, perfume himself, sit upright with dignity, and speak with calm composure. When asked why he took such care, he replied: “I love to honor the Hadith of the Messenger of Allah, and I do not narrate it except while seated with dignity and clarity.”',
    lesson:
      'Good manners (adab) are the foundation of sacred knowledge and lasting benefit.',
    source: 'Siyar A‘lam an-Nubala — Biography of Imam Malik ibn Anas (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-15',
    title: 'Scholar, Traveler, and Secret Benefactor',
    figure: 'Abdullah ibn al-Mubarak (RH)',
    era: 'Scholar & Philanthropist · Merv',
    story:
      'Abdullah ibn al-Mubarak was renowned across lands as a master of Hadith, courage, and business. Each year on his travels, he would pay all the travel expenses of his companions and feed them generously while fasting quietly himself. When he passed away, merchants and impoverished families in his town discovered that a mysterious benefactor who had secretly paid off debts and supported orphans for years had been Ibn al-Mubarak.',
    lesson:
      'Combine excellence in your career or studies with quiet, faithful care for others.',
    source: 'Siyar A‘lam an-Nubala — Biography of Abdullah ibn al-Mubarak (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-16',
    title: 'Dividing the Night With Wisdom',
    figure: 'Imam Muhammad ibn Idris ash-Shafi‘i (RH)',
    era: 'Jurist & Linguist · Makkah & Egypt',
    story:
      'Students who stayed in the home of Imam ash-Shafi‘i noticed his remarkable night discipline. As Imam adh-Dhahabi records, ash-Shafi‘i divided every night into three balanced parts: one-third dedicated to writing and studying sacred knowledge, one-third to standing quietly in night prayer, and one-third to restful sleep so his mind stayed sharp for teaching at dawn.',
    lesson:
      'Balanced rest, disciplined study, and nightly prayer sustain lifelong excellence.',
    source: 'Siyar A‘lam an-Nubala — Biography of Imam ash-Shafi‘i (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-17',
    title: 'Strength Through Patience and Gratitude',
    figure: 'Imam Ahmad ibn Hanbal (RH)',
    era: 'Imam of Ahl al-Hadith · Baghdad',
    story:
      'During years of harsh imprisonment and public trial, Imam Ahmad ibn Hanbal refused to compromise the truth he knew. Yet Imam adh-Dhahabi notes that once the trial lifted and rulers offered him lavish gifts and wealth, Ahmad showed even greater restraint—fearing worldly luxury more than the whip. He humbly asked Allah to keep his heart sound and untainted until his final breath.',
    lesson:
      'Stay firm during hardship and stay humble when praise and comfort arrive.',
    source: 'Siyar A‘lam an-Nubala — Biography of Imam Ahmad ibn Hanbal (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-18',
    title: 'Two Rak‘ahs Before Every Chapter',
    figure: 'Imam al-Bukhari (RH)',
    era: 'Master of Hadith · Bukhara',
    story:
      'Compiling his monumental Sahih over sixteen painstaking years, Imam al-Bukhari approached scholarship as an act of worship. Imam adh-Dhahabi records that before placing a Hadith into his book, al-Bukhari would bathe or renew wudu and pray two rak‘ahs of Istikharah, seeking Allah’s guidance and clarity of heart to verify every narration with uncompromising rigor.',
    lesson:
      'Great work is achieved slowly, honestly, and with constant reliance on Allah.',
    source: 'Siyar A‘lam an-Nubala — Biography of Imam al-Bukhari (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-19',
    title: 'When One Verse Changed a Heart',
    figure: 'Al-Fudayl ibn ‘Iyad (RH)',
    era: 'Ascetic & Scholar · Makkah',
    story:
      'In his youth, Al-Fudayl ibn ‘Iyad lived a reckless life far from obedience. One night, while climbing a wall, he overheard a worshipper reciting Surah Al-Hadid: “Has the time not come for those who have believed that their hearts should become humbly submissive at the remembrance of Allah?” He wept immediately, cried out, “Yes, my Lord, the time has come!”—and spent the rest of his life as one of Makkah’s most respected scholars of sincerity.',
    lesson:
      'One verse read with an open heart can completely transform a person’s direction.',
    source: 'Siyar A‘lam an-Nubala — Biography of Al-Fudayl ibn ‘Iyad (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-20',
    title: 'Fleeing Fame to Keep Sincerity',
    figure: 'Sufyan ath-Thawri (RH)',
    era: 'Prince of the Believers in Hadith · Kufa',
    story:
      'Though people traveled from distant lands simply to hear a single narration from Sufyan ath-Thawri, Imam adh-Dhahabi describes how deeply Sufyan feared reputation and admiration. He used to tell his students that nothing is harder to heal than one’s own intention, reminding them to keep their hearts free of showing off when knowledge makes them noticed.',
    lesson:
      'Protect your intention constantly; sincere deeds done quietly last the longest.',
    source: 'Siyar A‘lam an-Nubala — Biography of Sufyan ath-Thawri (Imam adh-Dhahabi)',
  },
  {
    id: 'siyar-21',
    title: 'Guarding the Tongue and Honoring Guests',
    figure: 'Abu Dharr al-Ghifari (RA)',
    era: 'Companion · Madinah & Rabadhah',
    story:
      'Imam adh-Dhahabi portrays Abu Dharr as a fearless lover of truthfulness and simplicity who refused to accumulate excess while neighbors went without. When he advised companions, he urged them to speak truth gently, care for the destitute, remember death often, and treat every sincere brother with warmth and transparency.',
    lesson:
      'Simplicity frees the heart to focus on honesty, mercy, and the Hereafter.',
    source: 'Siyar A‘lam an-Nubala — Biography of Abu Dharr al-Ghifari (Imam adh-Dhahabi)',
  },
];

const EPOCH_MS = Date.UTC(2026, 0, 1);

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaySequenceNumber(date: Date = new Date()): number {
  const localAsUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor((localAsUtc - EPOCH_MS) / 86_400_000);
  return Math.abs(diffDays);
}

export function getTodayQuranReminder(date: Date = new Date()): DailyReminder {
  const idx = getDaySequenceNumber(date) % DAILY_QURAN_REMINDERS.length;
  const entry = DAILY_QURAN_REMINDERS[idx];
  return {
    ...entry,
    date: getLocalDateKey(date),
  };
}

export function getRecentQuranReminders(
  count = 5,
  baseDate: Date = new Date()
): DailyReminder[] {
  const list: DailyReminder[] = [];
  for (let offset = 0; offset < count; offset++) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() - offset);
    const seq = getDaySequenceNumber(d) % DAILY_QURAN_REMINDERS.length;
    const entry = DAILY_QURAN_REMINDERS[seq];
    list.push({
      ...entry,
      date: getLocalDateKey(d),
    });
  }
  return list;
}

export function getTodaySiyarStory(date: Date = new Date()): DailySiyarStory {
  const idx = getDaySequenceNumber(date) % SIYAR_ALAM_STORIES.length;
  const entry = SIYAR_ALAM_STORIES[idx];
  return {
    ...entry,
    date: getLocalDateKey(date),
  };
}

export function getRecentSiyarStories(
  count = 4,
  baseDate: Date = new Date()
): DailySiyarStory[] {
  const list: DailySiyarStory[] = [];
  for (let offset = 0; offset < count; offset++) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() - offset);
    const seq = getDaySequenceNumber(d) % SIYAR_ALAM_STORIES.length;
    const entry = SIYAR_ALAM_STORIES[seq];
    list.push({
      ...entry,
      date: getLocalDateKey(d),
    });
  }
  return list;
}
