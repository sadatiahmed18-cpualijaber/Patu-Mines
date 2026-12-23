import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';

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
}

interface ServerAdminConfig {
  primaryAdminEmail: string;
  adminPasscode: string;
  delegatedAdmins: Array<{email: string; passcode: string}>;
}

interface PersistedEnvelope {
  publicState: ServerPublicState;
  adminConfig: ServerAdminConfig;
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
    },
    adminConfig: {
      primaryAdminEmail: process.env.BUMSA_ADMIN_EMAIL || 'bategasadati10@gmail.com',
      adminPasscode: process.env.BUMSA_ADMIN_PASSCODE || '20071',
      delegatedAdmins: [],
    },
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

    return updated;
  });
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
    if (!digits || digits === '256756390118' || digits === '0756390118') {
      changed = true;
      updated = {...updated, adminPhone: '256754334215'};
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

  app.get('/api/public-state', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.json(stateEnvelope.publicState);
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
      reminders: Array.isArray(incoming.reminders)
        ? incoming.reminders.slice(0, 500)
        : prev.reminders,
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
  });
}

void startServer();
