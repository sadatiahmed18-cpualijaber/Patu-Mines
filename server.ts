import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {Readable} from 'node:stream';
import express from 'express';
import nodemailer from 'nodemailer';
import {getLugandaNkataArchiveUrl} from './src/data/lugandaNkataAudio.ts';

const PORT = Number(process.env.PORT) || 3000;
const HAS_DIST_BUILD = fs.existsSync(path.resolve(process.cwd(), 'dist', 'index.html'));
const IS_PROD =
  process.env.NODE_ENV === 'production' ||
  (process.env.NODE_ENV !== 'development' && HAS_DIST_BUILD);

const DATA_DIR = path.resolve(process.cwd(), '.bumsa-data');
const PRIMARY_MEDIA_DIR = path.join(DATA_DIR, 'media');
const FALLBACK_MEDIA_DIR = '/tmp/bumsa-media';
const PRIMARY_STATE_FILE = path.join(DATA_DIR, 'shared-state.json');
const FALLBACK_STATE_FILE = '/tmp/bumsa-shared-state.json';

const ALLOWED_VIDEO_TYPES: Record<string, {ext: string; mime: string}> = {
  'video/mp4': {ext: 'mp4', mime: 'video/mp4'},
  'video/webm': {ext: 'webm', mime: 'video/webm'},
  'video/quicktime': {ext: 'mov', mime: 'video/quicktime'},
};

function resolveWritableMediaDir(): string | null {
  for (const dir of [PRIMARY_MEDIA_DIR, FALLBACK_MEDIA_DIR]) {
    try {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, {recursive: true});
      }
      return dir;
    } catch {
      // Try fallback
    }
  }
  return null;
}

function resolveReadableMediaFile(fileName: string): string | null {
  if (!/^[a-f0-9]{24}\.(mp4|webm|mov)$/.test(fileName)) return null;
  for (const dir of [PRIMARY_MEDIA_DIR, FALLBACK_MEDIA_DIR]) {
    const candidate = path.join(dir, fileName);
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

interface ServerPublicState {
  initialized: boolean;
  version: number;
  updatedAt: number;
  currentLeadershipTerm: string;
  leaders: unknown[];
  events: unknown[];
  announcements: unknown[];
  reminders: unknown[];
  liveFeed: unknown[];
  whatsappGroups: unknown[];
  donations: unknown[];
  branding: Record<string, unknown>;
  customAboutPages: unknown[];
  projectProducts?: unknown[];
}

interface ServerAdminConfig {
  primaryAdminEmail: string;
  adminPasscode: string;
  delegatedAdmins: Array<{email: string; passcode: string}>;
}

interface ServerSistersPost {
  id: string;
  title: string;
  message: string;
  category: string;
  authorName: string;
  authorRole: string;
  postedAt: string;
}

interface ServerSistersAffairs {
  whatsappInviteUrl: string;
  whatsappLinkUpdatedAt?: string;
  shekhatEmail: string;
  shekhatPasscode: string;
  viceShekhatEmail: string;
  viceShekhatPasscode: string;
  posts: ServerSistersPost[];
  updatedAt: number;
}

interface ServerDarasaSessionMeta {
  week: number;
  date?: string;
  topic?: string;
}

interface ServerDarasaStudentRecord {
  studentKey: string;
  regNumber: string;
  fullName: string;
  email: string;
  weeks: Record<string, 'present' | 'absent'>;
  updatedAt: string;
}

interface ServerDarasaAttendance {
  semesterLabel: string;
  totalWeeks: number;
  sessions: ServerDarasaSessionMeta[];
  records: Record<string, ServerDarasaStudentRecord>;
  updatedAt: number;
}

interface ServerPrivateData {
  updatedAt: number;
  members: Array<Record<string, unknown>>;
  accounts: Array<Record<string, unknown>>;
  adminNotifications: Array<Record<string, unknown>>;
  dailyAccessLogs: Array<Record<string, unknown>>;
  sistersAffairs: ServerSistersAffairs;
  darasaAttendance?: ServerDarasaAttendance;
}

interface PersistedEnvelope {
  publicState: ServerPublicState;
  adminConfig: ServerAdminConfig;
  privateData: ServerPrivateData;
}

function createDefaultEnvelope(): PersistedEnvelope {
  return {
    publicState: {
      initialized: false,
      version: 24,
      updatedAt: 0,
      currentLeadershipTerm: '2026 / 2027',
      leaders: [],
      events: [],
      announcements: [],
      reminders: [],
      liveFeed: [],
      whatsappGroups: [],
      donations: [],
      branding: {},
      customAboutPages: [],
      projectProducts: [],
    },
    adminConfig: {
      primaryAdminEmail: process.env.BUMSA_ADMIN_EMAIL || 'bategasadati10@gmail.com',
      adminPasscode: process.env.BUMSA_ADMIN_PASSCODE || '20071',
      delegatedAdmins: [],
    },
    privateData: {
      updatedAt: 0,
      members: [],
      accounts: [],
      adminNotifications: [],
      dailyAccessLogs: [],
      sistersAffairs: createDefaultSistersAffairs(),
      darasaAttendance: createDefaultDarasaAttendance(),
    },
  };
}

const DARASA_TOTAL_WEEKS = 12;

function createDefaultDarasaAttendance(): ServerDarasaAttendance {
  return {
    semesterLabel: 'Semester I · 2026/2027',
    totalWeeks: DARASA_TOTAL_WEEKS,
    sessions: Array.from({length: DARASA_TOTAL_WEEKS}, (_, idx) => ({
      week: idx + 1,
      date: '',
      topic: '',
    })),
    records: {},
    updatedAt: 0,
  };
}

function normalizeDarasaStudentKey(regNumber: unknown, email: unknown): string {
  const reg = typeof regNumber === 'string' ? regNumber.trim().toUpperCase().replace(/\s+/g, '') : '';
  if (reg.length >= 3) return reg;
  const mail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (mail && mail.includes('@')) return mail;
  return '';
}

function normalizeDarasaAttendance(raw: unknown): ServerDarasaAttendance {
  const base = createDefaultDarasaAttendance();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;
  const semesterLabel =
    typeof obj.semesterLabel === 'string' && obj.semesterLabel.trim()
      ? obj.semesterLabel.trim().slice(0, 80)
      : base.semesterLabel;

  const sessionByWeek = new Map<number, ServerDarasaSessionMeta>();
  if (Array.isArray(obj.sessions)) {
    for (const s of obj.sessions) {
      if (!s || typeof s !== 'object') continue;
      const sr = s as Record<string, unknown>;
      const w = Number(sr.week);
      if (Number.isInteger(w) && w >= 1 && w <= DARASA_TOTAL_WEEKS) {
        sessionByWeek.set(w, {
          week: w,
          date: typeof sr.date === 'string' ? sr.date.trim().slice(0, 20) : '',
          topic: typeof sr.topic === 'string' ? sr.topic.trim().slice(0, 120) : '',
        });
      }
    }
  }
  const sessions: ServerDarasaSessionMeta[] = Array.from(
    {length: DARASA_TOTAL_WEEKS},
    (_, idx) => {
      const w = idx + 1;
      return sessionByWeek.get(w) ?? {week: w, date: '', topic: ''};
    }
  );

  const records: Record<string, ServerDarasaStudentRecord> = {};
  if (obj.records && typeof obj.records === 'object') {
    for (const [k, val] of Object.entries(obj.records as Record<string, unknown>)) {
      if (!val || typeof val !== 'object') continue;
      const vr = val as Record<string, unknown>;
      const key = normalizeDarasaStudentKey(vr.regNumber || k, vr.email);
      if (!key) continue;
      const weeks: Record<string, 'present' | 'absent'> = {};
      if (vr.weeks && typeof vr.weeks === 'object') {
        for (const [wk, status] of Object.entries(vr.weeks as Record<string, unknown>)) {
          const wkNum = Number(wk);
          if (
            Number.isInteger(wkNum) &&
            wkNum >= 1 &&
            wkNum <= DARASA_TOTAL_WEEKS &&
            (status === 'present' || status === 'absent')
          ) {
            weeks[String(wkNum)] = status;
          }
        }
      }
      records[key] = {
        studentKey: key,
        regNumber: typeof vr.regNumber === 'string' ? vr.regNumber.trim().toUpperCase().slice(0, 40) : key,
        fullName: typeof vr.fullName === 'string' ? vr.fullName.trim().slice(0, 120) : 'Student',
        email: typeof vr.email === 'string' ? vr.email.trim().toLowerCase().slice(0, 160) : '',
        weeks,
        updatedAt: typeof vr.updatedAt === 'string' ? vr.updatedAt.slice(0, 40) : '',
      };
    }
  }

  return {
    semesterLabel,
    totalWeeks: DARASA_TOTAL_WEEKS,
    sessions,
    records,
    updatedAt: typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) ? obj.updatedAt : 0,
  };
}

const DEFAULT_SISTERS_WHATSAPP_INVITE_URL =
  'https://chat.whatsapp.com/LabRY3NOpt84MZFI5DnugS?s=cl&p=a&iam=2';

function createDefaultSistersAffairs(): ServerSistersAffairs {
  return {
    whatsappInviteUrl: DEFAULT_SISTERS_WHATSAPP_INVITE_URL,
    whatsappLinkUpdatedAt: new Date().toISOString(),
    shekhatEmail: '',
    shekhatPasscode: '',
    viceShekhatEmail: '',
    viceShekhatPasscode: '',
    posts: [
      {
        id: 'sis-welcome-1',
        title: 'Welcome to BUMSA Sisters Affairs',
        message:
          'Assalamu Alaikum Warahmatullahi Wabarakatuh dear sisters. This private space is dedicated to Islamic sisters’ discussions, weekly halaqah updates, modesty mentorship, and sisterhood welfare. Only registered sisters, the Grand Admin, the Shekhat, and her Assistant can view this page and join our separate Sisters WhatsApp group.',
        category: 'Notice',
        authorName: 'Nambehera Sharifah',
        authorRole: 'Shekhat',
        postedAt: new Date().toISOString().slice(0, 10),
      },
      {
        id: 'sis-welcome-2',
        title: 'Weekly Sisters Halaqah & Tajweed Check-In',
        message:
          'Feel free to post Islamic questions, study circle topics, or support requests here anytime. We look forward to strengthening our sisterhood in knowledge and taqwa together.',
        category: 'Halaqah & Study',
        authorName: 'Nantabo Aisha',
        authorRole: 'Assistant Shekhat',
        postedAt: new Date().toISOString().slice(0, 10),
      },
    ],
    updatedAt: 0,
  };
}

function resolveReadableStateFile(): string | null {
  if (fs.existsSync(PRIMARY_STATE_FILE)) return PRIMARY_STATE_FILE;
  if (fs.existsSync(FALLBACK_STATE_FILE)) return FALLBACK_STATE_FILE;
  return null;
}

function normalizeServerLeaders(leaders: unknown[]): {leaders: unknown[]; changed: boolean} {
  let changed = false;
  const next = leaders.map((item) => {
    if (!item || typeof item !== 'object') return item;
    const rec = item as Record<string, unknown>;
    const id = typeof rec.id === 'string' ? rec.id : '';
    const fullName = typeof rec.fullName === 'string' ? rec.fullName : '';
    const nameLower = fullName.trim().toLowerCase().replace(/\s+/g, ' ');
    const title = typeof rec.title === 'string' ? rec.title : '';
    const portfolio = typeof rec.portfolio === 'string' ? rec.portfolio : '';
    const titleLower = title.trim().toLowerCase();
    const portfolioLower = portfolio.trim().toLowerCase();

    let updated = rec;
    const isWaiswaIman =
      id === 'ldr-2026-chairperson' || (nameLower.includes('waiswa') && nameLower.includes('iman'));
    if (
      isWaiswaIman &&
      (titleLower.includes('vice') ||
        titleLower === 'chairperson nagongera campus' ||
        portfolioLower.includes('vice') ||
        portfolioLower === 'chairperson nagongera campus')
    ) {
      updated = {...updated, title: 'Chairperson', portfolio: 'Chairperson'};
      changed = true;
    }

    const isMasimoShamina =
      id === 'ldr-2026-female-coord-y2' ||
      (nameLower.includes('masimo') && nameLower.includes('shamina'));
    if (isMasimoShamina && fullName !== 'Masibo Shamina') {
      updated = {...updated, fullName: 'Masibo Shamina'};
      changed = true;
    }

    const isNambeherwaSharifah =
      id === 'ldr-2026-shekhat' ||
      (nameLower.includes('nambeherwa') && nameLower.includes('sharifah'));
    if (isNambeherwaSharifah && fullName.toLowerCase().includes('nambeherwa')) {
      updated = {...updated, fullName: 'Nambehera Sharifah'};
      changed = true;
    }

    const termNorm = (typeof rec.term === 'string' ? rec.term : '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '');
    const isWasswa2025 =
      id === 'ldr-2025-11' ||
      (nameLower.includes('wasswa') &&
        (nameLower.includes('ashraf') || nameLower.includes('ashiraf')) &&
        termNorm === '2025/2026');
    if (
      isWasswa2025 &&
      (titleLower === 'chief advisor' || portfolioLower === 'chief advisor')
    ) {
      updated = {
        ...updated,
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
      id === 'ldr-2025-9' ||
      (nameLower.includes('ssentumbwe') &&
        nameLower.includes('hamis') &&
        termNorm === '2025/2026');
    if (
      isHamis2025 &&
      updated.photoUrl === '/assets/leaders_2024/ssentumbwe_hamis.jpg'
    ) {
      updated = {
        ...updated,
        photoUrl: '/assets/leaders_2025/ssentumbwe_hamis.jpg',
      };
      changed = true;
    }

    const isMakiika2025 =
      id === 'ldr-2025-6' ||
      (nameLower.includes('makiika') &&
        nameLower.includes('abdul') &&
        termNorm === '2025/2026');
    if (
      isMakiika2025 &&
      (updated.title !== 'Dawa Secretary' ||
        updated.portfolio !== 'Dawa Secretary' ||
        updated.fullName !== 'MAKIIKA Abdul Rahman')
    ) {
      updated = {
        ...updated,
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
      id === 'ldr-2025-12' ||
      (nameLower.includes('lubega') &&
        nameLower.includes('aziz') &&
        termNorm === '2025/2026');
    if (
      isAziz2025 &&
      (updated.title !== 'Ass Dawa Secretary' || updated.portfolio !== 'Ass Dawa Secretary')
    ) {
      updated = {
        ...updated,
        title: 'Ass Dawa Secretary',
        portfolio: 'Ass Dawa Secretary',
        wing: 'Standing Committees',
        mandate:
          'Supported campus Dawah circles, Halaqah sessions, Quran teaching, and Islamic outreach alongside the Dawa Secretary during the 2025/2026 term.',
      };
      changed = true;
    }

    return updated;
  });

  const hasNangobi2025 = next.some((item) => {
    if (!item || typeof item !== 'object') return false;
    const rec = item as Record<string, unknown>;
    const id = typeof rec.id === 'string' ? rec.id : '';
    const nameLower = (typeof rec.fullName === 'string' ? rec.fullName : '')
      .trim()
      .toLowerCase();
    const termNorm = (typeof rec.term === 'string' ? rec.term : '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '');
    return (
      id === 'ldr-2025-ass-campus-coord' ||
      (nameLower.includes('nangobi') && nameLower.includes('shagida') && termNorm === '2025/2026')
    );
  });

  if (!hasNangobi2025) {
    next.push({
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

  return {leaders: next, changed};
}

function normalizeServerSchedule(
  events: unknown[],
  liveFeed: unknown[]
): {events: unknown[]; liveFeed: unknown[]; changed: boolean} {
  let changed = false;

  const nextEvents = events.map((item) => {
    if (!item || typeof item !== 'object') return item;
    const rec = item as Record<string, unknown>;
    const id = typeof rec.id === 'string' ? rec.id : '';
    const title = typeof rec.title === 'string' ? rec.title : '';
    const titleLower = title.toLowerCase();
    const startTime = typeof rec.startTime === 'string' ? rec.startTime : '';
    const endTime = typeof rec.endTime === 'string' ? rec.endTime : '';
    const venue = typeof rec.venue === 'string' ? rec.venue : '';

    if (
      (id === 'evt-3' || titleLower.includes('friday night darasa')) &&
      (startTime === '19:45' ||
        endTime === '21:15' ||
        !venue.toLowerCase().includes('masajid noor'))
    ) {
      changed = true;
      return {
        ...rec,
        title: 'Friday Night Darasa at Masajid Noor (TC Mosque, Nagongera)',
        startTime: '19:20',
        endTime: '20:10',
        venue: 'Masajid Noor (TC Mosque, Nagongera Town Council)',
        description:
          "Weekly Friday night Darasa held at Masajid Noor, the Town Council mosque in Nagongera, from 7:20 PM to 8:10 PM, converging all Muslims in BUMSA and all Muslims of Nagongera Town Council, led by the Da'wah Department.",
      };
    }

    if (
      (id === 'evt-4' || titleLower.includes('weekly sunday darasa')) &&
      (startTime === '16:00' || endTime === '17:45')
    ) {
      changed = true;
      return {
        ...rec,
        startTime: '08:50',
        endTime: '12:00',
        description:
          "Weekly Sunday Islamic Darasa and Quran/Fiqh study circle from 8:50 AM until noon (12:00 PM), led by the BUMSA Nagongera Da'wah Department.",
      };
    }

    return rec;
  });

  const nextLiveFeed = liveFeed.map((item) => {
    if (!item || typeof item !== 'object') return item;
    const rec = item as Record<string, unknown>;
    const id = typeof rec.id === 'string' ? rec.id : '';
    const title = typeof rec.title === 'string' ? rec.title : '';
    const message = typeof rec.message === 'string' ? rec.message : '';
    const titleLower = title.toLowerCase();
    const msgLower = message.toLowerCase();

    if (
      id === 'feed-1' ||
      (titleLower.includes('friday night') && !msgLower.includes('masajid noor'))
    ) {
      if (
        !msgLower.includes('masajid noor') ||
        !msgLower.includes('7:20 pm') ||
        !msgLower.includes('8:10 pm')
      ) {
        changed = true;
        return {
          ...rec,
          title: 'Friday Sermons & Friday Night Darasa at Masajid Noor — Nagongera',
          message:
            'Assalamu Alaikum! Join the Campus Mosque daily for the five congregational prayers, Friday Sermons (1:00 PM), and Friday Night Darasa at Masajid Noor (the TC Mosque in Nagongera) from 7:20 PM to 8:10 PM, converging all BUMSA and Town Muslims.',
        };
      }
    }

    if (
      id === 'feed-2' ||
      (titleLower.includes('sunday darasa') && msgLower.includes('4:00 pm'))
    ) {
      if (msgLower.includes('4:00 pm') || !msgLower.includes('8:50 am')) {
        changed = true;
        return {
          ...rec,
          message:
            "Every Sunday from 8:50 AM till noon (12:00 PM EAT), join the Da'wah Department at Nagongera Campus Mosque for weekly Tafsir, Fiqh, and Quran revision.",
        };
      }
    }

    return rec;
  });

  return {events: nextEvents, liveFeed: nextLiveFeed, changed};
}

function normalizeServerWhatsappAndFeed(
  whatsappGroups: unknown[],
  liveFeed: unknown[]
): {whatsappGroups: unknown[]; liveFeed: unknown[]; changed: boolean} {
  let changed = false;

  const nextGroups = whatsappGroups.map((item) => {
    if (!item || typeof item !== 'object') return item;
    const rec = item as Record<string, unknown>;
    let updated: Record<string, unknown> = rec;
    const rawPhone = typeof rec.adminPhone === 'string' ? rec.adminPhone : '';
    const digits = rawPhone.replace(/\D/g, '');
    if (
      !digits ||
      digits === '256756390118' ||
      digits === '0756390118' ||
      digits === '256754334215' ||
      digits === '0754334215'
    ) {
      changed = true;
      updated = {...updated, adminPhone: '256752637862'};
    }
    const rawInvite = typeof rec.inviteUrl === 'string' ? rec.inviteUrl.trim() : '';
    if (rawInvite) {
      try {
        const parsed = new URL(rawInvite);
        if (parsed.protocol !== 'https:') {
          changed = true;
          updated = {...updated, inviteUrl: ''};
        }
      } catch {
        changed = true;
        updated = {...updated, inviteUrl: ''};
      }
    }
    return updated;
  });

  const nextFeed = liveFeed.map((item) => {
    if (!item || typeof item !== 'object') return item;
    const rec = item as Record<string, unknown>;
    const postedBy = typeof rec.postedBy === 'string' ? rec.postedBy : '';
    if (postedBy.toLowerCase().includes('admin')) {
      changed = true;
      return {...rec, postedBy: 'BUMSA Nagongera'};
    }
    return rec;
  });

  return {whatsappGroups: nextGroups, liveFeed: nextFeed, changed};
}

function loadEnvelope(): PersistedEnvelope {
  const existingFile = resolveReadableStateFile();
  if (existingFile) {
    try {
      const raw = fs.readFileSync(existingFile, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedEnvelope>;
      if (parsed?.publicState && parsed?.adminConfig) {
        const envelope = parsed as PersistedEnvelope;
        let mutated = false;
        if (Array.isArray(envelope.publicState.leaders)) {
          const normalized = normalizeServerLeaders(envelope.publicState.leaders);
          if (normalized.changed) {
            envelope.publicState.leaders = normalized.leaders;
            mutated = true;
          }
        }
        const evList = Array.isArray(envelope.publicState.events)
          ? envelope.publicState.events
          : [];
        const feedList = Array.isArray(envelope.publicState.liveFeed)
          ? envelope.publicState.liveFeed
          : [];
        const normSchedule = normalizeServerSchedule(evList, feedList);
        if (normSchedule.changed) {
          envelope.publicState.events = normSchedule.events;
          envelope.publicState.liveFeed = normSchedule.liveFeed;
          mutated = true;
        }
        const waList = Array.isArray(envelope.publicState.whatsappGroups)
          ? envelope.publicState.whatsappGroups
          : [];
        const normContactFeed = normalizeServerWhatsappAndFeed(
          waList,
          Array.isArray(envelope.publicState.liveFeed) ? envelope.publicState.liveFeed : []
        );
        if (normContactFeed.changed) {
          envelope.publicState.whatsappGroups = normContactFeed.whatsappGroups;
          envelope.publicState.liveFeed = normContactFeed.liveFeed;
          mutated = true;
        }
        if (
          !process.env.BUMSA_ADMIN_EMAIL &&
          typeof envelope.adminConfig.primaryAdminEmail === 'string' &&
          envelope.adminConfig.primaryAdminEmail.trim().toLowerCase() === 'sadatiahmed18@gmail.com'
        ) {
          envelope.adminConfig.primaryAdminEmail = 'bategasadati10@gmail.com';
          mutated = true;
        }
        if (
          Array.isArray(envelope.adminConfig.delegatedAdmins) &&
          envelope.adminConfig.delegatedAdmins.length > 0
        ) {
          envelope.adminConfig.delegatedAdmins = [];
          mutated = true;
        }
        if (mutated) {
          envelope.publicState.version = Math.max(envelope.publicState.version || 0, 24);
          envelope.publicState.updatedAt = Date.now();
        }
        if (!envelope.privateData || typeof envelope.privateData !== 'object') {
          envelope.privateData = {
            updatedAt: 0,
            members: [],
            accounts: [],
            adminNotifications: [],
            dailyAccessLogs: [],
            sistersAffairs: createDefaultSistersAffairs(),
          };
        } else {
          const existingSisters = envelope.privateData.sistersAffairs;
          const defaults = createDefaultSistersAffairs();
          let privateMutated = false;
          const existingWaUrl =
            existingSisters && typeof existingSisters.whatsappInviteUrl === 'string'
              ? existingSisters.whatsappInviteUrl.trim()
              : '';
          const shouldBackfillWaUrl = !existingWaUrl;
          if (existingSisters && typeof existingSisters === 'object' && shouldBackfillWaUrl) {
            privateMutated = true;
          }
          envelope.privateData = {
            updatedAt:
              typeof envelope.privateData.updatedAt === 'number'
                ? envelope.privateData.updatedAt
                : 0,
            members: Array.isArray(envelope.privateData.members)
              ? envelope.privateData.members
              : [],
            accounts: Array.isArray(envelope.privateData.accounts)
              ? envelope.privateData.accounts
              : [],
            adminNotifications: Array.isArray(envelope.privateData.adminNotifications)
              ? envelope.privateData.adminNotifications
              : [],
            dailyAccessLogs: Array.isArray(envelope.privateData.dailyAccessLogs)
              ? envelope.privateData.dailyAccessLogs
              : [],
            sistersAffairs:
              existingSisters && typeof existingSisters === 'object'
                ? {
                    whatsappInviteUrl: shouldBackfillWaUrl
                      ? DEFAULT_SISTERS_WHATSAPP_INVITE_URL
                      : existingWaUrl,
                    whatsappLinkUpdatedAt: shouldBackfillWaUrl
                      ? new Date().toISOString()
                      : typeof existingSisters.whatsappLinkUpdatedAt === 'string'
                        ? existingSisters.whatsappLinkUpdatedAt
                        : undefined,
                    shekhatEmail:
                      typeof existingSisters.shekhatEmail === 'string'
                        ? existingSisters.shekhatEmail.trim().toLowerCase()
                        : '',
                    shekhatPasscode:
                      typeof existingSisters.shekhatPasscode === 'string' &&
                      /^\d{5}$/.test(existingSisters.shekhatPasscode)
                        ? existingSisters.shekhatPasscode
                        : '',
                    viceShekhatEmail:
                      typeof existingSisters.viceShekhatEmail === 'string'
                        ? existingSisters.viceShekhatEmail.trim().toLowerCase()
                        : '',
                    viceShekhatPasscode:
                      typeof existingSisters.viceShekhatPasscode === 'string' &&
                      /^\d{5}$/.test(existingSisters.viceShekhatPasscode)
                        ? existingSisters.viceShekhatPasscode
                        : '',
                    posts: Array.isArray(existingSisters.posts)
                      ? existingSisters.posts.map((p) => {
                          if (
                            p &&
                            typeof p === 'object' &&
                            typeof p.authorName === 'string' &&
                            p.authorName.trim().toLowerCase() === 'nambeherwa sharifah'
                          ) {
                            privateMutated = true;
                            return {...p, authorName: 'Nambehera Sharifah'};
                          }
                          return p;
                        })
                      : defaults.posts,
                    updatedAt: shouldBackfillWaUrl
                      ? Date.now()
                      : typeof existingSisters.updatedAt === 'number'
                        ? existingSisters.updatedAt
                        : 0,
                  }
                : defaults,
            darasaAttendance: normalizeDarasaAttendance(envelope.privateData.darasaAttendance),
          };
          if (mutated || privateMutated) {
            saveEnvelope(envelope);
          }
        }
        return envelope;
      }
    } catch {
      // Ignore corrupt file and fall back to defaults
    }
  }
  return createDefaultEnvelope();
}

function saveEnvelope(envelope: PersistedEnvelope): void {
  const serialized = JSON.stringify(envelope);
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, {recursive: true});
    }
    fs.writeFileSync(PRIMARY_STATE_FILE, serialized, 'utf8');
    return;
  } catch {
    // Fall back to /tmp if workspace is read-only
  }
  try {
    fs.writeFileSync(FALLBACK_STATE_FILE, serialized, 'utf8');
  } catch {
    // Ignore storage error
  }
}

let stateEnvelope: PersistedEnvelope = loadEnvelope();

const DAILY_TAFSIR_VERSE_KEYS: ReadonlyArray<string> = [
  '94:5', '2:286', '13:28', '65:2', '3:139', '20:114', '2:153', '39:53',
  '2:152', '16:97', '3:159', '14:7', '29:69', '49:10', '49:13', '17:23',
  '24:35', '31:17', '33:56', '67:2', '93:3', '103:2', '55:60', '4:36',
  '8:46', '16:90', '2:45', '3:103', '18:10', '25:63', '28:77', '40:60',
  '41:34', '57:20', '59:18', '64:11', '65:3', '9:51', '11:114', '2:255',
  '112:1', '3:173', '6:59', '7:156', '10:57', '12:87', '21:87', '42:30',
];

const RAMADAN_TAFSIR_VERSE_KEYS: ReadonlyArray<string> = [
  '2:183', '2:184', '2:185', '2:186', '2:187', '97:1', '97:2', '97:3',
  '97:4', '97:5', '44:3', '33:35', '9:112', '76:8', '2:153', '39:10',
  '51:17', '51:18', '25:64', '73:2', '73:20', '2:196', '5:89', '66:8',
  '3:133', '3:134', '2:261', '2:274', '59:18', '2:185',
];

function getKampalaHijriParts(date: Date = new Date()): {
  isRamadan: boolean;
  day: number;
  month: number;
} {
  try {
    const fmt = new Intl.DateTimeFormat('en-TN-u-ca-islamic-umalqura', {
      timeZone: 'Africa/Kampala',
      day: 'numeric',
      month: 'numeric',
    });
    const parts = fmt.formatToParts(date);
    const day = Number(parts.find((p) => p.type === 'day')?.value ?? 1) || 1;
    const month = Number(parts.find((p) => p.type === 'month')?.value ?? 1) || 1;
    return {isRamadan: month === 9, day, month};
  } catch {
    return {isRamadan: false, day: 1, month: 1};
  }
}

function getKampalaDateKey(date: Date = new Date()): string {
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
    // Fallback to UTC
  }
  return date.toISOString().slice(0, 10);
}

function getKampalaDaySequence(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map((n) => Number.parseInt(n, 10));
  if (!y || !m || !d) return 0;
  const epochMs = Date.UTC(2026, 0, 1);
  const currentMs = Date.UTC(y, m - 1, d);
  return Math.abs(Math.floor((currentMs - epochMs) / 86_400_000));
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lsquo;|&rsquo;/gi, "'")
    .replace(/&ldquo;|&rdquo;/gi, '"')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

function stripHtmlToPlainText(raw: string): string {
  const withoutSup = raw.replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, '');
  const withoutTags = withoutSup.replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(withoutTags).replace(/\s+/g, ' ').trim();
}

function isArabicOnlyLine(text: string): boolean {
  const letters = text.match(/[A-Za-z]/g) ?? [];
  return letters.length === 0;
}

function extractTafsirIbnKathirExcerpt(rawHtml: string, maxChars = 760): string {
  const cleanedHtml = rawHtml
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, '')
    .replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/gi, ' ')
    .replace(/<div[^>]*class="[^"]*arabic[^"]*"[^>]*>[\s\S]*?<\/div>/gi, ' ');

  const chunks = cleanedHtml
    .split(/<\/(?:p|li|div|blockquote)>|<br\s*\/?>/gi)
    .map((chunk) => stripHtmlToPlainText(chunk))
    .filter((line) => line.length > 0);

  const meaningful: string[] = [];
  for (const line of chunks) {
    const lower = line.toLowerCase();
    if (
      lower.startsWith('which was revealed in makkah') ||
      lower.startsWith('which was revealed in al-madinah') ||
      lower.startsWith('which was revealed in medina') ||
      lower === 'in the name of allah, the most gracious, the most merciful.' ||
      lower === 'allah says,' ||
      lower === 'allah then said,' ||
      lower === 'allah says;' ||
      isArabicOnlyLine(line)
    ) {
      continue;
    }
    meaningful.push(line);
  }

  let combined = '';
  for (const para of meaningful) {
    const candidate = combined ? `${combined} ${para}` : para;
    if (candidate.length <= maxChars) {
      combined = candidate;
    } else {
      const remaining = maxChars - (combined ? combined.length + 1 : 0);
      if (remaining >= 140) {
        const slice = para.slice(0, remaining);
        const lastPeriod = Math.max(
          slice.lastIndexOf('. '),
          slice.lastIndexOf('! '),
          slice.lastIndexOf('? '),
          slice.lastIndexOf('." ')
        );
        const piece =
          lastPeriod >= 80
            ? slice.slice(0, lastPeriod + 1).trim()
            : `${slice.replace(/\s+\S*$/, '').trim()}...`;
        combined = combined ? `${combined} ${piece}` : piece;
      } else if (!combined) {
        const slice = para.slice(0, maxChars);
        const lastPeriod = Math.max(
          slice.lastIndexOf('. '),
          slice.lastIndexOf('! '),
          slice.lastIndexOf('? ')
        );
        combined =
          lastPeriod > maxChars * 0.45
            ? slice.slice(0, lastPeriod + 1).trim()
            : `${slice.replace(/\s+\S*$/, '').trim()}...`;
      }
      break;
    }
  }

  return (
    combined.trim() ||
    'Excerpt from Tafsir Ibn Kathir (Abridged). Reflect upon this verse and seek beneficial knowledge in your daily prayers.'
  );
}

let dailyTafsirInFlight: Promise<Record<string, unknown> | null> | null = null;
let dailyTafsirLastAttemptAt = 0;

async function fetchTodayIbnKathirReminder(dateKey: string): Promise<Record<string, unknown> | null> {
  const hijri = getKampalaHijriParts(new Date(`${dateKey}T12:00:00+03:00`));
  const seq = getKampalaDaySequence(dateKey);
  const verseKey = hijri.isRamadan
    ? RAMADAN_TAFSIR_VERSE_KEYS[(Math.max(1, hijri.day) - 1) % RAMADAN_TAFSIR_VERSE_KEYS.length]
    : DAILY_TAFSIR_VERSE_KEYS[seq % DAILY_TAFSIR_VERSE_KEYS.length];
  const surahNumber = verseKey.split(':')[0];

  const [verseRes, chapterRes, tafsirRes] = await Promise.all([
    fetch(
      `https://api.quran.com/api/v4/verses/by_key/${encodeURIComponent(verseKey)}?language=en&translations=20&fields=text_uthmani`,
      {signal: AbortSignal.timeout(10000)}
    ),
    fetch(
      `https://api.quran.com/api/v4/chapters/${encodeURIComponent(surahNumber)}?language=en`,
      {signal: AbortSignal.timeout(10000)}
    ),
    fetch(
      `https://api.quran.com/api/v4/tafsirs/169/by_ayah/${encodeURIComponent(verseKey)}`,
      {signal: AbortSignal.timeout(10000)}
    ),
  ]);

  if (!verseRes.ok || !chapterRes.ok || !tafsirRes.ok) {
    throw new Error(
      `Quran API returned statuses ${verseRes.status}/${chapterRes.status}/${tafsirRes.status}`
    );
  }

  const verseJson = (await verseRes.json()) as {
    verse?: {
      verse_key?: string;
      text_uthmani?: string;
      translations?: Array<{text?: string}>;
    };
  };
  const chapterJson = (await chapterRes.json()) as {
    chapter?: {name_simple?: string; translated_name?: {name?: string}};
  };
  const tafsirJson = (await tafsirRes.json()) as {
    tafsir?: {text?: string; resource_name?: string};
  };

  const arabicText = (verseJson.verse?.text_uthmani || '').trim();
  const translationRaw = verseJson.verse?.translations?.[0]?.text || '';
  const translation = stripHtmlToPlainText(translationRaw);
  const surahName = (chapterJson.chapter?.name_simple || `Surah ${surahNumber}`).trim();
  const surahMeaning = (chapterJson.chapter?.translated_name?.name || '').trim();
  const tafsirText = tafsirJson.tafsir?.text || '';
  const reflection = extractTafsirIbnKathirExcerpt(tafsirText);

  if (!arabicText || !translation) {
    throw new Error('Incomplete verse response from Quran API.');
  }

  return {
    id: hijri.isRamadan ? `ibn-kathir-ramadan-${dateKey}` : `ibn-kathir-${dateKey}`,
    title: hijri.isRamadan
      ? `Ramadan Day ${hijri.day} · Surah ${surahName} (${verseKey})`
      : surahMeaning
        ? `Surah ${surahName} (${verseKey}) · ${surahMeaning}`
        : `Surah ${surahName} (${verseKey})`,
    arabicText,
    translation,
    source: hijri.isRamadan
      ? `Surah ${surahName} (${verseKey}) — Ramadan Fasting · Tafsir Ibn Kathir`
      : `Surah ${surahName} (${verseKey}) — Tafsir Ibn Kathir (Abridged)`,
    reflection,
    category: 'Quran',
    date: dateKey,
    author: hijri.isRamadan
      ? 'Ramadan Fasting · Tafsir Ibn Kathir (Daily Auto-Post)'
      : 'Tafsir Ibn Kathir (Daily Auto-Post)',
  };
}

async function ensureTodayIbnKathirReminder(options?: {
  force?: boolean;
}): Promise<Record<string, unknown> | null> {
  const dateKey = getKampalaDateKey();
  const hijri = getKampalaHijriParts(new Date(`${dateKey}T12:00:00+03:00`));
  const targetId = hijri.isRamadan ? `ibn-kathir-ramadan-${dateKey}` : `ibn-kathir-${dateKey}`;
  const existingList = Array.isArray(stateEnvelope.publicState.reminders)
    ? stateEnvelope.publicState.reminders
    : [];
  const existing = existingList.find(
    (item) => item && typeof item === 'object' && (item as Record<string, unknown>).id === targetId
  ) as Record<string, unknown> | undefined;

  if (existing && !options?.force) {
    return existing;
  }

  if (dailyTafsirInFlight) {
    return dailyTafsirInFlight;
  }

  const now = Date.now();
  if (!options?.force && now - dailyTafsirLastAttemptAt < 60_000) {
    return existing ?? null;
  }
  dailyTafsirLastAttemptAt = now;

  dailyTafsirInFlight = (async () => {
    try {
      const reminder = await fetchTodayIbnKathirReminder(dateKey);
      if (!reminder) return null;

      const currentList = Array.isArray(stateEnvelope.publicState.reminders)
        ? stateEnvelope.publicState.reminders
        : [];
      const filtered = currentList.filter(
        (item) =>
          !item ||
          typeof item !== 'object' ||
          (item as Record<string, unknown>).id !== targetId
      );
      const nextReminders = [reminder, ...filtered].slice(0, 500);
      stateEnvelope = {
        ...stateEnvelope,
        publicState: {
          ...stateEnvelope.publicState,
          reminders: nextReminders,
          updatedAt: Date.now(),
        },
      };
      saveEnvelope(stateEnvelope);
      console.log(`Daily Tafsir Ibn Kathir posted for ${dateKey}: ${String(reminder.source)}`);
      return reminder;
    } catch (err) {
      console.warn(
        'Daily Tafsir Ibn Kathir fetch skipped:',
        err instanceof Error ? err.message : String(err)
      );
      return existing ?? null;
    } finally {
      dailyTafsirInFlight = null;
    }
  })();

  return dailyTafsirInFlight;
}

function isAuthorizedAdmin(
  auth: {email?: unknown; passcode?: unknown} | undefined,
  config: ServerAdminConfig
): boolean {
  if (!auth || typeof auth.email !== 'string' || typeof auth.passcode !== 'string') {
    return false;
  }
  const email = auth.email.trim().toLowerCase();
  const passcode = auth.passcode.trim();
  if (!email || !/^\d{5}$/.test(passcode)) return false;

  return (
    email === config.primaryAdminEmail.trim().toLowerCase() &&
    passcode === config.adminPasscode
  );
}

function safeText(value: unknown, maxLen: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLen) : '';
}

function safePhotoDataUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('data:image/') && trimmed.length <= 1_600_000) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return trimmed.slice(0, 300);
  }
  return undefined;
}

function hashAccountPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 32).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function stripAccountPassword(acc: Record<string, unknown>): Record<string, unknown> {
  const copy = {...acc};
  delete copy.passwordHash;
  copy.password = '';
  return copy;
}

function verifyAccountPassword(plain: string, storedHash: unknown): boolean {
  if (typeof storedHash !== 'string' || !storedHash.startsWith('scrypt:')) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const derived = crypto.scryptSync(plain, salt, 32);
    const expected = Buffer.from(hexHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function validateSafeHttpsUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderLineBreaks(raw: string): string {
  return raw.replace(/[\r\n]+/g, ' ').trim();
}

function sanitizeEmailError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || 'Email send failed.');
  return raw.replace(/[\r\n]+/g, ' ').trim().slice(0, 180);
}

interface EmailConfigStatus {
  configured: boolean;
  provider: 'gmail_smtp' | 'none';
  recipientEmail: string;
  fromAddress: string;
}

function getEmailConfigStatus(primaryAdminEmail: string): EmailConfigStatus {
  const overrideRecipient = (process.env.BUMSA_NOTIFICATION_EMAIL || '').trim();
  const recipientEmail =
    overrideRecipient && overrideRecipient.includes('@')
      ? overrideRecipient
      : primaryAdminEmail.trim();

  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const configuredFrom = (process.env.EMAIL_FROM || '').trim();

  if (smtpUser && smtpPass) {
    return {
      configured: true,
      provider: 'gmail_smtp',
      recipientEmail,
      fromAddress: configuredFrom || `BUMSA Nagongera <${smtpUser}>`,
    };
  }

  return {
    configured: false,
    provider: 'none',
    recipientEmail,
    fromAddress: configuredFrom,
  };
}

interface EmailSendOutcome {
  status: 'sent' | 'not_configured' | 'failed';
  provider: 'gmail_smtp' | 'none';
  recipientEmail: string;
  sentAt?: string;
  error?: string;
}

async function sendServerEmail(
  input: {to: string; subject: string; text: string; html: string},
  primaryAdminEmail: string
): Promise<EmailSendOutcome> {
  const cfg = getEmailConfigStatus(primaryAdminEmail);
  if (!cfg.configured) {
    return {
      status: 'not_configured',
      provider: 'none',
      recipientEmail: cfg.recipientEmail,
      error: 'Add SMTP_USER and SMTP_PASS (Gmail App Password) in Secrets to enable email alerts.',
    };
  }

  const safeTo = stripHeaderLineBreaks(input.to || cfg.recipientEmail);
  const safeSubject = stripHeaderLineBreaks(input.subject).slice(0, 180);

  if (!safeTo || !safeTo.includes('@')) {
    return {
      status: 'failed',
      provider: 'gmail_smtp',
      recipientEmail: cfg.recipientEmail,
      error: 'Invalid Grand Admin recipient email address.',
    };
  }

  // Gmail SMTP via nodemailer (default smtp.gmail.com:465 SSL)
  const smtpHost = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const smtpPort = Number(process.env.SMTP_PORT || '465') || 465;
  const smtpSecureEnv = (process.env.SMTP_SECURE || '').trim().toLowerCase();
  const smtpSecure = smtpSecureEnv ? smtpSecureEnv === 'true' : smtpPort === 465;
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {user: smtpUser, pass: smtpPass},
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 12000,
    });
    await transporter.sendMail({
      from: cfg.fromAddress,
      to: safeTo,
      subject: safeSubject,
      text: input.text,
      html: input.html,
    });
    return {
      status: 'sent',
      provider: 'gmail_smtp',
      recipientEmail: safeTo,
      sentAt: new Date().toISOString(),
    };
  } catch (err) {
    return {
      status: 'failed',
      provider: 'gmail_smtp',
      recipientEmail: safeTo,
      error: sanitizeEmailError(err),
    };
  }
}

interface RegistrationEmailDetails {
  notifId: string;
  eventLabel: string;
  fullName: string;
  regNumber: string;
  gender: string;
  email: string;
  phone: string;
  faculty: string;
  program: string;
  yearOfStudy: string;
  residence: string;
  committee?: string;
  nextOfKin?: string;
  status: string;
  registeredAt: string;
}

function buildRegistrationEmailContent(details: RegistrationEmailDetails): {
  subject: string;
  text: string;
  html: string;
} {
  const safeAppUrl = validateSafeHttpsUrl(process.env.APP_URL || '');
  const subject = `[BUMSA Nagongera] ${details.eventLabel}: ${details.fullName} (${details.regNumber})`;

  const rows: Array<[string, string]> = [
    ['Registration Type', details.eventLabel],
    ['Full Name', details.fullName],
    ['Reg. Number', details.regNumber],
    ['Gender', details.gender],
    ['Student Email', details.email],
    ['Phone Number', details.phone],
    ['Faculty', details.faculty],
    ['Program', details.program],
    ['Year of Study', details.yearOfStudy],
    ['Residence / Hostel', details.residence],
  ];
  if (details.committee) rows.push(['Committee', details.committee]);
  if (details.nextOfKin) rows.push(['Next of Kin', details.nextOfKin]);
  rows.push(['Status', details.status]);
  rows.push(['Recorded At', details.registeredAt]);

  const textLines = [
    'Assalamu Alaikum Grand Admin,',
    '',
    `A new student registration was just submitted on the BUMSA Nagongera Campus Portal.`,
    '',
    ...rows.map(([label, val]) => `${label}: ${val}`),
    ...(safeAppUrl ? ['', `Open portal: ${safeAppUrl}`] : []),
    '',
    'Log in to Grand Admin -> Members DB to review and manage this record.',
  ];

  const htmlRows = rows
    .map(
      ([label, val]) => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e7e5e4;color:#57534e;font-size:13px;font-weight:600;white-space:nowrap;">${escapeHtml(label)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e7e5e4;color:#1c1917;font-size:13px;">${escapeHtml(val)}</td>
        </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#faf8f4;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1c1917;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e7e5e4;border-radius:14px;overflow:hidden;">
      <div style="background:#14532d;color:#ffffff;padding:18px 22px;">
        <div style="font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#fde68a;font-weight:700;">BUMSA Nagongera Campus</div>
        <h1 style="margin:6px 0 0;font-size:19px;font-weight:700;">${escapeHtml(details.eventLabel)}</h1>
      </div>
      <div style="padding:20px 22px;">
        <p style="margin:0 0 14px;font-size:14px;line-height:1.5;color:#44403c;">
          Assalamu Alaikum Grand Admin, a new student has just registered on the BUMSA Nagongera portal.
        </p>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e7e5e4;border-radius:8px;overflow:hidden;">
          ${htmlRows}
        </table>
        ${
          safeAppUrl
            ? `<div style="margin-top:18px;">
                <a href="${escapeHtml(safeAppUrl)}" style="display:inline-block;background:#14532d;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:8px;font-size:13px;font-weight:600;">Open BUMSA Portal</a>
              </div>`
            : ''
        }
        <p style="margin:16px 0 0;font-size:12px;color:#78716c;">
          Sign in as Grand Admin and open Members DB to review or approve this student. Student passwords are never included in emails.
        </p>
      </div>
    </div>
  </body>
</html>`;

  return {subject, text: textLines.join('\n'), html};
}

function dispatchRegistrationEmail(details: RegistrationEmailDetails): void {
  const recipient = getEmailConfigStatus(stateEnvelope.adminConfig.primaryAdminEmail).recipientEmail;
  const content = buildRegistrationEmailContent(details);
  void sendServerEmail(
    {to: recipient, subject: content.subject, text: content.text, html: content.html},
    stateEnvelope.adminConfig.primaryAdminEmail
  )
    .then((outcome) => {
      const updatedNotifs = stateEnvelope.privateData.adminNotifications.map((n) =>
        n.id === details.notifId
          ? {
              ...n,
              emailStatus: outcome.status,
              emailRecipient: outcome.recipientEmail,
              emailSentAt: outcome.sentAt,
              emailError: outcome.status === 'sent' ? undefined : outcome.error,
            }
          : n
      );
      stateEnvelope = {
        ...stateEnvelope,
        privateData: {
          ...stateEnvelope.privateData,
          adminNotifications: updatedNotifs,
          updatedAt: Date.now(),
        },
      };
      saveEnvelope(stateEnvelope);
    })
    .catch(() => {
      // Keep registration intact even if notification update fails
    });
}

interface SistersCaller {
  role: 'grand_admin' | 'shekhat' | 'vice_shekhat' | 'sister';
  displayName: string;
}

function resolveSistersAccess(
  body: Record<string, unknown> | undefined,
  envelope: PersistedEnvelope
): SistersCaller | null {
  if (!body || typeof body !== 'object') return null;

  // 1. Grand Admin
  const auth = body.auth as {email?: unknown; passcode?: unknown} | undefined;
  if (isAuthorizedAdmin(auth, envelope.adminConfig)) {
    return {role: 'grand_admin', displayName: 'Grand Admin'};
  }

  // 2. Shekhat / Assistant Shekhat (configured by Grand Admin)
  const sis = envelope.privateData.sistersAffairs;
  const leaderAuth = body.sistersLeaderAuth as {email?: unknown; passcode?: unknown} | undefined;
  if (
    leaderAuth &&
    typeof leaderAuth.email === 'string' &&
    typeof leaderAuth.passcode === 'string' &&
    /^\d{5}$/.test(leaderAuth.passcode.trim())
  ) {
    const lEmail = leaderAuth.email.trim().toLowerCase();
    const lCode = leaderAuth.passcode.trim();
    if (
      sis.shekhatEmail &&
      sis.shekhatPasscode &&
      lEmail === sis.shekhatEmail.trim().toLowerCase() &&
      lCode === sis.shekhatPasscode
    ) {
      return {role: 'shekhat', displayName: 'Shekhat'};
    }
    if (
      sis.viceShekhatEmail &&
      sis.viceShekhatPasscode &&
      lEmail === sis.viceShekhatEmail.trim().toLowerCase() &&
      lCode === sis.viceShekhatPasscode
    ) {
      return {role: 'vice_shekhat', displayName: 'Assistant Shekhat'};
    }
  }

  // 3. Registered Sister account (gender === 'Sister' + verified scrypt password)
  const sisterAuth = body.sisterAuth as {email?: unknown; password?: unknown} | undefined;
  if (
    sisterAuth &&
    typeof sisterAuth.email === 'string' &&
    typeof sisterAuth.password === 'string' &&
    sisterAuth.password.length > 0
  ) {
    const sEmail = sisterAuth.email.trim().toLowerCase();
    const matched = envelope.privateData.accounts.find(
      (acc) => String(acc.email ?? '').trim().toLowerCase() === sEmail
    );
    if (
      matched &&
      matched.gender === 'Sister' &&
      verifyAccountPassword(sisterAuth.password, matched.passwordHash)
    ) {
      const displayName =
        typeof matched.fullName === 'string' && matched.fullName.trim()
          ? matched.fullName.trim()
          : 'Sister';
      return {role: 'sister', displayName};
    }
  }

  return null;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({limit: '32mb'}));

  app.post('/api/media', (req, res) => {
    const body = req.body as {
      auth?: {email?: unknown; passcode?: unknown};
      mimeType?: unknown;
      dataUrl?: unknown;
    };

    if (!isAuthorizedAdmin(body?.auth, stateEnvelope.adminConfig)) {
      res.status(403).json({ok: false, error: 'Unauthorized admin credentials.'});
      return;
    }

    const mimeType = typeof body?.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
    const allowed = ALLOWED_VIDEO_TYPES[mimeType];
    if (!allowed) {
      res.status(400).json({ok: false, error: 'Unsupported video format. Use MP4, WebM, or MOV.'});
      return;
    }

    const rawDataUrl = typeof body?.dataUrl === 'string' ? body.dataUrl : '';
    const commaIdx = rawDataUrl.indexOf(',');
    if (commaIdx < 0 || !rawDataUrl.slice(0, commaIdx).includes('base64')) {
      res.status(400).json({ok: false, error: 'Invalid video upload payload.'});
      return;
    }

    const buffer = Buffer.from(rawDataUrl.slice(commaIdx + 1), 'base64');
    if (buffer.length === 0) {
      res.status(400).json({ok: false, error: 'Empty video file.'});
      return;
    }
    if (buffer.length > 15 * 1024 * 1024) {
      res.status(413).json({ok: false, error: 'Video exceeds the 15 MB upload limit.'});
      return;
    }

    const mediaDir = resolveWritableMediaDir();
    if (!mediaDir) {
      res.status(500).json({ok: false, error: 'Server storage unavailable for video upload.'});
      return;
    }

    const fileName = `${crypto.randomBytes(12).toString('hex')}.${allowed.ext}`;
    try {
      fs.writeFileSync(path.join(mediaDir, fileName), buffer);
      res.setHeader('Cache-Control', 'no-store');
      res.json({ok: true, url: `/api/media/${fileName}`, size: buffer.length});
    } catch {
      res.status(500).json({ok: false, error: 'Could not save video file on server.'});
    }
  });

  app.get('/api/media/:fileName', (req, res) => {
    const fileName = req.params.fileName || '';
    const filePath = resolveReadableMediaFile(fileName);
    if (!filePath) {
      res.status(404).end();
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(filePath);
  });

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      initialized: stateEnvelope.publicState.initialized,
      updatedAt: stateEnvelope.publicState.updatedAt,
    });
  });

  app.get('/api/quran/luganda/:fileName', async (req, res) => {
    const fileName = String(req.params.fileName || '');
    const match = /^(\d{3})(?:-p([1-9]))?\.mp3$/.exec(fileName);
    if (!match) {
      res.status(400).json({ok: false, error: 'Invalid Surah audio identifier.'});
      return;
    }
    const surahNumber = Number.parseInt(match[1], 10);
    const part = match[2] ? Number.parseInt(match[2], 10) : 1;
    if (surahNumber < 1 || surahNumber > 114) {
      res.status(404).json({ok: false, error: 'Surah not found.'});
      return;
    }
    const archiveUrl = getLugandaNkataArchiveUrl(surahNumber, part);
    if (!archiveUrl) {
      res.status(404).json({ok: false, error: 'Recording not found.'});
      return;
    }
    try {
      const upstream = await fetch(archiveUrl, {
        redirect: 'follow',
        signal: AbortSignal.timeout(45000),
      });
      if (!upstream.ok || !upstream.body) {
        res.status(502).json({ok: false, error: 'Upstream Luganda audio unavailable.'});
        return;
      }
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
      res.setHeader('Content-Disposition', `inline; filename="nkata-luganda-${fileName}"`);
      const contentLen = upstream.headers.get('content-length');
      if (contentLen && /^\d+$/.test(contentLen)) {
        res.setHeader('Content-Length', contentLen);
      }
      const nodeStream = Readable.fromWeb(
        upstream.body as unknown as import('node:stream/web').ReadableStream
      );
      req.on('close', () => {
        if (!res.writableEnded) {
          nodeStream.destroy();
        }
      });
      nodeStream.on('error', () => {
        if (!res.headersSent) {
          res.status(502).end();
        } else {
          res.end();
        }
      });
      nodeStream.pipe(res);
    } catch {
      if (!res.headersSent) {
        res.status(502).json({ok: false, error: 'Could not stream Luganda Tafsir audio.'});
      }
    }
  });

  app.get('/api/public-state', (_req, res) => {
    const dk = getKampalaDateKey();
    const hijri = getKampalaHijriParts(new Date(`${dk}T12:00:00+03:00`));
    const todayTafsirId = hijri.isRamadan ? `ibn-kathir-ramadan-${dk}` : `ibn-kathir-${dk}`;
    const hasTodayTafsir =
      Array.isArray(stateEnvelope.publicState.reminders) &&
      stateEnvelope.publicState.reminders.some(
        (r) => r && typeof r === 'object' && (r as Record<string, unknown>).id === todayTafsirId
      );
    if (!hasTodayTafsir) {
      void ensureTodayIbnKathirReminder();
    }
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    const safePublicGroups = Array.isArray(stateEnvelope.publicState.whatsappGroups)
      ? stateEnvelope.publicState.whatsappGroups.filter((g) => {
          if (!g || typeof g !== 'object') return false;
          const aud = String((g as Record<string, unknown>).audience ?? '').toLowerCase();
          return aud !== 'sisters';
        })
      : [];
    res.json({
      ...stateEnvelope.publicState,
      whatsappGroups: safePublicGroups,
    });
  });

  app.post('/api/admin/daily-tafsir/refresh', async (req, res) => {
    const body = req.body as {
      auth?: {email?: unknown; passcode?: unknown};
    };
    if (!isAuthorizedAdmin(body?.auth, stateEnvelope.adminConfig)) {
      res.status(403).json({ok: false, error: 'Unauthorized admin credentials.'});
      return;
    }
    const reminder = await ensureTodayIbnKathirReminder({force: true});
    if (!reminder) {
      res.status(502).json({
        ok: false,
        error: 'Could not reach Tafsir Ibn Kathir service right now. Please try again shortly.',
      });
      return;
    }
    res.json({
      ok: true,
      dateKey: getKampalaDateKey(),
      reminder,
      updatedAt: stateEnvelope.publicState.updatedAt,
    });
  });

  app.post('/api/public-state', (req, res) => {
    const body = req.body as {
      auth?: {email?: unknown; passcode?: unknown};
      publicState?: Partial<ServerPublicState>;
    };

    if (!isAuthorizedAdmin(body?.auth, stateEnvelope.adminConfig)) {
      res.status(403).json({ok: false, error: 'Unauthorized admin credentials.'});
      return;
    }

    const incoming = body?.publicState;
    if (!incoming || typeof incoming !== 'object') {
      res.status(400).json({ok: false, error: 'Invalid public state payload.'});
      return;
    }

    const nextUpdatedAt = Date.now();
    const prev = stateEnvelope.publicState;
    const rawEvents = Array.isArray(incoming.events)
      ? incoming.events.slice(0, 500)
      : prev.events;
    const rawLiveFeed = Array.isArray(incoming.liveFeed)
      ? incoming.liveFeed.slice(0, 500)
      : prev.liveFeed;
    const normalizedSchedule = normalizeServerSchedule(rawEvents, rawLiveFeed);
    const rawGroups = Array.isArray(incoming.whatsappGroups)
      ? incoming.whatsappGroups.slice(0, 100)
      : prev.whatsappGroups;
    const normalizedContactFeed = normalizeServerWhatsappAndFeed(
      rawGroups,
      normalizedSchedule.liveFeed
    );

    const nextPublicState: ServerPublicState = {
      initialized: true,
      version: typeof incoming.version === 'number' ? incoming.version : prev.version,
      updatedAt: nextUpdatedAt,
      currentLeadershipTerm:
        typeof incoming.currentLeadershipTerm === 'string' &&
        incoming.currentLeadershipTerm.trim()
          ? incoming.currentLeadershipTerm.trim().slice(0, 60)
          : prev.currentLeadershipTerm,
      leaders: Array.isArray(incoming.leaders)
        ? normalizeServerLeaders(incoming.leaders.slice(0, 500)).leaders
        : prev.leaders,
      events: normalizedSchedule.events,
      announcements: Array.isArray(incoming.announcements)
        ? incoming.announcements.slice(0, 500)
        : prev.announcements,
      reminders: (() => {
        if (!Array.isArray(incoming.reminders)) return prev.reminders;
        const incomingList = incoming.reminders.slice(0, 500);
        const dk = getKampalaDateKey();
        const hijri = getKampalaHijriParts(new Date(`${dk}T12:00:00+03:00`));
        const todayId = hijri.isRamadan ? `ibn-kathir-ramadan-${dk}` : `ibn-kathir-${dk}`;
        const prevToday = Array.isArray(prev.reminders)
          ? prev.reminders.find(
              (r) => r && typeof r === 'object' && (r as Record<string, unknown>).id === todayId
            )
          : undefined;
        const hasTodayInIncoming = incomingList.some(
          (r) => r && typeof r === 'object' && (r as Record<string, unknown>).id === todayId
        );
        if (prevToday && !hasTodayInIncoming) {
          return [prevToday, ...incomingList].slice(0, 500);
        }
        return incomingList;
      })(),
      liveFeed: normalizedContactFeed.liveFeed,
      whatsappGroups: normalizedContactFeed.whatsappGroups,
      donations: Array.isArray(incoming.donations)
        ? incoming.donations.slice(0, 1000)
        : prev.donations,
      branding:
        incoming.branding && typeof incoming.branding === 'object'
          ? (incoming.branding as Record<string, unknown>)
          : prev.branding,
      customAboutPages: Array.isArray(incoming.customAboutPages)
        ? incoming.customAboutPages.slice(0, 100)
        : prev.customAboutPages,
      projectProducts: Array.isArray(incoming.projectProducts)
        ? incoming.projectProducts.slice(0, 200)
        : Array.isArray(prev.projectProducts)
          ? prev.projectProducts
          : [],
    };

    stateEnvelope = {
      ...stateEnvelope,
      publicState: nextPublicState,
    };
    saveEnvelope(stateEnvelope);

    res.setHeader('Cache-Control', 'no-store');
    res.json({ok: true, updatedAt: nextUpdatedAt});
  });

  app.post('/api/admin/credentials', (req, res) => {
    const body = req.body as {
      auth?: {email?: unknown; passcode?: unknown};
      nextPrimaryEmail?: unknown;
      nextPasscode?: unknown;
      delegatedAdmins?: Array<{email?: unknown; passcode?: unknown}>;
    };

    if (!body?.auth || typeof body.auth.email !== 'string' || typeof body.auth.passcode !== 'string') {
      res.status(403).json({ok: false, error: 'Unauthorized.'});
      return;
    }

    const actorEmail = body.auth.email.trim().toLowerCase();
    const actorPasscode = body.auth.passcode.trim();
    if (
      actorEmail !== stateEnvelope.adminConfig.primaryAdminEmail.trim().toLowerCase() ||
      actorPasscode !== stateEnvelope.adminConfig.adminPasscode
    ) {
      res.status(403).json({ok: false, error: 'Primary Admin verification failed.'});
      return;
    }

    const nextEmail =
      typeof body.nextPrimaryEmail === 'string' && body.nextPrimaryEmail.includes('@')
        ? body.nextPrimaryEmail.trim().toLowerCase()
        : stateEnvelope.adminConfig.primaryAdminEmail;
    const nextPasscode =
      typeof body.nextPasscode === 'string' && /^\d{5}$/.test(body.nextPasscode.trim())
        ? body.nextPasscode.trim()
        : stateEnvelope.adminConfig.adminPasscode;

    stateEnvelope = {
      ...stateEnvelope,
      adminConfig: {
        primaryAdminEmail: nextEmail,
        adminPasscode: nextPasscode,
        delegatedAdmins: [],
      },
    };
    saveEnvelope(stateEnvelope);
    res.json({ok: true});
  });

  // Public write-only Member Registration (saves to privateData; never returns other members)
  app.post('/api/registrations/member', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const fullName = safeText(body?.fullName, 120);
    const regNumber = safeText(body?.regNumber, 60).toUpperCase();
    const email = safeText(body?.email, 160).toLowerCase();
    const phone = safeText(body?.phone, 40);
    if (!fullName || !regNumber || !email || !email.includes('@') || !phone) {
      res.status(400).json({ok: false, error: 'Missing required registration details.'});
      return;
    }

    const existingDup = stateEnvelope.privateData.members.some(
      (m) => String(m.regNumber ?? '').trim().toUpperCase() === regNumber
    );
    if (existingDup) {
      if (body?.syncRetry === true) {
        res.setHeader('Cache-Control', 'no-store');
        res.json({ok: true, alreadyExists: true});
        return;
      }
      res.status(409).json({
        ok: false,
        error: 'This student registration number is already registered.',
      });
      return;
    }

    const gender = body?.gender === 'Sister' ? 'Sister' : 'Brother';
    const yearOfStudy = safeText(body?.yearOfStudy, 40) || 'Year 1';
    const status = body?.status === 'Alumni' ? 'Alumni' : 'Pending';
    const id = safeText(body?.id, 80) || `mem-${crypto.randomBytes(8).toString('hex')}`;
    const joinedAt = safeText(body?.joinedAt, 20) || new Date().toISOString().slice(0, 10);

    const record: Record<string, unknown> = {
      id,
      fullName,
      regNumber,
      email,
      phone,
      gender,
      faculty: safeText(body?.faculty, 120) || 'Faculty of Science & Education',
      program: safeText(body?.program, 140) || 'B.Sc. Education',
      yearOfStudy,
      yearOfEntry: safeText(body?.yearOfEntry, 10) || undefined,
      graduationDate: safeText(body?.graduationDate, 20) || undefined,
      residence: safeText(body?.residence, 140) || 'Nagongera Campus Hostel',
      committee: safeText(body?.committee, 80) || "Da'wah & Mosque",
      photoDataUrl: safePhotoDataUrl(body?.photoDataUrl),
      status,
      joinedAt,
    };

    const emailCfg = getEmailConfigStatus(stateEnvelope.adminConfig.primaryAdminEmail);
    const notifId = `notif-${crypto.randomBytes(8).toString('hex')}`;
    const createdAtIso = new Date().toISOString();
    const notif: Record<string, unknown> = {
      id: notifId,
      type: 'member_registration',
      studentName: fullName,
      regNumber,
      email,
      program: `${record.program} · ${yearOfStudy}`,
      createdAt: createdAtIso,
      read: false,
      emailStatus: emailCfg.configured ? undefined : 'not_configured',
      emailRecipient: emailCfg.recipientEmail,
    };

    const nextUpdatedAt = Date.now();
    stateEnvelope = {
      ...stateEnvelope,
      privateData: {
        ...stateEnvelope.privateData,
        updatedAt: nextUpdatedAt,
        members: [record, ...stateEnvelope.privateData.members].slice(0, 2000),
        adminNotifications: [notif, ...stateEnvelope.privateData.adminNotifications].slice(
          0,
          500
        ),
      },
    };
    saveEnvelope(stateEnvelope);

    if (emailCfg.configured) {
      dispatchRegistrationEmail({
        notifId,
        eventLabel: 'New Member Registration',
        fullName,
        regNumber,
        gender,
        email,
        phone,
        faculty: String(record.faculty),
        program: String(record.program),
        yearOfStudy,
        residence: String(record.residence),
        committee: String(record.committee),
        status,
        registeredAt: createdAtIso,
      });
    }

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      id,
      status,
      updatedAt: nextUpdatedAt,
      emailStatus: emailCfg.configured ? 'queued' : 'not_configured',
    });
  });

  // Public write-only Student Account Registration (hashes password; also links Member record)
  app.post('/api/registrations/account', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const fullName = safeText(body?.fullName, 120);
    const regNumber = safeText(body?.regNumber, 60).toUpperCase();
    const email = safeText(body?.email, 160).toLowerCase();
    const phone = safeText(body?.phone, 40);
    const rawPassword = typeof body?.password === 'string' ? body.password : '';
    if (!fullName || !regNumber || !email || !email.includes('@') || !phone || rawPassword.length < 4) {
      res.status(400).json({ok: false, error: 'Missing required account details.'});
      return;
    }

    const dupAcc = stateEnvelope.privateData.accounts.some(
      (a) =>
        String(a.email ?? '').trim().toLowerCase() === email ||
        String(a.regNumber ?? '').trim().toUpperCase() === regNumber
    );
    if (dupAcc) {
      if (body?.syncRetry === true) {
        const hasMemberAlready = stateEnvelope.privateData.members.some(
          (m) =>
            String(m.regNumber ?? '').trim().toUpperCase() === regNumber ||
            String(m.email ?? '').trim().toLowerCase() === email
        );
        if (!hasMemberAlready) {
          const backfillMember: Record<string, unknown> = {
            id: `mem-${crypto.randomBytes(8).toString('hex')}`,
            fullName,
            regNumber,
            email,
            phone,
            gender: body?.gender === 'Sister' ? 'Sister' : 'Brother',
            faculty: safeText(body?.faculty, 120) || 'Faculty of Science & Education',
            program: safeText(body?.program, 140) || 'B.Sc. Education',
            yearOfStudy: safeText(body?.yearOfStudy, 40) || 'Year 1',
            yearOfEntry: safeText(body?.yearOfEntry, 10) || undefined,
            graduationDate: safeText(body?.graduationDate, 20) || undefined,
            residence:
              safeText(body?.hostel, 120) ||
              safeText(body?.placeOfResidence, 160) ||
              'Nagongera Campus Hostel',
            hostel: safeText(body?.hostel, 120) || undefined,
            placeOfResidence: safeText(body?.placeOfResidence, 160) || undefined,
            nextOfKin: safeText(body?.nextOfKin, 160) || undefined,
            committee: 'General Membership',
            photoDataUrl: safePhotoDataUrl(body?.photoDataUrl),
            status: body?.membershipStatus === 'Alumni' ? 'Alumni' : 'Active',
            joinedAt: safeText(body?.createdAt, 20) || new Date().toISOString().slice(0, 10),
          };
          stateEnvelope = {
            ...stateEnvelope,
            privateData: {
              ...stateEnvelope.privateData,
              updatedAt: Date.now(),
              members: [backfillMember, ...stateEnvelope.privateData.members].slice(0, 2000),
            },
          };
          saveEnvelope(stateEnvelope);
        }
        res.setHeader('Cache-Control', 'no-store');
        res.json({ok: true, alreadyExists: true});
        return;
      }
      res.status(409).json({
        ok: false,
        error: 'An account with this email or registration number already exists.',
      });
      return;
    }

    const gender = body?.gender === 'Sister' ? 'Sister' : 'Brother';
    const yearOfStudy = safeText(body?.yearOfStudy, 40) || 'Year 1';
    const membershipStatus = body?.membershipStatus === 'Alumni' ? 'Alumni' : 'Active';
    const id = safeText(body?.id, 80) || `acc-${crypto.randomBytes(8).toString('hex')}`;
    const createdAt = safeText(body?.createdAt, 20) || new Date().toISOString().slice(0, 10);
    const photoDataUrl = safePhotoDataUrl(body?.photoDataUrl);
    const faculty = safeText(body?.faculty, 120) || 'Faculty of Science & Education';
    const program = safeText(body?.program, 140) || 'B.Sc. Education';
    const hostel = safeText(body?.hostel, 120) || undefined;
    const placeOfResidence = safeText(body?.placeOfResidence, 160) || undefined;
    const nextOfKin = safeText(body?.nextOfKin, 160) || undefined;
    const graduationDate = safeText(body?.graduationDate, 20) || undefined;
    const yearOfEntry = safeText(body?.yearOfEntry, 10) || undefined;

    const accountRecord: Record<string, unknown> = {
      id,
      fullName,
      regNumber,
      email,
      passwordHash: hashAccountPassword(rawPassword),
      role: 'student',
      isPrimaryAdmin: false,
      photoDataUrl,
      faculty,
      program,
      gender,
      yearOfStudy,
      yearOfEntry,
      hostel,
      placeOfResidence,
      nextOfKin,
      graduationDate,
      membershipStatus,
      profileEditCount: 0,
      phone,
      savedSurahs: [1],
      savedReminders: [],
      revisedSurahs: {},
      createdAt,
    };

    const hasMember = stateEnvelope.privateData.members.some(
      (m) =>
        String(m.regNumber ?? '').trim().toUpperCase() === regNumber ||
        String(m.email ?? '').trim().toLowerCase() === email
    );

    const nextMembers = hasMember
      ? stateEnvelope.privateData.members
      : [
          {
            id: `mem-${crypto.randomBytes(8).toString('hex')}`,
            fullName,
            regNumber,
            email,
            phone,
            gender,
            faculty,
            program,
            yearOfStudy,
            yearOfEntry,
            graduationDate,
            residence: hostel || placeOfResidence || 'Nagongera Campus Hostel',
            hostel,
            placeOfResidence,
            nextOfKin,
            committee: 'General Membership',
            photoDataUrl,
            status: membershipStatus,
            joinedAt: createdAt,
          },
          ...stateEnvelope.privateData.members,
        ];

    const emailCfg = getEmailConfigStatus(stateEnvelope.adminConfig.primaryAdminEmail);
    const notifId = `notif-${crypto.randomBytes(8).toString('hex')}`;
    const createdAtIso = new Date().toISOString();
    const notif: Record<string, unknown> = {
      id: notifId,
      type: 'account_created',
      studentName: fullName,
      regNumber,
      email,
      program: `${program} · ${yearOfStudy}`,
      createdAt: createdAtIso,
      read: false,
      emailStatus: emailCfg.configured ? undefined : 'not_configured',
      emailRecipient: emailCfg.recipientEmail,
    };

    const nextUpdatedAt = Date.now();
    stateEnvelope = {
      ...stateEnvelope,
      privateData: {
        ...stateEnvelope.privateData,
        updatedAt: nextUpdatedAt,
        members: nextMembers.slice(0, 2000),
        accounts: [accountRecord, ...stateEnvelope.privateData.accounts].slice(0, 2000),
        adminNotifications: [notif, ...stateEnvelope.privateData.adminNotifications].slice(
          0,
          500
        ),
      },
    };
    saveEnvelope(stateEnvelope);

    if (emailCfg.configured) {
      dispatchRegistrationEmail({
        notifId,
        eventLabel: 'New Student Account Created',
        fullName,
        regNumber,
        gender,
        email,
        phone,
        faculty,
        program,
        yearOfStudy,
        residence: hostel || placeOfResidence || 'Nagongera Campus Hostel',
        committee: 'General Membership',
        nextOfKin,
        status: membershipStatus,
        registeredAt: createdAtIso,
      });
    }

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      id,
      updatedAt: nextUpdatedAt,
      emailStatus: emailCfg.configured ? 'queued' : 'not_configured',
    });
  });

  // Record a daily app visit (public write, strictly read only by Grand Admin)
  app.post('/api/access-log', (req, res) => {
    const body = req.body as {
      id?: unknown;
      dateKey?: unknown;
      visitorType?: unknown;
      visitorKey?: unknown;
      fullName?: unknown;
      email?: unknown;
      regNumber?: unknown;
      program?: unknown;
      gender?: unknown;
      deviceSummary?: unknown;
      appMode?: unknown;
      accessedAtLabel?: unknown;
      auth?: {email?: unknown; passcode?: unknown};
    };

    const id = safeText(body?.id, 128).replace(/[^a-zA-Z0-9_\-]/g, '');
    const dateKey = safeText(body?.dateKey, 10);
    const visitorKey = safeText(body?.visitorKey, 80).replace(/[^a-zA-Z0-9_\-]/g, '');
    if (id.length < 3 || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || visitorKey.length < 3) {
      res.status(400).json({ok: false, error: 'Invalid access log payload.'});
      return;
    }

    const existingLogs = Array.isArray(stateEnvelope.privateData.dailyAccessLogs)
      ? stateEnvelope.privateData.dailyAccessLogs
      : [];
    if (existingLogs.some((item) => item.id === id)) {
      res.json({ok: true, duplicate: true});
      return;
    }

    const requestedType = safeText(body?.visitorType, 20);
    const canClaimAdmin =
      requestedType === 'admin' && isAuthorizedAdmin(body?.auth, stateEnvelope.adminConfig);
    const visitorType = canClaimAdmin
      ? 'admin'
      : requestedType === 'guest'
        ? 'guest'
        : 'student';

    const emailRaw = safeText(body?.email, 160).toLowerCase();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw);
    const genderRaw = safeText(body?.gender, 20);

    const record: Record<string, unknown> = {
      id,
      dateKey,
      visitorType,
      visitorKey,
      fullName: safeText(body?.fullName, 120) || 'Guest Visitor',
      deviceSummary: safeText(body?.deviceSummary, 120) || 'Web · Browser',
      appMode: body?.appMode === 'installed' ? 'installed' : 'browser',
      accessedAtLabel: safeText(body?.accessedAtLabel, 40) || dateKey,
      createdAtMs: Date.now(),
    };
    if (emailValid) record.email = emailRaw;
    const regNumber = safeText(body?.regNumber, 40);
    if (regNumber) record.regNumber = regNumber;
    const program = safeText(body?.program, 120);
    if (program) record.program = program;
    if (genderRaw === 'Brother' || genderRaw === 'Sister') record.gender = genderRaw;

    stateEnvelope = {
      ...stateEnvelope,
      privateData: {
        ...stateEnvelope.privateData,
        dailyAccessLogs: [record, ...existingLogs].slice(0, 500),
      },
    };
    saveEnvelope(stateEnvelope);
    res.json({ok: true});
  });

  // Grand Admin-ONLY read of server-stored member database, accounts (no passwords), notifications, and daily access logs
  app.post('/api/admin/private-state', (req, res) => {
    const body = req.body as {auth?: {email?: unknown; passcode?: unknown}};
    if (!isAuthorizedAdmin(body?.auth, stateEnvelope.adminConfig)) {
      res.status(403).json({ok: false, error: 'Not authorized. Grand Admin access required.'});
      return;
    }

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      updatedAt: stateEnvelope.privateData.updatedAt,
      members: stateEnvelope.privateData.members,
      accounts: stateEnvelope.privateData.accounts.map(stripAccountPassword),
      adminNotifications: stateEnvelope.privateData.adminNotifications,
      dailyAccessLogs: Array.isArray(stateEnvelope.privateData.dailyAccessLogs)
        ? stateEnvelope.privateData.dailyAccessLogs
        : [],
    });
  });

  // Grand Admin-ONLY deletion of a daily access log entry
  app.post('/api/admin/access-logs/delete', (req, res) => {
    const body = req.body as {auth?: {email?: unknown; passcode?: unknown}; logId?: unknown};
    if (!isAuthorizedAdmin(body?.auth, stateEnvelope.adminConfig)) {
      res.status(403).json({ok: false, error: 'Not authorized. Grand Admin access required.'});
      return;
    }
    const logId = safeText(body?.logId, 128);
    if (!logId) {
      res.status(400).json({ok: false, error: 'Missing log ID.'});
      return;
    }
    const existingLogs = Array.isArray(stateEnvelope.privateData.dailyAccessLogs)
      ? stateEnvelope.privateData.dailyAccessLogs
      : [];
    stateEnvelope = {
      ...stateEnvelope,
      privateData: {
        ...stateEnvelope.privateData,
        dailyAccessLogs: existingLogs.filter((item) => item.id !== logId),
      },
    };
    saveEnvelope(stateEnvelope);
    res.json({ok: true});
  });

  // Grand Admin-ONLY sync for member/account approvals, edits, deletions, and notification reads
  app.post('/api/admin/private-state/sync', (req, res) => {
    const body = req.body as {
      auth?: {email?: unknown; passcode?: unknown};
      members?: unknown;
      accounts?: unknown;
      adminNotifications?: unknown;
    };
    if (!isAuthorizedAdmin(body?.auth, stateEnvelope.adminConfig)) {
      res.status(403).json({ok: false, error: 'Not authorized. Grand Admin access required.'});
      return;
    }

    const existingHashById = new Map<string, string>();
    const existingHashByEmail = new Map<string, string>();
    for (const acc of stateEnvelope.privateData.accounts) {
      if (typeof acc.passwordHash === 'string' && acc.passwordHash) {
        if (typeof acc.id === 'string') existingHashById.set(acc.id, acc.passwordHash);
        if (typeof acc.email === 'string') {
          existingHashByEmail.set(acc.email.trim().toLowerCase(), acc.passwordHash);
        }
      }
    }

    const nextMembers = Array.isArray(body.members)
      ? body.members
          .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
          .slice(0, 2000)
          .map((m) => ({
            ...m,
            photoDataUrl: safePhotoDataUrl(m.photoDataUrl),
          }))
      : stateEnvelope.privateData.members;

    const nextAccounts = Array.isArray(body.accounts)
      ? body.accounts
          .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === 'object'))
          .slice(0, 2000)
          .map((a) => {
            const copy: Record<string, unknown> = {...a};
            const plain = typeof copy.password === 'string' ? copy.password : '';
            delete copy.password;
            const idStr = typeof copy.id === 'string' ? copy.id : '';
            const emailStr = typeof copy.email === 'string' ? copy.email.trim().toLowerCase() : '';
            const preservedHash =
              existingHashById.get(idStr) || existingHashByEmail.get(emailStr);
            if (preservedHash) {
              copy.passwordHash = preservedHash;
            } else if (plain) {
              copy.passwordHash = hashAccountPassword(plain);
            }
            copy.photoDataUrl = safePhotoDataUrl(copy.photoDataUrl);
            return copy;
          })
      : stateEnvelope.privateData.accounts;

    const existingNotifMetaById = new Map<string, Record<string, unknown>>();
    for (const n of stateEnvelope.privateData.adminNotifications) {
      if (typeof n.id === 'string' && n.id) {
        existingNotifMetaById.set(n.id, n);
      }
    }

    const nextNotifs = Array.isArray(body.adminNotifications)
      ? body.adminNotifications
          .filter((n): n is Record<string, unknown> => Boolean(n && typeof n === 'object'))
          .slice(0, 500)
          .map((n) => {
            const idStr = typeof n.id === 'string' ? n.id : '';
            const prev = existingNotifMetaById.get(idStr);
            if (!prev) return n;
            return {
              ...n,
              emailStatus: n.emailStatus ?? prev.emailStatus,
              emailSentAt: n.emailSentAt ?? prev.emailSentAt,
              emailRecipient: n.emailRecipient ?? prev.emailRecipient,
              emailError: n.emailError ?? prev.emailError,
            };
          })
      : stateEnvelope.privateData.adminNotifications;

    const nextUpdatedAt = Date.now();
    stateEnvelope = {
      ...stateEnvelope,
      privateData: {
        ...stateEnvelope.privateData,
        updatedAt: nextUpdatedAt,
        members: nextMembers,
        accounts: nextAccounts,
        adminNotifications: nextNotifs,
      },
    };
    saveEnvelope(stateEnvelope);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ok: true, updatedAt: nextUpdatedAt});
  });

  // Grand Admin-ONLY email notification status & test endpoints (never exposes secrets)
  app.post('/api/admin/email/status', (req, res) => {
    const body = req.body as {auth?: {email?: unknown; passcode?: unknown}};
    if (!isAuthorizedAdmin(body?.auth, stateEnvelope.adminConfig)) {
      res.status(403).json({ok: false, error: 'Not authorized. Grand Admin access required.'});
      return;
    }

    const cfg = getEmailConfigStatus(stateEnvelope.adminConfig.primaryAdminEmail);
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      configured: cfg.configured,
      provider: cfg.provider,
      recipientEmail: cfg.recipientEmail,
    });
  });

  app.post('/api/admin/email/test', async (req, res) => {
    const body = req.body as {auth?: {email?: unknown; passcode?: unknown}};
    if (!isAuthorizedAdmin(body?.auth, stateEnvelope.adminConfig)) {
      res.status(403).json({ok: false, error: 'Not authorized. Grand Admin access required.'});
      return;
    }

    const cfg = getEmailConfigStatus(stateEnvelope.adminConfig.primaryAdminEmail);
    const content = buildRegistrationEmailContent({
      notifId: 'test',
      eventLabel: 'Test Registration Alert',
      fullName: 'BUMSA Test Verification',
      regNumber: 'BU/TEST/0001',
      gender: 'Brother',
      email: cfg.recipientEmail,
      phone: '+256752637862',
      faculty: 'Faculty of Science & Education',
      program: 'BUMSA Portal Verification',
      yearOfStudy: 'Year 1',
      residence: 'Nagongera Campus',
      status: 'Active',
      registeredAt: new Date().toISOString(),
    });

    const outcome = await sendServerEmail(
      {
        to: cfg.recipientEmail,
        subject: '[BUMSA Nagongera] Test Email Notification',
        text: content.text,
        html: content.html,
      },
      stateEnvelope.adminConfig.primaryAdminEmail
    );

    res.setHeader('Cache-Control', 'no-store');
    if (outcome.status === 'sent') {
      res.json({
        ok: true,
        status: 'sent',
        provider: outcome.provider,
        recipientEmail: outcome.recipientEmail,
        sentAt: outcome.sentAt,
      });
      return;
    }
    res.status(outcome.status === 'not_configured' ? 503 : 502).json({
      ok: false,
      status: outcome.status,
      provider: outcome.provider,
      recipientEmail: outcome.recipientEmail,
      error: outcome.error,
    });
  });

  // ===== PRIVATE SISTERS AFFAIRS ENDPOINTS (Grand Admin, Shekhat, Vice Shekhat, Registered Sisters ONLY) =====
  app.post('/api/sisters/access', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const caller = resolveSistersAccess(body, stateEnvelope);
    if (!caller) {
      res.status(403).json({
        ok: false,
        error:
          'Not authorized. Sisters Affairs is strictly for registered sisters, the Grand Admin, the Shekhat, and her Assistant.',
      });
      return;
    }

    const sis = stateEnvelope.privateData.sistersAffairs;
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      role: caller.role,
      displayName: caller.displayName,
      whatsappInviteUrl: sis.whatsappInviteUrl,
      whatsappLinkUpdatedAt: sis.whatsappLinkUpdatedAt,
      posts: sis.posts,
      leaderConfig:
        caller.role === 'grand_admin'
          ? {
              shekhatEmail: sis.shekhatEmail,
              shekhatPasscode: sis.shekhatPasscode,
              viceShekhatEmail: sis.viceShekhatEmail,
              viceShekhatPasscode: sis.viceShekhatPasscode,
            }
          : undefined,
    });
  });

  app.post('/api/sisters/posts', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const caller = resolveSistersAccess(body, stateEnvelope);
    if (!caller) {
      res.status(403).json({ok: false, error: 'Not authorized to post in Sisters Affairs.'});
      return;
    }

    const title = safeText(body?.title, 140);
    const message = safeText(body?.message, 2500);
    const allowedCategories = new Set([
      'Halaqah & Study',
      'Islamic Reminder',
      'Modesty & Character',
      'Welfare & Support',
      'Discussion',
      'Notice',
    ]);
    const rawCategory = safeText(body?.category, 40);
    const category = allowedCategories.has(rawCategory) ? rawCategory : 'Discussion';

    if (!title || !message) {
      res.status(400).json({ok: false, error: 'Please enter a topic title and message.'});
      return;
    }

    const roleDisplay =
      caller.role === 'grand_admin'
        ? 'Grand Admin'
        : caller.role === 'shekhat'
          ? 'Shekhat'
          : caller.role === 'vice_shekhat'
            ? 'Assistant Shekhat'
            : 'Registered Sister';

    const newPost: ServerSistersPost = {
      id: `sis-${crypto.randomBytes(8).toString('hex')}`,
      title,
      message,
      category,
      authorName: caller.displayName,
      authorRole: roleDisplay,
      postedAt: new Date().toISOString().slice(0, 10),
    };

    const nextUpdatedAt = Date.now();
    stateEnvelope = {
      ...stateEnvelope,
      privateData: {
        ...stateEnvelope.privateData,
        sistersAffairs: {
          ...stateEnvelope.privateData.sistersAffairs,
          posts: [newPost, ...stateEnvelope.privateData.sistersAffairs.posts].slice(0, 300),
          updatedAt: nextUpdatedAt,
        },
      },
    };
    saveEnvelope(stateEnvelope);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ok: true, post: newPost});
  });

  app.post('/api/sisters/posts/delete', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const caller = resolveSistersAccess(body, stateEnvelope);
    if (
      !caller ||
      (caller.role !== 'grand_admin' &&
        caller.role !== 'shekhat' &&
        caller.role !== 'vice_shekhat')
    ) {
      res.status(403).json({
        ok: false,
        error: 'Only the Grand Admin, Shekhat, or Assistant Shekhat can delete posts.',
      });
      return;
    }

    const postId = safeText(body?.postId, 80);
    if (!postId) {
      res.status(400).json({ok: false, error: 'Missing post ID.'});
      return;
    }

    stateEnvelope = {
      ...stateEnvelope,
      privateData: {
        ...stateEnvelope.privateData,
        sistersAffairs: {
          ...stateEnvelope.privateData.sistersAffairs,
          posts: stateEnvelope.privateData.sistersAffairs.posts.filter((p) => p.id !== postId),
          updatedAt: Date.now(),
        },
      },
    };
    saveEnvelope(stateEnvelope);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ok: true});
  });

  app.post('/api/sisters/whatsapp', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const caller = resolveSistersAccess(body, stateEnvelope);
    if (
      !caller ||
      (caller.role !== 'grand_admin' &&
        caller.role !== 'shekhat' &&
        caller.role !== 'vice_shekhat')
    ) {
      res.status(403).json({
        ok: false,
        error:
          'Only the Grand Admin, Shekhat, or Assistant Shekhat can update the Sisters WhatsApp link.',
      });
      return;
    }

    const rawUrl = typeof body?.inviteUrl === 'string' ? body.inviteUrl.trim() : '';
    const safeUrl = rawUrl ? validateSafeHttpsUrl(rawUrl) : '';
    if (rawUrl && !safeUrl) {
      res.status(400).json({
        ok: false,
        error: 'Enter a valid https:// WhatsApp group invite link (or leave blank to clear).',
      });
      return;
    }

    const updatedAtIso = safeUrl ? new Date().toISOString() : undefined;
    stateEnvelope = {
      ...stateEnvelope,
      privateData: {
        ...stateEnvelope.privateData,
        sistersAffairs: {
          ...stateEnvelope.privateData.sistersAffairs,
          whatsappInviteUrl: safeUrl,
          whatsappLinkUpdatedAt: updatedAtIso,
          updatedAt: Date.now(),
        },
      },
    };
    saveEnvelope(stateEnvelope);
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      whatsappInviteUrl: safeUrl,
      whatsappLinkUpdatedAt: updatedAtIso,
    });
  });

  app.post('/api/sisters/leaders', (req, res) => {
    const body = req.body as {
      auth?: {email?: unknown; passcode?: unknown};
      shekhatEmail?: unknown;
      shekhatPasscode?: unknown;
      viceShekhatEmail?: unknown;
      viceShekhatPasscode?: unknown;
    };
    if (!isAuthorizedAdmin(body?.auth, stateEnvelope.adminConfig)) {
      res.status(403).json({
        ok: false,
        error: 'Only the Grand Admin can configure Shekhat and Assistant Shekhat credentials.',
      });
      return;
    }

    const current = stateEnvelope.privateData.sistersAffairs;
    const nextShekhatEmail =
      typeof body?.shekhatEmail === 'string'
        ? body.shekhatEmail.trim().toLowerCase().slice(0, 160)
        : current.shekhatEmail;
    const rawShekhatCode =
      typeof body?.shekhatPasscode === 'string' ? body.shekhatPasscode.trim() : '';
    if (rawShekhatCode && !/^\d{5}$/.test(rawShekhatCode)) {
      res.status(400).json({ok: false, error: 'Shekhat passcode must be exactly 5 digits.'});
      return;
    }
    const nextViceEmail =
      typeof body?.viceShekhatEmail === 'string'
        ? body.viceShekhatEmail.trim().toLowerCase().slice(0, 160)
        : current.viceShekhatEmail;
    const rawViceCode =
      typeof body?.viceShekhatPasscode === 'string' ? body.viceShekhatPasscode.trim() : '';
    if (rawViceCode && !/^\d{5}$/.test(rawViceCode)) {
      res.status(400).json({
        ok: false,
        error: 'Assistant Shekhat passcode must be exactly 5 digits.',
      });
      return;
    }

    const nextSisters: ServerSistersAffairs = {
      ...current,
      shekhatEmail: nextShekhatEmail,
      shekhatPasscode: rawShekhatCode || current.shekhatPasscode,
      viceShekhatEmail: nextViceEmail,
      viceShekhatPasscode: rawViceCode || current.viceShekhatPasscode,
      updatedAt: Date.now(),
    };

    stateEnvelope = {
      ...stateEnvelope,
      privateData: {
        ...stateEnvelope.privateData,
        sistersAffairs: nextSisters,
      },
    };
    saveEnvelope(stateEnvelope);
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      leaderConfig: {
        shekhatEmail: nextSisters.shekhatEmail,
        shekhatPasscode: nextSisters.shekhatPasscode,
        viceShekhatEmail: nextSisters.viceShekhatEmail,
        viceShekhatPasscode: nextSisters.viceShekhatPasscode,
      },
    });
  });

  // ===== WEEKLY SUNDAY DARASA ATTENDANCE (12 Weeks / Semester) =====
  // Admin-ONLY writes; Student Account gets strictly READ-ONLY view of their own attendance.
  app.post('/api/admin/darasa-attendance', (req, res) => {
    const body = req.body as {auth?: {email?: unknown; passcode?: unknown}};
    if (!isAuthorizedAdmin(body?.auth, stateEnvelope.adminConfig)) {
      res.status(403).json({ok: false, error: 'Not authorized. Grand Admin access required.'});
      return;
    }

    const attendance = normalizeDarasaAttendance(stateEnvelope.privateData.darasaAttendance);
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      attendance,
    });
  });

  app.post('/api/admin/darasa-attendance/mark', (req, res) => {
    const body = req.body as {
      auth?: {email?: unknown; passcode?: unknown};
      regNumber?: unknown;
      email?: unknown;
      fullName?: unknown;
      week?: unknown;
      status?: unknown;
    };
    if (!isAuthorizedAdmin(body?.auth, stateEnvelope.adminConfig)) {
      res.status(403).json({ok: false, error: 'Only the BUMSA Admin can mark Sunday Darasa attendance.'});
      return;
    }

    const weekNum = Number(body?.week);
    if (!Number.isInteger(weekNum) || weekNum < 1 || weekNum > DARASA_TOTAL_WEEKS) {
      res.status(400).json({ok: false, error: 'Week must be between 1 and 12.'});
      return;
    }

    const studentKey = normalizeDarasaStudentKey(body?.regNumber, body?.email);
    if (!studentKey) {
      res.status(400).json({ok: false, error: 'A valid student registration number or email is required.'});
      return;
    }

    const rawStatus = body?.status;
    if (rawStatus !== 'present' && rawStatus !== 'absent' && rawStatus !== null && rawStatus !== '') {
      res.status(400).json({ok: false, error: 'Status must be present, absent, or null to clear.'});
      return;
    }

    const attendance = normalizeDarasaAttendance(stateEnvelope.privateData.darasaAttendance);
    const existing = attendance.records[studentKey];
    const nextWeeks: Record<string, 'present' | 'absent'> = {...(existing?.weeks ?? {})};
    if (rawStatus === 'present' || rawStatus === 'absent') {
      nextWeeks[String(weekNum)] = rawStatus;
    } else {
      delete nextWeeks[String(weekNum)];
    }

    const stamp = new Date().toISOString();
    const regClean = safeText(body?.regNumber, 40).toUpperCase() || existing?.regNumber || studentKey;
    const emailClean = safeText(body?.email, 160).toLowerCase() || existing?.email || '';
    const nameClean = safeText(body?.fullName, 120) || existing?.fullName || 'Student';

    attendance.records[studentKey] = {
      studentKey,
      regNumber: regClean,
      fullName: nameClean,
      email: emailClean,
      weeks: nextWeeks,
      updatedAt: stamp,
    };
    attendance.updatedAt = Date.now();

    stateEnvelope = {
      ...stateEnvelope,
      privateData: {
        ...stateEnvelope.privateData,
        darasaAttendance: attendance,
      },
    };
    saveEnvelope(stateEnvelope);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ok: true, attendance});
  });

  app.post('/api/admin/darasa-attendance/bulk', (req, res) => {
    const body = req.body as {
      auth?: {email?: unknown; passcode?: unknown};
      week?: unknown;
      status?: unknown;
      students?: unknown;
    };
    if (!isAuthorizedAdmin(body?.auth, stateEnvelope.adminConfig)) {
      res.status(403).json({ok: false, error: 'Only the BUMSA Admin can mark Sunday Darasa attendance.'});
      return;
    }

    const weekNum = Number(body?.week);
    if (!Number.isInteger(weekNum) || weekNum < 1 || weekNum > DARASA_TOTAL_WEEKS) {
      res.status(400).json({ok: false, error: 'Week must be between 1 and 12.'});
      return;
    }

    const rawStatus = body?.status;
    if (rawStatus !== 'present' && rawStatus !== 'absent' && rawStatus !== null && rawStatus !== '') {
      res.status(400).json({ok: false, error: 'Status must be present, absent, or null.'});
      return;
    }

    if (!Array.isArray(body?.students) || body.students.length === 0) {
      res.status(400).json({ok: false, error: 'No students supplied for bulk update.'});
      return;
    }

    const attendance = normalizeDarasaAttendance(stateEnvelope.privateData.darasaAttendance);
    const stamp = new Date().toISOString();

    for (const item of body.students.slice(0, 1000)) {
      if (!item || typeof item !== 'object') continue;
      const sr = item as Record<string, unknown>;
      const studentKey = normalizeDarasaStudentKey(sr.regNumber, sr.email);
      if (!studentKey) continue;
      const existing = attendance.records[studentKey];
      const nextWeeks: Record<string, 'present' | 'absent'> = {...(existing?.weeks ?? {})};
      if (rawStatus === 'present' || rawStatus === 'absent') {
        nextWeeks[String(weekNum)] = rawStatus;
      } else {
        delete nextWeeks[String(weekNum)];
      }
      attendance.records[studentKey] = {
        studentKey,
        regNumber: safeText(sr.regNumber, 40).toUpperCase() || existing?.regNumber || studentKey,
        fullName: safeText(sr.fullName, 120) || existing?.fullName || 'Student',
        email: safeText(sr.email, 160).toLowerCase() || existing?.email || '',
        weeks: nextWeeks,
        updatedAt: stamp,
      };
    }

    attendance.updatedAt = Date.now();
    stateEnvelope = {
      ...stateEnvelope,
      privateData: {
        ...stateEnvelope.privateData,
        darasaAttendance: attendance,
      },
    };
    saveEnvelope(stateEnvelope);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ok: true, attendance});
  });

  app.post('/api/admin/darasa-attendance/session', (req, res) => {
    const body = req.body as {
      auth?: {email?: unknown; passcode?: unknown};
      semesterLabel?: unknown;
      week?: unknown;
      date?: unknown;
      topic?: unknown;
    };
    if (!isAuthorizedAdmin(body?.auth, stateEnvelope.adminConfig)) {
      res.status(403).json({ok: false, error: 'Only the BUMSA Admin can update Sunday Darasa settings.'});
      return;
    }

    const attendance = normalizeDarasaAttendance(stateEnvelope.privateData.darasaAttendance);
    if (typeof body?.semesterLabel === 'string' && body.semesterLabel.trim()) {
      attendance.semesterLabel = body.semesterLabel.trim().slice(0, 80);
    }

    if (body?.week !== undefined && body?.week !== null) {
      const weekNum = Number(body.week);
      if (!Number.isInteger(weekNum) || weekNum < 1 || weekNum > DARASA_TOTAL_WEEKS) {
        res.status(400).json({ok: false, error: 'Week must be between 1 and 12.'});
        return;
      }
      attendance.sessions = attendance.sessions.map((s) =>
        s.week === weekNum
          ? {
              week: weekNum,
              date: typeof body.date === 'string' ? body.date.trim().slice(0, 20) : s.date || '',
              topic: typeof body.topic === 'string' ? body.topic.trim().slice(0, 120) : s.topic || '',
            }
          : s
      );
    }

    attendance.updatedAt = Date.now();
    stateEnvelope = {
      ...stateEnvelope,
      privateData: {
        ...stateEnvelope.privateData,
        darasaAttendance: attendance,
      },
    };
    saveEnvelope(stateEnvelope);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ok: true, attendance});
  });

  // Read-only student endpoint: returns ONLY the requested student's own 12-week Darasa ticks/crosses
  app.post('/api/student/darasa-attendance', (req, res) => {
    const body = req.body as {regNumber?: unknown; email?: unknown};
    const regKey = normalizeDarasaStudentKey(body?.regNumber, '');
    const emailClean = safeText(body?.email, 160).toLowerCase();

    if (!regKey && (!emailClean || !emailClean.includes('@'))) {
      res.status(400).json({ok: false, error: 'Registration number or email is required.'});
      return;
    }

    const attendance = normalizeDarasaAttendance(stateEnvelope.privateData.darasaAttendance);
    let record: ServerDarasaStudentRecord | undefined =
      (regKey && attendance.records[regKey]) ||
      (emailClean ? attendance.records[emailClean] : undefined);

    if (!record) {
      const allRecords = Object.values(attendance.records);
      record = allRecords.find(
        (r) =>
          (regKey && normalizeDarasaStudentKey(r.regNumber, '') === regKey) ||
          (emailClean && r.email && r.email.trim().toLowerCase() === emailClean)
      );
    }

    const weeks: Record<string, 'present' | 'absent'> = record?.weeks ? {...record.weeks} : {};
    let presentCount = 0;
    let absentCount = 0;
    for (let w = 1; w <= DARASA_TOTAL_WEEKS; w++) {
      const st = weeks[String(w)];
      if (st === 'present') presentCount++;
      else if (st === 'absent') absentCount++;
    }

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      summary: {
        semesterLabel: attendance.semesterLabel,
        totalWeeks: DARASA_TOTAL_WEEKS,
        sessions: attendance.sessions,
        weeks,
        presentCount,
        absentCount,
        unmarkedCount: Math.max(0, DARASA_TOTAL_WEEKS - presentCount - absentCount),
        updatedAt: attendance.updatedAt,
      },
    });
  });

  if (!IS_PROD) {
    app.get('/dev-sw.js', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.send(`self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((k) => k.startsWith('bumsa-app-assets-') || k.startsWith('workbox-precache-'))
        .map((k) => caches.delete(k))
    );
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    for (const client of clients) {
      client.navigate(client.url).catch(() => {});
    }
  })());
});`);
    });
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('sw.js') || filePath.endsWith('manifest.webmanifest')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BUMSA Nagongera server listening on port ${PORT}`);
    void ensureTodayIbnKathirReminder();
    setInterval(() => {
      void ensureTodayIbnKathirReminder();
    }, 30 * 60 * 1000).unref();
  });
}

void startServer();
