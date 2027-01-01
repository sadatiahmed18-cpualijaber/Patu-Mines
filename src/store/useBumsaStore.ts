import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  BUMSA_CONSTITUTION_PDF,
  EXECUTIVE_PASSCODE,
  INITIAL_ACCOUNTS,
  INITIAL_ADMIN_NOTIFICATIONS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_DONATIONS,
  INITIAL_EVENTS,
  INITIAL_LEADERS,
  INITIAL_LIVE_FEED,
  INITIAL_MEMBERS,
  INITIAL_REMINDERS,
  INITIAL_WHATSAPP_GROUPS,
} from '../data/seedData';
import {AboutBookPage} from '../data/aboutAndConstitution';
import {
  extractTermStartYear,
  isYearCoordinator,
  parseYearNumber,
  progressCurrentCoordinators,
  syncCoordinatorRoleToYear,
} from '../utils/leadershipHelpers';
import {
  AdminNotification,
  AdminSessionInfo,
  Announcement,
  AuditLogEntry,
  BumsaEvent,
  CampusBrandingConfig,
  DailyAccessLog,
  DailyReminder,
  DelegatedAdminRecord,
  Donation,
  EmailNotificationRecord,
  LeaderProfile,
  LiveFeedCategory,
  LiveFeedItem,
  Member,
  MemberGender,
  MemberStatus,
  ProjectProduct,
  StudentAccount,
  WhatsappGroup,
} from '../types/bumsa';
import {
  deleteCloudAccessLog,
  deleteCloudAccount,
  deleteCloudMember,
  fetchCloudRegistrationsOnce,
  isVerifiedGrandAdminUser,
  markCloudNotifRead,
  recordDailyAccessToCloud,
  saveAdminNotificationToCloud,
  saveMemberRegistrationToCloud,
  saveStudentAccountToCloud,
  signInGrandAdminWithGoogle,
  signOutFirebaseAdmin,
  subscribeCloudRegistrationsForAdmin,
  subscribeFirebaseAuth,
  updateCloudMemberStatus,
} from '../lib/firebase';
import {buildDailyAccessLog, rememberAccessLogSent} from '../utils/accessTracker';
import type {User as FirebaseUser} from 'firebase/auth';

const DB_STORAGE_KEY = 'bumsa_nagongera_db_v1';
const SESSION_STORAGE_KEY = 'bumsa_nagongera_session_v1';
const SERVER_SYNC_TIMESTAMP_KEY = 'bumsa_server_updated_at_v1';
const SERVER_PENDING_ADMIN_SYNC_KEY = 'bumsa_pending_admin_sync_v1';
const PENDING_REG_OUTBOX_KEY = 'bumsa_pending_registrations_v1';
const ACCOUNT_RECONCILED_PREFIX = 'bumsa_acc_reconciled_v1:';
const CURRENT_SCHEMA_VERSION = 24;
const AUTO_UPDATE_STORAGE_KEY = 'bumsa_auto_update_v1';
const DEFAULT_PRIMARY_ADMIN_EMAIL = 'bategasadati10@gmail.com';
const DEFAULT_PRIMARY_ADMIN_NAME = 'Ahmed Sadati';
const DEFAULT_LEADERSHIP_TERM = '2026 / 2027';

export function isAutoUpdateEnabled(): boolean {
  try {
    return localStorage.getItem(AUTO_UPDATE_STORAGE_KEY) !== '0';
  } catch {
    return true;
  }
}

function normalizeTermKey(term?: string): string {
  return (term ?? '').trim().toLowerCase().replace(/\s+/g, '');
}

function normalizeLeaderCorrections(list: LeaderProfile[]): {
  leaders: LeaderProfile[];
  changed: boolean;
} {
  let changed = false;
  const leaders = list.map((leader) => {
    const nameLower = (leader.fullName ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
    const titleLower = (leader.title ?? '').trim().toLowerCase();
    const portfolioLower = (leader.portfolio ?? '').trim().toLowerCase();

    let next = leader;
    const isWaiswaIman =
      leader.id === 'ldr-2026-chairperson' ||
      (nameLower.includes('waiswa') && nameLower.includes('iman'));
    if (
      isWaiswaIman &&
      (titleLower.includes('vice') ||
        titleLower === 'chairperson nagongera campus' ||
        portfolioLower.includes('vice') ||
        portfolioLower === 'chairperson nagongera campus')
    ) {
      next = {...next, title: 'Chairperson', portfolio: 'Chairperson'};
      changed = true;
    }

    const isMasimoShamina =
      leader.id === 'ldr-2026-female-coord-y2' ||
      (nameLower.includes('masimo') && nameLower.includes('shamina'));
    if (isMasimoShamina && next.fullName !== 'Masibo Shamina') {
      next = {...next, fullName: 'Masibo Shamina'};
      changed = true;
    }

    const isNambeherwaSharifah =
      leader.id === 'ldr-2026-shekhat' ||
      (nameLower.includes('nambeherwa') && nameLower.includes('sharifah'));
    if (isNambeherwaSharifah && next.fullName.toLowerCase().includes('nambeherwa')) {
      next = {...next, fullName: 'Nambehera Sharifah'};
      changed = true;
    }

    const isWasswa2025 =
      leader.id === 'ldr-2025-11' ||
      (nameLower.includes('wasswa') &&
        (nameLower.includes('ashraf') || nameLower.includes('ashiraf')) &&
        normalizeTermKey(leader.term) === '2025/2026');
    if (
      isWasswa2025 &&
      (titleLower === 'chief advisor' || portfolioLower === 'chief advisor')
    ) {
      next = {
        ...next,
        rankOrder: 1,
        title: 'Chairperson',
        portfolio: 'Chairperson',
        wing: 'Nagongera Campus Executive',
        mandate:
          'Presided over the 2025/2026 BUMSA Nagongera Campus Executive, representing Muslim students and overseeing association governance.',
      };
      changed = true;
    }

    const isHamis2025 =
      leader.id === 'ldr-2025-9' ||
      (nameLower.includes('ssentumbwe') &&
        nameLower.includes('hamis') &&
        normalizeTermKey(leader.term) === '2025/2026');
    if (
      isHamis2025 &&
      next.photoUrl === '/assets/leaders_2024/ssentumbwe_hamis.jpg'
    ) {
      next = {
        ...next,
        photoUrl: '/assets/leaders_2025/ssentumbwe_hamis.jpg',
      };
      changed = true;
    }

    const isMakiika2025 =
      leader.id === 'ldr-2025-6' ||
      (nameLower.includes('makiika') &&
        nameLower.includes('abdul') &&
        normalizeTermKey(leader.term) === '2025/2026');
    if (
      isMakiika2025 &&
      (next.title !== 'Dawa Secretary' ||
        next.portfolio !== 'Dawa Secretary' ||
        next.fullName !== 'MAKIIKA Abdul Rahman')
    ) {
      next = {
        ...next,
        fullName: 'MAKIIKA Abdul Rahman',
        title: 'Dawa Secretary',
        portfolio: 'Dawa Secretary',
        wing: 'Standing Committees',
        mandate:
          'Led campus Dawah circles, Halaqah sessions, Quran teaching, and Islamic outreach during the 2025/2026 term.',
      };
      changed = true;
    }

    const isAziz2025 =
      leader.id === 'ldr-2025-12' ||
      (nameLower.includes('lubega') &&
        nameLower.includes('aziz') &&
        normalizeTermKey(leader.term) === '2025/2026');
    if (
      isAziz2025 &&
      (next.title !== 'Ass Dawa Secretary' || next.portfolio !== 'Ass Dawa Secretary')
    ) {
      next = {
        ...next,
        title: 'Ass Dawa Secretary',
        portfolio: 'Ass Dawa Secretary',
        wing: 'Standing Committees',
        mandate:
          'Supported campus Dawah circles, Halaqah sessions, Quran teaching, and Islamic outreach alongside the Dawa Secretary during the 2025/2026 term.',
      };
      changed = true;
    }

    return next;
  });

  const hasNangobi2025 = leaders.some((leader) => {
    const nameLower = (leader.fullName ?? '').trim().toLowerCase();
    return (
      leader.id === 'ldr-2025-ass-campus-coord' ||
      (nameLower.includes('nangobi') &&
        nameLower.includes('shagida') &&
        normalizeTermKey(leader.term) === '2025/2026')
    );
  });

  if (!hasNangobi2025) {
    leaders.push({
      id: 'ldr-2025-ass-campus-coord',
      rankOrder: 16,
      fullName: 'Nangobi Shagida',
      title: 'Ass Campus Coordinator',
      wing: 'Standing Committees',
      portfolio: 'Ass Campus Coordinator',
      facultyProgram: 'Busitema University — Nagongera Campus',
      yearOfStudy: 'Executive',
      term: '2025 / 2026',
      email: '',
      phone: '',
      photoUrl: '/assets/aistudio/IMG-20261221-WA0001_39d8750c.jpg',
      mandate:
        'Assisted campus-wide student mobilization, coordination, and communication across BUMSA Nagongera activities during the 2025/2026 term.',
    });
    changed = true;
  }

  return {leaders, changed};
}

function normalizeScheduleCorrections(
  events: BumsaEvent[],
  liveFeed: LiveFeedItem[]
): {events: BumsaEvent[]; liveFeed: LiveFeedItem[]; changed: boolean} {
  let changed = false;

  const nextEvents = events.map((ev) => {
    const titleLower = (ev.title ?? '').toLowerCase();
    const isFridayNightDarasa =
      ev.id === 'evt-3' || titleLower.includes('friday night darasa');
    if (
      isFridayNightDarasa &&
      (ev.startTime === '19:45' ||
        ev.endTime === '21:15' ||
        !(ev.venue ?? '').toLowerCase().includes('masajid noor'))
    ) {
      changed = true;
      return {
        ...ev,
        title: 'Friday Night Darasa at Masajid Noor (TC Mosque, Nagongera)',
        startTime: '19:20',
        endTime: '20:10',
        venue: 'Masajid Noor (TC Mosque, Nagongera Town Council)',
        description:
          "Weekly Friday night Darasa held at Masajid Noor, the Town Council mosque in Nagongera, from 7:20 PM to 8:10 PM, converging all Muslims in BUMSA and all Muslims of Nagongera Town Council, led by the Da'wah Department.",
      };
    }

    const isSundayDarasa =
      ev.id === 'evt-4' || titleLower.includes('weekly sunday darasa');
    if (
      isSundayDarasa &&
      (ev.startTime === '16:00' || ev.endTime === '17:45')
    ) {
      changed = true;
      return {
        ...ev,
        startTime: '08:50',
        endTime: '12:00',
        description:
          "Weekly Sunday Islamic Darasa and Quran/Fiqh study circle from 8:50 AM until noon (12:00 PM), led by the BUMSA Nagongera Da'wah Department.",
      };
    }

    return ev;
  });

  const nextLiveFeed = liveFeed.map((item) => {
    const titleLower = (item.title ?? '').toLowerCase();
    const msgLower = (item.message ?? '').toLowerCase();

    if (
      item.id === 'feed-1' ||
      (titleLower.includes('friday night') && !msgLower.includes('masajid noor'))
    ) {
      if (
        !msgLower.includes('masajid noor') ||
        !msgLower.includes('7:20 pm') ||
        !msgLower.includes('8:10 pm')
      ) {
        changed = true;
        return {
          ...item,
          title: 'Friday Sermons & Friday Night Darasa at Masajid Noor — Nagongera',
          message:
            'Assalamu Alaikum! Join the Campus Mosque daily for the five congregational prayers, Friday Sermons (1:00 PM), and Friday Night Darasa at Masajid Noor (the TC Mosque in Nagongera) from 7:20 PM to 8:10 PM, converging all BUMSA and Town Muslims.',
        };
      }
    }

    if (
      item.id === 'feed-2' ||
      (titleLower.includes('sunday darasa') && msgLower.includes('4:00 pm'))
    ) {
      if (msgLower.includes('4:00 pm') || !msgLower.includes('8:50 am')) {
        changed = true;
        return {
          ...item,
          message:
            "Every Sunday from 8:50 AM till noon (12:00 PM EAT), join the Da'wah Department at Nagongera Campus Mosque for weekly Tafsir, Fiqh, and Quran revision.",
        };
      }
    }

    return item;
  });

  return {events: nextEvents, liveFeed: nextLiveFeed, changed};
}

function normalizeWhatsappAndFeedAttribution(
  whatsappGroups: WhatsappGroup[],
  liveFeed: LiveFeedItem[]
): {whatsappGroups: WhatsappGroup[]; liveFeed: LiveFeedItem[]; changed: boolean} {
  let changed = false;

  const nextGroups = whatsappGroups.map((grp) => {
    const digits = (grp.adminPhone ?? '').replace(/\D/g, '');
    if (
      !digits ||
      digits === '256756390118' ||
      digits === '0756390118' ||
      digits === '256754334215' ||
      digits === '0754334215'
    ) {
      changed = true;
      return {...grp, adminPhone: '256752637862'};
    }
    return grp;
  });

  const nextFeed = liveFeed.map((item) => {
    if ((item.postedBy ?? '').toLowerCase().includes('admin')) {
      changed = true;
      return {...item, postedBy: 'BUMSA Nagongera'};
    }
    return item;
  });

  return {whatsappGroups: nextGroups, liveFeed: nextFeed, changed};
}

const STALE_SEED_ANNOUNCEMENT_AUTHORS = new Set([
  'shk. ahmed sadati',
  'nabirye mariam fatuma',
  'waiswa hamza muzamil',
  'kato sulaiman hassan',
]);

function normalizeSeededAnnouncements(
  announcements: Announcement[]
): {announcements: Announcement[]; changed: boolean} {
  let changed = false;
  const seedById = new Map(INITIAL_ANNOUNCEMENTS.map((a) => [a.id, a]));
  const next = announcements.map((ann) => {
    const seed = seedById.get(ann.id);
    if (!seed) return ann;
    const authorLower = (ann.authorName ?? '').trim().toLowerCase();
    const needsLink =
      !ann.concernedLeaderIds?.length ||
      STALE_SEED_ANNOUNCEMENT_AUTHORS.has(authorLower);
    if (!needsLink) return ann;
    changed = true;
    return {
      ...ann,
      authorName: seed.authorName,
      authorRole: seed.authorRole,
      leadershipTerm: seed.leadershipTerm,
      concernedLeaderIds: seed.concernedLeaderIds,
      body: STALE_SEED_ANNOUNCEMENT_AUTHORS.has(authorLower) ? seed.body : ann.body,
    };
  });
  return {announcements: next, changed};
}

function reindexLeadersByTerm(list: LeaderProfile[]): LeaderProfile[] {
  const counters = new Map<string, number>();
  return list.map((item) => {
    const key = normalizeTermKey(item.term || DEFAULT_LEADERSHIP_TERM);
    const nextRank = (counters.get(key) ?? 0) + 1;
    counters.set(key, nextRank);
    return {...item, rankOrder: nextRank};
  });
}

const LEGACY_SEEDED_EVENT_IDS = new Set(['evt-1', 'evt-2', 'evt-3', 'evt-4', 'evt-5']);
const LEGACY_SEEDED_LEADER_IDS = new Set([
  'ldr-1',
  'ldr-2',
  'ldr-3',
  'ldr-4',
  'ldr-5',
  'ldr-6',
  'ldr-7',
  'ldr-8',
]);
const LEGACY_SEEDED_WA_IDS = new Set([
  'wa-general',
  'wa-brothers',
  'wa-sisters',
  'wa-academics',
  'wa-welfare',
]);

export function todayIsoLocal(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Kampala',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function deriveYearOfEntry(regNumber?: string, createdAt?: string): string {
  const regMatch = (regNumber ?? '').match(/\/(20\d{2})\//);
  if (regMatch?.[1]) return regMatch[1];
  const createdMatch = (createdAt ?? '').match(/^(20\d{2})/);
  if (createdMatch?.[1]) return createdMatch[1];
  return '2024';
}

export function estimateGraduationDate(yearOfStudy: string): string {
  const lower = yearOfStudy.toLowerCase();
  if (lower.includes('graduated') || lower.includes('alumni')) {
    return todayIsoLocal();
  }
  if (lower.includes('year 1')) return '2029-06-15';
  if (lower.includes('year 2')) return '2028-06-15';
  if (lower.includes('year 3') || lower.includes('year 4')) return '2027-06-15';
  return '2028-06-15';
}

export function hasFinishedStudies(yearOfStudy?: string, graduationDate?: string): boolean {
  const lower = (yearOfStudy ?? '').toLowerCase();
  if (lower.includes('graduated') || lower.includes('alumni')) {
    return true;
  }
  if (graduationDate && /^\d{4}-\d{2}-\d{2}$/.test(graduationDate)) {
    return graduationDate <= todayIsoLocal();
  }
  return false;
}

function renameBategaToAhmed(text: string): string {
  return text
    .replace(/Batega Sadati Twaha/gi, 'Ahmed Sadati')
    .replace(/Batega Sadati/gi, 'Ahmed Sadati');
}

export interface BumsaDatabaseState {
  schemaVersion: number;
  primaryAdminName: string;
  primaryAdminEmail: string;
  adminPasscode: string;
  delegatedAdmins: DelegatedAdminRecord[];
  members: Member[];
  events: BumsaEvent[];
  donations: Donation[];
  announcements: Announcement[];
  reminders: DailyReminder[];
  leaders: LeaderProfile[];
  currentLeadershipTerm: string;
  accounts: StudentAccount[];
  liveFeed: LiveFeedItem[];
  whatsappGroups: WhatsappGroup[];
  adminNotifications: AdminNotification[];
  emailNotifications: EmailNotificationRecord[];
  auditLogs: AuditLogEntry[];
  branding: CampusBrandingConfig;
  customAboutPages: AboutBookPage[];
  projectProducts: ProjectProduct[];
}

interface SessionState {
  currentUserId: string | null;
  adminSession: AdminSessionInfo | null;
}

export const DEFAULT_BRANDING: CampusBrandingConfig = {
  constitutionTitle:
    "The Constitution of Busitema University Muslim Students' Association (BUMSA)",
  constitutionFileName: 'BUMSA_Constitution_2020.pdf',
  constitutionPdfDataUrl: BUMSA_CONSTITUTION_PDF,
  constitutionUpdatedAt: 'Adopted 2020 · BUMSA Assembly 2019/2020',
};

function getDefaultDatabase(): BumsaDatabaseState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    primaryAdminName: DEFAULT_PRIMARY_ADMIN_NAME,
    primaryAdminEmail: DEFAULT_PRIMARY_ADMIN_EMAIL,
    adminPasscode: EXECUTIVE_PASSCODE,
    delegatedAdmins: [],
    members: INITIAL_MEMBERS,
    events: INITIAL_EVENTS,
    donations: INITIAL_DONATIONS,
    announcements: INITIAL_ANNOUNCEMENTS,
    reminders: INITIAL_REMINDERS,
    leaders: INITIAL_LEADERS,
    currentLeadershipTerm: DEFAULT_LEADERSHIP_TERM,
    accounts: INITIAL_ACCOUNTS,
    liveFeed: INITIAL_LIVE_FEED,
    whatsappGroups: INITIAL_WHATSAPP_GROUPS,
    adminNotifications: INITIAL_ADMIN_NOTIFICATIONS,
    emailNotifications: [],
    auditLogs: INITIAL_AUDIT_LOGS,
    branding: DEFAULT_BRANDING,
    customAboutPages: [],
    projectProducts: [],
  };
}

function reconcileAlumniState(
  members: Member[],
  accounts: StudentAccount[],
  auditLogs: AuditLogEntry[]
): {members: Member[]; accounts: StudentAccount[]; auditLogs: AuditLogEntry[]} {
  const alumniKeys = new Set<string>();
  const photoByReg = new Map<string, string>();
  const photoByEmail = new Map<string, string>();

  const rememberPhoto = (regNumber: string, email: string, photo?: string) => {
    if (!photo) return;
    const regKey = regNumber.trim().toUpperCase();
    const emailKey = email.trim().toLowerCase();
    if (regKey && !photoByReg.has(regKey)) photoByReg.set(regKey, photo);
    if (emailKey && !photoByEmail.has(emailKey)) photoByEmail.set(emailKey, photo);
  };

  for (const m of members) {
    rememberPhoto(m.regNumber, m.email, m.photoDataUrl);
    if (m.status === 'Alumni' || hasFinishedStudies(m.yearOfStudy, m.graduationDate)) {
      if (m.regNumber) alumniKeys.add(m.regNumber.trim().toUpperCase());
      if (m.email) alumniKeys.add(m.email.trim().toLowerCase());
    }
  }
  for (const acc of accounts) {
    rememberPhoto(acc.regNumber, acc.email, acc.photoDataUrl);
    if (
      acc.membershipStatus === 'Alumni' ||
      hasFinishedStudies(acc.yearOfStudy, acc.graduationDate)
    ) {
      if (acc.regNumber) alumniKeys.add(acc.regNumber.trim().toUpperCase());
      if (acc.email) alumniKeys.add(acc.email.trim().toLowerCase());
    }
  }

  const newLogs: AuditLogEntry[] = [];
  const stamp = formatEatTimestamp();

  const updatedMembers = members.map((m) => {
    const regKey = m.regNumber.trim().toUpperCase();
    const emailKey = m.email.trim().toLowerCase();
    const syncedPhoto =
      m.photoDataUrl || photoByReg.get(regKey) || photoByEmail.get(emailKey) || undefined;
    const shouldBeAlumni =
      hasFinishedStudies(m.yearOfStudy, m.graduationDate) ||
      alumniKeys.has(regKey) ||
      alumniKeys.has(emailKey);
    if (shouldBeAlumni && m.status !== 'Alumni') {
      newLogs.push({
        id: makeId('log'),
        actor: 'System Alumni Transition',
        action: 'Auto-Transitioned Member to Alumni',
        target: `${m.fullName} (${m.regNumber})`,
        timestamp: stamp,
      });
      return {
        ...m,
        photoDataUrl: syncedPhoto,
        status: 'Alumni' as const,
        yearOfStudy: 'Alumni (Graduated)',
        graduationDate: m.graduationDate || todayIsoLocal(),
      };
    }
    if (syncedPhoto && syncedPhoto !== m.photoDataUrl) {
      return {...m, photoDataUrl: syncedPhoto};
    }
    return m;
  });

  const updatedAccounts = accounts.map((acc) => {
    const regKey = acc.regNumber.trim().toUpperCase();
    const emailKey = acc.email.trim().toLowerCase();
    const syncedPhoto =
      acc.photoDataUrl || photoByReg.get(regKey) || photoByEmail.get(emailKey) || undefined;
    const matchedMember = updatedMembers.find(
      (m) =>
        m.regNumber.trim().toUpperCase() === regKey ||
        m.email.trim().toLowerCase() === emailKey
    );
    const shouldBeAlumni =
      hasFinishedStudies(acc.yearOfStudy, acc.graduationDate) ||
      alumniKeys.has(regKey) ||
      alumniKeys.has(emailKey);
    const normalizedFields = {
      photoDataUrl: syncedPhoto,
      gender: acc.gender ?? matchedMember?.gender,
      yearOfEntry: acc.yearOfEntry || matchedMember?.yearOfEntry || deriveYearOfEntry(acc.regNumber, acc.createdAt),
      hostel: acc.hostel ?? matchedMember?.hostel ?? matchedMember?.residence,
      placeOfResidence: acc.placeOfResidence ?? matchedMember?.placeOfResidence,
      nextOfKin: acc.nextOfKin ?? matchedMember?.nextOfKin,
    };
    if (shouldBeAlumni && acc.membershipStatus !== 'Alumni') {
      return {
        ...acc,
        ...normalizedFields,
        membershipStatus: 'Alumni' as const,
        yearOfStudy: 'Alumni (Graduated)',
        graduationDate: acc.graduationDate || todayIsoLocal(),
      };
    }
    return {
      ...acc,
      ...normalizedFields,
      graduationDate: acc.graduationDate || estimateGraduationDate(acc.yearOfStudy),
      membershipStatus: acc.membershipStatus ?? ('Active' as const),
      profileEditCount: acc.profileEditCount ?? 0,
      revisedSurahs: acc.revisedSurahs ?? {},
    };
  });

  return {
    members: updatedMembers,
    accounts: updatedAccounts,
    auditLogs: newLogs.length > 0 ? [...newLogs, ...auditLogs].slice(0, 60) : auditLogs,
  };
}

function migrateAccountsToV3(accounts: StudentAccount[]): StudentAccount[] {
  let hasOwner = false;
  const mapped: StudentAccount[] = accounts.map((acc): StudentAccount => {
    const emailLower = acc.email.toLowerCase();
    if (emailLower === 'bategasadati10@gmail.com' || emailLower === 'sadatiahmed18@gmail.com') {
      hasOwner = true;
      return {
        ...acc,
        email: DEFAULT_PRIMARY_ADMIN_EMAIL,
        fullName: 'Ahmed Sadati',
        role: 'admin' as const,
        isPrimaryAdmin: true,
        graduationDate: acc.graduationDate || '2027-06-15',
        membershipStatus: acc.membershipStatus ?? 'Active',
        profileEditCount: acc.profileEditCount ?? 0,
        revisedSurahs: acc.revisedSurahs ?? {},
      };
    }
    if (acc.email.toLowerCase() === 'admin@bumsa.ac.ug') {
      return {
        ...acc,
        role: 'student' as const,
        isPrimaryAdmin: false,
        graduationDate: acc.graduationDate || estimateGraduationDate(acc.yearOfStudy),
        membershipStatus: acc.membershipStatus ?? 'Active',
        profileEditCount: acc.profileEditCount ?? 0,
        revisedSurahs: acc.revisedSurahs ?? {},
      };
    }
    return {
      ...acc,
      fullName: renameBategaToAhmed(acc.fullName),
      isPrimaryAdmin: false,
      graduationDate: acc.graduationDate || estimateGraduationDate(acc.yearOfStudy),
      membershipStatus: acc.membershipStatus ?? 'Active',
      profileEditCount: acc.profileEditCount ?? 0,
      revisedSurahs: acc.revisedSurahs ?? {},
    };
  });
  if (!hasOwner) {
    const ownerSeed = INITIAL_ACCOUNTS.find((a) => a.email === DEFAULT_PRIMARY_ADMIN_EMAIL);
    if (ownerSeed) mapped.unshift(ownerSeed);
  }
  return mapped;
}

function migrateMembersToV3(members: Member[]): Member[] {
  return members.map((m) => ({
    ...m,
    fullName: renameBategaToAhmed(m.fullName),
    graduationDate: m.graduationDate || estimateGraduationDate(m.yearOfStudy),
  }));
}

function migrateEventsToV3(events: BumsaEvent[]): BumsaEvent[] {
  const customAdminEvents = events.filter((e) => !LEGACY_SEEDED_EVENT_IDS.has(e.id));
  return [...INITIAL_EVENTS, ...customAdminEvents];
}

function migrateWhatsappGroupsToV3(groups: WhatsappGroup[]): WhatsappGroup[] {
  const oldGeneral = groups.find((g) => g.id === 'wa-general');
  const upgradedDefaults = INITIAL_WHATSAPP_GROUPS.map((g) => {
    if (g.id === 'wa-general' && oldGeneral) {
      return {
        ...g,
        inviteUrl: oldGeneral.inviteUrl || g.inviteUrl,
        adminPhone: oldGeneral.adminPhone || g.adminPhone,
      };
    }
    return g;
  });
  const customGroups = groups.filter((g) => !LEGACY_SEEDED_WA_IDS.has(g.id));
  return [...upgradedDefaults, ...customGroups];
}

function loadDatabase(): BumsaDatabaseState {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) return getDefaultDatabase();
    const parsed = JSON.parse(raw) as Partial<BumsaDatabaseState>;
    const defaults = getDefaultDatabase();
    const storedVersion = parsed.schemaVersion ?? 1;
    const needsV2 = storedVersion < 2;
    const needsV3 = storedVersion < 3;
    const needsV4 = storedVersion < 4;
    const needsV6 = storedVersion < 6;
    const needsV7 = storedVersion < 7;
    const needsV8 = storedVersion < 8;
    const needsV9 = storedVersion < 9;
    const needsV10 = storedVersion < 10;
    const needsV11 = storedVersion < 11;
    const needsV12 = storedVersion < 12;
    const needsV13 = storedVersion < 13;
    const needsV14 = storedVersion < 14;
    const needsV15 = storedVersion < 15;
    const needsV19 = storedVersion < 19;
    const needsV20 = storedVersion < 20;
    const needsV21 = storedVersion < 21;
    const needsV22 = storedVersion < 22;
    const needsV23 = storedVersion < 23;
    const needsV24 = storedVersion < 24;

    const rawAccounts = Array.isArray(parsed.accounts) ? parsed.accounts : defaults.accounts;
    const rawMembers = Array.isArray(parsed.members) ? parsed.members : defaults.members;
    const rawEvents = Array.isArray(parsed.events) ? parsed.events : defaults.events;
    const rawGroups = Array.isArray(parsed.whatsappGroups)
      ? parsed.whatsappGroups
      : defaults.whatsappGroups;
    const rawLeaders = Array.isArray(parsed.leaders) ? parsed.leaders : defaults.leaders;
    const rawAnnouncements = Array.isArray(parsed.announcements)
      ? parsed.announcements
      : defaults.announcements;
    const rawReminders = Array.isArray(parsed.reminders) ? parsed.reminders : defaults.reminders;
    const rawLiveFeed = Array.isArray(parsed.liveFeed) ? parsed.liveFeed : defaults.liveFeed;
    const rawAuditLogs = Array.isArray(parsed.auditLogs) ? parsed.auditLogs : defaults.auditLogs;

    const validFiveDigitPasscode =
      !needsV2 &&
      typeof parsed.adminPasscode === 'string' &&
      /^\d{5}$/.test(parsed.adminPasscode)
        ? parsed.adminPasscode
        : EXECUTIVE_PASSCODE;

    const migratedAccountsBase = needsV3 ? migrateAccountsToV3(rawAccounts) : rawAccounts;
    const migratedMembersBase = needsV3 ? migrateMembersToV3(rawMembers) : rawMembers;
    let foundGrandAdminAccount = false;
    const migratedAccounts = needsV24
      ? migratedAccountsBase.map((acc) => {
          const emailLower = acc.email.trim().toLowerCase();
          const isGrandAdmin =
            acc.isPrimaryAdmin ||
            acc.id === 'acc-student-1' ||
            emailLower === DEFAULT_PRIMARY_ADMIN_EMAIL ||
            emailLower === 'sadatiahmed18@gmail.com';
          if (isGrandAdmin && !foundGrandAdminAccount) {
            foundGrandAdminAccount = true;
            return {
              ...acc,
              email: DEFAULT_PRIMARY_ADMIN_EMAIL,
              role: 'admin' as const,
              isPrimaryAdmin: true,
            };
          }
          return {
            ...acc,
            role: 'student' as const,
            isPrimaryAdmin: false,
          };
        })
      : migratedAccountsBase;
    if (needsV24 && !foundGrandAdminAccount) {
      const ownerSeed = INITIAL_ACCOUNTS.find((a) => a.email === DEFAULT_PRIMARY_ADMIN_EMAIL);
      if (ownerSeed) {
        migratedAccounts.unshift({...ownerSeed, role: 'admin', isPrimaryAdmin: true});
      }
    }
    const migratedMembers =
      needsV24 || needsV6
        ? migratedMembersBase.map((m) =>
            m.email.trim().toLowerCase() === 'sadatiahmed18@gmail.com'
              ? {...m, email: DEFAULT_PRIMARY_ADMIN_EMAIL}
              : m
          )
        : migratedMembersBase;
    const migratedEvents = needsV3 ? migrateEventsToV3(rawEvents) : rawEvents;
    const migratedGroups = needsV3 ? migrateWhatsappGroupsToV3(rawGroups) : rawGroups;
    const renamedLeaders = needsV3
      ? rawLeaders.map((l) => ({...l, fullName: renameBategaToAhmed(l.fullName)}))
      : rawLeaders;
    const baseLeaders = needsV4
      ? renamedLeaders.filter((l) => !LEGACY_SEEDED_LEADER_IDS.has(l.id))
      : renamedLeaders;
    const matchSeedLeader = (existing: LeaderProfile, seedLdr: LeaderProfile) => {
      if (existing.id === seedLdr.id) return true;
      const existingName = existing.fullName.trim().toLowerCase().replace(/\s+/g, ' ');
      const seedName = seedLdr.fullName.trim().toLowerCase().replace(/\s+/g, ' ');
      const sameTermOrCurrent =
        normalizeTermKey(existing.term || DEFAULT_LEADERSHIP_TERM) ===
        normalizeTermKey(seedLdr.term);
      if (existingName === seedName && sameTermOrCurrent) return true;
      if (
        seedLdr.id === 'ldr-2026-chairperson' &&
        existingName.includes('waiswa') &&
        existingName.includes('iman') &&
        sameTermOrCurrent
      ) {
        return true;
      }
      if (
        seedLdr.id === 'ldr-2026-female-coord-y2' &&
        (existingName.includes('masimo') || existingName.includes('masibo')) &&
        existingName.includes('shamina') &&
        sameTermOrCurrent
      ) {
        return true;
      }
      return false;
    };

    const leadersWithV7 = needsV7 || needsV8 || needsV9 || needsV10 || needsV11 || needsV12 || needsV13 || needsV14 || needsV15 || needsV19 || needsV20 || needsV21 || needsV22 || needsV23
      ? [
          ...baseLeaders.map((existing) => {
            if (!needsV8 && !needsV9 && !needsV10 && !needsV11 && !needsV12 && !needsV13 && !needsV14 && !needsV15 && !needsV22 && !needsV23) return existing;
            const matchedSeed = INITIAL_LEADERS.find((seedLdr) =>
              matchSeedLeader(existing, seedLdr)
            );
            if (!matchedSeed) return existing;
            const shouldFillPhoto =
              (needsV9 &&
                (!existing.photoUrl ||
                  !existing.photoUrl.trim() ||
                  matchedSeed.id === 'ldr-2026-chairperson' ||
                  existing.photoUrl.includes('IMG-20261217-WA0010_be2db80e'))) ||
              (needsV10 &&
                matchedSeed.id === 'ldr-2026-4' &&
                (!existing.photoUrl ||
                  !existing.photoUrl.trim() ||
                  existing.photoUrl === '/assets/leaders/ahmed_sadati.jpg'));
            const shouldUpdateChairpersonTitle =
              (needsV13 || needsV14) && matchedSeed.id === 'ldr-2026-chairperson';
            const shouldFixMasiboName =
              (needsV13 || needsV14) && matchedSeed.id === 'ldr-2026-female-coord-y2';
            return {
              ...existing,
              rankOrder: matchedSeed.rankOrder,
              ...(shouldFillPhoto ? {photoUrl: matchedSeed.photoUrl} : {}),
              ...(shouldUpdateChairpersonTitle
                ? {title: matchedSeed.title, portfolio: matchedSeed.portfolio}
                : {}),
              ...(shouldFixMasiboName ? {fullName: matchedSeed.fullName} : {}),
            };
          }),
          ...INITIAL_LEADERS.filter(
            (seedLdr) =>
              !baseLeaders.some((existing) => matchSeedLeader(existing, seedLdr))
          ),
        ]
      : baseLeaders;
    const normalizedLeaders = normalizeLeaderCorrections(leadersWithV7).leaders;
    const seenLeaderKeys = new Set<string>();
    const dedupedLeaders = normalizedLeaders.filter((leader) => {
      const key = `${leader.fullName.trim().toLowerCase().replace(/\s+/g, ' ')}::${normalizeTermKey(leader.term || DEFAULT_LEADERSHIP_TERM)}`;
      if (seenLeaderKeys.has(key)) return false;
      seenLeaderKeys.add(key);
      return true;
    });
    const migratedLeaders = reindexLeadersByTerm(
      [...dedupedLeaders].sort((a, b) => a.rankOrder - b.rankOrder)
    );
    const migratedAnnouncements = needsV3
      ? rawAnnouncements.map((a) => ({...a, authorName: renameBategaToAhmed(a.authorName)}))
      : rawAnnouncements;
    const migratedReminders = needsV3
      ? rawReminders.map((r) => ({...r, author: renameBategaToAhmed(r.author)}))
      : rawReminders;
    const migratedLiveFeed = needsV3
      ? rawLiveFeed.map((f) => ({...f, postedBy: renameBategaToAhmed(f.postedBy)}))
      : rawLiveFeed;
    const migratedAuditLogs = needsV3
      ? rawAuditLogs.map((l) => ({
          ...l,
          actor: renameBategaToAhmed(l.actor),
          target: renameBategaToAhmed(l.target),
        }))
      : rawAuditLogs;

    const reconciled = reconcileAlumniState(
      migratedMembers,
      migratedAccounts,
      migratedAuditLogs
    );

    const primaryAccountFallback = reconciled.accounts.find((a) => a.isPrimaryAdmin);
    const rawPrimaryEmail =
      typeof parsed.primaryAdminEmail === 'string' && parsed.primaryAdminEmail.includes('@')
        ? parsed.primaryAdminEmail.trim().toLowerCase()
        : (primaryAccountFallback?.email ?? DEFAULT_PRIMARY_ADMIN_EMAIL);
    const primaryAdminEmail =
      needsV24 || rawPrimaryEmail === 'sadatiahmed18@gmail.com'
        ? DEFAULT_PRIMARY_ADMIN_EMAIL
        : rawPrimaryEmail;
    const primaryAdminName =
      typeof parsed.primaryAdminName === 'string' && parsed.primaryAdminName.trim()
        ? parsed.primaryAdminName.trim()
        : (primaryAccountFallback?.fullName ?? DEFAULT_PRIMARY_ADMIN_NAME);
    const delegatedAdmins: DelegatedAdminRecord[] = [];

    const effectiveTerm =
      typeof parsed.currentLeadershipTerm === 'string' && parsed.currentLeadershipTerm.trim()
        ? parsed.currentLeadershipTerm.trim()
        : DEFAULT_LEADERSHIP_TERM;
    const progressedLeaders = progressCurrentCoordinators(
      migratedLeaders,
      effectiveTerm
    ).leaders;
    const normalizedAnnouncements = normalizeSeededAnnouncements(
      migratedAnnouncements
    ).announcements;
    const normalizedSchedule = normalizeScheduleCorrections(
      migratedEvents,
      migratedLiveFeed
    );
    const normalizedContactAndFeed = normalizeWhatsappAndFeedAttribution(
      migratedGroups,
      normalizedSchedule.liveFeed
    );

    const membersWithAllAccounts = ensureAccountsRepresentedInMembers(
      reconciled.members,
      reconciled.accounts,
      primaryAdminEmail
    );

    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      primaryAdminName,
      primaryAdminEmail,
      adminPasscode: validFiveDigitPasscode,
      delegatedAdmins,
      members: membersWithAllAccounts,
      events: normalizedSchedule.events,
      donations: Array.isArray(parsed.donations) ? parsed.donations : defaults.donations,
      announcements: normalizedAnnouncements,
      reminders: migratedReminders,
      leaders: progressedLeaders,
      currentLeadershipTerm: effectiveTerm,
      accounts: reconciled.accounts,
      liveFeed: normalizedContactAndFeed.liveFeed,
      whatsappGroups: normalizedContactAndFeed.whatsappGroups,
      adminNotifications: Array.isArray(parsed.adminNotifications)
        ? parsed.adminNotifications
        : defaults.adminNotifications,
      emailNotifications: Array.isArray(parsed.emailNotifications)
        ? parsed.emailNotifications
        : [],
      auditLogs: reconciled.auditLogs,
      branding:
        parsed.branding && typeof parsed.branding === 'object'
          ? {
              ...DEFAULT_BRANDING,
              ...parsed.branding,
              constitutionPdfDataUrl:
                parsed.branding.constitutionPdfDataUrl || BUMSA_CONSTITUTION_PDF,
              constitutionFileName:
                parsed.branding.constitutionFileName || DEFAULT_BRANDING.constitutionFileName,
            }
          : DEFAULT_BRANDING,
      customAboutPages: Array.isArray(parsed.customAboutPages)
        ? parsed.customAboutPages
        : [],
      projectProducts: Array.isArray(parsed.projectProducts)
        ? parsed.projectProducts
        : [],
    };
  } catch {
    return getDefaultDatabase();
  }
}

function loadSession(): SessionState {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return {currentUserId: null, adminSession: null};
    const parsed = JSON.parse(raw) as Partial<SessionState>;
    const adminSession =
      parsed.adminSession &&
      typeof parsed.adminSession === 'object' &&
      parsed.adminSession.isPrimaryAdmin === true &&
      typeof parsed.adminSession.email === 'string'
        ? {
            ...parsed.adminSession,
            email:
              parsed.adminSession.email.trim().toLowerCase() === 'sadatiahmed18@gmail.com'
                ? DEFAULT_PRIMARY_ADMIN_EMAIL
                : parsed.adminSession.email.trim().toLowerCase(),
          }
        : null;
    return {
      currentUserId: typeof parsed.currentUserId === 'string' ? parsed.currentUserId : null,
      adminSession,
    };
  } catch {
    return {currentUserId: null, adminSession: null};
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function formatEatTimestamp(): string {
  return (
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Kampala',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date()) + ' EAT'
  );
}

function buildWelcomeEmailRecord(
  recipientName: string,
  recipientEmail: string,
  regNumber: string,
  program: string,
  kind: 'Student Portal Account' | 'Association Membership Application'
): EmailNotificationRecord {
  const sentAt = formatEatTimestamp();
  const subject = `Assalamu Alaikum ${recipientName} — BUMSA Nagongera ${kind} Confirmation`;
  const body = [
    `Assalamu Alaikum Warahmatullahi Wabarakatuh ${recipientName},`,
    '',
    `Welcome to the Busitema University Muslim Students' Association (BUMSA) — Nagongera Campus (Est. 2007).`,
    `Your ${kind.toLowerCase()} has been recorded successfully.`,
    '',
    `Member Name: ${recipientName}`,
    `Registration No: ${regNumber}`,
    `Academic Program: ${program}`,
    `Registered Email: ${recipientEmail}`,
    `Timestamp: ${sentAt}`,
    '',
    'BUMSA Nagongera Office has recorded your registration and will review your membership details shortly. You may now access the Holy Quran audio library (online & offline), Qibla direction, Islamic calendar, Live Campus Feed, and BUMSA WhatsApp community groups (+256752637862) in the portal.',
    '',
    'JazakAllahu Khayran,',
    'BUMSA Nagongera Campus Administration',
    'Busitema University · Uniting Muslims',
  ].join('\n');

  return {
    id: makeId('email'),
    recipientEmail,
    recipientName,
    subject,
    body,
    sentAt,
  };
}

interface ServerPublicState {
  initialized: boolean;
  version: number;
  updatedAt: number;
  currentLeadershipTerm: string;
  leaders: LeaderProfile[];
  events: BumsaEvent[];
  announcements: Announcement[];
  reminders: DailyReminder[];
  liveFeed: LiveFeedItem[];
  whatsappGroups: WhatsappGroup[];
  donations: Donation[];
  branding: CampusBrandingConfig;
  customAboutPages: AboutBookPage[];
  projectProducts?: ProjectProduct[];
}

function extractPublicState(
  state: BumsaDatabaseState
): Omit<ServerPublicState, 'initialized' | 'updatedAt'> {
  return {
    version: state.schemaVersion,
    currentLeadershipTerm: state.currentLeadershipTerm,
    leaders: state.leaders,
    events: state.events,
    announcements: state.announcements,
    reminders: state.reminders,
    liveFeed: state.liveFeed,
    whatsappGroups: state.whatsappGroups,
    donations: state.donations,
    branding: state.branding,
    customAboutPages: state.customAboutPages,
    projectProducts: state.projectProducts,
  };
}

function readStoredServerUpdatedAt(): number {
  try {
    const raw = localStorage.getItem(SERVER_SYNC_TIMESTAMP_KEY);
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 ? num : 0;
  } catch {
    return 0;
  }
}

interface PendingRegOutboxItem {
  id: string;
  kind: 'member' | 'account' | 'notif';
  payload: Member | StudentAccount | AdminNotification;
  serverSynced: boolean;
  cloudSynced: boolean;
  allowNonPending?: boolean;
}

function readPendingOutbox(): PendingRegOutboxItem[] {
  try {
    const raw = localStorage.getItem(PENDING_REG_OUTBOX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PendingRegOutboxItem[]) : [];
  } catch {
    return [];
  }
}

function writePendingOutbox(items: PendingRegOutboxItem[]) {
  try {
    if (items.length === 0) {
      localStorage.removeItem(PENDING_REG_OUTBOX_KEY);
    } else {
      localStorage.setItem(PENDING_REG_OUTBOX_KEY, JSON.stringify(items.slice(-100)));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function enqueuePendingOutbox(item: PendingRegOutboxItem) {
  const existing = readPendingOutbox();
  const filtered = existing.filter((i) => !(i.kind === item.kind && i.id === item.id));
  writePendingOutbox([...filtered, item]);
}

let outboxFlushInFlight = false;
async function flushPendingOutbox(): Promise<void> {
  if (outboxFlushInFlight) return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  const items = readPendingOutbox();
  if (items.length === 0) return;
  outboxFlushInFlight = true;
  try {
    const remaining: PendingRegOutboxItem[] = [];
    for (const item of items) {
      let serverSynced = item.serverSynced;
      let cloudSynced = item.cloudSynced;

      if (item.kind === 'account') {
        const acc = item.payload as StudentAccount;
        if (!serverSynced && acc.password && acc.password.length >= 4) {
          try {
            const res = await fetch('/api/registrations/account', {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({...acc, syncRetry: true}),
            });
            if (res.ok || res.status === 409) {
              serverSynced = true;
            }
          } catch {
            // Keep queued
          }
        } else if (!serverSynced) {
          serverSynced = true;
        }
        if (!cloudSynced) {
          const r = await saveStudentAccountToCloud(acc);
          if (r.ok) cloudSynced = true;
        }
      } else if (item.kind === 'member') {
        const mem = item.payload as Member;
        if (!serverSynced) {
          try {
            const res = await fetch('/api/registrations/member', {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({...mem, syncRetry: true}),
            });
            if (res.ok || res.status === 409) {
              serverSynced = true;
            }
          } catch {
            // Keep queued
          }
        }
        if (!cloudSynced) {
          const r = await saveMemberRegistrationToCloud(mem, {
            allowNonPending: item.allowNonPending,
          });
          if (r.ok) cloudSynced = true;
        }
      } else if (item.kind === 'notif') {
        serverSynced = true;
        if (!cloudSynced) {
          const r = await saveAdminNotificationToCloud(item.payload as AdminNotification);
          if (r.ok) cloudSynced = true;
        }
      }

      if (!serverSynced || !cloudSynced) {
        remaining.push({...item, serverSynced, cloudSynced});
      }
    }
    writePendingOutbox(remaining);
  } finally {
    outboxFlushInFlight = false;
  }
}

function memberFromAccount(acc: StudentAccount): Member {
  return {
    id: acc.id.startsWith('acc-') ? `mem-from-${acc.id.slice(4)}` : `mem-from-${acc.id}`,
    fullName: acc.fullName,
    regNumber: acc.regNumber,
    email: acc.email,
    phone: acc.phone || 'Not provided',
    gender: acc.gender === 'Sister' ? 'Sister' : 'Brother',
    faculty: acc.faculty || 'Busitema University',
    program: acc.program || 'Undergraduate',
    yearOfStudy: acc.yearOfStudy || 'Year 1',
    yearOfEntry: acc.yearOfEntry,
    graduationDate: acc.graduationDate,
    residence: acc.hostel || acc.placeOfResidence || 'Nagongera Campus',
    hostel: acc.hostel,
    placeOfResidence: acc.placeOfResidence,
    nextOfKin: acc.nextOfKin,
    committee: 'General Membership',
    photoDataUrl: acc.photoDataUrl,
    status:
      acc.membershipStatus === 'Alumni'
        ? 'Alumni'
        : acc.membershipStatus === 'Pending'
          ? 'Pending'
          : 'Active',
    joinedAt: acc.createdAt || todayIsoLocal(),
  };
}

function ensureAccountsRepresentedInMembers(
  members: Member[],
  accounts: StudentAccount[],
  primaryAdminEmail: string
): Member[] {
  const primaryLower = primaryAdminEmail.trim().toLowerCase();
  const seenRegs = new Set(
    members.map((m) => (m.regNumber || '').trim().toUpperCase()).filter(Boolean)
  );
  const seenEmails = new Set(
    members.map((m) => (m.email || '').trim().toLowerCase()).filter(Boolean)
  );
  const additions: Member[] = [];
  for (const acc of accounts) {
    if (acc.isPrimaryAdmin) continue;
    const emailLower = (acc.email || '').trim().toLowerCase();
    const regUpper = (acc.regNumber || '').trim().toUpperCase();
    if (!emailLower || emailLower === primaryLower) continue;
    if ((regUpper && seenRegs.has(regUpper)) || seenEmails.has(emailLower)) continue;
    if (regUpper) seenRegs.add(regUpper);
    seenEmails.add(emailLower);
    additions.push(memberFromAccount(acc));
  }
  return additions.length > 0 ? [...additions, ...members] : members;
}

export function useBumsaStore() {
  const [db, setDb] = useState<BumsaDatabaseState>(() => loadDatabase());
  const [session, setSession] = useState<SessionState>(() => loadSession());

  useEffect(() => {
    try {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore storage quota errors
    }
  }, [db]);

  useEffect(() => {
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage quota errors
    }
  }, [session]);

  const currentUser =
    db.accounts.find((acc) => acc.id === session.currentUserId) ?? null;

  const adminSession = session.adminSession;
  const isAdminAuthenticated = Boolean(adminSession);
  const adminActorName = adminSession?.fullName ?? 'Admin';

  const activeAdminAuth = useMemo(() => {
    if (!adminSession || !adminSession.isPrimaryAdmin) return null;
    const primaryEmail = db.primaryAdminEmail.trim().toLowerCase();
    if (adminSession.email.trim().toLowerCase() !== primaryEmail) return null;
    return {
      email: primaryEmail,
      passcode: db.adminPasscode,
    };
  }, [adminSession, db.primaryAdminEmail, db.adminPasscode]);

  const publicStateSnapshot = useMemo(() => extractPublicState(db), [db]);
  const publicFingerprint = useMemo(
    () => JSON.stringify(publicStateSnapshot),
    [publicStateSnapshot]
  );

  const lastServerUpdatedAtRef = useRef<number>(readStoredServerUpdatedAt());
  const skipNextPushFingerprintRef = useRef<string | null>(null);
  const initialMountRef = useRef<boolean>(true);
  const pushInFlightRef = useRef<boolean>(false);
  const serverInitializedRef = useRef<boolean | null>(null);
  const skipNextPrivatePushRef = useRef<string | null>(null);
  const privateInitialLoadedRef = useRef<boolean>(false);

  const privateStateFingerprint = useMemo(
    () =>
      JSON.stringify({
        members: db.members,
        accounts: db.accounts.map((a) => ({...a, password: ''})),
        adminNotifications: db.adminNotifications,
      }),
    [db.members, db.accounts, db.adminNotifications]
  );

  const pushPrivateStateToServer = useCallback(
    async (
      payload: {
        members: Member[];
        accounts: StudentAccount[];
        adminNotifications: AdminNotification[];
      },
      auth: {email: string; passcode: string}
    ) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
      try {
        const res = await fetch('/api/admin/private-state/sync', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            auth,
            members: payload.members,
            accounts: payload.accounts.map((a) => ({
              ...a,
              password: a.isPrimaryAdmin ? '' : a.password,
            })),
            adminNotifications: payload.adminNotifications,
          }),
        });
        return res.ok;
      } catch {
        return false;
      }
    },
    []
  );

  const syncPrivateStateNow = useCallback(
    async (authOverride?: {email: string; passcode: string}): Promise<{ok: boolean; message: string; addedMembers: number}> => {
      const auth = authOverride ?? activeAdminAuth;
      if (!auth) {
        return {ok: false, message: 'Grand Admin verification required.', addedMembers: 0};
      }
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return {ok: false, message: 'Offline — showing saved local records.', addedMembers: 0};
      }
      try {
        const res = await fetch('/api/admin/private-state', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({auth}),
        });
        if (!res.ok) {
          return {ok: false, message: 'Not authorized to sync member records.', addedMembers: 0};
        }
        const remote = (await res.json()) as {
          ok?: boolean;
          updatedAt?: number;
          members?: Member[];
          accounts?: StudentAccount[];
          adminNotifications?: AdminNotification[];
          dailyAccessLogs?: DailyAccessLog[];
        };
        const remoteMembers = Array.isArray(remote.members) ? remote.members : [];
        const remoteAccounts = Array.isArray(remote.accounts) ? remote.accounts : [];
        const remoteNotifs = Array.isArray(remote.adminNotifications)
          ? remote.adminNotifications
          : [];
        const remoteAccessLogs = Array.isArray(remote.dailyAccessLogs)
          ? remote.dailyAccessLogs
          : [];
        if (remoteAccessLogs.length > 0) {
          setDailyAccessLogs((prev) => {
            const seen = new Set<string>();
            const merged: DailyAccessLog[] = [];
            for (const entry of [...remoteAccessLogs, ...prev]) {
              if (!entry || !entry.id || seen.has(entry.id)) continue;
              seen.add(entry.id);
              merged.push(entry);
            }
            merged.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
            return merged.slice(0, 500);
          });
        }

        if (
          (remote.updatedAt ?? 0) === 0 &&
          remoteMembers.length === 0 &&
          remoteAccounts.length === 0 &&
          (db.members.length > 0 || db.accounts.length > 0)
        ) {
          await pushPrivateStateToServer(
            {
              members: db.members,
              accounts: db.accounts,
              adminNotifications: db.adminNotifications,
            },
            auth
          );
          privateInitialLoadedRef.current = true;
          return {ok: true, message: 'Synced local records to server.', addedMembers: 0};
        }

        const cloudSnapshot = await fetchCloudRegistrationsOnce().catch(() => ({
          ok: false,
          members: [] as Member[],
          accounts: [] as StudentAccount[],
          notifications: [] as AdminNotification[],
          error: undefined as string | undefined,
        }));
        const cloudMembers = cloudSnapshot.ok ? cloudSnapshot.members : [];
        const cloudAccounts = cloudSnapshot.ok ? cloudSnapshot.accounts : [];
        const cloudNotifs = cloudSnapshot.ok ? cloudSnapshot.notifications : [];
        if (cloudSnapshot.ok) {
          setCloudSyncCounts((prev) => ({
            ...prev,
            members: cloudMembers.length,
            accounts: cloudAccounts.length,
            notifications: cloudNotifs.length,
          }));
          setCloudLastSyncLabel(
            `Live cloud sync active · ${new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}`
          );
        }

        const localAccById = new Map<string, StudentAccount>();
        const localAccByEmail = new Map<string, StudentAccount>();
        for (const a of db.accounts) {
          localAccById.set(a.id, a);
          localAccByEmail.set(a.email.trim().toLowerCase(), a);
        }
        const seenAccKeys = new Set<string>();
        const mergedAccounts: StudentAccount[] = [];
        const pushAcc = (a: StudentAccount) => {
          if (!a || !a.email) return;
          const emailKey = `e:${a.email.trim().toLowerCase()}`;
          const regKey = `r:${a.regNumber.trim().toUpperCase()}`;
          if (seenAccKeys.has(emailKey) || seenAccKeys.has(regKey)) return;
          seenAccKeys.add(emailKey);
          seenAccKeys.add(regKey);
          const localMatch =
            localAccById.get(a.id) ?? localAccByEmail.get(a.email.trim().toLowerCase());
          if (localMatch) {
            mergedAccounts.push({
              ...localMatch,
              ...a,
              password: localMatch.password || a.password || '',
              isPrimaryAdmin: localMatch.isPrimaryAdmin || false,
              role: localMatch.isPrimaryAdmin ? 'admin' : 'student',
            });
          } else {
            mergedAccounts.push({
              ...a,
              role: 'student',
              isPrimaryAdmin: false,
            });
          }
        };
        for (const ca of cloudAccounts) pushAcc(ca);
        for (const ra of remoteAccounts) pushAcc(ra);
        for (const a of db.accounts) pushAcc(a);

        // Remote-first + cloud-first so registrations from every phone appear accurately
        const seenMemberKeys = new Set<string>();
        const mergedMembersRaw: Member[] = [];
        const localRegKeys = new Set(
          db.members.map((m) => (m.regNumber || '').trim().toUpperCase()).filter(Boolean)
        );
        let addedMembers = 0;
        const pushMember = (m: Member, isRemote: boolean) => {
          if (!m || !m.regNumber) return;
          const regKey = m.regNumber.trim().toUpperCase();
          const idKey = `id:${m.id}`;
          if (seenMemberKeys.has(regKey) || seenMemberKeys.has(idKey)) return;
          seenMemberKeys.add(regKey);
          seenMemberKeys.add(idKey);
          mergedMembersRaw.push(m);
          if (isRemote && !localRegKeys.has(regKey)) addedMembers += 1;
        };
        for (const cm of cloudMembers) pushMember(cm, true);
        for (const rm of remoteMembers) pushMember(rm, true);
        for (const m of db.members) pushMember(m, false);

        const mergedMembers = ensureAccountsRepresentedInMembers(
          mergedMembersRaw,
          mergedAccounts,
          db.primaryAdminEmail
        );

        const seenNotifIds = new Set<string>();
        const mergedNotifs: AdminNotification[] = [];
        for (const n of [...cloudNotifs, ...remoteNotifs, ...db.adminNotifications]) {
          if (!n || !n.id || seenNotifIds.has(n.id)) continue;
          seenNotifIds.add(n.id);
          mergedNotifs.push(n);
        }

        const nextMergedSnapshot = {
          members: mergedMembers,
          accounts: mergedAccounts,
          adminNotifications: mergedNotifs.slice(0, 200),
        };
        const nextFp = JSON.stringify({
          members: mergedMembers,
          accounts: mergedAccounts.map((a) => ({...a, password: ''})),
          adminNotifications: nextMergedSnapshot.adminNotifications,
        });
        const currFp = JSON.stringify({
          members: db.members,
          accounts: db.accounts.map((a) => ({...a, password: ''})),
          adminNotifications: db.adminNotifications,
        });

        if (nextFp !== currFp) {
          skipNextPrivatePushRef.current = nextFp;
          setDb((prev) => ({
            ...prev,
            members: nextMergedSnapshot.members,
            accounts: nextMergedSnapshot.accounts,
            adminNotifications: nextMergedSnapshot.adminNotifications,
          }));
        }

        privateInitialLoadedRef.current = true;
        if (
          nextMergedSnapshot.members.length > remoteMembers.length ||
          nextMergedSnapshot.accounts.length > remoteAccounts.length
        ) {
          void pushPrivateStateToServer(nextMergedSnapshot, auth);
        }

        return {
          ok: true,
          addedMembers,
          message:
            addedMembers > 0
              ? `Synced ${addedMembers} new student registration(s)! Total: ${mergedMembers.length} member(s), ${mergedAccounts.length} account(s).`
              : cloudSnapshot.ok
                ? `Synced Server + Firebase Cloud — ${mergedMembers.length} member(s), ${mergedAccounts.length} account(s).`
                : `Up to date — ${mergedMembers.length} member(s), ${mergedAccounts.length} account(s).`,
        };
      } catch {
        return {ok: false, message: 'Could not reach server to sync members.', addedMembers: 0};
      }
    },
    [activeAdminAuth, db.members, db.accounts, db.adminNotifications, db.primaryAdminEmail, pushPrivateStateToServer]
  );

  const syncPrivateStateNowRef = useRef(syncPrivateStateNow);
  syncPrivateStateNowRef.current = syncPrivateStateNow;

  // Daily app access logs (strictly in memory for Grand Admin only)
  const [dailyAccessLogs, setDailyAccessLogs] = useState<DailyAccessLog[]>([]);

  // Firebase Firestore Cloud Sync state (persists student registrations & daily visits across all phones, links, and rebuilds)
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [cloudError, setCloudError] = useState<string>('');
  const [cloudLastSyncLabel, setCloudLastSyncLabel] = useState<string>('');
  const [cloudSyncCounts, setCloudSyncCounts] = useState<{
    members: number;
    accounts: number;
    notifications: number;
    accessLogs: number;
  }>({members: 0, accounts: 0, notifications: 0, accessLogs: 0});
  const [cloudBusy, setCloudBusy] = useState<boolean>(false);

  useEffect(() => {
    return subscribeFirebaseAuth((user) => {
      setFirebaseUser(user);
      if (!user) {
        setCloudError('');
      }
    });
  }, []);

  // Automatically flush any queued offline student registrations whenever online or returning to the app
  useEffect(() => {
    void flushPendingOutbox();
    const handleOnline = () => void flushPendingOutbox();
    const handleVis = () => {
      if (document.visibilityState === 'visible') void flushPendingOutbox();
    };
    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVis);
    return () => {
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVis);
    };
  }, []);

  // Auto-reconcile any existing signed-in student account into BOTH server DB & Firestore once per device
  useEffect(() => {
    if (!currentUser || currentUser.isPrimaryAdmin) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    const flagKey = `${ACCOUNT_RECONCILED_PREFIX}${currentUser.id}`;
    try {
      if (localStorage.getItem(flagKey) === '1') return;
      localStorage.setItem(flagKey, '1');
    } catch {
      // Proceed even if storage flag fails
    }
    const linked = memberFromAccount(currentUser);
    enqueuePendingOutbox({
      id: currentUser.id,
      kind: 'account',
      payload: currentUser,
      serverSynced: false,
      cloudSynced: false,
    });
    enqueuePendingOutbox({
      id: linked.id,
      kind: 'member',
      payload: linked,
      serverSynced: false,
      cloudSynced: false,
    });
    void flushPendingOutbox();
  }, [currentUser]);

  // Automatically log one daily app visit per visitor (and one if a guest signs into a student account).
  useEffect(() => {
    const logCurrentVisit = () => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      const {log, alreadyLoggedToday} = buildDailyAccessLog(currentUser, db.primaryAdminEmail);
      if (alreadyLoggedToday) return;
      rememberAccessLogSent(log.dateKey, log.id);

      void fetch('/api/access-log', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          id: log.id,
          dateKey: log.dateKey,
          visitorType: log.visitorType,
          visitorKey: log.visitorKey,
          fullName: log.fullName,
          email: log.email,
          regNumber: log.regNumber,
          program: log.program,
          gender: log.gender,
          deviceSummary: log.deviceSummary,
          appMode: log.appMode,
          accessedAtLabel: log.accessedAtLabel,
          ...(activeAdminAuth ? {auth: activeAdminAuth} : {}),
        }),
      }).catch(() => {});

      void recordDailyAccessToCloud(log).catch(() => {});

      if (isAdminAuthenticated && adminSession?.isPrimaryAdmin) {
        setDailyAccessLogs((prev) => {
          if (prev.some((item) => item.id === log.id)) return prev;
          return [log, ...prev].slice(0, 500);
        });
      }
    };

    const timer = window.setTimeout(logCurrentVisit, 600);
    return () => window.clearTimeout(timer);
  }, [currentUser, db.primaryAdminEmail, activeAdminAuth, isAdminAuthenticated, adminSession?.isPrimaryAdmin]);

  const deleteAccessLog = useCallback(
    (logId: string) => {
      if (!isAdminAuthenticated || !adminSession?.isPrimaryAdmin) return;
      setDailyAccessLogs((prev) => prev.filter((item) => item.id !== logId));
      if (activeAdminAuth) {
        void fetch('/api/admin/access-logs/delete', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({auth: activeAdminAuth, logId}),
        }).catch(() => {});
      }
      if (isVerifiedGrandAdminUser(firebaseUser)) {
        void deleteCloudAccessLog(logId).catch(() => {});
      }
    },
    [isAdminAuthenticated, adminSession?.isPrimaryAdmin, activeAdminAuth, firebaseUser]
  );

  const isCloudAdminVerified = isVerifiedGrandAdminUser(firebaseUser);
  const cloudStatus: 'connected' | 'needs_signin' | 'wrong_account' | 'offline' =
    typeof navigator !== 'undefined' && !navigator.onLine
      ? 'offline'
      : isCloudAdminVerified
        ? 'connected'
        : firebaseUser
          ? 'wrong_account'
          : 'needs_signin';

  const connectCloudSync = useCallback(async () => {
    setCloudBusy(true);
    setCloudError('');
    const res = await signInGrandAdminWithGoogle();
    setCloudBusy(false);
    if (!res.ok) {
      setCloudError(res.error || 'Could not connect Google Cloud Sync.');
      return {ok: false, error: res.error || 'Could not connect Google Cloud Sync.'};
    }
    if (res.error) {
      setCloudError(res.error);
      return {ok: false, error: res.error};
    }
    setCloudLastSyncLabel(`Connected as ${res.email}`);
    return {ok: true, email: res.email};
  }, []);

  const disconnectCloudSync = useCallback(async () => {
    await signOutFirebaseAdmin();
    setCloudLastSyncLabel('');
    setCloudError('');
    setCloudSyncCounts({members: 0, accounts: 0, notifications: 0, accessLogs: 0});
  }, []);

  const pushLocalRecordsToCloud = useCallback(async (): Promise<{
    ok: boolean;
    message: string;
  }> => {
    if (!isVerifiedGrandAdminUser(firebaseUser)) {
      return {
        ok: false,
        message: 'Connect Google Cloud as the Grand Admin first.',
      };
    }
    setCloudBusy(true);
    setCloudError('');
    let uploaded = 0;
    let failed = 0;
    let firstError = '';
    try {
      for (const m of db.members) {
        const r = await saveMemberRegistrationToCloud(m, {allowNonPending: true});
        if (r.ok) {
          uploaded += 1;
        } else {
          failed += 1;
          if (!firstError && r.error) firstError = r.error;
        }
      }
      for (const acc of db.accounts) {
        if (acc.isPrimaryAdmin) continue;
        const r = await saveStudentAccountToCloud(acc);
        if (r.ok) {
          uploaded += 1;
        } else {
          failed += 1;
          if (!firstError && r.error) firstError = r.error;
        }
      }
      setCloudBusy(false);
      const message =
        failed > 0
          ? `Backed up ${uploaded} record(s) to Firebase Cloud (${failed} skipped: ${firstError}).`
          : `Backed up ${uploaded} student record(s) to Firebase Firestore cloud.`;
      setCloudLastSyncLabel(message);
      if (failed > 0 && firstError) setCloudError(firstError);
      return {ok: failed === 0 || uploaded > 0, message};
    } catch {
      setCloudBusy(false);
      return {ok: false, message: 'Cloud backup encountered an error.'};
    }
  }, [firebaseUser, db.members, db.accounts]);

  // Live Firestore subscription for Grand Admin once verified with Google
  useEffect(() => {
    if (!isAdminAuthenticated || !adminSession?.isPrimaryAdmin || !isCloudAdminVerified) {
      return;
    }

    const unsubscribe = subscribeCloudRegistrationsForAdmin({
      onMembers: (cloudMembers) => {
        setCloudSyncCounts((prev) => ({...prev, members: cloudMembers.length}));
        setCloudLastSyncLabel(
          `Live cloud sync active · ${new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}`
        );
        if (cloudMembers.length === 0) return;
        setDb((prev) => {
          const seenKeys = new Set<string>();
          const merged: Member[] = [];
          const localByReg = new Map<string, Member>();
          const localById = new Map<string, Member>();
          for (const lm of prev.members) {
            localById.set(lm.id, lm);
            if (lm.regNumber) localByReg.set(lm.regNumber.trim().toUpperCase(), lm);
          }
          for (const cm of cloudMembers) {
            const regKey = (cm.regNumber || '').trim().toUpperCase();
            const key = regKey || `id:${cm.id}`;
            if (seenKeys.has(key)) continue;
            seenKeys.add(key);
            const localMatch = localById.get(cm.id) ?? (regKey ? localByReg.get(regKey) : undefined);
            merged.push(
              localMatch
                ? {
                    ...localMatch,
                    ...cm,
                    photoDataUrl: cm.photoDataUrl || localMatch.photoDataUrl,
                  }
                : cm
            );
          }
          for (const lm of prev.members) {
            const regKey = (lm.regNumber || '').trim().toUpperCase();
            const key = regKey || `id:${lm.id}`;
            if (seenKeys.has(key)) continue;
            seenKeys.add(key);
            merged.push(lm);
          }
          const reconciledMembers = ensureAccountsRepresentedInMembers(
            merged,
            prev.accounts,
            prev.primaryAdminEmail
          );
          if (JSON.stringify(reconciledMembers) === JSON.stringify(prev.members)) return prev;
          return {...prev, members: reconciledMembers};
        });
      },
      onAccounts: (cloudAccounts) => {
        setCloudSyncCounts((prev) => ({...prev, accounts: cloudAccounts.length}));
        if (cloudAccounts.length === 0) return;
        setDb((prev) => {
          const seenEmails = new Set<string>();
          const merged: StudentAccount[] = [];
          const localByEmail = new Map<string, StudentAccount>();
          const localById = new Map<string, StudentAccount>();
          for (const la of prev.accounts) {
            localById.set(la.id, la);
            localByEmail.set(la.email.trim().toLowerCase(), la);
          }
          for (const ca of cloudAccounts) {
            const emailKey = ca.email.trim().toLowerCase();
            if (!emailKey || seenEmails.has(emailKey)) continue;
            seenEmails.add(emailKey);
            const localMatch = localById.get(ca.id) ?? localByEmail.get(emailKey);
            if (localMatch) {
              merged.push({
                ...localMatch,
                ...ca,
                password: localMatch.password,
                photoDataUrl: ca.photoDataUrl || localMatch.photoDataUrl,
                isPrimaryAdmin: localMatch.isPrimaryAdmin || false,
                role: localMatch.isPrimaryAdmin ? 'admin' : 'student',
              });
            } else {
              merged.push(ca);
            }
          }
          for (const la of prev.accounts) {
            const emailKey = la.email.trim().toLowerCase();
            if (!emailKey || seenEmails.has(emailKey)) continue;
            seenEmails.add(emailKey);
            merged.push(la);
          }
          const reconciledMembers = ensureAccountsRepresentedInMembers(
            prev.members,
            merged,
            prev.primaryAdminEmail
          );
          const accountsChanged = JSON.stringify(merged) !== JSON.stringify(prev.accounts);
          const membersChanged = JSON.stringify(reconciledMembers) !== JSON.stringify(prev.members);
          if (!accountsChanged && !membersChanged) return prev;
          return {...prev, accounts: merged, members: reconciledMembers};
        });
      },
      onNotifications: (cloudNotifs) => {
        setCloudSyncCounts((prev) => ({...prev, notifications: cloudNotifs.length}));
        if (cloudNotifs.length === 0) return;
        setDb((prev) => {
          const seenIds = new Set<string>();
          const merged: AdminNotification[] = [];
          for (const n of [...cloudNotifs, ...prev.adminNotifications]) {
            if (!n || !n.id || seenIds.has(n.id)) continue;
            seenIds.add(n.id);
            merged.push(n);
          }
          const sliced = merged.slice(0, 200);
          if (JSON.stringify(sliced) === JSON.stringify(prev.adminNotifications)) return prev;
          return {...prev, adminNotifications: sliced};
        });
      },
      onAccessLogs: (cloudLogs) => {
        setCloudSyncCounts((prev) => ({...prev, accessLogs: cloudLogs.length}));
        if (cloudLogs.length === 0) return;
        setDailyAccessLogs((prev) => {
          const seen = new Set<string>();
          const merged: DailyAccessLog[] = [];
          for (const entry of [...cloudLogs, ...prev]) {
            if (!entry || !entry.id || seen.has(entry.id)) continue;
            seen.add(entry.id);
            merged.push(entry);
          }
          merged.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
          return merged.slice(0, 500);
        });
      },
      onError: (err) => {
        setCloudError(err.message);
      },
    });

    if (activeAdminAuth) {
      void syncPrivateStateNowRef.current(activeAdminAuth);
    }

    return () => {
      unsubscribe();
    };
  }, [isAdminAuthenticated, adminSession?.isPrimaryAdmin, isCloudAdminVerified, activeAdminAuth]);

  // Automatically pull server-stored registrations when Grand Admin unlocks,
  // every 15 seconds while unlocked, when back online, or when tab regains focus.
  useEffect(() => {
    if (!activeAdminAuth) {
      privateInitialLoadedRef.current = false;
      return;
    }
    void syncPrivateStateNowRef.current(activeAdminAuth);

    const intervalId = window.setInterval(() => {
      if (typeof navigator === 'undefined' || navigator.onLine) {
        void syncPrivateStateNowRef.current(activeAdminAuth);
      }
    }, 15000);
    const handleOnline = () => {
      void syncPrivateStateNowRef.current(activeAdminAuth);
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void syncPrivateStateNowRef.current(activeAdminAuth);
      }
    };
    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [activeAdminAuth?.email, activeAdminAuth?.passcode]);

  // Automatically push Grand Admin member/account/notification edits back to the server
  useEffect(() => {
    if (!activeAdminAuth || !privateInitialLoadedRef.current) return;
    if (skipNextPrivatePushRef.current === privateStateFingerprint) {
      skipNextPrivatePushRef.current = null;
      return;
    }
    const timer = window.setTimeout(() => {
      void pushPrivateStateToServer(
        {
          members: db.members,
          accounts: db.accounts,
          adminNotifications: db.adminNotifications,
        },
        activeAdminAuth
      );
    }, 600);
    return () => window.clearTimeout(timer);
  }, [activeAdminAuth, privateStateFingerprint, db.members, db.accounts, db.adminNotifications, pushPrivateStateToServer]);

  const pushPublicStateToServer = useCallback(
    async (
      payload = publicStateSnapshot,
      auth = activeAdminAuth
    ): Promise<boolean> => {
      if (!auth || pushInFlightRef.current) return false;
      if (typeof navigator !== 'undefined' && !navigator.onLine) return false;

      pushInFlightRef.current = true;
      try {
        const res = await fetch('/api/public-state', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            auth,
            publicState: payload,
          }),
        });
        if (!res.ok) return false;
        const result = (await res.json()) as {ok?: boolean; updatedAt?: number};
        if (result?.ok) {
          serverInitializedRef.current = true;
          if (typeof result.updatedAt === 'number' && result.updatedAt > 0) {
            lastServerUpdatedAtRef.current = result.updatedAt;
            try {
              localStorage.setItem(SERVER_SYNC_TIMESTAMP_KEY, String(result.updatedAt));
            } catch {
              // Ignore storage quota errors
            }
          }
          try {
            localStorage.removeItem(SERVER_PENDING_ADMIN_SYNC_KEY);
          } catch {
            // Ignore storage errors
          }
          return true;
        }
        return false;
      } catch {
        return false;
      } finally {
        pushInFlightRef.current = false;
      }
    },
    [publicStateSnapshot, activeAdminAuth]
  );

  const pullPublicStateFromServer = useCallback(
    async (options?: {force?: boolean}): Promise<{ok: boolean; updated: boolean; message: string}> => {
      const force = Boolean(options?.force);

      // Always apply local leader, coordinator progression, announcement & schedule corrections
      let localFixed = false;
      setDb((prev) => {
        const normalized = normalizeLeaderCorrections(prev.leaders);
        const progressed = progressCurrentCoordinators(
          normalized.leaders,
          prev.currentLeadershipTerm
        );
        const normalizedSched = normalizeScheduleCorrections(prev.events, prev.liveFeed);
        const normalizedContactFeed = normalizeWhatsappAndFeedAttribution(
          prev.whatsappGroups,
          normalizedSched.liveFeed
        );
        const normalizedAnn = normalizeSeededAnnouncements(prev.announcements);
        if (
          !normalized.changed &&
          !progressed.changed &&
          !normalizedSched.changed &&
          !normalizedContactFeed.changed &&
          !normalizedAnn.changed
        ) {
          return prev;
        }
        localFixed = true;
        return {
          ...prev,
          leaders: progressed.leaders,
          events: normalizedSched.events,
          liveFeed: normalizedContactFeed.liveFeed,
          whatsappGroups: normalizedContactFeed.whatsappGroups,
          announcements: normalizedAnn.announcements,
        };
      });

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return {
          ok: false,
          updated: localFixed,
          message: 'Offline — saved data stays ready until you reconnect.',
        };
      }
      try {
        const res = await fetch('/api/public-state', {cache: 'no-store'});
        if (!res.ok) {
          return {ok: false, updated: localFixed, message: 'Could not reach server.'};
        }
        const remote = (await res.json()) as Partial<ServerPublicState>;
        if (!remote || typeof remote !== 'object') {
          return {ok: false, updated: localFixed, message: 'Invalid server response.'};
        }

        const isRemoteInitialized = Boolean(remote.initialized);
        serverInitializedRef.current = isRemoteInitialized;

        let hasPendingAdminEdits = false;
        try {
          hasPendingAdminEdits = localStorage.getItem(SERVER_PENDING_ADMIN_SYNC_KEY) === '1';
        } catch {
          hasPendingAdminEdits = false;
        }

        if (!isRemoteInitialized) {
          if (activeAdminAuth) {
            void pushPublicStateToServer(publicStateSnapshot, activeAdminAuth);
          }
          return {ok: true, updated: localFixed, message: 'Up to date.'};
        }

        if (hasPendingAdminEdits && activeAdminAuth) {
          void pushPublicStateToServer(publicStateSnapshot, activeAdminAuth);
          return {ok: true, updated: localFixed, message: 'Syncing your latest updates.'};
        }

        const remoteUpdatedAt = typeof remote.updatedAt === 'number' ? remote.updatedAt : 0;
        if (!force && remoteUpdatedAt <= lastServerUpdatedAtRef.current) {
          return {ok: true, updated: localFixed, message: 'Up to date.'};
        }

        setDb((prev) => {
          const remoteVersion = typeof remote.version === 'number' ? remote.version : 0;
          const incomingLeaders = Array.isArray(remote.leaders)
            ? (remote.leaders as LeaderProfile[])
            : prev.leaders;
          const matchIncomingToSeed = (existing: LeaderProfile, seedLdr: LeaderProfile) => {
            const existingName = existing.fullName.trim().toLowerCase().replace(/\s+/g, ' ');
            const seedName = seedLdr.fullName.trim().toLowerCase().replace(/\s+/g, ' ');
            const sameTerm =
              normalizeTermKey(seedLdr.term) ===
              normalizeTermKey(existing.term || DEFAULT_LEADERSHIP_TERM);
            if (seedLdr.id === existing.id) return true;
            if (existingName === seedName && sameTerm) return true;
            if (
              seedLdr.id === 'ldr-2026-chairperson' &&
              existingName.includes('waiswa') &&
              existingName.includes('iman') &&
              sameTerm
            ) {
              return true;
            }
            if (
              seedLdr.id === 'ldr-2026-female-coord-y2' &&
              (existingName.includes('masimo') || existingName.includes('masibo')) &&
              existingName.includes('shamina') &&
              sameTerm
            ) {
              return true;
            }
            return false;
          };
          const mergedRawLeaders =
            remoteVersion < prev.schemaVersion
              ? reindexLeadersByTerm(
                  [
                    ...incomingLeaders.map((existing) => {
                      const matchedSeed = INITIAL_LEADERS.find((seedLdr) =>
                        matchIncomingToSeed(existing, seedLdr)
                      );
                      if (!matchedSeed) return existing;
                      return {
                        ...existing,
                        rankOrder: matchedSeed.rankOrder,
                        ...(matchedSeed.id === 'ldr-2026-chairperson'
                          ? {title: matchedSeed.title, portfolio: matchedSeed.portfolio}
                          : {}),
                        ...(matchedSeed.id === 'ldr-2026-female-coord-y2'
                          ? {fullName: matchedSeed.fullName}
                          : {}),
                      };
                    }),
                    ...INITIAL_LEADERS.filter(
                      (seedLdr) =>
                        !incomingLeaders.some((existing) =>
                          matchIncomingToSeed(existing, seedLdr)
                        )
                    ),
                  ].sort((a, b) => a.rankOrder - b.rankOrder)
                )
              : incomingLeaders;
          const nextTerm =
            typeof remote.currentLeadershipTerm === 'string' &&
            remote.currentLeadershipTerm.trim()
              ? remote.currentLeadershipTerm.trim()
              : prev.currentLeadershipTerm;
          const mergedLeaders = progressCurrentCoordinators(
            normalizeLeaderCorrections(mergedRawLeaders).leaders,
            nextTerm
          ).leaders;

          const rawIncomingEvents = Array.isArray(remote.events)
            ? (remote.events as BumsaEvent[])
            : prev.events;
          const rawIncomingFeed = Array.isArray(remote.liveFeed)
            ? (remote.liveFeed as LiveFeedItem[])
            : prev.liveFeed;
          const normalizedIncomingSchedule = normalizeScheduleCorrections(
            rawIncomingEvents,
            rawIncomingFeed
          );
          const rawIncomingAnnouncements = Array.isArray(remote.announcements)
            ? (remote.announcements as Announcement[])
            : prev.announcements;
          const normalizedIncomingAnnouncements = normalizeSeededAnnouncements(
            rawIncomingAnnouncements
          ).announcements;

          const rawIncomingGroups = Array.isArray(remote.whatsappGroups)
            ? (remote.whatsappGroups as WhatsappGroup[])
            : prev.whatsappGroups;
          const normalizedIncomingContactFeed = normalizeWhatsappAndFeedAttribution(
            rawIncomingGroups,
            normalizedIncomingSchedule.liveFeed
          );

          const nextPublicState: Omit<ServerPublicState, 'initialized' | 'updatedAt'> = {
            version: prev.schemaVersion,
            currentLeadershipTerm: nextTerm,
            leaders: mergedLeaders,
            events: normalizedIncomingSchedule.events,
            announcements: normalizedIncomingAnnouncements,
            reminders: Array.isArray(remote.reminders)
              ? (remote.reminders as DailyReminder[])
              : prev.reminders,
            liveFeed: normalizedIncomingContactFeed.liveFeed,
            whatsappGroups: normalizedIncomingContactFeed.whatsappGroups,
            donations: Array.isArray(remote.donations)
              ? (remote.donations as Donation[])
              : prev.donations,
            branding:
              remote.branding && typeof remote.branding === 'object'
                ? {
                    ...prev.branding,
                    ...(remote.branding as Partial<CampusBrandingConfig>),
                    constitutionPdfDataUrl:
                      (remote.branding as Partial<CampusBrandingConfig>)
                        .constitutionPdfDataUrl ||
                      prev.branding.constitutionPdfDataUrl ||
                      BUMSA_CONSTITUTION_PDF,
                  }
                : prev.branding,
            customAboutPages: Array.isArray(remote.customAboutPages)
              ? (remote.customAboutPages as AboutBookPage[])
              : prev.customAboutPages,
            projectProducts: Array.isArray(remote.projectProducts)
              ? (remote.projectProducts as ProjectProduct[])
              : prev.projectProducts,
          };

          skipNextPushFingerprintRef.current = JSON.stringify(nextPublicState);
          lastServerUpdatedAtRef.current = Math.max(lastServerUpdatedAtRef.current, remoteUpdatedAt);
          try {
            localStorage.setItem(SERVER_SYNC_TIMESTAMP_KEY, String(lastServerUpdatedAtRef.current));
          } catch {
            // Ignore storage quota errors
          }

          return {
            ...prev,
            schemaVersion: CURRENT_SCHEMA_VERSION,
            currentLeadershipTerm: nextPublicState.currentLeadershipTerm,
            leaders: nextPublicState.leaders,
            events: nextPublicState.events,
            announcements: nextPublicState.announcements,
            reminders: nextPublicState.reminders,
            liveFeed: nextPublicState.liveFeed,
            whatsappGroups: nextPublicState.whatsappGroups,
            donations: nextPublicState.donations,
            branding: nextPublicState.branding,
            customAboutPages: nextPublicState.customAboutPages,
            projectProducts: nextPublicState.projectProducts ?? prev.projectProducts,
          };
        });

        return {
          ok: true,
          updated: true,
          message: 'Latest updates synced.',
        };
      } catch {
        // Offline or server unreachable — continue smoothly using localStorage cache
        return {
          ok: false,
          updated: localFixed,
          message: 'Could not reach server — using saved copy.',
        };
      }
    },
    [activeAdminAuth, publicStateSnapshot, pushPublicStateToServer]
  );

  const forceSyncNow = useCallback(async () => {
    return pullPublicStateFromServer({force: true});
  }, [pullPublicStateFromServer]);

  // Push Admin updates immediately when online, or queue for next online reconnect
  useEffect(() => {
    if (initialMountRef.current) {
      initialMountRef.current = false;
      try {
        if (
          activeAdminAuth &&
          localStorage.getItem(SERVER_PENDING_ADMIN_SYNC_KEY) === '1' &&
          (typeof navigator === 'undefined' || navigator.onLine)
        ) {
          void pushPublicStateToServer(publicStateSnapshot, activeAdminAuth);
        }
      } catch {
        // Ignore storage errors
      }
      return;
    }

    if (skipNextPushFingerprintRef.current === publicFingerprint) {
      skipNextPushFingerprintRef.current = null;
      return;
    }

    if (!activeAdminAuth) return;

    try {
      localStorage.setItem(SERVER_PENDING_ADMIN_SYNC_KEY, '1');
    } catch {
      // Ignore storage errors
    }

    if (typeof navigator === 'undefined' || navigator.onLine) {
      void pushPublicStateToServer(publicStateSnapshot, activeAdminAuth);
    }
  }, [publicFingerprint, publicStateSnapshot, activeAdminAuth, pushPublicStateToServer]);

  // Seed server automatically if Admin signs in while server has not been initialized yet
  useEffect(() => {
    if (!activeAdminAuth) return;
    if (serverInitializedRef.current === false) {
      void pushPublicStateToServer(publicStateSnapshot, activeAdminAuth);
    }
  }, [activeAdminAuth, publicStateSnapshot, pushPublicStateToServer]);

  // Pull automatically on mount, online reconnect, app foreground focus, and 25s heartbeat when Auto-Update is enabled
  useEffect(() => {
    if (isAutoUpdateEnabled()) {
      void pullPublicStateFromServer();
    }

    const handleOnline = () => {
      if (!isAutoUpdateEnabled()) return;
      let pending = false;
      try {
        pending = localStorage.getItem(SERVER_PENDING_ADMIN_SYNC_KEY) === '1';
      } catch {
        pending = false;
      }
      if (pending && activeAdminAuth) {
        void pushPublicStateToServer(publicStateSnapshot, activeAdminAuth).then(() => {
          void pullPublicStateFromServer();
        });
      } else {
        void pullPublicStateFromServer();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isAutoUpdateEnabled()) {
        void pullPublicStateFromServer();
      }
    };

    const handleAutoUpdateChanged = () => {
      if (isAutoUpdateEnabled()) {
        void pullPublicStateFromServer({force: true});
      }
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible' && isAutoUpdateEnabled()) {
        void pullPublicStateFromServer();
      }
    }, 25_000);

    window.addEventListener('online', handleOnline);
    window.addEventListener('bumsa-auto-update-changed', handleAutoUpdateChanged);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('bumsa-auto-update-changed', handleAutoUpdateChanged);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [pullPublicStateFromServer, pushPublicStateToServer, activeAdminAuth, publicStateSnapshot]);

  const appendLog = useCallback(
    (prev: BumsaDatabaseState, actor: string, action: string, target: string): AuditLogEntry[] => {
      const entry: AuditLogEntry = {
        id: makeId('log'),
        actor,
        action,
        target,
        timestamp: formatEatTimestamp(),
      };
      return [entry, ...prev.auditLogs].slice(0, 60);
    },
    []
  );

  // Student Account Auth actions (completely independent of Admin Console session)
  const signIn = useCallback(
    (identifier: string, password: string): {ok: boolean; error?: string} => {
      const cleanId = identifier.trim().toLowerCase();
      const found = db.accounts.find(
        (acc) =>
          acc.email.toLowerCase() === cleanId ||
          acc.regNumber.toLowerCase() === cleanId
      );
      if (!found || found.password !== password) {
        return {ok: false, error: 'Invalid email/registration number or password.'};
      }
      setSession((prev) => ({...prev, currentUserId: found.id}));
      return {ok: true};
    },
    [db.accounts]
  );

  const registerAccount = useCallback(
    (payload: {
      fullName: string;
      regNumber: string;
      email: string;
      password: string;
      photoDataUrl: string;
      faculty: string;
      program: string;
      gender?: MemberGender;
      yearOfStudy: string;
      yearOfEntry?: string;
      hostel?: string;
      placeOfResidence?: string;
      nextOfKin?: string;
      graduationDate?: string;
      phone: string;
    }): {ok: boolean; error?: string; welcomeEmail?: EmailNotificationRecord} => {
      if (!payload.photoDataUrl) {
        return {
          ok: false,
          error: 'Please upload a student profile photo to complete your BUMSA account.',
        };
      }
      const emailLower = payload.email.trim().toLowerCase();
      const regLower = payload.regNumber.trim().toLowerCase();
      const duplicate = db.accounts.find(
        (acc) =>
          acc.email.toLowerCase() === emailLower ||
          acc.regNumber.toLowerCase() === regLower
      );
      if (duplicate) {
        return {
          ok: false,
          error: 'An account with this email or registration number already exists.',
        };
      }
      const gradDate =
        payload.graduationDate?.trim() || estimateGraduationDate(payload.yearOfStudy);
      const isAlumni = hasFinishedStudies(payload.yearOfStudy, gradDate);
      const createdAt = todayIsoLocal();

      const newAcc: StudentAccount = {
        id: makeId('acc'),
        fullName: payload.fullName.trim(),
        regNumber: payload.regNumber.trim().toUpperCase(),
        email: emailLower,
        password: payload.password,
        role: 'student',
        isPrimaryAdmin: false,
        photoDataUrl: payload.photoDataUrl,
        faculty: payload.faculty.trim(),
        program: payload.program.trim(),
        gender: payload.gender,
        yearOfStudy: isAlumni ? 'Alumni (Graduated)' : payload.yearOfStudy,
        yearOfEntry:
          payload.yearOfEntry?.trim() ||
          deriveYearOfEntry(payload.regNumber, createdAt),
        hostel: payload.hostel?.trim() || undefined,
        placeOfResidence: payload.placeOfResidence?.trim() || undefined,
        nextOfKin: payload.nextOfKin?.trim() || undefined,
        graduationDate: gradDate,
        membershipStatus: isAlumni ? 'Alumni' : 'Active',
        profileEditCount: 0,
        phone: payload.phone.trim(),
        savedSurahs: [1],
        savedReminders: [],
        revisedSurahs: {},
        createdAt,
      };

      const adminNotif: AdminNotification = {
        id: makeId('notif'),
        type: 'account_created',
        studentName: newAcc.fullName,
        regNumber: newAcc.regNumber,
        email: newAcc.email,
        program: `${newAcc.program} · ${newAcc.yearOfStudy}`,
        createdAt: formatEatTimestamp(),
        read: false,
      };

      const welcomeEmail = buildWelcomeEmailRecord(
        newAcc.fullName,
        newAcc.email,
        newAcc.regNumber,
        `${newAcc.program} (${newAcc.yearOfStudy})`,
        'Student Portal Account'
      );

      const linkedMember: Member = {
        id: makeId('mem'),
        fullName: newAcc.fullName,
        regNumber: newAcc.regNumber,
        email: newAcc.email,
        phone: newAcc.phone,
        gender: newAcc.gender ?? 'Brother',
        faculty: newAcc.faculty,
        program: newAcc.program,
        yearOfStudy: newAcc.yearOfStudy,
        yearOfEntry: newAcc.yearOfEntry,
        graduationDate: newAcc.graduationDate,
        residence: newAcc.hostel || newAcc.placeOfResidence || 'Nagongera Campus Hostel',
        hostel: newAcc.hostel,
        placeOfResidence: newAcc.placeOfResidence,
        nextOfKin: newAcc.nextOfKin,
        committee: 'General Membership',
        photoDataUrl: newAcc.photoDataUrl,
        status: newAcc.membershipStatus ?? (isAlumni ? 'Alumni' : 'Active'),
        joinedAt: createdAt,
      };

      setDb((prev) => {
        const nextLogs = appendLog(
          prev,
          newAcc.fullName,
          'Created Student Account',
          newAcc.regNumber
        );
        const alreadyMember = prev.members.some(
          (m) =>
            m.regNumber.trim().toUpperCase() === newAcc.regNumber ||
            m.email.trim().toLowerCase() === newAcc.email
        );
        const nextMembers = alreadyMember ? prev.members : [linkedMember, ...prev.members];
        const reconciled = reconcileAlumniState(
          nextMembers,
          [newAcc, ...prev.accounts],
          nextLogs
        );
        return {
          ...prev,
          members: reconciled.members,
          accounts: reconciled.accounts,
          adminNotifications: [adminNotif, ...prev.adminNotifications].slice(0, 100),
          emailNotifications: [welcomeEmail, ...prev.emailNotifications].slice(0, 100),
          auditLogs: reconciled.auditLogs,
        };
      });
      setSession((prev) => ({...prev, currentUserId: newAcc.id}));

      enqueuePendingOutbox({
        id: newAcc.id,
        kind: 'account',
        payload: newAcc,
        serverSynced: false,
        cloudSynced: false,
      });
      enqueuePendingOutbox({
        id: linkedMember.id,
        kind: 'member',
        payload: linkedMember,
        serverSynced: false,
        cloudSynced: false,
      });
      enqueuePendingOutbox({
        id: adminNotif.id,
        kind: 'notif',
        payload: adminNotif,
        serverSynced: true,
        cloudSynced: false,
      });
      try {
        localStorage.setItem(`${ACCOUNT_RECONCILED_PREFIX}${newAcc.id}`, '1');
      } catch {
        // Ignore storage error
      }
      void flushPendingOutbox();

      return {ok: true, welcomeEmail};
    },
    [db.accounts, appendLog]
  );

  const updateOwnAccountDetails = useCallback(
    (patch: {
      fullName: string;
      regNumber: string;
      email: string;
      phone: string;
      faculty: string;
      program: string;
      gender?: MemberGender;
      yearOfStudy: string;
      yearOfEntry?: string;
      hostel?: string;
      placeOfResidence?: string;
      nextOfKin?: string;
      graduationDate?: string;
    }): {ok: boolean; error?: string; editsUsed?: number} => {
      if (!currentUser) {
        return {ok: false, error: 'Please sign in first.'};
      }
      const currentEdits = currentUser.profileEditCount ?? 0;
      if (currentEdits >= 2) {
        return {
          ok: false,
          error:
            'You have reached the 2-time limit for student self-edits. For a 3rd edit, please contact BUMSA Nagongera Office (+256752637862) to update your record.',
        };
      }

      const cleanEmail = patch.email.trim().toLowerCase();
      const cleanReg = patch.regNumber.trim().toUpperCase();
      if (!patch.fullName.trim() || !cleanEmail || !cleanReg || !patch.phone.trim()) {
        return {
          ok: false,
          error: 'Full name, registration number, email, and phone number cannot be empty.',
        };
      }

      const conflict = db.accounts.find(
        (acc) =>
          acc.id !== currentUser.id &&
          (acc.email.toLowerCase() === cleanEmail ||
            acc.regNumber.toUpperCase() === cleanReg)
      );
      if (conflict) {
        return {
          ok: false,
          error: 'Another student account already uses this email or registration number.',
        };
      }

      const nextEdits = currentEdits + 1;
      const gradDate =
        patch.graduationDate?.trim() ||
        currentUser.graduationDate ||
        estimateGraduationDate(patch.yearOfStudy);
      const finished = hasFinishedStudies(patch.yearOfStudy, gradDate);
      const oldRegUpper = currentUser.regNumber.trim().toUpperCase();
      const oldEmailLower = currentUser.email.trim().toLowerCase();

      setDb((prev) => {
        const nextAccounts: StudentAccount[] = prev.accounts.map((acc) => {
          if (acc.id !== currentUser.id) return acc;
          return {
            ...acc,
            fullName: patch.fullName.trim(),
            regNumber: cleanReg,
            email: cleanEmail,
            phone: patch.phone.trim(),
            faculty: patch.faculty.trim(),
            program: patch.program.trim(),
            gender: patch.gender ?? acc.gender,
            yearOfStudy: finished ? 'Alumni (Graduated)' : patch.yearOfStudy,
            yearOfEntry:
              patch.yearOfEntry?.trim() ||
              acc.yearOfEntry ||
              deriveYearOfEntry(cleanReg, acc.createdAt),
            hostel: patch.hostel !== undefined ? patch.hostel.trim() : acc.hostel,
            placeOfResidence:
              patch.placeOfResidence !== undefined
                ? patch.placeOfResidence.trim()
                : acc.placeOfResidence,
            nextOfKin:
              patch.nextOfKin !== undefined ? patch.nextOfKin.trim() : acc.nextOfKin,
            graduationDate: gradDate,
            membershipStatus: finished
              ? 'Alumni'
              : acc.membershipStatus === 'Alumni'
                ? 'Active'
                : (acc.membershipStatus ?? 'Active'),
            profileEditCount: nextEdits,
          };
        });

        const nextMembers: Member[] = prev.members.map((m) => {
          const matchesOldOrNew =
            m.regNumber.trim().toUpperCase() === oldRegUpper ||
            m.email.trim().toLowerCase() === oldEmailLower ||
            m.regNumber.trim().toUpperCase() === cleanReg ||
            m.email.trim().toLowerCase() === cleanEmail;
          if (!matchesOldOrNew) return m;
          const nextHostel = patch.hostel !== undefined ? patch.hostel.trim() : m.hostel;
          return {
            ...m,
            fullName: patch.fullName.trim(),
            regNumber: cleanReg,
            email: cleanEmail,
            phone: patch.phone.trim(),
            faculty: patch.faculty.trim(),
            program: patch.program.trim(),
            gender: patch.gender ?? m.gender,
            yearOfStudy: finished ? 'Alumni (Graduated)' : patch.yearOfStudy,
            yearOfEntry:
              patch.yearOfEntry?.trim() ||
              m.yearOfEntry ||
              deriveYearOfEntry(cleanReg, m.joinedAt),
            hostel: nextHostel,
            residence: nextHostel || m.residence,
            placeOfResidence:
              patch.placeOfResidence !== undefined
                ? patch.placeOfResidence.trim()
                : m.placeOfResidence,
            nextOfKin:
              patch.nextOfKin !== undefined ? patch.nextOfKin.trim() : m.nextOfKin,
            graduationDate: gradDate,
            status: finished ? 'Alumni' : m.status === 'Alumni' ? 'Active' : m.status,
          };
        });

        const nextLogs = appendLog(
          prev,
          patch.fullName.trim(),
          `Updated Account & DB Details (Edit ${nextEdits}/2)`,
          cleanReg
        );
        const reconciled = reconcileAlumniState(nextMembers, nextAccounts, nextLogs);
        return {
          ...prev,
          members: reconciled.members,
          accounts: reconciled.accounts,
          auditLogs: reconciled.auditLogs,
        };
      });

      return {ok: true, editsUsed: nextEdits};
    },
    [currentUser, db.accounts, appendLog]
  );

  const adminUpdateAccountDetails = useCallback(
    (
      accountId: string,
      patch: {
        fullName: string;
        regNumber: string;
        email: string;
        phone: string;
        faculty: string;
        program: string;
        gender?: MemberGender;
        yearOfStudy: string;
        yearOfEntry?: string;
        hostel?: string;
        placeOfResidence?: string;
        nextOfKin?: string;
        graduationDate?: string;
        membershipStatus?: MemberStatus;
        photoDataUrl?: string | null;
        resetEditCount?: boolean;
      }
    ): {ok: boolean; error?: string} => {
      if (!isAdminAuthenticated) {
        return {ok: false, error: 'Admin verification required.'};
      }
      const targetAcc = db.accounts.find((a) => a.id === accountId);
      if (!targetAcc) {
        return {ok: false, error: 'Student account not found.'};
      }
      const cleanEmail = patch.email.trim().toLowerCase();
      const cleanReg = patch.regNumber.trim().toUpperCase();
      const conflict = db.accounts.find(
        (acc) =>
          acc.id !== accountId &&
          (acc.email.toLowerCase() === cleanEmail ||
            acc.regNumber.toUpperCase() === cleanReg)
      );
      if (conflict) {
        return {
          ok: false,
          error: 'Another account already uses this email or registration number.',
        };
      }

      const gradDate =
        patch.graduationDate?.trim() ||
        targetAcc.graduationDate ||
        estimateGraduationDate(patch.yearOfStudy);
      const finished =
        patch.membershipStatus === 'Alumni' ||
        hasFinishedStudies(patch.yearOfStudy, gradDate);
      const oldRegUpper = targetAcc.regNumber.trim().toUpperCase();
      const oldEmailLower = targetAcc.email.trim().toLowerCase();

      setDb((prev) => {
        const nextAccounts: StudentAccount[] = prev.accounts.map((acc) => {
          if (acc.id !== accountId) return acc;
          const nextPhoto =
            patch.photoDataUrl === undefined
              ? acc.photoDataUrl
              : patch.photoDataUrl || undefined;
          return {
            ...acc,
            fullName: patch.fullName.trim(),
            regNumber: cleanReg,
            email: cleanEmail,
            phone: patch.phone.trim(),
            faculty: patch.faculty.trim(),
            program: patch.program.trim(),
            gender: patch.gender ?? acc.gender,
            yearOfStudy: finished ? 'Alumni (Graduated)' : patch.yearOfStudy,
            yearOfEntry:
              patch.yearOfEntry?.trim() ||
              acc.yearOfEntry ||
              deriveYearOfEntry(cleanReg, acc.createdAt),
            hostel: patch.hostel !== undefined ? patch.hostel.trim() : acc.hostel,
            placeOfResidence:
              patch.placeOfResidence !== undefined
                ? patch.placeOfResidence.trim()
                : acc.placeOfResidence,
            nextOfKin:
              patch.nextOfKin !== undefined ? patch.nextOfKin.trim() : acc.nextOfKin,
            graduationDate: gradDate,
            photoDataUrl: nextPhoto,
            membershipStatus: finished
              ? 'Alumni'
              : (patch.membershipStatus ?? acc.membershipStatus ?? 'Active'),
            profileEditCount: patch.resetEditCount ? 0 : (acc.profileEditCount ?? 0),
          };
        });

        const nextMembers: Member[] = prev.members.map((m) => {
          const matches =
            m.regNumber.trim().toUpperCase() === oldRegUpper ||
            m.email.trim().toLowerCase() === oldEmailLower ||
            m.regNumber.trim().toUpperCase() === cleanReg ||
            m.email.trim().toLowerCase() === cleanEmail;
          if (!matches) return m;
          const nextPhoto =
            patch.photoDataUrl === undefined
              ? m.photoDataUrl
              : patch.photoDataUrl || undefined;
          const nextHostel = patch.hostel !== undefined ? patch.hostel.trim() : m.hostel;
          return {
            ...m,
            fullName: patch.fullName.trim(),
            regNumber: cleanReg,
            email: cleanEmail,
            phone: patch.phone.trim(),
            faculty: patch.faculty.trim(),
            program: patch.program.trim(),
            gender: patch.gender ?? m.gender,
            yearOfStudy: finished ? 'Alumni (Graduated)' : patch.yearOfStudy,
            yearOfEntry:
              patch.yearOfEntry?.trim() ||
              m.yearOfEntry ||
              deriveYearOfEntry(cleanReg, m.joinedAt),
            hostel: nextHostel,
            residence: nextHostel || m.residence,
            placeOfResidence:
              patch.placeOfResidence !== undefined
                ? patch.placeOfResidence.trim()
                : m.placeOfResidence,
            nextOfKin:
              patch.nextOfKin !== undefined ? patch.nextOfKin.trim() : m.nextOfKin,
            graduationDate: gradDate,
            photoDataUrl: nextPhoto,
            status: finished ? 'Alumni' : (patch.membershipStatus ?? m.status),
          };
        });

        const nextDelegatedAdmins = prev.delegatedAdmins.map((d) =>
          d.accountId === accountId || d.email.toLowerCase() === oldEmailLower
            ? {...d, fullName: patch.fullName.trim(), regNumber: cleanReg, email: cleanEmail}
            : d
        );

        const nextLogs = appendLog(
          prev,
          adminActorName,
          'Admin Edited Student Account & DB Record',
          `${patch.fullName.trim()} (${cleanReg})`
        );
        const reconciled = reconcileAlumniState(nextMembers, nextAccounts, nextLogs);
        return {
          ...prev,
          delegatedAdmins: nextDelegatedAdmins,
          members: reconciled.members,
          accounts: reconciled.accounts,
          auditLogs: reconciled.auditLogs,
        };
      });

      return {ok: true};
    },
    [isAdminAuthenticated, db.accounts, adminActorName, appendLog]
  );

  const adminUpdateMemberDetails = useCallback(
    (
      memberId: string,
      patch: {
        fullName: string;
        regNumber: string;
        email: string;
        phone: string;
        faculty: string;
        program: string;
        yearOfStudy: string;
        residence: string;
        committee: string;
        graduationDate?: string;
        status: MemberStatus;
        photoDataUrl?: string | null;
      }
    ): {ok: boolean; error?: string} => {
      if (!isAdminAuthenticated) {
        return {ok: false, error: 'Admin verification required.'};
      }
      const targetMember = db.members.find((m) => m.id === memberId);
      if (!targetMember) {
        return {ok: false, error: 'Member record not found.'};
      }
      const cleanEmail = patch.email.trim().toLowerCase();
      const cleanReg = patch.regNumber.trim().toUpperCase();
      const gradDate =
        patch.graduationDate?.trim() ||
        targetMember.graduationDate ||
        estimateGraduationDate(patch.yearOfStudy);
      const finished =
        patch.status === 'Alumni' || hasFinishedStudies(patch.yearOfStudy, gradDate);
      const oldRegUpper = targetMember.regNumber.trim().toUpperCase();
      const oldEmailLower = targetMember.email.trim().toLowerCase();

      setDb((prev) => {
        const nextMembers: Member[] = prev.members.map((m) => {
          if (m.id !== memberId) return m;
          const nextPhoto =
            patch.photoDataUrl === undefined
              ? m.photoDataUrl
              : patch.photoDataUrl || undefined;
          return {
            ...m,
            fullName: patch.fullName.trim(),
            regNumber: cleanReg,
            email: cleanEmail,
            phone: patch.phone.trim(),
            faculty: patch.faculty.trim(),
            program: patch.program.trim(),
            yearOfStudy: finished ? 'Alumni (Graduated)' : patch.yearOfStudy,
            residence: patch.residence.trim(),
            committee: patch.committee.trim(),
            graduationDate: gradDate,
            photoDataUrl: nextPhoto,
            status: finished ? 'Alumni' : patch.status,
          };
        });

        const nextAccounts: StudentAccount[] = prev.accounts.map((acc) => {
          const matches =
            acc.regNumber.trim().toUpperCase() === oldRegUpper ||
            acc.email.trim().toLowerCase() === oldEmailLower ||
            acc.regNumber.trim().toUpperCase() === cleanReg ||
            acc.email.trim().toLowerCase() === cleanEmail;
          if (!matches) return acc;
          const nextPhoto =
            patch.photoDataUrl === undefined
              ? acc.photoDataUrl
              : patch.photoDataUrl || undefined;
          return {
            ...acc,
            fullName: patch.fullName.trim(),
            regNumber: cleanReg,
            email: cleanEmail,
            phone: patch.phone.trim(),
            faculty: patch.faculty.trim(),
            program: patch.program.trim(),
            yearOfStudy: finished ? 'Alumni (Graduated)' : patch.yearOfStudy,
            graduationDate: gradDate,
            photoDataUrl: nextPhoto,
            membershipStatus: finished ? 'Alumni' : patch.status,
          };
        });

        const nextDelegatedAdmins = prev.delegatedAdmins.map((d) =>
          d.memberId === memberId || d.email.toLowerCase() === oldEmailLower
            ? {...d, fullName: patch.fullName.trim(), regNumber: cleanReg, email: cleanEmail}
            : d
        );

        const nextLogs = appendLog(
          prev,
          adminActorName,
          'Admin Updated Member Record',
          `${patch.fullName.trim()} (${cleanReg})`
        );
        const reconciled = reconcileAlumniState(nextMembers, nextAccounts, nextLogs);
        return {
          ...prev,
          delegatedAdmins: nextDelegatedAdmins,
          members: reconciled.members,
          accounts: reconciled.accounts,
          auditLogs: reconciled.auditLogs,
        };
      });

      return {ok: true};
    },
    [isAdminAuthenticated, db.members, adminActorName, appendLog]
  );

  const updateStudentPhoto = useCallback(
    (photoDataUrl: string) => {
      if (!currentUser || !photoDataUrl) return;
      const regUpper = currentUser.regNumber.trim().toUpperCase();
      const emailLower = currentUser.email.trim().toLowerCase();
      setDb((prev) => ({
        ...prev,
        accounts: prev.accounts.map((acc) =>
          acc.id === currentUser.id ? {...acc, photoDataUrl} : acc
        ),
        members: prev.members.map((m) =>
          m.regNumber.trim().toUpperCase() === regUpper ||
          m.email.trim().toLowerCase() === emailLower
            ? {...m, photoDataUrl}
            : m
        ),
      }));
    },
    [currentUser]
  );

  // Logs out ONLY the Student Account, preserving any active Admin session separately
  const signOut = useCallback(() => {
    setSession((prev) => ({...prev, currentUserId: null}));
  }, []);

  // Sole Grand Admin Authentication: ONLY Grand Admin Email + 5-Digit Passcode
  const signInAdmin = useCallback(
    (email: string, passcode: string): {ok: boolean; error?: string} => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanCode = passcode.trim();
      if (!cleanEmail || !cleanEmail.includes('@')) {
        return {ok: false, error: 'Enter the Grand Admin email address.'};
      }
      if (!/^\d{5}$/.test(cleanCode)) {
        return {ok: false, error: 'Enter the exact 5-digit Grand Admin passcode.'};
      }

      if (
        cleanEmail === db.primaryAdminEmail.trim().toLowerCase() &&
        cleanCode === db.adminPasscode
      ) {
        const nextAdminSession: AdminSessionInfo = {
          email: db.primaryAdminEmail.trim().toLowerCase(),
          fullName: db.primaryAdminName || DEFAULT_PRIMARY_ADMIN_NAME,
          isPrimaryAdmin: true,
          loggedInAt: formatEatTimestamp(),
        };
        setSession((prev) => ({...prev, adminSession: nextAdminSession}));
        setDb((prev) => ({
          ...prev,
          delegatedAdmins: [],
          auditLogs: appendLog(
            prev,
            nextAdminSession.fullName,
            'Grand Admin Signed In',
            'Grand Admin Dashboard'
          ),
        }));
        return {ok: true};
      }

      return {ok: false, error: 'Not authorized. Only the Grand Admin can access this area.'};
    },
    [db.primaryAdminEmail, db.primaryAdminName, db.adminPasscode, appendLog]
  );

  // Signs out ONLY the Admin Console, keeping any Student portal account untouched
  const lockAdminConsole = useCallback(() => {
    setSession((prev) => ({...prev, adminSession: null}));
  }, []);

  const updatePrimaryAdminCredentials = useCallback(
    (input: {
      email: string;
      newPasscode?: string;
    }): {ok: boolean; error?: string} => {
      if (!adminSession?.isPrimaryAdmin) {
        return {ok: false, error: 'Only the Primary Admin can manage private Admin credentials.'};
      }
      const cleanEmail = input.email.trim().toLowerCase();
      if (!cleanEmail || !cleanEmail.includes('@')) {
        return {ok: false, error: 'Enter a valid Admin email address.'};
      }
      const cleanPasscode = input.newPasscode?.trim() ?? '';
      if (cleanPasscode && !/^\d{5}$/.test(cleanPasscode)) {
        return {ok: false, error: 'Admin passcode must be exactly 5 numeric digits.'};
      }
      const delegateConflict = db.delegatedAdmins.some(
        (d) => d.email.trim().toLowerCase() === cleanEmail
      );
      if (delegateConflict) {
        return {
          ok: false,
          error: 'This email is currently assigned to a Delegated Admin. Revoke delegation first or choose another email.',
        };
      }

      const prevPrimaryEmail = db.primaryAdminEmail.trim().toLowerCase();
      const prevPasscode = db.adminPasscode;

      setDb((prev) => ({
        ...prev,
        primaryAdminEmail: cleanEmail,
        adminPasscode: cleanPasscode || prev.adminPasscode,
        delegatedAdmins: [],
        auditLogs: appendLog(
          prev,
          adminSession.fullName,
          'Updated Grand Admin Email & Passcode',
          'Confidential Admin Credentials'
        ),
      }));
      setSession((prev) =>
        prev.adminSession
          ? {...prev, adminSession: {...prev.adminSession, email: cleanEmail}}
          : prev
      );

      if (typeof navigator === 'undefined' || navigator.onLine) {
        void fetch('/api/admin/credentials', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            auth: {email: prevPrimaryEmail, passcode: prevPasscode},
            nextPrimaryEmail: cleanEmail,
            nextPasscode: cleanPasscode || prevPasscode,
            delegatedAdmins: [],
          }),
        }).catch(() => {});
      }

      return {ok: true};
    },
    [adminSession, db.primaryAdminEmail, db.adminPasscode, appendLog]
  );

  const promoteStudentToAdmin = useCallback(
    (_input: {
      fullName: string;
      email: string;
      regNumber?: string;
      memberId?: string;
      accountId?: string;
      leaderId?: string;
      leaderTitle?: string;
      customPasscode?: string;
    }): {ok: boolean; error?: string; record?: DelegatedAdminRecord} => {
      return {
        ok: false,
        error: 'Delegated admin accounts are disabled. Only the Grand Admin has admin access.',
      };
    },
    []
  );

  const regenerateDelegatedAdminPasscode = useCallback(
    (delegatedId: string, customPasscode?: string): {ok: boolean; error?: string; passcode?: string} => {
      if (!adminSession?.isPrimaryAdmin) {
        return {ok: false, error: 'Only the Primary Admin can manage Admin passcodes.'};
      }
      const target = db.delegatedAdmins.find((d) => d.id === delegatedId);
      if (!target) {
        return {ok: false, error: 'Delegated Admin record not found.'};
      }
      const cleanCustom = customPasscode?.trim() ?? '';
      if (cleanCustom && !/^\d{5}$/.test(cleanCustom)) {
        return {ok: false, error: 'Passcode must be exactly 5 numeric digits.'};
      }
      const nextCode = cleanCustom || String(Math.floor(10000 + Math.random() * 90000));
      const nextDelegates = db.delegatedAdmins.map((d) =>
        d.id === delegatedId ? {...d, passcode: nextCode} : d
      );
      setDb((prev) => ({
        ...prev,
        delegatedAdmins: prev.delegatedAdmins.map((d) =>
          d.id === delegatedId ? {...d, passcode: nextCode} : d
        ),
        auditLogs: appendLog(
          prev,
          adminSession.fullName,
          'Issued New 5-Digit Admin Passcode',
          `${target.fullName} (${target.email})`
        ),
      }));

      if (typeof navigator === 'undefined' || navigator.onLine) {
        void fetch('/api/admin/credentials', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            auth: {
              email: db.primaryAdminEmail.trim().toLowerCase(),
              passcode: db.adminPasscode,
            },
            delegatedAdmins: nextDelegates.map((d) => ({
              email: d.email,
              passcode: d.passcode,
            })),
          }),
        }).catch(() => {});
      }

      return {ok: true, passcode: nextCode};
    },
    [adminSession, db.primaryAdminEmail, db.adminPasscode, db.delegatedAdmins, appendLog]
  );

  const revokeDelegatedAdmin = useCallback(
    (delegatedId: string) => {
      if (!adminSession?.isPrimaryAdmin) return;
      const target = db.delegatedAdmins.find((d) => d.id === delegatedId);
      if (!target) return;
      const targetEmailLower = target.email.trim().toLowerCase();
      const nextDelegates = db.delegatedAdmins.filter((d) => d.id !== delegatedId);
      setDb((prev) => ({
        ...prev,
        delegatedAdmins: prev.delegatedAdmins.filter((d) => d.id !== delegatedId),
        accounts: prev.accounts.map((acc) =>
          acc.email.trim().toLowerCase() === targetEmailLower && !acc.isPrimaryAdmin
            ? {...acc, role: 'student'}
            : acc
        ),
        auditLogs: appendLog(
          prev,
          adminSession.fullName,
          'Revoked Delegated Admin Access',
          `${target.fullName} (${target.email})`
        ),
      }));

      if (typeof navigator === 'undefined' || navigator.onLine) {
        void fetch('/api/admin/credentials', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            auth: {
              email: db.primaryAdminEmail.trim().toLowerCase(),
              passcode: db.adminPasscode,
            },
            delegatedAdmins: nextDelegates.map((d) => ({
              email: d.email,
              passcode: d.passcode,
            })),
          }),
        }).catch(() => {});
      }
    },
    [adminSession, db.primaryAdminEmail, db.adminPasscode, db.delegatedAdmins, appendLog]
  );

  const toggleSavedSurah = useCallback(
    (surahNumber: number) => {
      if (!currentUser) return;
      setDb((prev) => ({
        ...prev,
        accounts: prev.accounts.map((acc) => {
          if (acc.id !== currentUser.id) return acc;
          const exists = acc.savedSurahs.includes(surahNumber);
          return {
            ...acc,
            savedSurahs: exists
              ? acc.savedSurahs.filter((s) => s !== surahNumber)
              : [...acc.savedSurahs, surahNumber].sort((a, b) => a - b),
          };
        }),
      }));
    },
    [currentUser]
  );

  const toggleSavedReminder = useCallback(
    (reminderId: string) => {
      if (!currentUser) return;
      setDb((prev) => ({
        ...prev,
        accounts: prev.accounts.map((acc) => {
          if (acc.id !== currentUser.id) return acc;
          const exists = acc.savedReminders.includes(reminderId);
          return {
            ...acc,
            savedReminders: exists
              ? acc.savedReminders.filter((id) => id !== reminderId)
              : [reminderId, ...acc.savedReminders],
          };
        }),
      }));
    },
    [currentUser]
  );

  const markSurahRevised = useCallback(
    (surahNumber: number) => {
      if (!currentUser) return;
      const today = todayIsoLocal();
      setDb((prev) => ({
        ...prev,
        accounts: prev.accounts.map((acc) => {
          if (acc.id !== currentUser.id) return acc;
          return {
            ...acc,
            revisedSurahs: {
              ...(acc.revisedSurahs ?? {}),
              [surahNumber]: today,
            },
          };
        }),
      }));
    },
    [currentUser]
  );

  // Member CRUD
  const addMember = useCallback(
    (
      memberInput: Omit<Member, 'id' | 'joinedAt' | 'status'> & {status?: MemberStatus}
    ): {
      ok: boolean;
      error?: string;
      member?: Member;
      welcomeEmail?: EmailNotificationRecord;
    } => {
      const regUpper = memberInput.regNumber.trim().toUpperCase();
      if (db.members.some((m) => m.regNumber.toUpperCase() === regUpper)) {
        return {ok: false, error: 'This student registration number is already registered.'};
      }
      const gradDate =
        memberInput.graduationDate?.trim() || estimateGraduationDate(memberInput.yearOfStudy);
      const isAlumni = hasFinishedStudies(memberInput.yearOfStudy, gradDate);

      const newMember: Member = {
        ...memberInput,
        id: makeId('mem'),
        regNumber: regUpper,
        yearOfStudy: isAlumni ? 'Alumni (Graduated)' : memberInput.yearOfStudy,
        graduationDate: gradDate,
        status: isAlumni ? 'Alumni' : (memberInput.status ?? 'Pending'),
        joinedAt: todayIsoLocal(),
      };

      const adminNotif: AdminNotification = {
        id: makeId('notif'),
        type: 'member_registration',
        studentName: newMember.fullName,
        regNumber: newMember.regNumber,
        email: newMember.email,
        program: `${newMember.program} · ${newMember.yearOfStudy}`,
        createdAt: formatEatTimestamp(),
        read: false,
      };

      const welcomeEmail = buildWelcomeEmailRecord(
        newMember.fullName,
        newMember.email,
        newMember.regNumber,
        `${newMember.program} (${newMember.yearOfStudy})`,
        'Association Membership Application'
      );

      setDb((prev) => {
        const nextLogs = appendLog(
          prev,
          currentUser?.fullName ?? newMember.fullName,
          'Registered Member',
          `${newMember.fullName} (${newMember.regNumber})`
        );
        const reconciled = reconcileAlumniState(
          [newMember, ...prev.members],
          prev.accounts,
          nextLogs
        );
        return {
          ...prev,
          members: reconciled.members,
          accounts: reconciled.accounts,
          adminNotifications: [adminNotif, ...prev.adminNotifications].slice(0, 100),
          emailNotifications: [welcomeEmail, ...prev.emailNotifications].slice(0, 100),
          auditLogs: reconciled.auditLogs,
        };
      });

      const canSetNonPending = isAdminAuthenticated && Boolean(adminSession?.isPrimaryAdmin);
      enqueuePendingOutbox({
        id: newMember.id,
        kind: 'member',
        payload: newMember,
        serverSynced: false,
        cloudSynced: false,
        allowNonPending: canSetNonPending,
      });
      enqueuePendingOutbox({
        id: adminNotif.id,
        kind: 'notif',
        payload: adminNotif,
        serverSynced: true,
        cloudSynced: false,
      });
      void flushPendingOutbox();

      return {ok: true, member: newMember, welcomeEmail};
    },
    [db.members, currentUser, appendLog, isAdminAuthenticated, adminSession?.isPrimaryAdmin]
  );

  const updateMemberStatus = useCallback(
    (memberId: string, status: MemberStatus) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => {
        const target = prev.members.find((m) => m.id === memberId);
        const nextMembers = prev.members.map((m) =>
          m.id === memberId
            ? {
                ...m,
                status,
                yearOfStudy: status === 'Alumni' ? 'Alumni (Graduated)' : m.yearOfStudy,
              }
            : m
        );
        const nextAccounts = target
          ? prev.accounts.map((acc) =>
              acc.regNumber.trim().toUpperCase() === target.regNumber.trim().toUpperCase() ||
              acc.email.trim().toLowerCase() === target.email.trim().toLowerCase()
                ? {
                    ...acc,
                    membershipStatus: status,
                    yearOfStudy: status === 'Alumni' ? 'Alumni (Graduated)' : acc.yearOfStudy,
                  }
                : acc
            )
          : prev.accounts;
        return {
          ...prev,
          members: nextMembers,
          accounts: nextAccounts,
        auditLogs: appendLog(
          prev,
          adminActorName,
          `Set Member Status -> ${status}`,
          target ? `${target.fullName} (${target.regNumber})` : memberId
        ),
        };
      });
      void updateCloudMemberStatus(memberId, status).catch(() => {});
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const deleteMember = useCallback(
    (memberId: string) => {
      if (!isAdminAuthenticated) return;
      const target = db.members.find((m) => m.id === memberId);
      const regUpper = target?.regNumber.trim().toUpperCase();
      const emailLower = target?.email.trim().toLowerCase();
      const removedAccIds = new Set(
        target
          ? db.accounts
              .filter(
                (acc) =>
                  !acc.isPrimaryAdmin &&
                  (acc.regNumber.trim().toUpperCase() === regUpper ||
                    acc.email.trim().toLowerCase() === emailLower)
              )
              .map((acc) => acc.id)
          : []
      );

      setDb((prev) => ({
        ...prev,
        members: prev.members.filter((m) => m.id !== memberId),
        accounts: target
          ? prev.accounts.filter((acc) => !removedAccIds.has(acc.id))
          : prev.accounts,
        delegatedAdmins: target
          ? prev.delegatedAdmins.filter(
              (d) =>
                d.memberId !== memberId &&
                d.email.trim().toLowerCase() !== emailLower &&
                (!d.accountId || !removedAccIds.has(d.accountId))
            )
          : prev.delegatedAdmins,
        auditLogs: appendLog(
          prev,
          adminActorName,
          'Deleted Student Member Record',
          target ? `${target.fullName} (${target.regNumber})` : memberId
        ),
      }));

      if (removedAccIds.size > 0) {
        setSession((prev) => ({
          ...prev,
          currentUserId:
            prev.currentUserId && removedAccIds.has(prev.currentUserId)
              ? null
              : prev.currentUserId,
          adminSession:
            prev.adminSession &&
            !prev.adminSession.isPrimaryAdmin &&
            emailLower &&
            prev.adminSession.email.trim().toLowerCase() === emailLower
              ? null
              : prev.adminSession,
        }));
      }
      void deleteCloudMember(memberId).catch(() => {});
      for (const accId of removedAccIds) {
        void deleteCloudAccount(accId).catch(() => {});
      }
    },
    [isAdminAuthenticated, db.members, db.accounts, adminActorName, appendLog]
  );

  const deleteStudentAccount = useCallback(
    (accountId: string): {ok: boolean; error?: string} => {
      if (!isAdminAuthenticated) {
        return {ok: false, error: 'Admin verification required.'};
      }
      const target = db.accounts.find((acc) => acc.id === accountId);
      if (!target) {
        return {ok: false, error: 'Student account not found.'};
      }
      if (target.isPrimaryAdmin) {
        return {ok: false, error: 'Primary Admin account cannot be deleted.'};
      }
      const regUpper = target.regNumber.trim().toUpperCase();
      const emailLower = target.email.trim().toLowerCase();

      setDb((prev) => ({
        ...prev,
        accounts: prev.accounts.filter((acc) => acc.id !== accountId),
        members: prev.members.filter(
          (m) =>
            m.regNumber.trim().toUpperCase() !== regUpper &&
            m.email.trim().toLowerCase() !== emailLower
        ),
        delegatedAdmins: prev.delegatedAdmins.filter(
          (d) => d.accountId !== accountId && d.email.trim().toLowerCase() !== emailLower
        ),
        auditLogs: appendLog(
          prev,
          adminActorName,
          'Deleted Student Account & Record',
          `${target.fullName} (${target.regNumber})`
        ),
      }));

      setSession((prev) => ({
        ...prev,
        currentUserId: prev.currentUserId === accountId ? null : prev.currentUserId,
        adminSession:
          prev.adminSession &&
          !prev.adminSession.isPrimaryAdmin &&
          prev.adminSession.email.trim().toLowerCase() === emailLower
            ? null
            : prev.adminSession,
      }));

      void deleteCloudAccount(accountId).catch(() => {});
      return {ok: true};
    },
    [isAdminAuthenticated, db.accounts, adminActorName, appendLog]
  );

  const deleteAllStudentRecords = useCallback((): {ok: boolean; deletedCount: number} => {
    if (!isAdminAuthenticated) {
      return {ok: false, deletedCount: 0};
    }
    const deletedMembersCount = db.members.length;
    const deletedNonPrimaryAccounts = db.accounts.filter((acc) => !acc.isPrimaryAdmin);
    const removedAccIds = new Set(deletedNonPrimaryAccounts.map((acc) => acc.id));
    const totalRemoved = Math.max(deletedMembersCount, deletedNonPrimaryAccounts.length);

    setDb((prev) => ({
      ...prev,
      members: [],
      accounts: prev.accounts.filter((acc) => acc.isPrimaryAdmin),
      delegatedAdmins: [],
      auditLogs: appendLog(
        prev,
        adminActorName,
        'Cleared All Student Database Records',
        `${deletedMembersCount} member record(s) & ${deletedNonPrimaryAccounts.length} student account(s)`
      ),
    }));

    setSession((prev) => ({
      ...prev,
      currentUserId:
        prev.currentUserId && removedAccIds.has(prev.currentUserId)
          ? null
          : prev.currentUserId,
      adminSession:
        prev.adminSession && !prev.adminSession.isPrimaryAdmin ? null : prev.adminSession,
    }));

    return {ok: true, deletedCount: totalRemoved};
  }, [isAdminAuthenticated, db.members.length, db.accounts, adminActorName, appendLog]);

  // Admin Notifications actions (Admin Only)
  const markAdminNotificationRead = useCallback(
    (notifId: string) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => ({
        ...prev,
        adminNotifications: prev.adminNotifications.map((n) =>
          n.id === notifId ? {...n, read: true} : n
        ),
      }));
      void markCloudNotifRead(notifId).catch(() => {});
    },
    [isAdminAuthenticated]
  );

  const markAllAdminNotificationsRead = useCallback(() => {
    if (!isAdminAuthenticated) return;
    const unreadIds = db.adminNotifications.filter((n) => !n.read).map((n) => n.id);
    setDb((prev) => ({
      ...prev,
      adminNotifications: prev.adminNotifications.map((n) => ({...n, read: true})),
    }));
    for (const id of unreadIds) {
      void markCloudNotifRead(id).catch(() => {});
    }
  }, [isAdminAuthenticated, db.adminNotifications]);

  // Live Feed CRUD (Admin Only)
  const addLiveFeedItem = useCallback(
    (input: Omit<LiveFeedItem, 'id' | 'postedAt' | 'postedBy'>) => {
      if (!isAdminAuthenticated) return;
      const created: LiveFeedItem = {
        ...input,
        id: makeId('feed'),
        postedAt: formatEatTimestamp(),
        postedBy: 'BUMSA Nagongera',
      };
      setDb((prev) => ({
        ...prev,
        liveFeed: [created, ...prev.liveFeed],
        auditLogs: appendLog(
          prev,
          adminActorName,
          'Published Live Feed Update',
          created.title
        ),
      }));
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const uploadLiveFeedVideo = useCallback(
    async (file: File): Promise<{ok: boolean; url?: string; error?: string}> => {
      if (!isAdminAuthenticated || !activeAdminAuth) {
        return {ok: false, error: 'Admin sign-in required to upload videos.'};
      }
      const allowed = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
      const mimeType = file.type.trim().toLowerCase();
      if (!allowed.has(mimeType)) {
        return {ok: false, error: 'Please choose an MP4, WebM, or MOV video file.'};
      }
      if (file.size > 15 * 1024 * 1024) {
        return {
          ok: false,
          error: 'Video must be 15 MB or smaller. For longer videos, paste a YouTube or video link.',
        };
      }

      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Could not read video file.'));
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.readAsDataURL(file);
      });

      if (typeof navigator !== 'undefined' && navigator.onLine) {
        try {
          const res = await fetch('/api/media', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
              auth: activeAdminAuth,
              mimeType,
              dataUrl,
            }),
          });
          const json = (await res.json()) as {ok?: boolean; url?: string; error?: string};
          if (res.ok && json.ok && json.url) {
            return {ok: true, url: json.url};
          }
          return {ok: false, error: json.error || 'Video upload failed.'};
        } catch {
          // Fall through to small offline data URL fallback
        }
      }

      if (file.size <= 1.8 * 1024 * 1024) {
        return {ok: true, url: dataUrl};
      }
      return {
        ok: false,
        error: 'Connect to the internet to upload videos larger than 1.8 MB, or paste a video link.',
      };
    },
    [isAdminAuthenticated, activeAdminAuth]
  );

  const updateLiveFeedItem = useCallback(
    (
      feedId: string,
      patch: {
        title?: string;
        category?: LiveFeedCategory;
        message?: string;
        eventVenue?: string | null;
        eventTime?: string | null;
        streamUrl?: string | null;
        videoUrl?: string | null;
        videoDataUrl?: string | null;
        imageDataUrl?: string | null;
        photoGallery?: string[] | null;
      }
    ) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => ({
        ...prev,
        liveFeed: prev.liveFeed.map((f) => {
          if (f.id !== feedId) return f;
          const nextImg =
            patch.imageDataUrl === undefined
              ? f.imageDataUrl
              : patch.imageDataUrl || undefined;
          const nextGallery =
            patch.photoGallery === undefined
              ? f.photoGallery
              : patch.photoGallery && patch.photoGallery.length > 0
                ? patch.photoGallery
                : undefined;
          const nextVideoData =
            patch.videoDataUrl === undefined
              ? f.videoDataUrl
              : patch.videoDataUrl || undefined;
          const nextVideoUrl =
            patch.videoUrl === undefined ? f.videoUrl : patch.videoUrl || undefined;
          const nextStreamUrl =
            patch.streamUrl === undefined ? f.streamUrl : patch.streamUrl || undefined;
          const nextVenue =
            patch.eventVenue === undefined ? f.eventVenue : patch.eventVenue || undefined;
          const nextTime =
            patch.eventTime === undefined ? f.eventTime : patch.eventTime || undefined;
          return {
            ...f,
            title: patch.title !== undefined ? patch.title : f.title,
            category: patch.category !== undefined ? patch.category : f.category,
            message: patch.message !== undefined ? patch.message : f.message,
            eventVenue: nextVenue,
            eventTime: nextTime,
            streamUrl: nextStreamUrl,
            videoUrl: nextVideoUrl,
            videoDataUrl: nextVideoData,
            imageDataUrl: nextImg,
            photoGallery: nextGallery,
          };
        }),
        auditLogs: appendLog(prev, adminActorName, 'Updated Live Feed Post / Media', feedId),
      }));
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const toggleLiveFeedStatus = useCallback(
    (feedId: string) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => ({
        ...prev,
        liveFeed: prev.liveFeed.map((f) =>
          f.id === feedId ? {...f, isLiveNow: !f.isLiveNow} : f
        ),
      }));
    },
    [isAdminAuthenticated]
  );

  const deleteLiveFeedItem = useCallback(
    (feedId: string) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => ({
        ...prev,
        liveFeed: prev.liveFeed.filter((f) => f.id !== feedId),
      }));
    },
    [isAdminAuthenticated]
  );

  // WhatsApp Groups CRUD (Admin Only)
  const updateWhatsappGroup = useCallback(
    (groupId: string, patch: Partial<Omit<WhatsappGroup, 'id'>>) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => ({
        ...prev,
        whatsappGroups: prev.whatsappGroups.map((g) =>
          g.id === groupId ? {...g, ...patch} : g
        ),
        auditLogs: appendLog(
          prev,
          adminActorName,
          'Updated WhatsApp Group Link',
          patch.name ?? groupId
        ),
      }));
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const addWhatsappGroup = useCallback(
    (input: Omit<WhatsappGroup, 'id'>) => {
      if (!isAdminAuthenticated) return;
      const created: WhatsappGroup = {...input, id: makeId('wa')};
      setDb((prev) => ({
        ...prev,
        whatsappGroups: [...prev.whatsappGroups, created],
        auditLogs: appendLog(
          prev,
          adminActorName,
          'Added WhatsApp Group',
          created.name
        ),
      }));
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const deleteWhatsappGroup = useCallback(
    (groupId: string) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => ({
        ...prev,
        whatsappGroups: prev.whatsappGroups.filter((g) => g.id !== groupId),
      }));
    },
    [isAdminAuthenticated]
  );

  // Events CRUD & RSVP
  const addEvent = useCallback(
    (eventInput: Omit<BumsaEvent, 'id' | 'rsvps'>) => {
      if (!isAdminAuthenticated) return;
      const created: BumsaEvent = {
        ...eventInput,
        id: makeId('evt'),
        rsvps: [],
      };
      setDb((prev) => ({
        ...prev,
        events: [created, ...prev.events],
        auditLogs: appendLog(
          prev,
          adminActorName,
          'Created Event',
          created.title
        ),
      }));
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const deleteEvent = useCallback(
    (eventId: string) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => {
        const target = prev.events.find((e) => e.id === eventId);
        return {
          ...prev,
          events: prev.events.filter((e) => e.id !== eventId),
          auditLogs: appendLog(
            prev,
            adminActorName,
            'Deleted Event',
            target?.title ?? eventId
          ),
        };
      });
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const toggleEventRsvp = useCallback(
    (eventId: string, attendeeKey?: string) => {
      const key = attendeeKey ?? currentUser?.id;
      if (!key) return;
      setDb((prev) => ({
        ...prev,
        events: prev.events.map((evt) => {
          if (evt.id !== eventId) return evt;
          const already = evt.rsvps.includes(key);
          return {
            ...evt,
            rsvps: already ? evt.rsvps.filter((r) => r !== key) : [...evt.rsvps, key],
          };
        }),
      }));
    },
    [currentUser]
  );

  // Donations CRUD
  const addDonation = useCallback(
    (
      donationInput: Omit<Donation, 'id' | 'receiptCode' | 'verified' | 'date'> & {
        verified?: boolean;
      }
    ): Donation => {
      const nextSeq = 1047 + db.donations.length;
      const created: Donation = {
        ...donationInput,
        id: makeId('don'),
        receiptCode: `BUMSA-26-${nextSeq}`,
        date: new Date().toISOString().slice(0, 10),
        verified: donationInput.verified ?? false,
      };
      const sentAt = formatEatTimestamp();
      const donorEmail =
        created.donorContact && created.donorContact.includes('@')
          ? created.donorContact.trim().toLowerCase()
          : '';
      const confirmationEmail: EmailNotificationRecord | null = donorEmail
        ? {
            id: makeId('email'),
            recipientEmail: donorEmail,
            recipientName: created.isAnonymous ? 'Generous Donor' : created.donorName,
            subject: `BUMSA Nagongera Payment Received — ${created.receiptCode}`,
            body: [
              `Assalamu Alaikum ${created.isAnonymous ? 'Dear Donor' : created.donorName},`,
              '',
              'JazakAllahu Khayran! BUMSA Nagongera has received your contribution notice.',
              '',
              `Receipt Code: ${created.receiptCode}`,
              `Amount: UGX ${created.amountUgx.toLocaleString()}`,
              `Category: ${created.category}`,
              `Payment Method: ${created.method}`,
              `Reference: ${created.reference || 'Pending Confirmation'}`,
              `Date: ${created.date}`,
              `Official Payment & WhatsApp Line: +256752637862 (0752637862)`,
              `Recorded: ${sentAt}`,
              '',
              'May Allah reward your generosity abundantly. For instant receipt confirmation on WhatsApp, message +256752637862.',
              '',
              'BUMSA Nagongera Campus Treasury',
            ].join('\n'),
            sentAt,
          }
        : null;

      setDb((prev) => ({
        ...prev,
        donations: [created, ...prev.donations],
        emailNotifications: confirmationEmail
          ? [confirmationEmail, ...prev.emailNotifications]
          : prev.emailNotifications,
        auditLogs: appendLog(
          prev,
          created.isAnonymous ? 'Anonymous Donor' : created.donorName,
          'Recorded Contribution',
          `${created.receiptCode} · UGX ${created.amountUgx.toLocaleString()}`
        ),
      }));
      return created;
    },
    [db.donations.length, appendLog]
  );

  const toggleVerifyDonation = useCallback(
    (donationId: string) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => {
        const target = prev.donations.find((d) => d.id === donationId);
        const nextVal = target ? !target.verified : true;
        return {
          ...prev,
          donations: prev.donations.map((d) =>
            d.id === donationId ? {...d, verified: nextVal} : d
          ),
          auditLogs: appendLog(
            prev,
            adminActorName,
            nextVal ? 'Verified Donation' : 'Unverified Donation',
            target?.receiptCode ?? donationId
          ),
        };
      });
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const deleteDonation = useCallback(
    (donationId: string) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => ({
        ...prev,
        donations: prev.donations.filter((d) => d.id !== donationId),
        auditLogs: appendLog(
          prev,
          adminActorName,
          'Deleted Donation Entry',
          donationId
        ),
      }));
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  // Announcements CRUD
  const addAnnouncement = useCallback(
    (input: Omit<Announcement, 'id' | 'publishedAt'>) => {
      if (!isAdminAuthenticated) return;
      const created: Announcement = {
        ...input,
        id: makeId('ann'),
        publishedAt: new Date().toISOString().slice(0, 10),
      };
      setDb((prev) => ({
        ...prev,
        announcements: [created, ...prev.announcements],
        auditLogs: appendLog(
          prev,
          adminActorName,
          'Published Announcement',
          created.title
        ),
      }));
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const togglePinAnnouncement = useCallback(
    (announcementId: string) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => ({
        ...prev,
        announcements: prev.announcements.map((a) =>
          a.id === announcementId ? {...a, pinned: !a.pinned} : a
        ),
      }));
    },
    [isAdminAuthenticated]
  );

  const deleteAnnouncement = useCallback(
    (announcementId: string) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => ({
        ...prev,
        announcements: prev.announcements.filter((a) => a.id !== announcementId),
      }));
    },
    [isAdminAuthenticated]
  );

  // Daily Reminders CRUD
  const addReminder = useCallback(
    (input: Omit<DailyReminder, 'id' | 'date'>) => {
      if (!isAdminAuthenticated) return;
      const created: DailyReminder = {
        ...input,
        id: makeId('rem'),
        date: new Date().toISOString().slice(0, 10),
      };
      setDb((prev) => ({
        ...prev,
        reminders: [created, ...prev.reminders],
        auditLogs: appendLog(
          prev,
          adminActorName,
          'Published Daily Reminder',
          created.title
        ),
      }));
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const deleteReminder = useCallback(
    (reminderId: string) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => ({
        ...prev,
        reminders: prev.reminders.filter((r) => r.id !== reminderId),
      }));
    },
    [isAdminAuthenticated]
  );

  // Projects Office Products CRUD
  const addProjectProduct = useCallback(
    (input: Omit<ProjectProduct, 'id' | 'postedAt'>) => {
      if (!isAdminAuthenticated) return;
      const created: ProjectProduct = {
        ...input,
        id: makeId('prod'),
        postedAt: new Date().toISOString().slice(0, 10),
      };
      setDb((prev) => ({
        ...prev,
        projectProducts: [created, ...(prev.projectProducts || [])],
        auditLogs: appendLog(
          prev,
          adminActorName,
          'Posted Projects Office Product',
          `${created.name} (${created.category})`
        ),
      }));
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const toggleProjectProductStock = useCallback(
    (productId: string) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => ({
        ...prev,
        projectProducts: (prev.projectProducts || []).map((p) =>
          p.id === productId ? {...p, inStock: p.inStock === false} : p
        ),
      }));
    },
    [isAdminAuthenticated]
  );

  const deleteProjectProduct = useCallback(
    (productId: string) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => ({
        ...prev,
        projectProducts: (prev.projectProducts || []).filter((p) => p.id !== productId),
        auditLogs: appendLog(
          prev,
          adminActorName,
          'Removed Projects Office Product',
          productId
        ),
      }));
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  // Leadership Hierarchy CRUD, Per-Academic-Year Rank & Annual Handover
  const setActiveLeadershipTerm = useCallback(
    (newTerm: string): {ok: boolean; error?: string} => {
      if (!isAdminAuthenticated) {
        return {ok: false, error: 'Admin verification required.'};
      }
      const cleanTerm = newTerm.trim();
      if (!cleanTerm) {
        return {ok: false, error: 'Enter an academic year (e.g. 2027 / 2028).'};
      }
      setDb((prev) => ({
        ...prev,
        currentLeadershipTerm: cleanTerm,
        leaders: progressCurrentCoordinators(prev.leaders, cleanTerm).leaders,
        auditLogs: appendLog(
          prev,
          adminActorName,
          'Changed Active Leadership Academic Year (Coordinators Updated)',
          cleanTerm
        ),
      }));
      return {ok: true};
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const addLeader = useCallback(
    (input: Omit<LeaderProfile, 'id' | 'rankOrder'> & {rankOrder?: number}) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => {
        const targetTerm = input.term.trim() || prev.currentLeadershipTerm || DEFAULT_LEADERSHIP_TERM;
        const targetKey = normalizeTermKey(targetTerm);
        const sameTermSorted = [...prev.leaders]
          .filter((l) => normalizeTermKey(l.term) === targetKey)
          .sort((a, b) => a.rankOrder - b.rankOrder);
        const otherTerms = prev.leaders.filter((l) => normalizeTermKey(l.term) !== targetKey);

        const requestedRank =
          typeof input.rankOrder === 'number' && input.rankOrder >= 1
            ? Math.min(Math.floor(input.rankOrder), sameTermSorted.length + 1)
            : sameTermSorted.length + 1;

        const created: LeaderProfile = {
          ...input,
          term: targetTerm,
          id: makeId('ldr'),
          rankOrder: requestedRank,
        };

        const inserted = [...sameTermSorted];
        inserted.splice(requestedRank - 1, 0, created);
        const reindexed = [
          ...inserted.map((item, idx) => ({...item, rankOrder: idx + 1})),
          ...reindexLeadersByTerm(otherTerms),
        ];

        return {
          ...prev,
          leaders: reindexed,
          auditLogs: appendLog(
            prev,
            adminActorName,
            'Added Executive Leader Post',
            `${created.title} — ${created.fullName} (${targetTerm})`
          ),
        };
      });
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const moveLeaderRank = useCallback(
    (leaderId: string, direction: 'up' | 'down') => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => {
        const target = prev.leaders.find((l) => l.id === leaderId);
        if (!target) return prev;
        const targetKey = normalizeTermKey(target.term);
        const sameTermSorted = [...prev.leaders]
          .filter((l) => normalizeTermKey(l.term) === targetKey)
          .sort((a, b) => a.rankOrder - b.rankOrder);
        const otherTerms = prev.leaders.filter((l) => normalizeTermKey(l.term) !== targetKey);

        const idx = sameTermSorted.findIndex((l) => l.id === leaderId);
        if (idx === -1) return prev;
        const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (swapIdx < 0 || swapIdx >= sameTermSorted.length) return prev;

        const next = [...sameTermSorted];
        const temp = next[idx];
        next[idx] = next[swapIdx];
        next[swapIdx] = temp;
        const reindexed = [
          ...next.map((item, i) => ({...item, rankOrder: i + 1})),
          ...otherTerms,
        ];
        return {
          ...prev,
          leaders: reindexed,
          auditLogs: appendLog(
            prev,
            adminActorName,
            'Reordered Leadership Hierarchy',
            `${sameTermSorted[idx].title} (${target.term})`
          ),
        };
      });
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const updateLeader = useCallback(
    (leaderId: string, patch: Partial<Omit<LeaderProfile, 'id'>>) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => {
        const existing = prev.leaders.find((l) => l.id === leaderId);
        if (!existing) return prev;

        const targetTerm = (patch.term ?? existing.term).trim() || DEFAULT_LEADERSHIP_TERM;
        let updatedItem: LeaderProfile = {
          ...existing,
          ...patch,
          term: targetTerm,
        };

        // If a Year Coordinator's yearOfStudy is updated directly, automatically advance their title/role too
        if (isYearCoordinator(updatedItem)) {
          const patchedYear = patch.yearOfStudy ? parseYearNumber(patch.yearOfStudy) : null;
          const existingYear =
            parseYearNumber(existing.yearOfStudy) ?? parseYearNumber(existing.title);
          if (patchedYear !== null && patchedYear !== existingYear) {
            updatedItem = {
              ...syncCoordinatorRoleToYear(updatedItem, patchedYear),
              coordinatorBaseYear: patchedYear,
              coordinatorBaseTermStartYear: extractTermStartYear(targetTerm),
            };
          } else if (patch.title) {
            const titleYear = parseYearNumber(patch.title);
            if (titleYear !== null) {
              updatedItem = {
                ...updatedItem,
                yearOfStudy: `Year ${titleYear}`,
                coordinatorBaseYear: titleYear,
                coordinatorBaseTermStartYear: extractTermStartYear(targetTerm),
              };
            }
          }
        }
        const targetKey = normalizeTermKey(updatedItem.term);
        const sameTermWithout = [...prev.leaders]
          .filter((l) => l.id !== leaderId && normalizeTermKey(l.term) === targetKey)
          .sort((a, b) => a.rankOrder - b.rankOrder);
        const otherTerms = prev.leaders.filter(
          (l) => l.id !== leaderId && normalizeTermKey(l.term) !== targetKey
        );

        const desiredRank =
          typeof patch.rankOrder === 'number' && patch.rankOrder >= 1
            ? Math.min(Math.max(Math.floor(patch.rankOrder) - 1, 0), sameTermWithout.length)
            : Math.min(Math.max(updatedItem.rankOrder - 1, 0), sameTermWithout.length);

        const nextSameTerm = [...sameTermWithout];
        nextSameTerm.splice(desiredRank, 0, updatedItem);

        const nextList = [
          ...nextSameTerm.map((item, i) => ({...item, rankOrder: i + 1})),
          ...reindexLeadersByTerm(otherTerms),
        ];

        return {
          ...prev,
          leaders: nextList,
          auditLogs: appendLog(
            prev,
            adminActorName,
            'Updated Executive Post & Credentials',
            `${updatedItem.title} — ${updatedItem.fullName} (${updatedItem.term})`
          ),
        };
      });
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const updateBranding = useCallback(
    (patch: Partial<CampusBrandingConfig>) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => ({
        ...prev,
        branding: {...prev.branding, ...patch},
        auditLogs: appendLog(
          prev,
          adminActorName,
          'Updated Campus Images / Branding / Constitution',
          Object.keys(patch).join(', ')
        ),
      }));
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const deleteLeader = useCallback(
    (leaderId: string) => {
      if (!isAdminAuthenticated) return;
      setDb((prev) => {
        const target = prev.leaders.find((l) => l.id === leaderId);
        const remaining = reindexLeadersByTerm(
          prev.leaders
            .filter((l) => l.id !== leaderId)
            .sort((a, b) => a.rankOrder - b.rankOrder)
        );
        return {
          ...prev,
          leaders: remaining,
          auditLogs: appendLog(
            prev,
            adminActorName,
            'Deleted Leadership Hierarchy Post',
            target ? `${target.title} — ${target.fullName}` : leaderId
          ),
        };
      });
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const deleteAllLeaders = useCallback(() => {
    if (!isAdminAuthenticated) return;
    setDb((prev) => ({
      ...prev,
      leaders: [],
      auditLogs: appendLog(
        prev,
        adminActorName,
        'Cleared All Leadership Hierarchy Posts',
        `${prev.leaders.length} leadership post(s) removed`
      ),
    }));
  }, [isAdminAuthenticated, adminActorName, appendLog]);

  // Backup / Restore / Export (redact admin credentials for non-primary delegated admins)
  const exportDatabaseJson = useCallback(() => {
    if (!isAdminAuthenticated) return;
    const payload = adminSession?.isPrimaryAdmin
      ? db
      : {
          ...db,
          primaryAdminEmail: 'REDACTED',
          adminPasscode: 'REDACTED',
          delegatedAdmins: db.delegatedAdmins.map((d) => ({...d, passcode: 'REDACTED'})),
          accounts: db.accounts.map((acc) => ({...acc, password: 'REDACTED'})),
        };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bumsa-nagongera-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [db, isAdminAuthenticated, adminSession?.isPrimaryAdmin]);

  const exportMembersCsv = useCallback(() => {
    if (!isAdminAuthenticated) return;
    const headers = [
      'Reg Number',
      'Full Name',
      'Gender',
      'Faculty',
      'Program',
      'Year',
      'Residence',
      'Committee',
      'Status',
      'Phone',
      'Email',
      'Joined At',
    ];
    const rows = db.members.map((m) =>
      [
        m.regNumber,
        m.fullName,
        m.gender,
        m.faculty,
        m.program,
        m.yearOfStudy,
        m.residence,
        m.committee,
        m.status,
        m.phone,
        m.email,
        m.joinedAt,
      ]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bumsa-nagongera-members-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [db.members, isAdminAuthenticated]);

  const exportDonationsCsv = useCallback(() => {
    if (!isAdminAuthenticated) return;
    const headers = [
      'Receipt Code',
      'Date',
      'Donor',
      'Category',
      'Amount (UGX)',
      'Method',
      'Reference',
      'Verified',
    ];
    const rows = db.donations.map((d) =>
      [
        d.receiptCode,
        d.date,
        d.isAnonymous ? 'Anonymous Donor' : d.donorName,
        d.category,
        d.amountUgx,
        d.method,
        d.reference,
        d.verified ? 'Verified' : 'Pending',
      ]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bumsa-nagongera-donations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [db.donations, isAdminAuthenticated]);

  const importDatabaseJson = useCallback(
    (rawJson: string): {ok: boolean; error?: string} => {
      if (!isAdminAuthenticated) {
        return {ok: false, error: 'Admin verification required.'};
      }
      try {
        const parsed = JSON.parse(rawJson) as Partial<BumsaDatabaseState>;
        if (!Array.isArray(parsed.members) || !Array.isArray(parsed.donations)) {
          return {ok: false, error: 'Invalid BUMSA backup file structure.'};
        }
        const defaults = getDefaultDatabase();
        setDb({
          schemaVersion: CURRENT_SCHEMA_VERSION,
          primaryAdminName:
            typeof parsed.primaryAdminName === 'string' && parsed.primaryAdminName.trim()
              ? parsed.primaryAdminName.trim()
              : defaults.primaryAdminName,
          primaryAdminEmail:
            typeof parsed.primaryAdminEmail === 'string' &&
            parsed.primaryAdminEmail.includes('@') &&
            parsed.primaryAdminEmail.trim().toLowerCase() !== 'sadatiahmed18@gmail.com'
              ? parsed.primaryAdminEmail.trim().toLowerCase()
              : defaults.primaryAdminEmail,
          adminPasscode:
            typeof parsed.adminPasscode === 'string' && /^\d{5}$/.test(parsed.adminPasscode)
              ? parsed.adminPasscode
              : defaults.adminPasscode,
          delegatedAdmins: [],
          members: parsed.members,
          events: Array.isArray(parsed.events) ? parsed.events : defaults.events,
          donations: parsed.donations,
          announcements: Array.isArray(parsed.announcements)
            ? parsed.announcements
            : defaults.announcements,
          reminders: Array.isArray(parsed.reminders) ? parsed.reminders : defaults.reminders,
          leaders: Array.isArray(parsed.leaders) ? parsed.leaders : defaults.leaders,
          currentLeadershipTerm:
            typeof parsed.currentLeadershipTerm === 'string' && parsed.currentLeadershipTerm.trim()
              ? parsed.currentLeadershipTerm.trim()
              : DEFAULT_LEADERSHIP_TERM,
          accounts: Array.isArray(parsed.accounts) ? parsed.accounts : defaults.accounts,
          liveFeed: Array.isArray(parsed.liveFeed) ? parsed.liveFeed : defaults.liveFeed,
          whatsappGroups: Array.isArray(parsed.whatsappGroups)
            ? parsed.whatsappGroups
            : defaults.whatsappGroups,
          adminNotifications: Array.isArray(parsed.adminNotifications)
            ? parsed.adminNotifications
            : defaults.adminNotifications,
          emailNotifications: Array.isArray(parsed.emailNotifications)
            ? parsed.emailNotifications
            : [],
          projectProducts: Array.isArray(parsed.projectProducts)
            ? parsed.projectProducts
            : [],
          branding:
            parsed.branding && typeof parsed.branding === 'object'
              ? {
                  ...DEFAULT_BRANDING,
                  ...parsed.branding,
                  constitutionPdfDataUrl:
                    parsed.branding.constitutionPdfDataUrl || BUMSA_CONSTITUTION_PDF,
                  constitutionFileName:
                    parsed.branding.constitutionFileName ||
                    DEFAULT_BRANDING.constitutionFileName,
                }
              : DEFAULT_BRANDING,
          customAboutPages: Array.isArray(parsed.customAboutPages)
            ? parsed.customAboutPages
            : [],
          auditLogs: appendLog(
            defaults,
            adminActorName,
            'Restored Database Snapshot',
            `${parsed.members.length} members imported`
          ),
        });
        return {ok: true};
      } catch {
        return {ok: false, error: 'Could not parse JSON backup file.'};
      }
    },
    [isAdminAuthenticated, adminActorName, appendLog]
  );

  const resetDemoDatabase = useCallback(() => {
    if (!isAdminAuthenticated) return;
    setDb(getDefaultDatabase());
  }, [isAdminAuthenticated]);

  return {
    db,
    currentUser,
    adminSession,
    isAdminAuthenticated,
    signIn,
    registerAccount,
    updateOwnAccountDetails,
    adminUpdateAccountDetails,
    adminUpdateMemberDetails,
    updateStudentPhoto,
    signOut,
    signInAdmin,
    updatePrimaryAdminCredentials,
    promoteStudentToAdmin,
    regenerateDelegatedAdminPasscode,
    revokeDelegatedAdmin,
    lockAdminConsole,
    toggleSavedSurah,
    toggleSavedReminder,
    markSurahRevised,
    addMember,
    updateMemberStatus,
    deleteMember,
    deleteStudentAccount,
    deleteAllStudentRecords,
    markAdminNotificationRead,
    markAllAdminNotificationsRead,
    addLiveFeedItem,
    updateLiveFeedItem,
    uploadLiveFeedVideo,
    toggleLiveFeedStatus,
    deleteLiveFeedItem,
    updateWhatsappGroup,
    addWhatsappGroup,
    deleteWhatsappGroup,
    addEvent,
    deleteEvent,
    toggleEventRsvp,
    addDonation,
    toggleVerifyDonation,
    deleteDonation,
    addAnnouncement,
    togglePinAnnouncement,
    deleteAnnouncement,
    addReminder,
    deleteReminder,
    addProjectProduct,
    toggleProjectProductStock,
    deleteProjectProduct,
    addLeader,
    updateLeader,
    moveLeaderRank,
    deleteLeader,
    deleteAllLeaders,
    setActiveLeadershipTerm,
    updateBranding,
    exportDatabaseJson,
    exportMembersCsv,
    exportDonationsCsv,
    importDatabaseJson,
    resetDemoDatabase,
    forceSyncNow,
    syncPrivateStateNow,
    activeAdminAuth,
    cloudSyncState: {
      status: cloudStatus,
      email: firebaseUser?.email ?? null,
      busy: cloudBusy,
      error: cloudError,
      lastSyncLabel: cloudLastSyncLabel,
      counts: cloudSyncCounts,
    },
    connectCloudSync,
    disconnectCloudSync,
    pushLocalRecordsToCloud,
    dailyAccessLogs,
    deleteAccessLog,
  };
}
