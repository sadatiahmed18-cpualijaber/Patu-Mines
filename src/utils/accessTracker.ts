import type {DailyAccessLog, StudentAccount} from '../types/bumsa';

const VISITOR_ID_KEY = 'bumsa_visitor_id_v1';
const LOGGED_KEYS_STORAGE = 'bumsa_daily_access_logged_v1';
const INSTALLED_STORAGE_KEY = 'bumsa_pwa_installed_v1';

export function getKampalaDateInfo(now: Date = new Date()): {
  dateKey: string;
  label: string;
} {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Kampala',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const get = (type: string) => parts.find((p) => p.type === type)?.value || '00';
    const yyyy = get('year');
    const mm = get('month');
    const dd = get('day');
    const hh = get('hour') === '24' ? '00' : get('hour');
    const min = get('minute');
    const dateKey = `${yyyy}-${mm}-${dd}`;
    return {
      dateKey,
      label: `${dateKey} ${hh}:${min} EAT`,
    };
  } catch {
    const iso = now.toISOString();
    const dateKey = iso.slice(0, 10);
    return {
      dateKey,
      label: `${dateKey} ${iso.slice(11, 16)} UTC`,
    };
  }
}

function getOrCreateVisitorDeviceId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_ID_KEY);
    if (existing && /^[a-zA-Z0-9_\-]{6,40}$/.test(existing)) {
      return existing;
    }
    const created = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(VISITOR_ID_KEY, created);
    return created;
  } catch {
    return `dev_${Math.random().toString(36).slice(2, 12)}`;
  }
}

function simpleStableHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function detectDeviceAndMode(): {
  deviceSummary: string;
  appMode: 'installed' | 'browser';
} {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  let os = 'Web';
  if (/android/i.test(ua)) os = 'Android';
  else if (/iphone/i.test(ua)) os = 'iPhone';
  else if (/ipad/i.test(ua)) os = 'iPad';
  else if (/windows/i.test(ua)) os = 'Windows';
  else if (/macintosh|mac os x/i.test(ua)) os = 'Mac';
  else if (/linux/i.test(ua)) os = 'Linux';

  const isMobile = /iphone|android.*mobile|mobile/i.test(ua);
  const isTablet = /ipad|tablet|android(?!.*mobile)/i.test(ua);
  const form = isTablet ? 'Tablet' : isMobile ? 'Mobile' : 'Desktop';

  let installed = false;
  if (typeof window !== 'undefined') {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as {standalone?: boolean}).standalone === true;
    let persisted = false;
    try {
      persisted = localStorage.getItem(INSTALLED_STORAGE_KEY) === '1';
    } catch {
      persisted = false;
    }
    installed = standalone || persisted;
  }

  const appMode: 'installed' | 'browser' = installed ? 'installed' : 'browser';
  const modeLabel = installed ? 'Installed App' : 'Browser';
  return {
    deviceSummary: `${os} · ${form} · ${modeLabel}`.slice(0, 120),
    appMode,
  };
}

function readLoggedIdsForToday(dateKey: string): string[] {
  try {
    const raw = localStorage.getItem(LOGGED_KEYS_STORAGE);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as {dateKey?: string; ids?: unknown};
    if (parsed.dateKey !== dateKey || !Array.isArray(parsed.ids)) return [];
    return parsed.ids.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

function markIdLoggedForToday(dateKey: string, id: string): void {
  try {
    const existing = readLoggedIdsForToday(dateKey);
    if (existing.includes(id)) return;
    const next = [id, ...existing].slice(0, 20);
    localStorage.setItem(LOGGED_KEYS_STORAGE, JSON.stringify({dateKey, ids: next}));
  } catch {
    // Ignore storage errors
  }
}

export function buildDailyAccessLog(
  currentUser: StudentAccount | null,
  primaryAdminEmail: string
): {log: DailyAccessLog; alreadyLoggedToday: boolean} {
  const {dateKey, label} = getKampalaDateInfo();
  const {deviceSummary, appMode} = detectDeviceAndMode();

  let visitorType: 'student' | 'admin' | 'guest' = 'guest';
  let visitorKey = getOrCreateVisitorDeviceId();
  let fullName = 'Guest Visitor';
  let email: string | undefined;
  let regNumber: string | undefined;
  let program: string | undefined;
  let gender: 'Brother' | 'Sister' | undefined;

  if (currentUser && currentUser.email) {
    const emailLower = currentUser.email.trim().toLowerCase();
    const isPrimary =
      Boolean(currentUser.isPrimaryAdmin) ||
      emailLower === primaryAdminEmail.trim().toLowerCase();
    visitorType = isPrimary ? 'admin' : 'student';
    visitorKey = `${isPrimary ? 'adm' : 'stu'}_${simpleStableHash(emailLower)}`;
    fullName = (currentUser.fullName || 'Student').trim().slice(0, 120);
    email = emailLower.slice(0, 160);
    regNumber = currentUser.regNumber ? currentUser.regNumber.trim().slice(0, 40) : undefined;
    program = currentUser.program ? currentUser.program.trim().slice(0, 120) : undefined;
    if (currentUser.gender === 'Brother' || currentUser.gender === 'Sister') {
      gender = currentUser.gender;
    }
  }

  const prefix = visitorType === 'admin' ? 'adm' : visitorType === 'student' ? 'stu' : 'gst';
  const id = `${prefix}_${dateKey}_${visitorKey}`.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 128);
  const alreadyLoggedToday = readLoggedIdsForToday(dateKey).includes(id);

  const log: DailyAccessLog = {
    id,
    dateKey,
    visitorType,
    visitorKey: visitorKey.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 80),
    fullName: fullName.length >= 2 ? fullName : 'Guest Visitor',
    ...(email ? {email} : {}),
    ...(regNumber ? {regNumber} : {}),
    ...(program ? {program} : {}),
    ...(gender ? {gender} : {}),
    deviceSummary,
    appMode,
    accessedAtLabel: label,
    createdAtMs: Date.now(),
  };

  return {log, alreadyLoggedToday};
}

export function rememberAccessLogSent(dateKey: string, id: string): void {
  markIdLoggedForToday(dateKey, id);
}
