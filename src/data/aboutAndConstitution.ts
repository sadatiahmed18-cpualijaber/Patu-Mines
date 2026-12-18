export interface AboutBookPage {
  pageNumber: number;
  sectionGroup: 'About BUMSA (Est. 2007)' | 'BUMSA Constitution';
  chapterLabel: string;
  title: string;
  subtitle: string;
  paragraphs: string[];
  keyPoints?: string[];
  quote?: {
    text: string;
    citation: string;
  };
}

export const DEFAULT_ABOUT_CONSTITUTION_PAGES: AboutBookPage[] = [
  {
    pageNumber: 1,
    sectionGroup: 'About BUMSA (Est. 2007)',
    chapterLabel: 'Page 01 · Founding & Heritage',
    title: 'The Birth of BUMSA at Busitema University (2007)',
    subtitle: 'From pioneer Muslim student circles in 2007 to a structured university-wide association',
    paragraphs: [
      'The Busitema University Muslim Students Association (BUMSA) was founded in 2007, coinciding with the historic establishment of Busitema University as a public multi-campus institution of higher learning in Eastern Uganda. Among the pioneer cohorts of engineering, science, and education undergraduates arriving in Tororo and Busia districts, a dedicated group of Muslim students recognized the urgent necessity of an organized spiritual, academic, and welfare brotherhood.',
      'In its earliest semesters during 2007, BUMSA began humbly with small congregational prayers held in shared lecture spaces and student quarters. Those founding students laid down a clear covenant: that pursuing rigorous scientific, technological, and pedagogical excellence at Busitema University must never come at the expense of Islamic identity, daily Salah, or moral uprightness.',
      'As Busitema University expanded across its multi-campus model—incorporating the Nagongera Campus (Faculty of Science and Education), Busitema Main Campus, Arapai, Namasagali, Mbale, and Pallisa—BUMSA evolved into a unified constitutional umbrella with vibrant, self-governing campus chapters.',
      'Today, BUMSA Nagongera Campus stands as one of the most active student faith communities in Eastern Uganda, nurturing hundreds of Muslim pre-service science teachers, researchers, and technologists each academic year.',
    ],
    keyPoints: [
      'Founded in 2007 alongside the charter of Busitema University.',
      'Multi-campus brotherhood connecting Busitema, Nagongera, Namasagali, Arapai, Mbale, and Pallisa.',
      'Anchored at Nagongera Campus under the Faculty of Science and Education.',
    ],
    quote: {
      text: 'And hold firmly to the rope of Allah all together and do not become divided.',
      citation: 'Surah Ali Imran (3:103)',
    },
  },
  {
    pageNumber: 2,
    sectionGroup: 'About BUMSA (Est. 2007)',
    chapterLabel: 'Page 02 · Vision, Mission & Motto',
    title: 'Vision, Mission & Official Association Identity',
    subtitle: 'Uniting Muslims — guiding principles shaping student spiritual and academic life since 2007',
    paragraphs: [
      'Guided by its official constitutional motto "Uniting Muslims" and its official colors of Yellow, Blue, and Green, BUMSA exists to cultivate holistic Muslim graduates who embody both intellectual mastery and prophetic character (Akhlaq).',
      'Our constitutional Vision is a vibrant, knowledgeable, and practicing Muslim community with active members possessing skills in all aspects of life. Our Mission is to unite all Muslims in Busitema University while encouraging moral uprightness according to the teachings of Islam.',
      'Every program organized by BUMSA Nagongera—from pre-dawn Fajr reminders and Jumu’ah Khutbahs to STEM revision workshops and community outreach—is evaluated against these enduring pillars and the constitutional mandate enacted by the BUMSA Representative Assembly.',
    ],
    keyPoints: [
      'Motto: Uniting Muslims · Official Colors: Yellow, Blue, and Green.',
      'Vision: A vibrant, knowledgeable, and practicing Muslim community with active members skilled in all aspects of life.',
      'Mission: To unite all Muslims in the University while encouraging moral uprightness according to Islamic teachings.',
    ],
  },
  {
    pageNumber: 3,
    sectionGroup: 'About BUMSA (Est. 2007)',
    chapterLabel: 'Page 03 · Campus Heartbeat',
    title: 'Nagongera Campus Mosque & Spiritual Life',
    subtitle: 'The focal sanctuary for prayer, reflection, and community solidarity',
    paragraphs: [
      'At the heart of Muslim student life in Nagongera Town Council sits the Nagongera Campus Mosque. More than a physical building for the five daily congregational prayers, the mosque serves as an intellectual sanctuary, a refuge during demanding examination seasons, and a welcoming home for incoming Year 1 freshers arriving from every corner of Uganda.',
      'Daily life around the mosque follows a steady rhythm: Fajr congregation brings early risers together before morning lectures; Dhuhr and Asr offer tranquil pauses between science laboratories and education tutorials; Maghrib and Isha host short evening reminders (Dars), Quran circles, and Tajweed correction.',
      'Each Friday, Jumu’ah prayers draw together students, Muslim lecturers, university support staff, and neighbors from Nagongera community, reinforcing harmony between the university and its surrounding town.',
    ],
    keyPoints: [
      'Five daily prayers held consistently in congregation led by the Students’ Imam and Mu’adhin.',
      'Weekly Jumu’ah Khutbah addressing student ethics, faith, and contemporary challenges.',
      'Dedicated Sisters prayer wing and weekly Sisters Halqah circles led by the Sheikat (Amiirah).',
    ],
  },
  {
    pageNumber: 4,
    sectionGroup: 'About BUMSA (Est. 2007)',
    chapterLabel: 'Page 04 · Historical Milestones',
    title: 'Chronicle of Growth: 2007 to 2026',
    subtitle: 'Key eras in the development of BUMSA and the Nagongera Campus chapter',
    paragraphs: [
      '2007 — Foundation Era: Pioneer Muslim students at Busitema University establish BUMSA, organize initial prayer facilities, and hold the inaugural general assembly to anchor Muslim student representation.',
      '2009–2013 — Nagongera Expansion: Following the establishment of the Faculty of Science and Education at Nagongera Campus, the Nagongera Campus Executive Committee formalizes its local leadership, Sisters Wing, and liaison with the Dean of Students.',
      '2014–2019 — Mosque Development & Welfare Drives: Through joint student Sadaqah, staff contributions, and alumni fundraising, the Nagongera prayer facility undergoes improvements, solar lighting installation, and expansion of the Islamic reference library.',
      '2020–2026 — Unified Constitution & Digital Stewardship: The 2019/2020 BUMSA Representative Assembly adopts the unified multi-campus Constitution uniting all Busitema campuses. Today, BUMSA Nagongera operates transparent Mobile Money Zakat ledgers, STEM peer tutorials, and an integrated digital portal and member database.',
    ],
    keyPoints: [
      '2007: Inaugural Busitema University Muslim Students Association founding.',
      '2012: Formalized Sisters Wing & Academic Library Committee at Nagongera.',
      '2020: Unified BUMSA Constitution enacted by the multi-campus Representative Assembly.',
      '2026: Unified digital member registry, Quran audio hub, and installable PWA portal.',
    ],
  },
  {
    pageNumber: 5,
    sectionGroup: 'About BUMSA (Est. 2007)',
    chapterLabel: 'Page 05 · Spiritual Programs',
    title: 'Da’wah, Quran Circles & Seasonal Observances',
    subtitle: 'Cultivating lifelong attachment to the Book of Allah and the Sunnah',
    paragraphs: [
      'Knowledge of Islam is treated in BUMSA as an active, structured discipline rather than an afterthought. The Students’ Imam and Campus Da’wa Committee coordinate progressive learning circles tailored to varying backgrounds—ensuring both graduates of Islamic schools and students learning Arabic letters for the first time feel encouraged.',
      'During the blessed month of Ramadan, Nagongera Campus transforms into an atmosphere of heightened devotion. BUMSA organizes communal Iftar meals financed by student pledges, staff generosity, and alumni Zakat, ensuring no fasting student breaks their fast alone or without nourishment.',
      'Annual Da’wah Weeks invite respected Ugandan scholars and the University Sheikh to engage the university community through public lectures, inter-faith dialogue panels, and distribution of Islamic literature including "The Moonlight" newsletter.',
    ],
    keyPoints: [
      'Weekly Tajweed & Juz Amma memorization circles for brothers and sisters.',
      'Ramadan communal Iftar & Qiyamul Layl in the final ten nights.',
      'Campus Da’wah Committee publications and Freshers Spiritual Orientation.',
    ],
  },
  {
    pageNumber: 6,
    sectionGroup: 'About BUMSA (Est. 2007)',
    chapterLabel: 'Page 06 · Academics & Welfare',
    title: 'Academic Excellence, Sisters Wing & Student Welfare',
    subtitle: 'Supporting the whole student across hostel life, studies, and personal hardship',
    paragraphs: [
      'Because Nagongera Campus specializes in Science and Education degrees—preparing Uganda’s future physics, chemistry, biology, mathematics, agriculture, and computer science educators—BUMSA places strong emphasis on academic excellence. Senior Year 3 and Year 4 members volunteer as peer mentors for incoming Year 1 students.',
      'The Sisters Wing, led by the Students’ Sheikat (Amiirah), serves as the mobilizer of female Muslim students on Islamic matters, oversees women’s welfare, coordinates safe hostels, and represents sisters’ affairs on the Campus Executive Committee.',
      'Through the Custodian & Welfare Secretary and Zakat Fund, BUMSA maintains the association’s library collection, lends Islamic books to students, and discreetly assists members facing bereavement, medical emergencies, or temporary hardship.',
    ],
    keyPoints: [
      'Peer revision clinics before mid-semester tests and final university examinations.',
      'Freshers Reception Desk guiding new students on hostels, registration, and campus life.',
      'Association library lending and confidential Zakat welfare support.',
    ],
  },
  {
    pageNumber: 7,
    sectionGroup: 'About BUMSA (Est. 2007)',
    chapterLabel: 'Page 07 · Community & Constitutional Structure',
    title: 'Multi-Campus Unity & Constitutional Governance',
    subtitle: 'Connecting Nagongera Campus to the wider Busitema University Muslim Ummah',
    paragraphs: [
      'BUMSA operates harmoniously across two constitutional levels: the Campus Executive Committee serving daily student needs at Nagongera (headed by the Campus Vice Chairperson), and the BUMSA General Executive Committee coordinating shared policy across Busitema Main, Nagongera, Namasagali, Arapai, Mbale, and Pallisa campuses under the guidance of the Patron and University Sheikh.',
      'Graduating members transition into Senior or Associate membership, continuing to mentor undergraduates, support mosque development projects, and strengthen BUMSA’s national network.',
      'Pages 08 through 20 below present the complete Official Constitution of Busitema University Muslim Students’ Association (BUMSA), as approved and adopted in 2020 by the BUMSA Assembly 2019/2020. The original signed PDF file is also attached above for viewing and offline download.',
    ],
    keyPoints: [
      'Two-tier constitutional structure uniting all Busitema University campuses.',
      'Standing committees for Da’wa, Finance, Discipline, Publicity (Moonlight), and Transport & Events.',
      'Full 17-Article Official BUMSA Constitution presented in Pages 08–20 below.',
    ],
  },
  {
    pageNumber: 8,
    sectionGroup: 'BUMSA Constitution',
    chapterLabel: 'Page 08 · Official Constitution · Cover & Preamble',
    title: 'Title, Adoption & Constitutional Preamble',
    subtitle: 'As Approved and Adopted by the BUMSA Assembly 2019/2020 — In the Name of Allah',
    paragraphs: [
      'THE CONSTITUTION OF BUSITEMA UNIVERSITY MUSLIM STUDENTS’ ASSOCIATION — "Uniting Muslims" — In the name of Allah, the Beneficent, the Merciful. Approved and adopted in 2020 by the BUMSA Assembly 2019/2020.',
      'PREAMBLE: We, Muslim students of all campuses of Busitema University including Busitema, Nagongera, Namasagali, Arapai, Mbale, Pallisa and other campuses that will be constituted in the future by the University Council;',
      'CONSCIOUS at this moment of the need to foster unity, peace, progress and tranquility in association through relentless struggle to eradicate problems that beset our University such as lack of religious consciousness, mutual suspicion and lack of trust amongst groupings, and sectarianism which threaten the University and the nation, retard development, create fear and cause unnecessary conflicts;',
      'AWARE that by virtue of the position we occupy in the University, we are the vanguard of the students and have a duty, by our endowments of enlightenment, energy and goodwill, to play a leading and progressive role in building a peaceful, free and academically prosperous Busitema University;',
      'CONVINCED that our interests as Muslims and the interests of all members in the University are complementary and mutually advantageous and that nothing should divide us since we are one and have a common destiny; NOTING that a Representative Assembly of all campuses was established to debate the Draft Constitution and enact a Unified Constitution: DO HEREBY solemnly declare, adopt, enact, give and bind ourselves and our assignees to this Constitution of Busitema University Muslim Students’ Association (2020).',
    ],
    keyPoints: [
      'Enacted by the multi-campus Representative Assembly (BUMSA Assembly 2019/2020).',
      'Applies uniformly to Busitema, Nagongera, Namasagali, Arapai, Mbale, Pallisa, and future campuses.',
      'Commits Muslim students to unity, enlightenment, academic prosperity, and peaceful coexistence.',
    ],
  },
  {
    pageNumber: 9,
    sectionGroup: 'BUMSA Constitution',
    chapterLabel: 'Page 09 · Official Constitution · Articles 1–5',
    title: 'Name, Headquarters, Symbols, Vision, Mission & Objectives',
    subtitle: 'Articles 1 through 5 of the BUMSA Constitution',
    paragraphs: [
      'ARTICLE 1 — NAME: The Association shall be called and known as "Busitema University Muslim Students’ Association" (also referred to as "Busitema Muslim Students’ Association"), hereinafter referred to as "BUMSA".',
      'ARTICLE 2 — HEADQUARTERS, COLORS AND SYMBOLS: The headquarters of BUMSA shall be at Busitema University main campus. The official colors of the association shall be Yellow, Blue, and Green. The BUMSA logo (symbol) shall be a circular half rim, a half moon, a trademark "BUMSA", and a star.',
      'ARTICLE 3 — VISION: A vibrant, knowledgeable and practicing Muslim community, with active members and having skills in all aspects of life.',
      'ARTICLE 4 — MISSION: To unite all Muslims in the University, while encouraging moral uprightness according to the teachings of Islam.',
      'ARTICLE 5 — AIMS AND OBJECTIVES: (a) To unite all Muslim students in Busitema University. (b) To guide and support all Muslim students in the promotion of their academic pursuits and career success. (c) To advocate for the welfare of Muslims in the University and thereafter. (d) To secure and promote mutual relationships between Muslim students and their administrators. (e) To participate in and seek the preservation of fundamental students’ human rights as stipulated in the Quran, the Constitution of Uganda, and University policies. (f) To promote mutual understanding among Muslim students of all races at local, national, and international levels. (g) To raise the Islamic banner by displaying a high degree of discipline, cleanliness, and academically dedicated togetherness.',
    ],
    keyPoints: [
      'Article 1 & 2: Name (BUMSA), Main Campus HQ, Colors (Yellow, Blue, Green), and Gear/Crescent/Star emblem.',
      'Article 3 & 4: Vision for a skilled practicing community & Mission of unity and Islamic morality.',
      'Article 5 (a–g): Unity, academics, welfare, administration harmony, human rights, and Islamic discipline.',
    ],
  },
  {
    pageNumber: 10,
    sectionGroup: 'BUMSA Constitution',
    chapterLabel: 'Page 10 · Official Constitution · Article 6',
    title: 'Membership Categories, Obligations & Termination',
    subtitle: 'Article 6 — Ordinary, Senior, Honorary, Associate & Affiliated Membership',
    paragraphs: [
      '6(a) ORDINARY MEMBERSHIP: Every Muslim student of Busitema University shall be an ordinary member of BUMSA regardless of race or nationality. An ordinary member shall pay a non-refundable semester subscription fee as determined by the general meeting/assembly (acceptable in installments), shall be eligible for election to any office subject to Article 8, and shall enjoy equal rights and benefits.',
      '6(b) SENIOR MEMBERSHIP: Acquired by retired former BUMSA executive members of unimpeachable record. They hold the rights and duties of ordinary members (except eligibility for student executive election under 6a(iii–iv)) and assist the association financially and spearhead development programs.',
      '6(c) HONORARY MEMBERSHIP: Bestowed by the general Muslim students’ body on individuals distinguished by Islamic faith, service to Islam, or interest in BUMSA. Honorary members do not vote or hold office, may attend general meetings to advise and guide, and have free access to BUMSA literature.',
      '6(d) ASSOCIATE MEMBERSHIP & AFFILIATES: Open to Muslim academic and support staff of Busitema University, former ordinary members who never served on an executive committee, and registered organizations with compatible objectives that submit their constitution, executive list, and affiliation fee.',
      '6(e)–6(f) DUTIES & TERMINATION: All members shall abide by the Constitution, implement executive decisions, pay approved dues, and register at the BUMSA secretariat. Membership ceases upon graduation, six months after failing to complete a course within the prescribed period, conversion away from Islam, university expulsion, death, or public termination for conduct incompatible with Islam and BUMSA principles.',
    ],
    keyPoints: [
      'Four membership classes: Ordinary (current Muslim students), Senior (past executives), Honorary, and Associate.',
      'All members must register at the BUMSA secretariat and honor approved semester dues.',
      'Clear constitutional criteria govern cessation and termination of membership.',
    ],
  },
  {
    pageNumber: 11,
    sectionGroup: 'BUMSA Constitution',
    chapterLabel: 'Page 11 · Official Constitution · Articles 7 & 8',
    title: 'Organs, Governance Structures & Powers',
    subtitle: 'Articles 7 & 8 — General Executive, Campus Executive & General Body',
    paragraphs: [
      'ARTICLE 7 — POLICY ORGANS: BUMSA shall have three Policy Organs: (a) The BUMSA General Executive Committee; (b) BUMSA Campus Executive Committees; and (c) The BUMSA General Body.',
      'THE BUMSA GENERAL EXECUTIVE COMMITTEE: Comprises the General Chairperson, Secretary General, General Treasurer, General Da’wa Secretary, General Coordinator, and the Patron as an ex-officio member. Its membership arises from the Campus Executive Committees (each Campus Chairperson/Vice Chairperson represents their campus), who vote among themselves to elect the General Chairperson, Secretary General, General Da’wa Secretary, and General Coordinator under the supervision of outgoing General Executive members and the Patron. Functions: initiate university-wide policy, handle cross-campus policy matters, monitor resolutions, recommend constitutional amendments, report to the General Body, and supervise all campus executives.',
      'THE BUMSA CAMPUS EXECUTIVE COMMITTEE: Runs day-to-day affairs at each campus (such as Nagongera Campus) and is answerable to the General Executive. It may form or dissolve specific sub-committees headed by any BUMSA member. Each Campus Executive Committee comprises: 1. Vice Chairperson; 2. Students’ Imam; 3. Deputy Imam; 4. Students’ Sheikat (Amiirah); 5. Campus Secretary; 6. Coordinator; 7. Treasurer; 8. Publicist Secretary; 9. Mu’adhin; 10. Deputy Mu’adhin; 11. Projects Secretary; and 12. Custodian and Welfare Secretary (alongside the Campus Da’wa Secretary). Only registered ordinary members are eligible for election.',
      'ARTICLE 8 — POWERS OF GOVERNING BODIES: The General Executive Committee is the highest executive advisor across all campuses, summoned by the Secretary General with at least 5 days’ notice and presided over by the General Chairperson. Each Campus Executive Committee is headed and presided over by the Vice Chairperson, summoned with at least 2 days’ notice, and conducted strictly along Islamic principles.',
    ],
    keyPoints: [
      'Three policy organs: General Executive Committee, Campus Executive Committees, and General Body.',
      'Campus Executive Committee defines 12 core student portfolios plus standing sub-committees.',
      '5-day advance notice for General Executive sittings; 2-day notice for Campus Executive sittings.',
    ],
  },
  {
    pageNumber: 12,
    sectionGroup: 'BUMSA Constitution',
    chapterLabel: 'Page 12 · Official Constitution · Article 9 (a–e)',
    title: 'Duties of the General Executive Committee Bearers',
    subtitle: 'Article 9(a)–(e) — General Chairperson, Secretary General, Treasurer, Da’wa & Coordinator',
    paragraphs: [
      '9(a) THE GENERAL CHAIRPERSON: Ranks first in the administrative hierarchy and exercises executive power across BUMSA. Presides over General Executive meetings, supervises overall activities, may summon emergency meetings across any campus, and may take urgent decisions reported within one week to the General Executive and explained to the General Body. Co-signatory to all BUMSA funds/transactions, ensures inter-campus information flow and coordination, assigns duties to any member, and presents a comprehensive annual report including assets and liabilities.',
      '9(b) THE SECRETARY GENERAL: Serves as secretary to the General Executive Committee and acts as Chairperson in the Chairperson’s absence. Summons General Executive meetings on advice of the Chairperson, handles official internal and external correspondences with executive consent, files all reports and legal records, keeps an up-to-date multi-campus membership register by category, draws up and publishes meeting agendas, and serves ex-officio on sub-committees.',
      '9(c) THE GENERAL TREASURER: Receives all monies due to the General Executive, keeps proper accounts and annual balance sheets, serves as one of the three bank signatories (with the General Chairperson and Patron), prepares the annual budget with Campus Treasurers, records all subscriptions, donations, and grants across campuses, banks excess cash leaving only operational petty cash, and organizes Islamically approved fundraising.',
      '9(d) THE GENERAL DA’WA SECRETARY: Oversees all Islamic preaching across all campuses; collaborates with Campus Da’wa Secretaries to organize Quran and Islamic instruction; and partners with the General Coordinator, Students’ Imam, and University Imam to invite qualified external Sheikhs.',
      '9(e) THE GENERAL COORDINATOR: Links the association with outside communities and organizations in consultation with the General Executive and Chairperson, and ensures smooth operational coordination of BUMSA activities across all campuses.',
    ],
    keyPoints: [
      'General Chairperson ranks first in BUMSA and co-signs all financial transactions.',
      'Secretary General maintains the official registry, archives, correspondence, and agendas.',
      'General Treasurer coordinates central budgeting, banking, and Islamic fundraising across campuses.',
    ],
  },
  {
    pageNumber: 13,
    sectionGroup: 'BUMSA Constitution',
    chapterLabel: 'Page 13 · Official Constitution · Article 9 (f–l)',
    title: 'Duties of Campus Executive Bearers (Part I)',
    subtitle: 'Article 9(f)–(l) — Campus Head, Imams, Sheikat, Secretary, Treasurer & Projects',
    paragraphs: [
      '9(f) THE VICE CHAIRPERSON (CAMPUS HEAD): Deputizes the General Chairperson at their respective campus, acts as Chairperson of the Campus Executive Committee, monitors and supervises all campus BUMSA activities, and submits monthly activity reports to the General Chairperson.',
      '9(g)–9(h) STUDENTS’ IMAM & DEPUTY STUDENTS’ IMAM: The Students’ Imam leads daily congregational prayers (Salah) and organizes post-Salah preaching/reminders in consultation with the Da’wa Secretary. The Deputy Students’ Imam deputizes the Students’ Imam and executes tasks assigned by the Imam or Vice Chairperson.',
      '9(i) THE SHEIKAT (AMIIRAH): Mobilizes female Muslim students on Islamic matters, oversees all women’s affairs and represents female students before the Campus Executive, and performs duties assigned by the Campus Executive, Da’wa Committee, or Vice Chairperson.',
      '9(j) THE CAMPUS SECRETARY: Serves as secretary to Campus Executive meetings, deputizes the Vice Chairperson in their absence, summons Campus Executive and General meetings, manages campus correspondence with executive consent, archives campus reports, publishes meeting agendas, and maintains the up-to-date campus member register.',
      '9(k) THE CAMPUS TREASURER: Receives all campus monies, maintains proper income and expenditure balance sheets, serves as one of three campus bank signatories (with the Patron and Vice Chairperson), prepares the campus annual budget with the Campus Secretary, chairs the Campus Finance Committee, keeps only day-to-day operational cash while banking the remainder, organizes Islamic fundraising, and reports to the General Treasurer.',
      '9(l) THE PROJECTS SECRETARY: Manages all campus development and income-generating projects, mobilizes student participation, brainstorms viable initiatives through the Finance Committee, and submits regular progress updates to the Campus Treasurer.',
    ],
    keyPoints: [
      'Campus Vice Chairperson chairs local campus governance and reports monthly to the General Chairperson.',
      'Students’ Imam leads daily Salah & reminders; Sheikat (Amiirah) leads Sisters Wing & women’s affairs.',
      'Campus Treasurer chairs Campus Finance Committee and maintains triple-signatory bank controls.',
    ],
  },
  {
    pageNumber: 14,
    sectionGroup: 'BUMSA Constitution',
    chapterLabel: 'Page 14 · Official Constitution · Article 9 (m–t)',
    title: 'Duties of Campus Bearers (Part II), Sheikh & Patron',
    subtitle: 'Article 9(m)–(t) — Mu’adhin, Coordinator, Da’wa, Publicity, Custodian, Advisors, University Sheikh & Patron',
    paragraphs: [
      '9(m) MU’ADHIN (BILAL) & DEPUTY MU’ADHIN: Calls Muslims for the five daily prayers, leads prayers as Imam when both the Students’ Imam and Deputy Imam are absent, and assists the Imam and Vice Chairperson.',
      '9(n)–9(p) CAMPUS COORDINATOR, DA’WA SECRETARY & PUBLICITY SECRETARY: The Campus Coordinator chairs the Transport & Information Committee and links the campus chapter with outside communities. The Campus Da’wa Secretary chairs the Campus Da’wa Committee, organizes Quran teaching, and arranges external preachers in consultation with the Students’ Imam and University Imam. The Publicity Secretary chairs the Publicity Committee ("Moonlight"), manages University press relations, disseminates major campus/national/international updates, and banks returns from publications with the Treasurer.',
      '9(q) CUSTODIAN AND WELFARE SECRETARY: Safeguards all BUMSA library books and literature (aside from secretariat files), manages book lending and collections, records book donations, accounts for all BUMSA physical property on campus, maintains course-and-year student directories for the Secretary, and lobbies for student welfare needs.',
      '9(r)–9(s) ADVISORS & UNIVERSITY SHEIKH/IMAM: Outgoing General and Vice Chairpersons serve as ex-officio Advisors to their respective executives. The University Sheikh/Imam speaks for BUMSA on religious activities, convenes meetings addressing religious discipline (such as neglect of Salah or dress code), rules on Islamic legal/constitutional matters, presides over elections as Presiding Officer, resolves religious disputes, coordinates with external religious bodies, and interprets the Holy Quran and Hadith.',
      '9(t) THE PATRON: Must be a Muslim member of the University academic or senior non-academic staff appointed by the General Executive. Acts as advisor, parent, and bridge between BUMSA and University Administration, co-signs all financial transactions, approves major projects, may delegate a representative to work with the University Sheikh, and serves until resignation, removal under Article 12(ix), or demise.',
    ],
    keyPoints: [
      'Custodian & Welfare Secretary guards campus assets, manages the Islamic library, and champions welfare.',
      'University Sheikh/Imam oversees Shariah interpretation, religious discipline, and acts as Electoral Presiding Officer.',
      'The Patron bridges BUMSA and University Administration and co-signs major transactions and projects.',
    ],
  },
  {
    pageNumber: 15,
    sectionGroup: 'BUMSA Constitution',
    chapterLabel: 'Page 15 · Official Constitution · Article 10',
    title: 'Elections, Vetting & Transition of Office',
    subtitle: 'Article 10 — Shura Nomination, General & Campus Executive Elections & By-Elections',
    paragraphs: [
      '10(a) ELECTION PRINCIPLES: Elections of BUMSA office bearers stipulated in Article 7 shall be held toward the end of every academic year following the noble teachings and practices of Prophet Muhammad (PBUH) and the four Rightly Guided Caliphs of Islam.',
      'Outgoing members of every committee sit and nominate potential candidates from the ordinary membership of the General Body, carefully scrutinizing their abilities and character so that the best candidate is appointed by consensus. Outgoing Chairpersons preside over elections for their respective committees (alongside the University Sheikh/Imam as Presiding Officer), declare new office bearers immediately, and administer the BUMSA Oath at the end of the BUMSA Assembly, followed by immediate handover of all BUMSA property.',
      '10(b) ELECTION PROCEDURE: (1) General Executive Committee — Each outgoing Campus Executive Committee first produces a Vice Chairperson. The outgoing General Executive Committee then scrutinizes candidates from every campus and assigns General Executive offices by consensus based on individual abilities. The General Chairperson shall not serve two consecutive terms in that office.',
      '(2) Campus Executive Committees — A campus whose Vice Chairperson is elevated to General Chairperson shall hold immediate by-elections to replace the Campus Vice Chairperson (who remains ex-officio on the General Executive). Elections for remaining Campus Executive offices take place once the General Executive Committee has been instituted.',
      '10(c) BY-ELECTIONS: Held whenever an office falls prematurely vacant. Pending by-elections, the affected committee appoints an interim caretaker from among its existing members.',
    ],
    keyPoints: [
      'Held toward the end of each academic year guided by Islamic Shura and consensus.',
      'The General Chairperson is limited to one consecutive term in that office.',
      'Immediate property handover follows swearing-in at the BUMSA Handover Assembly.',
    ],
  },
  {
    pageNumber: 16,
    sectionGroup: 'BUMSA Constitution',
    chapterLabel: 'Page 16 · Official Constitution · Articles 11 & 12',
    title: 'Termination of Office & Vote of No Confidence',
    subtitle: 'Articles 11 & 12 — Resignation, Suspension, Dismissal & Removal Thresholds',
    paragraphs: [
      'ARTICLE 11 — TERMINATION OF OFFICE: (a) Resignation — Any executive member wishing to resign tenders a written letter to the Secretary or Chairperson, taking effect upon receipt and announced immediately to the executive and general body. (b) Suspension & Dismissal — An executive member may be suspended by simple majority pending investigation; if misconduct is confirmed, dismissal proceeds by simple majority of members present (the accused does not vote). In urgent cases, the Chairperson (on executive advice) may suspend an officer and lay the matter before an emergency General Executive meeting within one week, with a fact-finding commission appointed by the general meeting. (c) Death or Incapacity — Replaced via by-election.',
      'ARTICLE 12 — VOTE OF NO CONFIDENCE: (i)–(iv) Members may move a vote of no confidence against any executive officer who disrespects Islamic principles, violates the Constitution, commits gross misconduct, or fails in their duties. The motion requires written grounds submitted one week before the general meeting, at least 6 hours’ notice to the officer with full right of hearing, and passage by a two-thirds (2/3) majority.',
      '(v)–(vii) Should the Chairperson and Secretary neglect to summon the meeting after two motions, members may appeal directly to the Patron, who must convene and preside over a general meeting within 3 days. Dissolution of an entire executive committee requires a petition signed by at least 1/3 of total membership and passage by 2/3 of a meeting convened by the Patron within one month.',
      '(viii)–(x) An officer vacates office upon discontinuation from Busitema University, legal fugitivity under Ugandan law, or confirmed deviation from the Holy Quran and Hadith. The Patron may be removed by a signed petition of half (1/2) of the total registered BUMSA membership.',
    ],
    keyPoints: [
      'Fair-hearing guarantee: written grounds 1 week ahead and at least 6 hours’ notice prior to sitting.',
      'Two-thirds (2/3) vote required for no-confidence removal; 1/3 member petition for full executive dissolution.',
      'Patron serves as constitutional safeguard if executive officers fail to convene meetings.',
    ],
  },
  {
    pageNumber: 17,
    sectionGroup: 'BUMSA Constitution',
    chapterLabel: 'Page 17 · Official Constitution · Article 13',
    title: 'Finance, Banking Controls & Audit Accountability',
    subtitle: 'Article 13 — Revenue Sources, Central Treasury, Signatories & Auditing',
    paragraphs: [
      '13(a) SOURCES OF BUMSA FUNDS: (i) Subscription fees paid by ordinary members and affiliates as prescribed by the executive committees; (ii) Approved fundraising activities; (iii) Grants and voluntary Islamic donations; and (iv) Any other Halal sources approved by the General Executive or Campus Executive Committees.',
      '13(b) ANNUAL BUDGETING: The General Treasurer shall cause annual budget proposals covering all projected revenues and expenditures for the following year to be prepared and laid before the General Executive meeting.',
      '13(c) MANAGEMENT OF FUNDS: (i) All BUMSA funds shall be kept in a bank approved by the Association. (ii) All funds received must be receipted and banked by the Treasurer, who shall not retain more than the petty cash threshold ($10 equivalent) in hand for more than seven (7) days.',
      '(iii)–(v) BUMSA accounts shall be audited by an independent auditing firm or qualified accountant approved by the Association. Bank withdrawals require the joint signatures of the General Treasurer, the General Chairperson, and the BUMSA Patron (or an executive-approved delegate of the Patron).',
      '(vi)–(viii) All campuses are accountable to the Central Treasury chaired by the General Treasurer, remit the agreed central coordination subscription fee, and collaborate so central funds support BUMSA activities across all campuses.',
    ],
    keyPoints: [
      'All receipts must be formally issued and banked within 7 days above petty cash limits.',
      'Three mandatory bank signatories: Treasurer, Chairperson, and Patron (or approved delegate).',
      'Mandatory annual audit by an approved accountant or auditing firm.',
    ],
  },
  {
    pageNumber: 18,
    sectionGroup: 'BUMSA Constitution',
    chapterLabel: 'Page 18 · Official Constitution · Article 14',
    title: 'BUMSA Ceremonies, General Assembly & Meetings',
    subtitle: 'Article 14 — Notice Periods, Quorum, Meeting Conduct & Handover Ceremony',
    paragraphs: [
      '14(i)–(iii) ANNUAL GENERAL ASSEMBLY & CAMPUS SITTINGS: The BUMSA General Assembly sits once at the end of every academic year at a rotational campus venue decided by the General Executive Committee. Campus Executive Committees shall meet as often as possible and at least three (3) times every academic semester.',
      '14(iv)–(v) EMERGENCY MEETINGS & ADVANCE NOTICE: Chairpersons may call emergency meetings in accordance with this Constitution. Ordinary notice must be given to members at least seven (7) days ahead of Campus Executive Committee meetings and fourteen (14) days ahead of General Executive meetings.',
      '14(vi)–(vii) QUORUM: Quorum for General Executive meetings shall be half (1/2) of its membership; quorum for Campus Executive Committee meetings shall be at least one-third (1/3) of all members. Where quorum is present, business on the agenda proceeds validly; otherwise a further sitting is scheduled.',
      '14(viii)–(xiii) PROTOCOL & CEREMONIES: Every BUMSA committee meeting shall open and close with a Du’a (supplication) led by the Imam or a member chosen by the presiding Chairperson. The agenda is read and approved before business commences, previous minutes are reviewed and signed by the presiding Chairperson, all BUMSA ceremonies adhere strictly to the Holy Quran and Sunnah, and the Annual BUMSA Assembly serves as the formal Handover Ceremony.',
    ],
    keyPoints: [
      'Campus Executive sits at least 3 times per semester; General Assembly convenes annually on a rotational basis.',
      'Quorum: 1/2 for General Executive, 1/3 for Campus Executive.',
      'All meetings open and close with Du’a and follow Quranic and Sunnah etiquette.',
    ],
  },
  {
    pageNumber: 19,
    sectionGroup: 'BUMSA Constitution',
    chapterLabel: 'Page 19 · Official Constitution · Article 15',
    title: 'The Five BUMSA Standing Committees',
    subtitle: 'Article 15 — Da’wa, Finance, Disciplinary, Publicity ("Moonlight") & Transport/Events',
    paragraphs: [
      '15(a)–(c) CONSTITUTION OF STANDING COMMITTEES: BUMSA Executive Committees establish standing committees beneficial to daily governance, each headed by a chairperson and comprising members reasonably necessary for effective execution.',
      '1. DA’WA COMMITTEE: Operates at campus level reporting to the General Da’wa Secretary; chaired by the Campus Da’wa Secretary with the Vice Chairperson, Imam, Deputy Imam, Mu’adhin, Sheikat, and up to 6 elected members. Duties: enlighten Muslim students through daily preaching, strengthen Islamic brotherhood, and propagate Islam across the University.',
      '2. FINANCE COMMITTEE: Chaired by the Campus Treasurer with the Vice Chairperson, Coordinator, Publicity Secretary, Students’ Imam, Projects Secretary, and 2 appointed members. Compiles committee mini-budgets into the annual campus budget, approves requisitions, prepares financial reports for Central Treasury, and recommends Halal revenue initiatives.',
      '3. DISCIPLINARY COMMITTEE: Operates university-wide, chaired by the BUMSA General Chairperson alongside Campus Vice Chairpersons and University Sheikhs. Adjudicates disciplinary cases according to Islamic rulings, recommends dismissals to the General Executive for final ruling, and partners with campus Da’wa Committees to uphold member discipline.',
      '4. PUBLICITY COMMITTEE ("THE MOONLIGHT"): Chaired by the Publicity Secretary with Deputy Imam, Campus Coordinator, and elected members; publishes BUMSA’s newsletter "The Moonlight" and manages public communications. 5. TRANSPORT AND EVENTS COMMITTEE: Chaired by the Campus Coordinator with Publicity Secretary, Treasurer, Projects Secretary, and elected members; organizes Islamic events within and outside campus and coordinates group travel.',
    ],
    keyPoints: [
      'Five constitutional standing committees power daily campus and inter-campus life.',
      'Publicity Committee manages BUMSA’s official newsletter "The Moonlight".',
      'Disciplinary Committee resolves member conduct matters under Islamic jurisprudence.',
    ],
  },
  {
    pageNumber: 20,
    sectionGroup: 'BUMSA Constitution',
    chapterLabel: 'Page 20 · Official Constitution · Articles 16, 17 & Appendix',
    title: 'Interpretation, Amendments, The BUMSA Oath & Appendix',
    subtitle: 'Articles 16 & 17 plus Constitutional Code of Conduct Appendix',
    paragraphs: [
      'ARTICLE 16 — INTERPRETATION AND AMENDMENTS: Authority to interpret and amend this Constitution is vested in the General Executive Committee acting on the advice, where necessary, of a qualified advocate appointed in consultation with any Campus Executive Committee. Any matter not expressly provided for in these Articles shall be decided by the Executive Committee and shall bind all affiliated associations and members.',
      'ARTICLE 17 — THE BUMSA OATH: All office bearers shall take the BUMSA Oath at the General Assembly, administered by the outgoing General Chairperson while holding and raising a copy of the Holy Quran in the right hand and a copy of this Constitution in the left hand:',
      '"In the Name of ALLAH, Most Gracious, Most Merciful, I [Name], when elected to high office of [Title] of Busitema University Muslim Students’ Association, do solemnly affirm, and beseech the guidance of ALLAH, to execute the duties conferred upon me by my office with determination, Dedication and Integrity and to uphold and defend the constitution of BUMSA and all it represents to the best of my ability. So help me ALLAH!"',
      'APPENDIX — COLLECTIVE MEMBER CONDUCT: In addition to Article 7 duties, all members shall: (i) participate directly in development projects, academic excellence, and self-discipline; (ii) practice constructive problem-solving rather than mere criticism and exhaust proper channels before escalating disputes; (iii) fulfill assigned duties diligently; (iv) observe University regulations and the Guild Constitution with impartiality; (v) practice collective responsibility and harmonize relations with Guild Ministers and Councilors; (vi) treat leadership as an opportunity to serve the Ummah; (vii) meet regularly to assess progress especially regarding the five daily prayers; and (viii)–(ix) maintain open communication with University administrators and foster unity free of divisive politics.',
    ],
    keyPoints: [
      'Oath of Office sworn holding the Holy Quran (right hand) and BUMSA Constitution (left hand).',
      'Constitutional interpretation vested in General Executive with qualified legal counsel when needed.',
      'Appendix establishes constructive Shura problem-solving, five daily prayers vigilance, and Guild harmony.',
    ],
    quote: {
      text: 'And hold firmly to the rope of Allah all together and do not become divided.',
      citation: 'Surah Ali Imran (3:103) · Guiding Spirit of BUMSA',
    },
  },
];
