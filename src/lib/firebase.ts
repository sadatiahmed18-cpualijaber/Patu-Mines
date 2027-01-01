import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  AdminNotification,
  DailyAccessLog,
  Member,
  MemberStatus,
  StudentAccount,
} from '../types/bumsa';

const GRAND_ADMIN_EMAIL = 'bategasadati10@gmail.com';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function createFirestoreDb() {
  if (typeof window === 'undefined') {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
  try {
    return initializeFirestore(
      app,
      {
        // Avoids 10s WebChannel buffering timeouts on mobile proxies & preview iframes
        experimentalForceLongPolling: true,
        experimentalLongPollingOptions: { timeoutSeconds: 20 },
        ignoreUndefinedProperties: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreDb();
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const hasValidFirebaseConfig = Boolean(
  firebaseConfig?.projectId &&
    firebaseConfig?.apiKey &&
    firebaseConfig?.firestoreDatabaseId
);

async function testConnection() {
  if (!hasValidFirebaseConfig) {
    console.error('Please check your Firebase configuration.');
    return;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    // Permission denied means the Firestore backend responded and enforced security rules.
    if (msg.includes('permission-denied') || msg.includes('insufficient permissions')) {
      return;
    }
    if (msg.includes('the client is offline') || msg.includes('unavailable')) {
      console.warn(
        'Cloud Firestore could not be reached right now; the app will stay ready offline and reconnect automatically.'
      );
      return;
    }
    if (msg.includes('not found') || msg.includes('invalid-argument')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  void testConnection();
}

// Helpers matching firebase-blueprint.json verbatim
const ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = (raw || '').replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 128);
  if (cleaned.length >= 3 && ID_REGEX.test(cleaned)) return cleaned;
  return `${fallbackPrefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function clampStr(val: string | undefined | null, maxLen: number, fallback = ''): string {
  const s = String(val ?? fallback).trim();
  return s.slice(0, maxLen);
}

function sanitizeSafePhotoUrl(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return undefined;
  if (trimmed.startsWith('https://') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed;
  }
  return undefined;
}

function formatCloudTimestamp(ts: unknown, fallbackLabel: string): string {
  if (ts instanceof Timestamp) {
    try {
      return ts.toDate().toISOString().slice(0, 10);
    } catch {
      return fallbackLabel;
    }
  }
  return fallbackLabel;
}

export function isVerifiedGrandAdminUser(user: User | null): boolean {
  if (!user) return false;
  return (
    user.emailVerified === true &&
    (user.email || '').trim().toLowerCase() === GRAND_ADMIN_EMAIL
  );
}

export function subscribeFirebaseAuth(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, cb);
}

export async function signInGrandAdminWithGoogle(): Promise<{
  ok: boolean;
  email?: string;
  error?: string;
}> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const email = (result.user.email || '').trim().toLowerCase();
    if (!result.user.emailVerified) {
      await signOut(auth);
      return {
        ok: false,
        error: 'Your Google account email is not verified. Please use a verified Google account.',
      };
    }
    if (email !== GRAND_ADMIN_EMAIL) {
      return {
        ok: true,
        email,
        error: `Signed in as ${email}. Only the Grand Admin Google account (${GRAND_ADMIN_EMAIL}) can view student cloud registrations.`,
      };
    }
    return { ok: true, email };
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as {code?: unknown}).code || '')
        : '';
    if (code === 'auth/popup-blocked') {
      return {
        ok: false,
        error:
          'Google sign-in popup was blocked by your browser. Please allow popups for this site or open the app in Chrome/Safari and tap Connect Google Cloud again.',
      };
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return {
        ok: false,
        error: 'Google sign-in window was closed before completing. Tap Connect Google Cloud to try again.',
      };
    }
    const msg = error instanceof Error ? error.message : 'Google sign-in was cancelled or blocked.';
    return { ok: false, error: msg };
  }
}

export async function signOutFirebaseAdmin(): Promise<void> {
  try {
    await signOut(auth);
  } catch {
    // Ignore sign-out errors
  }
}

function buildMemberPayload(member: Member, forcePending: boolean) {
  const id = sanitizeId(member.id, 'mem');
  const email = clampStr((member.email || '').toLowerCase(), 160);
  if (!EMAIL_REGEX.test(email)) {
    throw new Error('Invalid student email address.');
  }
  const safePhoto = sanitizeSafePhotoUrl(member.photoDataUrl);
  const rawName = clampStr(member.fullName, 120, 'Student');
  const rawReg = clampStr((member.regNumber || '').toUpperCase(), 40, 'PENDING');
  const rawPhone = clampStr(member.phone || 'Not provided', 30, 'Not provided');
  const rawFaculty = clampStr(member.faculty || 'Busitema University', 120, 'Busitema University');
  const rawProgram = clampStr(member.program || 'Undergraduate', 120, 'Undergraduate');
  const payload: Record<string, unknown> = {
    id,
    fullName: rawName.length >= 2 ? rawName : 'Student',
    regNumber: rawReg.length >= 3 ? rawReg : 'PENDING',
    email,
    phone: rawPhone.length >= 6 ? rawPhone : 'Not provided',
    gender: member.gender === 'Sister' ? 'Sister' : 'Brother',
    faculty: rawFaculty.length >= 2 ? rawFaculty : 'Busitema University',
    program: rawProgram.length >= 2 ? rawProgram : 'Undergraduate',
    yearOfStudy: clampStr(member.yearOfStudy || 'Year 1', 60, 'Year 1') || 'Year 1',
    residence:
      clampStr(
        member.residence || member.hostel || member.placeOfResidence || 'Nagongera Campus',
        160,
        'Nagongera Campus'
      ) || 'Nagongera Campus',
    committee: clampStr(member.committee || 'General Membership', 100, 'General Membership') || 'General Membership',
    status: forcePending
      ? 'Pending'
      : member.status === 'Active' || member.status === 'Alumni'
        ? member.status
        : 'Pending',
    joinedAt: clampStr(member.joinedAt || new Date().toISOString().slice(0, 10), 30),
    createdAt: serverTimestamp(),
  };

  if (member.yearOfEntry) payload.yearOfEntry = clampStr(member.yearOfEntry, 20);
  if (member.hostel) payload.hostel = clampStr(member.hostel, 120);
  if (member.placeOfResidence) payload.placeOfResidence = clampStr(member.placeOfResidence, 160);
  if (member.nextOfKin) payload.nextOfKin = clampStr(member.nextOfKin, 160);
  if (member.graduationDate) payload.graduationDate = clampStr(member.graduationDate, 20);
  if (member.notes) payload.notes = clampStr(member.notes, 500);
  if (safePhoto) payload.photoUrl = safePhoto;

  return { id, payload };
}

function buildAccountPayload(account: StudentAccount, isVerifiedAdmin: boolean) {
  const id = sanitizeId(account.id, 'acc');
  const email = clampStr((account.email || '').toLowerCase(), 160);
  if (!EMAIL_REGEX.test(email)) {
    throw new Error('Invalid student email address.');
  }
  const safePhoto = sanitizeSafePhotoUrl(account.photoDataUrl);
  const rawName = clampStr(account.fullName, 120, 'Student');
  const rawReg = clampStr((account.regNumber || '').toUpperCase(), 40, 'PENDING');
  const rawPhone = clampStr(account.phone || 'Not provided', 30, 'Not provided');
  const rawFaculty = clampStr(account.faculty || 'Busitema University', 120, 'Busitema University');
  const rawProgram = clampStr(account.program || 'Undergraduate', 120, 'Undergraduate');
  // Firestore rules allow unauthenticated student_accounts creates only with Active or Pending status
  const resolvedStatus =
    account.membershipStatus === 'Alumni' && isVerifiedAdmin
      ? 'Alumni'
      : account.membershipStatus === 'Pending'
        ? 'Pending'
        : 'Active';
  const payload: Record<string, unknown> = {
    id,
    fullName: rawName.length >= 2 ? rawName : 'Student',
    regNumber: rawReg.length >= 3 ? rawReg : 'PENDING',
    email,
    phone: rawPhone.length >= 6 ? rawPhone : 'Not provided',
    role: 'student',
    faculty: rawFaculty.length >= 2 ? rawFaculty : 'Busitema University',
    program: rawProgram.length >= 2 ? rawProgram : 'Undergraduate',
    yearOfStudy: clampStr(account.yearOfStudy || 'Year 1', 60, 'Year 1') || 'Year 1',
    membershipStatus: resolvedStatus,
    joinedAt: clampStr(account.createdAt || new Date().toISOString().slice(0, 10), 30),
    createdAt: serverTimestamp(),
  };

  if (account.gender === 'Sister' || account.gender === 'Brother') payload.gender = account.gender;
  if (account.yearOfEntry) payload.yearOfEntry = clampStr(account.yearOfEntry, 20);
  if (account.hostel) payload.hostel = clampStr(account.hostel, 120);
  if (account.placeOfResidence) payload.placeOfResidence = clampStr(account.placeOfResidence, 160);
  if (account.nextOfKin) payload.nextOfKin = clampStr(account.nextOfKin, 160);
  if (account.graduationDate) payload.graduationDate = clampStr(account.graduationDate, 20);
  if (safePhoto) payload.photoUrl = safePhoto;

  return { id, payload };
}

export async function saveMemberRegistrationToCloud(
  member: Member,
  options?: { allowNonPending?: boolean }
): Promise<{ ok: boolean; error?: string }> {
  const path = 'member_registrations';
  try {
    const canSetStatus =
      Boolean(options?.allowNonPending) && isVerifiedGrandAdminUser(auth.currentUser);
    const { id, payload } = buildMemberPayload(member, !canSetStatus);
    await setDoc(doc(db, path, id), payload);
    return { ok: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('saveMemberRegistrationToCloud failed:', msg);
    return { ok: false, error: msg };
  }
}

export async function saveStudentAccountToCloud(
  account: StudentAccount
): Promise<{ ok: boolean; error?: string }> {
  const path = 'student_accounts';
  try {
    const isVerifiedAdmin = isVerifiedGrandAdminUser(auth.currentUser);
    const { id, payload } = buildAccountPayload(account, isVerifiedAdmin);
    await setDoc(doc(db, path, id), payload);
    return { ok: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('saveStudentAccountToCloud failed:', msg);
    return { ok: false, error: msg };
  }
}

export async function saveAdminNotificationToCloud(
  notif: AdminNotification
): Promise<{ ok: boolean; error?: string }> {
  const path = 'admin_notifications';
  try {
    const id = sanitizeId(notif.id, 'notif');
    const email = clampStr((notif.email || '').toLowerCase(), 160);
    if (!EMAIL_REGEX.test(email)) return { ok: false, error: 'Invalid email.' };
    const rawName = clampStr(notif.studentName, 120, 'Student');
    const rawReg = clampStr((notif.regNumber || '').toUpperCase(), 40, 'PENDING');
    const payload = {
      id,
      type: notif.type === 'account_created' ? 'account_created' : 'member_registration',
      studentName: rawName.length >= 2 ? rawName : 'Student',
      regNumber: rawReg.length >= 3 ? rawReg : 'PENDING',
      email,
      program: clampStr(notif.program || 'BUMSA Student', 160, 'BUMSA Student') || 'BUMSA Student',
      createdAtLabel: clampStr(notif.createdAt || new Date().toISOString().slice(0, 16), 40),
      read: false,
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, path, id), payload);
    return { ok: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('saveAdminNotificationToCloud failed:', msg);
    return { ok: false, error: msg };
  }
}

export async function updateCloudMemberStatus(
  memberId: string,
  status: MemberStatus
): Promise<void> {
  if (!isVerifiedGrandAdminUser(auth.currentUser)) return;
  const cleanId = sanitizeId(memberId, 'mem');
  const path = `member_registrations/${cleanId}`;
  try {
    const memberRef = doc(db, 'member_registrations', cleanId);
    const snap = await getDoc(memberRef);
    if (!snap.exists()) {
      return;
    }
    await updateDoc(memberRef, {
      status,
      ...(status === 'Alumni' ? { yearOfStudy: 'Alumni (Graduated)' } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes('not-found') || msg.toLowerCase().includes('no document')) {
      return;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudMember(memberId: string): Promise<void> {
  if (!isVerifiedGrandAdminUser(auth.currentUser)) return;
  const path = `member_registrations/${memberId}`;
  try {
    await deleteDoc(doc(db, 'member_registrations', sanitizeId(memberId, 'mem')));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteCloudAccount(accountId: string): Promise<void> {
  if (!isVerifiedGrandAdminUser(auth.currentUser)) return;
  const path = `student_accounts/${accountId}`;
  try {
    await deleteDoc(doc(db, 'student_accounts', sanitizeId(accountId, 'acc')));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function markCloudNotifRead(notifId: string): Promise<void> {
  if (!isVerifiedGrandAdminUser(auth.currentUser)) return;
  const cleanId = sanitizeId(notifId, 'notif');
  const path = `admin_notifications/${cleanId}`;
  try {
    const notifRef = doc(db, 'admin_notifications', cleanId);
    const snap = await getDoc(notifRef);
    if (!snap.exists()) {
      return;
    }
    await updateDoc(notifRef, {
      read: true,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes('not-found') || msg.toLowerCase().includes('no document')) {
      return;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordDailyAccessToCloud(
  log: DailyAccessLog
): Promise<{ ok: boolean }> {
  const path = 'daily_access_logs';
  try {
    const id = sanitizeId(log.id, 'gst');
    const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(log.dateKey)
      ? log.dateKey
      : new Date().toISOString().slice(0, 10);
    const visitorKey = sanitizeId(log.visitorKey, 'dev').slice(0, 80);
    const canClaimAdmin =
      log.visitorType === 'admin' && isVerifiedGrandAdminUser(auth.currentUser);
    const visitorType: 'student' | 'admin' | 'guest' = canClaimAdmin
      ? 'admin'
      : log.visitorType === 'guest'
        ? 'guest'
        : 'student';

    const payload: Record<string, unknown> = {
      id,
      dateKey,
      visitorType,
      visitorKey,
      fullName: clampStr(log.fullName, 120, 'Guest Visitor'),
      deviceSummary: clampStr(log.deviceSummary, 120, 'Web · Browser'),
      appMode: log.appMode === 'installed' ? 'installed' : 'browser',
      accessedAtLabel: clampStr(log.accessedAtLabel, 40, dateKey),
      createdAt: serverTimestamp(),
    };

    if (payload.fullName && String(payload.fullName).length < 2) {
      payload.fullName = 'Guest Visitor';
    }
    if (log.email && EMAIL_REGEX.test(log.email.trim().toLowerCase())) {
      payload.email = clampStr(log.email.trim().toLowerCase(), 160);
    }
    if (log.regNumber) payload.regNumber = clampStr(log.regNumber, 40);
    if (log.program) payload.program = clampStr(log.program, 120);
    if (log.gender === 'Brother' || log.gender === 'Sister') payload.gender = log.gender;

    await setDoc(doc(db, path, id), payload);
    return { ok: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    // Deterministic daily IDs may already exist on repeat visits (update is forbidden),
    // and offline/transient drops should not interrupt app startup.
    if (
      msg.includes('permission-denied') ||
      msg.includes('already exists') ||
      msg.includes('client is offline') ||
      msg.includes('unavailable')
    ) {
      return { ok: false };
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCloudAccessLog(logId: string): Promise<void> {
  if (!isVerifiedGrandAdminUser(auth.currentUser)) return;
  const path = `daily_access_logs/${logId}`;
  try {
    await deleteDoc(doc(db, 'daily_access_logs', sanitizeId(logId, 'gst')));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeCloudRegistrationsForAdmin(callbacks: {
  onMembers: (members: Member[]) => void;
  onAccounts: (accounts: StudentAccount[]) => void;
  onNotifications: (notifications: AdminNotification[]) => void;
  onAccessLogs?: (logs: DailyAccessLog[]) => void;
  onError?: (err: Error) => void;
}): () => void {
  if (!isVerifiedGrandAdminUser(auth.currentUser)) {
    return () => {};
  }

  const membersQuery = query(
    collection(db, 'member_registrations'),
    orderBy('createdAt', 'desc'),
    limit(500)
  );
  const accountsQuery = query(
    collection(db, 'student_accounts'),
    orderBy('createdAt', 'desc'),
    limit(500)
  );
  const notifsQuery = query(
    collection(db, 'admin_notifications'),
    orderBy('createdAt', 'desc'),
    limit(500)
  );

  const unsubMembers = onSnapshot(
    membersQuery,
    (snapshot) => {
      const list: Member[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          fullName: String(data.fullName || 'Student'),
          regNumber: String(data.regNumber || ''),
          email: String(data.email || ''),
          phone: String(data.phone || ''),
          gender: data.gender === 'Sister' ? 'Sister' : 'Brother',
          faculty: String(data.faculty || ''),
          program: String(data.program || ''),
          yearOfStudy: String(data.yearOfStudy || ''),
          yearOfEntry: typeof data.yearOfEntry === 'string' ? data.yearOfEntry : undefined,
          residence: String(data.residence || 'Nagongera Campus'),
          hostel: typeof data.hostel === 'string' ? data.hostel : undefined,
          placeOfResidence:
            typeof data.placeOfResidence === 'string' ? data.placeOfResidence : undefined,
          nextOfKin: typeof data.nextOfKin === 'string' ? data.nextOfKin : undefined,
          committee: String(data.committee || 'General Membership'),
          graduationDate:
            typeof data.graduationDate === 'string' ? data.graduationDate : undefined,
          status:
            data.status === 'Active' || data.status === 'Alumni' ? data.status : 'Pending',
          joinedAt: formatCloudTimestamp(
            data.createdAt,
            String(data.joinedAt || new Date().toISOString().slice(0, 10))
          ),
          photoDataUrl: typeof data.photoUrl === 'string' ? data.photoUrl : undefined,
          notes: typeof data.notes === 'string' ? data.notes : undefined,
        };
      });
      callbacks.onMembers(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'member_registrations');
      } catch (wrapped) {
        callbacks.onError?.(wrapped as Error);
      }
    }
  );

  const unsubAccounts = onSnapshot(
    accountsQuery,
    (snapshot) => {
      const list: StudentAccount[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          fullName: String(data.fullName || 'Student'),
          regNumber: String(data.regNumber || ''),
          email: String(data.email || ''),
          password: '',
          role: 'student',
          isPrimaryAdmin: false,
          photoDataUrl: typeof data.photoUrl === 'string' ? data.photoUrl : undefined,
          faculty: String(data.faculty || ''),
          program: String(data.program || ''),
          gender: data.gender === 'Sister' ? 'Sister' : 'Brother',
          yearOfStudy: String(data.yearOfStudy || ''),
          yearOfEntry: typeof data.yearOfEntry === 'string' ? data.yearOfEntry : undefined,
          hostel: typeof data.hostel === 'string' ? data.hostel : undefined,
          placeOfResidence:
            typeof data.placeOfResidence === 'string' ? data.placeOfResidence : undefined,
          nextOfKin: typeof data.nextOfKin === 'string' ? data.nextOfKin : undefined,
          graduationDate:
            typeof data.graduationDate === 'string' ? data.graduationDate : undefined,
          membershipStatus:
            data.membershipStatus === 'Alumni'
              ? 'Alumni'
              : data.membershipStatus === 'Pending'
                ? 'Pending'
                : 'Active',
          profileEditCount: 0,
          phone: String(data.phone || ''),
          savedSurahs: [1],
          savedReminders: [],
          revisedSurahs: {},
          createdAt: formatCloudTimestamp(
            data.createdAt,
            String(data.joinedAt || new Date().toISOString().slice(0, 10))
          ),
        };
      });
      callbacks.onAccounts(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'student_accounts');
      } catch (wrapped) {
        callbacks.onError?.(wrapped as Error);
      }
    }
  );

  const unsubNotifs = onSnapshot(
    notifsQuery,
    (snapshot) => {
      const list: AdminNotification[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          type:
            data.type === 'account_created' ? 'account_created' : 'member_registration',
          studentName: String(data.studentName || 'Student'),
          regNumber: String(data.regNumber || ''),
          email: String(data.email || ''),
          program: String(data.program || ''),
          createdAt: String(
            data.createdAtLabel ||
              formatCloudTimestamp(data.createdAt, new Date().toISOString().slice(0, 16))
          ),
          read: Boolean(data.read),
        };
      });
      callbacks.onNotifications(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'admin_notifications');
      } catch (wrapped) {
        callbacks.onError?.(wrapped as Error);
      }
    }
  );

  let unsubAccessLogs: (() => void) | null = null;
  if (callbacks.onAccessLogs) {
    const accessLogsQuery = query(
      collection(db, 'daily_access_logs'),
      orderBy('createdAt', 'desc'),
      limit(300)
    );
    unsubAccessLogs = onSnapshot(
      accessLogsQuery,
      (snapshot) => {
        const list: DailyAccessLog[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdMs =
            data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
          return {
            id: String(data.id || d.id),
            dateKey: String(data.dateKey || new Date(createdMs).toISOString().slice(0, 10)),
            visitorType:
              data.visitorType === 'admin'
                ? 'admin'
                : data.visitorType === 'student'
                  ? 'student'
                  : 'guest',
            visitorKey: String(data.visitorKey || ''),
            fullName: String(data.fullName || 'Guest Visitor'),
            email: typeof data.email === 'string' ? data.email : undefined,
            regNumber: typeof data.regNumber === 'string' ? data.regNumber : undefined,
            program: typeof data.program === 'string' ? data.program : undefined,
            gender:
              data.gender === 'Sister' || data.gender === 'Brother' ? data.gender : undefined,
            deviceSummary: String(data.deviceSummary || 'Web · Browser'),
            appMode: data.appMode === 'installed' ? 'installed' : 'browser',
            accessedAtLabel: String(
              data.accessedAtLabel ||
                formatCloudTimestamp(data.createdAt, new Date(createdMs).toISOString().slice(0, 16))
            ),
            createdAtMs: createdMs,
          };
        });
        callbacks.onAccessLogs?.(list);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'daily_access_logs');
        } catch (wrapped) {
          callbacks.onError?.(wrapped as Error);
        }
      }
    );
  }

  return () => {
    unsubMembers();
    unsubAccounts();
    unsubNotifs();
    if (unsubAccessLogs) unsubAccessLogs();
  };
}

export async function fetchCloudRegistrationsOnce(): Promise<{
  ok: boolean;
  members: Member[];
  accounts: StudentAccount[];
  notifications: AdminNotification[];
  error?: string;
}> {
  if (!isVerifiedGrandAdminUser(auth.currentUser)) {
    return {
      ok: false,
      members: [],
      accounts: [],
      notifications: [],
      error: 'Connect Google Cloud as Grand Admin first.',
    };
  }
  try {
    const [memSnap, accSnap, notifSnap] = await Promise.all([
      getDocs(query(collection(db, 'member_registrations'), orderBy('createdAt', 'desc'), limit(500))),
      getDocs(query(collection(db, 'student_accounts'), orderBy('createdAt', 'desc'), limit(500))),
      getDocs(query(collection(db, 'admin_notifications'), orderBy('createdAt', 'desc'), limit(500))),
    ]);

    const members: Member[] = memSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        fullName: String(data.fullName || 'Student'),
        regNumber: String(data.regNumber || ''),
        email: String(data.email || ''),
        phone: String(data.phone || ''),
        gender: data.gender === 'Sister' ? 'Sister' : 'Brother',
        faculty: String(data.faculty || ''),
        program: String(data.program || ''),
        yearOfStudy: String(data.yearOfStudy || ''),
        yearOfEntry: typeof data.yearOfEntry === 'string' ? data.yearOfEntry : undefined,
        residence: String(data.residence || 'Nagongera Campus'),
        hostel: typeof data.hostel === 'string' ? data.hostel : undefined,
        placeOfResidence:
          typeof data.placeOfResidence === 'string' ? data.placeOfResidence : undefined,
        nextOfKin: typeof data.nextOfKin === 'string' ? data.nextOfKin : undefined,
        committee: String(data.committee || 'General Membership'),
        graduationDate:
          typeof data.graduationDate === 'string' ? data.graduationDate : undefined,
        status:
          data.status === 'Active' || data.status === 'Alumni' ? data.status : 'Pending',
        joinedAt: formatCloudTimestamp(
          data.createdAt,
          String(data.joinedAt || new Date().toISOString().slice(0, 10))
        ),
        photoDataUrl: typeof data.photoUrl === 'string' ? data.photoUrl : undefined,
        notes: typeof data.notes === 'string' ? data.notes : undefined,
      };
    });

    const accounts: StudentAccount[] = accSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        fullName: String(data.fullName || 'Student'),
        regNumber: String(data.regNumber || ''),
        email: String(data.email || ''),
        password: '',
        role: 'student',
        isPrimaryAdmin: false,
        photoDataUrl: typeof data.photoUrl === 'string' ? data.photoUrl : undefined,
        faculty: String(data.faculty || ''),
        program: String(data.program || ''),
        gender: data.gender === 'Sister' ? 'Sister' : 'Brother',
        yearOfStudy: String(data.yearOfStudy || ''),
        yearOfEntry: typeof data.yearOfEntry === 'string' ? data.yearOfEntry : undefined,
        hostel: typeof data.hostel === 'string' ? data.hostel : undefined,
        placeOfResidence:
          typeof data.placeOfResidence === 'string' ? data.placeOfResidence : undefined,
        nextOfKin: typeof data.nextOfKin === 'string' ? data.nextOfKin : undefined,
        graduationDate:
          typeof data.graduationDate === 'string' ? data.graduationDate : undefined,
        membershipStatus:
          data.membershipStatus === 'Alumni'
            ? 'Alumni'
            : data.membershipStatus === 'Pending'
              ? 'Pending'
              : 'Active',
        profileEditCount: 0,
        phone: String(data.phone || ''),
        savedSurahs: [1],
        savedReminders: [],
        revisedSurahs: {},
        createdAt: formatCloudTimestamp(
          data.createdAt,
          String(data.joinedAt || new Date().toISOString().slice(0, 10))
        ),
      };
    });

    const notifications: AdminNotification[] = notifSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        type: data.type === 'account_created' ? 'account_created' : 'member_registration',
        studentName: String(data.studentName || 'Student'),
        regNumber: String(data.regNumber || ''),
        email: String(data.email || ''),
        program: String(data.program || ''),
        createdAt: String(
          data.createdAtLabel ||
            formatCloudTimestamp(data.createdAt, new Date().toISOString().slice(0, 16))
        ),
        read: Boolean(data.read),
      };
    });

    return { ok: true, members, accounts, notifications };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return { ok: false, members: [], accounts: [], notifications: [], error: msg };
  }
}
