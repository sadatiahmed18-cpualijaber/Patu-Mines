import fs from 'node:fs';
import path from 'node:path';
import express from 'express';

const PORT = Number(process.env.PORT) || 3000;
const HAS_DIST_BUILD = fs.existsSync(path.resolve(process.cwd(), 'dist', 'index.html'));
const IS_PROD =
  process.env.NODE_ENV === 'production' ||
  (process.env.NODE_ENV !== 'development' && HAS_DIST_BUILD);

const DATA_DIR = path.resolve(process.cwd(), '.bumsa-data');
const PRIMARY_STATE_FILE = path.join(DATA_DIR, 'shared-state.json');
const FALLBACK_STATE_FILE = '/tmp/bumsa-shared-state.json';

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
      version: 10,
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
      primaryAdminEmail: process.env.BUMSA_ADMIN_EMAIL || 'sadatiahmed18@gmail.com',
      adminPasscode: process.env.BUMSA_ADMIN_PASSCODE || '42007',
      delegatedAdmins: [],
    },
  };
}

function resolveReadableStateFile(): string | null {
  if (fs.existsSync(PRIMARY_STATE_FILE)) return PRIMARY_STATE_FILE;
  if (fs.existsSync(FALLBACK_STATE_FILE)) return FALLBACK_STATE_FILE;
  return null;
}

function loadEnvelope(): PersistedEnvelope {
  const existingFile = resolveReadableStateFile();
  if (existingFile) {
    try {
      const raw = fs.readFileSync(existingFile, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedEnvelope>;
      if (parsed?.publicState && parsed?.adminConfig) {
        return parsed as PersistedEnvelope;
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

  if (
    email === config.primaryAdminEmail.trim().toLowerCase() &&
    passcode === config.adminPasscode
  ) {
    return true;
  }

  return config.delegatedAdmins.some(
    (d) => d.email.trim().toLowerCase() === email && d.passcode === passcode
  );
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({limit: '16mb'}));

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
    const nextPublicState: ServerPublicState = {
      initialized: true,
      version: typeof incoming.version === 'number' ? incoming.version : prev.version,
      updatedAt: nextUpdatedAt,
      currentLeadershipTerm:
        typeof incoming.currentLeadershipTerm === 'string' &&
        incoming.currentLeadershipTerm.trim()
          ? incoming.currentLeadershipTerm.trim().slice(0, 60)
          : prev.currentLeadershipTerm,
      leaders: Array.isArray(incoming.leaders) ? incoming.leaders.slice(0, 500) : prev.leaders,
      events: Array.isArray(incoming.events) ? incoming.events.slice(0, 500) : prev.events,
      announcements: Array.isArray(incoming.announcements)
        ? incoming.announcements.slice(0, 500)
        : prev.announcements,
      reminders: Array.isArray(incoming.reminders)
        ? incoming.reminders.slice(0, 500)
        : prev.reminders,
      liveFeed: Array.isArray(incoming.liveFeed) ? incoming.liveFeed.slice(0, 500) : prev.liveFeed,
      whatsappGroups: Array.isArray(incoming.whatsappGroups)
        ? incoming.whatsappGroups.slice(0, 100)
        : prev.whatsappGroups,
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
    const nextDelegates = Array.isArray(body.delegatedAdmins)
      ? body.delegatedAdmins
          .filter(
            (d): d is {email: string; passcode: string} =>
              typeof d?.email === 'string' &&
              d.email.includes('@') &&
              typeof d?.passcode === 'string' &&
              /^\d{5}$/.test(d.passcode.trim())
          )
          .map((d) => ({email: d.email.trim().toLowerCase(), passcode: d.passcode.trim()}))
      : stateEnvelope.adminConfig.delegatedAdmins;

    stateEnvelope = {
      ...stateEnvelope,
      adminConfig: {
        primaryAdminEmail: nextEmail,
        adminPasscode: nextPasscode,
        delegatedAdmins: nextDelegates,
      },
    };
    saveEnvelope(stateEnvelope);
    res.json({ok: true});
  });

  if (!IS_PROD) {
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
