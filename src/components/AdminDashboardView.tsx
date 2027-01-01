import React, {useEffect, useRef, useState} from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Award,
  Bell,
  Camera,
  Check,
  Cloud,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  KeyRound,
  Link2,
  Lock,
  Mail,
  MessageCircle,
  Pin,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import {
  BUMSA_CONSTITUTION_PDF,
  BUMSA_LOGO_IMAGE,
  HERO_MOSQUE_IMAGE,
  QURAN_BANNER_IMAGE,
} from '../data/seedData';
import {BumsaDatabaseState, estimateGraduationDate} from '../store/useBumsaStore';
import {AdminDarasaAttendanceTab} from './AdminDarasaAttendanceTab';
import {
  AdminSessionInfo,
  Announcement,
  AnnouncementCategory,
  BumsaEvent,
  CampusBrandingConfig,
  DailyAccessLog,
  DailyReminder,
  DelegatedAdminRecord,
  EventCategory,
  LeaderCredentialDoc,
  LeaderProfile,
  LiveFeedCategory,
  LiveFeedItem,
  Member,
  MemberGender,
  MemberStatus,
  ProjectProduct,
  ProjectProductCategory,
  ReminderCategory,
  StudentAccount,
  WhatsappGroup,
  WhatsappGroupAudience,
} from '../types/bumsa';
import {readAndResizeImageFile} from '../utils/imageResize';
import {getFeedPhotos} from '../utils/mediaHelpers';
import {
  buildWhatsappShareHref,
  formatAnnouncementForWhatsapp,
  formatLinkUpdatedDate,
  getSafeWhatsappInviteUrl,
  validateWhatsappInviteUrl,
} from '../utils/whatsappHelpers';
import {
  getCurrentTermLeaders,
  resolveAnnouncementLeaders,
} from '../utils/leadershipHelpers';
import {getKampalaDateInfo} from '../utils/accessTracker';

interface AdminDashboardViewProps {
  db: BumsaDatabaseState;
  currentUser: StudentAccount | null;
  adminSession: AdminSessionInfo | null;
  adminAuth?: {email: string; passcode: string} | null;
  isAdminAuthenticated: boolean;
  onAdminSignIn: (email: string, passcode: string) => {ok: boolean; error?: string};
  onUpdatePrimaryAdminCredentials: (input: {
    email: string;
    newPasscode?: string;
  }) => {ok: boolean; error?: string};
  onPromoteStudentToAdmin: (input: {
    fullName: string;
    email: string;
    regNumber?: string;
    memberId?: string;
    accountId?: string;
    leaderId?: string;
    leaderTitle?: string;
    customPasscode?: string;
  }) => {ok: boolean; error?: string; record?: DelegatedAdminRecord};
  onRegenerateDelegatedPasscode: (
    delegatedId: string,
    customPasscode?: string
  ) => {ok: boolean; error?: string; passcode?: string};
  onRevokeDelegatedAdmin: (delegatedId: string) => void;
  onLockAdmin: () => void;
  onMarkNotifRead: (id: string) => void;
  onMarkAllNotifsRead: () => void;
  onUpdateMemberStatus: (id: string, status: MemberStatus) => void;
  onRegisterMember?: (
    input: Omit<Member, 'id' | 'joinedAt' | 'status'> & {status?: MemberStatus}
  ) => {ok: boolean; error?: string; member?: Member};
  onAdminUpdateMember: (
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
  ) => {ok: boolean; error?: string};
  onAdminUpdateAccount: (
    accountId: string,
    patch: {
      fullName: string;
      regNumber: string;
      email: string;
      phone: string;
      faculty: string;
      program: string;
      gender?: 'Brother' | 'Sister';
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
  ) => {ok: boolean; error?: string};
  onDeleteMember: (id: string) => void;
  onDeleteStudentAccount: (id: string) => {ok: boolean; error?: string};
  onDeleteAllStudentRecords?: () => {ok: boolean; deletedCount: number};
  onAddEvent: (payload: Omit<BumsaEvent, 'id' | 'rsvps'>) => void;
  onDeleteEvent: (id: string) => void;
  onToggleVerifyDonation: (id: string) => void;
  onDeleteDonation: (id: string) => void;
  onAddLiveFeed: (payload: Omit<LiveFeedItem, 'id' | 'postedAt' | 'postedBy'>) => void;
  onUpdateLiveFeed: (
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
  ) => void;
  onUploadLiveFeedVideo: (file: File) => Promise<{ok: boolean; url?: string; error?: string}>;
  onToggleLiveFeed: (id: string) => void;
  onDeleteLiveFeed: (id: string) => void;
  onUpdateWhatsappGroup: (id: string, patch: Partial<Omit<WhatsappGroup, 'id'>>) => void;
  onAddWhatsappGroup: (payload: Omit<WhatsappGroup, 'id'>) => void;
  onDeleteWhatsappGroup: (id: string) => void;
  onAddAnnouncement: (payload: Omit<Announcement, 'id' | 'publishedAt'>) => void;
  onTogglePinAnnouncement: (id: string) => void;
  onDeleteAnnouncement: (id: string) => void;
  onAddReminder: (payload: Omit<DailyReminder, 'id' | 'date'>) => void;
  onDeleteReminder: (id: string) => void;
  onAddLeader: (
    payload: Omit<LeaderProfile, 'id' | 'rankOrder'> & {rankOrder?: number}
  ) => void;
  onUpdateLeader: (id: string, patch: Partial<Omit<LeaderProfile, 'id'>>) => void;
  onMoveLeaderRank: (id: string, dir: 'up' | 'down') => void;
  onDeleteLeader: (id: string) => void;
  onDeleteAllLeaders?: () => void;
  onSetActiveLeadershipTerm?: (newTerm: string) => {ok: boolean; error?: string};
  onUpdateBranding: (patch: Partial<CampusBrandingConfig>) => void;
  onExportJson: () => void;
  onExportMembersCsv: () => void;
  onExportDonationsCsv: () => void;
  onImportJson: (raw: string) => {ok: boolean; error?: string};
  onResetDemo: () => void;
  onSyncMembers?: () => Promise<{ok: boolean; message: string; addedMembers: number}>;
  cloudSyncState?: {
    status: 'connected' | 'needs_signin' | 'wrong_account' | 'offline';
    email: string | null;
    busy: boolean;
    error: string;
    lastSyncLabel: string;
    counts: {members: number; accounts: number; notifications: number; accessLogs?: number};
  };
  onConnectCloudSync?: () => Promise<{ok: boolean; email?: string; error?: string}>;
  onDisconnectCloudSync?: () => Promise<void>;
  onPushLocalToCloud?: () => Promise<{ok: boolean; message: string}>;
  dailyAccessLogs?: DailyAccessLog[];
  onDeleteAccessLog?: (logId: string) => void;
  onAddProjectProduct?: (payload: Omit<ProjectProduct, 'id' | 'postedAt'>) => void;
  onToggleProjectProductStock?: (productId: string) => void;
  onDeleteProjectProduct?: (productId: string) => void;
  onForceSync?: () => Promise<{ok: boolean; updated?: boolean; message?: string}>;
  onNavigateHome?: () => void;
  onNavigateAccount?: () => void;
}

type AdminTab =
  | 'overview'
  | 'alerts'
  | 'members'
  | 'dailyaccess'
  | 'events'
  | 'darasa'
  | 'donations'
  | 'livefeed'
  | 'communications'
  | 'projects'
  | 'leadership'
  | 'branding';

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  db,
  currentUser,
  adminSession,
  adminAuth,
  isAdminAuthenticated,
  onAdminSignIn,
  onUpdatePrimaryAdminCredentials,
  onPromoteStudentToAdmin,
  onRegenerateDelegatedPasscode,
  onRevokeDelegatedAdmin,
  onLockAdmin,
  onMarkNotifRead,
  onMarkAllNotifsRead,
  onUpdateMemberStatus,
  onRegisterMember,
  onAdminUpdateMember,
  onAdminUpdateAccount,
  onDeleteMember,
  onDeleteStudentAccount,
  onDeleteAllStudentRecords,
  onAddEvent,
  onDeleteEvent,
  onToggleVerifyDonation,
  onDeleteDonation,
  onAddLiveFeed,
  onUpdateLiveFeed,
  onUploadLiveFeedVideo,
  onToggleLiveFeed,
  onDeleteLiveFeed,
  onUpdateWhatsappGroup,
  onAddWhatsappGroup,
  onDeleteWhatsappGroup,
  onAddAnnouncement,
  onTogglePinAnnouncement,
  onDeleteAnnouncement,
  onAddReminder,
  onDeleteReminder,
  onAddLeader,
  onUpdateLeader,
  onMoveLeaderRank,
  onDeleteLeader,
  onDeleteAllLeaders,
  onSetActiveLeadershipTerm,
  onUpdateBranding,
  onExportJson,
  onExportMembersCsv,
  onExportDonationsCsv,
  onImportJson,
  onResetDemo,
  onSyncMembers,
  cloudSyncState,
  onConnectCloudSync,
  onDisconnectCloudSync,
  onPushLocalToCloud,
  dailyAccessLogs = [],
  onDeleteAccessLog,
  onAddProjectProduct,
  onToggleProjectProductStock,
  onDeleteProjectProduct,
  onForceSync,
  onNavigateHome,
  onNavigateAccount,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [adminEmailInput, setAdminEmailInput] = useState(() =>
    currentUser &&
    currentUser.email.trim().toLowerCase() === db.primaryAdminEmail.trim().toLowerCase()
      ? currentUser.email
      : ''
  );
  const [adminPasscodeInput, setAdminPasscodeInput] = useState('');
  const [gateError, setGateError] = useState('');
  const [importStatus, setImportStatus] = useState('');
  const [memberSearch, setMemberSearch] = useState('');
  const [confirmDeleteMemberId, setConfirmDeleteMemberId] = useState<string | null>(null);
  const [confirmDeleteAllMembers, setConfirmDeleteAllMembers] = useState(false);
  const [memberActionFeedback, setMemberActionFeedback] = useState('');
  const [confirmDeleteAccountId, setConfirmDeleteAccountId] = useState<string | null>(null);
  const [confirmDeleteLeaderId, setConfirmDeleteLeaderId] = useState<string | null>(null);
  const [confirmDeleteAllLeaders, setConfirmDeleteAllLeaders] = useState(false);
  const [quickStudentSearch, setQuickStudentSearch] = useState('');
  const [syncingStudents, setSyncingStudents] = useState(false);
  const [copiedStudentField, setCopiedStudentField] = useState<string | null>(null);
  const [lastSyncBanner, setLastSyncBanner] = useState<string>('');
  const [accessDateFilter, setAccessDateFilter] = useState<string>(() => getKampalaDateInfo().dateKey);
  const [accessTypeFilter, setAccessTypeFilter] = useState<'all' | 'student' | 'guest' | 'installed'>('all');
  const [accessSearch, setAccessSearch] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isAdminAuthenticated || !adminSession?.isPrimaryAdmin || !onSyncMembers) return;
    if (activeTab !== 'members') return;
    void onSyncMembers().then((res) => {
      if (res.message) setLastSyncBanner(res.message);
    });
  }, [activeTab, isAdminAuthenticated, adminSession?.isPrimaryAdmin]);

  const [emailStatusInfo, setEmailStatusInfo] = useState<{
    loading: boolean;
    configured: boolean;
    provider: 'gmail_smtp' | 'none';
    recipientEmail: string;
    error?: string;
  }>({
    loading: false,
    configured: false,
    provider: 'none',
    recipientEmail: db.primaryAdminEmail,
  });
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailTestFeedback, setEmailTestFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isAdminAuthenticated || !adminSession?.isPrimaryAdmin || !adminAuth) return;
    let cancelled = false;
    setEmailStatusInfo((prev) => ({...prev, loading: true, error: undefined}));
    fetch('/api/admin/email/status', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({auth: adminAuth}),
    })
      .then(async (res) => {
        const data = (await res.json()) as {
          ok?: boolean;
          configured?: boolean;
          provider?: 'gmail_smtp' | 'none';
          recipientEmail?: string;
          error?: string;
        };
        if (cancelled) return;
        if (res.ok && data.ok) {
          setEmailStatusInfo({
            loading: false,
            configured: Boolean(data.configured),
            provider: data.provider || 'none',
            recipientEmail: data.recipientEmail || db.primaryAdminEmail,
          });
        } else {
          setEmailStatusInfo((prev) => ({
            ...prev,
            loading: false,
            error: data.error || 'Could not check email alert status.',
          }));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setEmailStatusInfo((prev) => ({
            ...prev,
            loading: false,
            error: 'Network error while checking email alert status.',
          }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isAdminAuthenticated, adminSession?.isPrimaryAdmin, adminAuth, db.primaryAdminEmail]);

  const handleSendTestEmail = async () => {
    if (!adminAuth) return;
    setTestingEmail(true);
    setEmailTestFeedback(null);
    try {
      const res = await fetch('/api/admin/email/test', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({auth: adminAuth}),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        recipientEmail?: string;
        error?: string;
      };
      if (res.ok && data.ok) {
        setEmailTestFeedback({
          ok: true,
          message: `Test email sent to ${data.recipientEmail || emailStatusInfo.recipientEmail}.`,
        });
      } else {
        setEmailTestFeedback({
          ok: false,
          message: data.error || 'Could not send test email.',
        });
      }
    } catch {
      setEmailTestFeedback({
        ok: false,
        message: 'Could not reach server to send test email.',
      });
    } finally {
      setTestingEmail(false);
    }
  };

  // Admin Override Member Editor (3rd+ edit / Photo / Graduation Date / Full DB Fix)
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [memberEditDraft, setMemberEditDraft] = useState<{
    fullName: string;
    regNumber: string;
    email: string;
    phone: string;
    faculty: string;
    program: string;
    yearOfStudy: string;
    residence: string;
    committee: string;
    graduationDate: string;
    status: MemberStatus;
    photoDataUrl?: string | null;
  } | null>(null);
  const [memberEditMsg, setMemberEditMsg] = useState('');

  // Admin Override Student Account Editor (3rd+ edit / Photo + Reset Edit Count)
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [accountEditDraft, setAccountEditDraft] = useState<{
    fullName: string;
    regNumber: string;
    email: string;
    phone: string;
    faculty: string;
    program: string;
    gender: 'Brother' | 'Sister';
    yearOfStudy: string;
    yearOfEntry: string;
    hostel: string;
    placeOfResidence: string;
    nextOfKin: string;
    graduationDate: string;
    membershipStatus: MemberStatus;
    photoDataUrl?: string | null;
    resetEditCount: boolean;
  } | null>(null);
  const [accountEditMsg, setAccountEditMsg] = useState('');

  // Admin-Only Full-Size Student Photo Lightbox Viewer
  const [viewingStudentPhoto, setViewingStudentPhoto] = useState<{
    fullName: string;
    regNumber: string;
    subtitle: string;
    email: string;
    phone?: string;
    status?: string;
    photoDataUrl: string;
  } | null>(null);

  useEffect(() => {
    if (!viewingStudentPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewingStudentPhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewingStudentPhoto]);

  const resolveStudentPhoto = (
    regNumber: string,
    email: string,
    directPhoto?: string | null
  ): string | undefined => {
    if (directPhoto) return directPhoto;
    const regKey = regNumber.trim().toUpperCase();
    const emailKey = email.trim().toLowerCase();
    const memMatch = db.members.find(
      (m) =>
        Boolean(m.photoDataUrl) &&
        ((regKey && m.regNumber.trim().toUpperCase() === regKey) ||
          (emailKey && m.email.trim().toLowerCase() === emailKey))
    );
    if (memMatch?.photoDataUrl) return memMatch.photoDataUrl;
    const accMatch = db.accounts.find(
      (a) =>
        Boolean(a.photoDataUrl) &&
        ((regKey && a.regNumber.trim().toUpperCase() === regKey) ||
          (emailKey && a.email.trim().toLowerCase() === emailKey))
    );
    return accMatch?.photoDataUrl;
  };

  // Delegated Admin Promotion & 5-Digit Passcode Issuance State (Primary Admin ONLY)
  const [delegateSourceMode, setDelegateSourceMode] = useState<'executive' | 'student'>('executive');
  const [delegateLeaderId, setDelegateLeaderId] = useState('');
  const [delegateExecEmail, setDelegateExecEmail] = useState('');
  const [delegateTargetKey, setDelegateTargetKey] = useState('');
  const [delegateCustomCode, setDelegateCustomCode] = useState('');
  const [delegateFeedback, setDelegateFeedback] = useState('');
  const [latestIssuedDelegate, setLatestIssuedDelegate] =
    useState<DelegatedAdminRecord | null>(null);
  const [revealedDelegateIds, setRevealedDelegateIds] = useState<Record<string, boolean>>({});
  const [inlineExecPromoteId, setInlineExecPromoteId] = useState<string | null>(null);
  const [inlineExecEmail, setInlineExecEmail] = useState('');
  const [inlineExecCode, setInlineExecCode] = useState('');
  const [copiedDelegateId, setCopiedDelegateId] = useState<string | null>(null);

  // Create Event state
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCategory, setEvtCategory] = useState<EventCategory>('Halqah');
  const [evtDate, setEvtDate] = useState('2026-12-28');
  const [evtStart, setEvtStart] = useState('16:00');
  const [evtEnd, setEvtEnd] = useState('17:30');
  const [evtVenue, setEvtVenue] = useState('Nagongera Campus Mosque');
  const [evtSpeaker, setEvtSpeaker] = useState('');
  const [evtCapacity, setEvtCapacity] = useState('100');
  const [evtDesc, setEvtDesc] = useState('');

  // Live Feed state
  const [feedTitle, setFeedTitle] = useState('');
  const [feedCat, setFeedCat] = useState<LiveFeedCategory>('Ongoing Event');
  const [feedMsg, setFeedMsg] = useState('');
  const [feedVenue, setFeedVenue] = useState('');
  const [feedTime, setFeedTime] = useState('');
  const [feedStreamUrl, setFeedStreamUrl] = useState('');
  const [feedVideoUrl, setFeedVideoUrl] = useState('');
  const [feedVideoDataUrl, setFeedVideoDataUrl] = useState('');
  const [feedVideoStatus, setFeedVideoStatus] = useState('');
  const [feedUploadingVideo, setFeedUploadingVideo] = useState(false);
  const [feedPhotos, setFeedPhotos] = useState<string[]>([]);
  const [feedIsLive, setFeedIsLive] = useState(true);
  const [feedEditVideoStatus, setFeedEditVideoStatus] = useState<Record<string, string>>({});

  // WhatsApp Group edit & create state
  const [waDrafts, setWaDrafts] = useState<
    Record<
      string,
      {inviteUrl: string; saved?: boolean; cleared?: boolean; error?: string; warning?: string}
    >
  >({});
  const [waNewName, setWaNewName] = useState('');
  const [waNewAudience, setWaNewAudience] = useState<WhatsappGroupAudience>('All Members');
  const [waNewUrl, setWaNewUrl] = useState('');
  const [waNewError, setWaNewError] = useState('');
  const [waNewDesc, setWaNewDesc] = useState('');

  // Create Announcement state
  const [annTitle, setAnnTitle] = useState('');
  const [annCat, setAnnCat] = useState<AnnouncementCategory>('Official');
  const [annBody, setAnnBody] = useState('');
  const [annPinned, setAnnPinned] = useState(false);
  const [annLeaderIds, setAnnLeaderIds] = useState<string[]>([]);
  const [lastPostedWhatsappDraft, setLastPostedWhatsappDraft] = useState<{
    title: string;
    message: string;
    copied: boolean;
  } | null>(null);
  const [copiedAnnouncementId, setCopiedAnnouncementId] = useState<string | null>(null);

  // Create Reminder state
  const [remTitle, setRemTitle] = useState('');
  const [remCat, setRemCat] = useState<ReminderCategory>('Quran');
  const [remArabic, setRemArabic] = useState('');
  const [remTrans, setRemTrans] = useState('');
  const [remSource, setRemSource] = useState('');
  const [remReflection, setRemReflection] = useState('');
  const [tafsirRefreshBusy, setTafsirRefreshBusy] = useState(false);
  const [tafsirRefreshMsg, setTafsirRefreshMsg] = useState('');

  // Projects Office product form state
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<ProjectProductCategory>('T-Shirt');
  const [prodPrice, setProdPrice] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPhoto, setProdPhoto] = useState<string>('');
  const [prodInStock, setProdInStock] = useState(true);
  const [prodStatusMsg, setProdStatusMsg] = useState('');

  // Grand Admin direct Member Registration form state
  const [showAdminRegForm, setShowAdminRegForm] = useState(false);
  const [newMemFullName, setNewMemFullName] = useState('');
  const [newMemRegNo, setNewMemRegNo] = useState('');
  const [newMemEmail, setNewMemEmail] = useState('');
  const [newMemPhone, setNewMemPhone] = useState('');
  const [newMemGender, setNewMemGender] = useState<MemberGender>('Brother');
  const [newMemFaculty, setNewMemFaculty] = useState('Faculty of Science & Education');
  const [newMemProgram, setNewMemProgram] = useState('');
  const [newMemYear, setNewMemYear] = useState('Year 1');
  const [newMemResidence, setNewMemResidence] = useState('');
  const [newMemCommittee, setNewMemCommittee] = useState('General Member');
  const [newMemStatus, setNewMemStatus] = useState<MemberStatus>('Active');
  const [newMemPhoto, setNewMemPhoto] = useState('');
  const [newMemError, setNewMemError] = useState('');
  const [dismissedPendingIds, setDismissedPendingIds] = useState<string[]>([]);

  // Private Primary Admin Credentials Editor (only viewable by Primary Admin after unlock)
  const [showAdminCreds, setShowAdminCreds] = useState(false);
  const [credEmail, setCredEmail] = useState('');
  const [credPasscode, setCredPasscode] = useState('');
  const [credMsg, setCredMsg] = useState('');

  // Add / Edit Leader Posts & Credentials state
  const [ldrName, setLdrName] = useState('');
  const [ldrTitle, setLdrTitle] = useState('');
  const [ldrWing, setLdrWing] = useState('Nagongera Campus Executive');
  const [ldrPortfolio, setLdrPortfolio] = useState('');
  const [ldrProgram, setLdrProgram] = useState('');
  const [ldrYear, setLdrYear] = useState('Year 3');
  const [ldrRegNo, setLdrRegNo] = useState('');
  const [ldrTerm, setLdrTerm] = useState(db.currentLeadershipTerm || '2026 / 2027');
  const [adminTermFilter, setAdminTermFilter] = useState<string>('current');
  const [newAcademicYearInput, setNewAcademicYearInput] = useState('');
  const [termHandoverMsg, setTermHandoverMsg] = useState('');
  const [ldrRank, setLdrRank] = useState('');
  const [ldrEmail, setLdrEmail] = useState('');
  const [ldrPhone, setLdrPhone] = useState('');
  const [ldrMandate, setLdrMandate] = useState('');
  const [ldrCredSummary, setLdrCredSummary] = useState('');
  const [ldrCredDocLabel, setLdrCredDocLabel] = useState('');
  const [ldrCredDocs, setLdrCredDocs] = useState<LeaderCredentialDoc[]>([]);
  const [ldrPhotoDataUrl, setLdrPhotoDataUrl] = useState<string>('');
  const [ldrMsg, setLdrMsg] = useState('');

  const [editingLeaderId, setEditingLeaderId] = useState<string | null>(null);
  const [editLeaderDraft, setEditLeaderDraft] = useState<{
    rankOrder: string;
    fullName: string;
    title: string;
    wing: string;
    portfolio: string;
    facultyProgram: string;
    yearOfStudy: string;
    regNumber: string;
    term: string;
    email: string;
    phone: string;
    photoUrl?: string;
    mandate: string;
    credentialsSummary: string;
    credentialDocs: LeaderCredentialDoc[];
    newDocLabel: string;
  } | null>(null);

  const [constitutionDraft, setConstitutionDraft] = useState(
    db.branding?.constitutionCustomText ?? ''
  );
  const [brandingFeedback, setBrandingFeedback] = useState('');

  // Simplified Single-Screen Grand Admin Login Gate
  if (!isAdminAuthenticated || !adminSession || !adminSession.isPrimaryAdmin) {
    const normalizedUserEmail = currentUser?.email?.trim().toLowerCase() ?? '';
    const isNonAdminStudentSignedIn = Boolean(
      currentUser &&
        normalizedUserEmail &&
        normalizedUserEmail !== db.primaryAdminEmail.trim().toLowerCase()
    );

    return (
      <div className="max-w-md mx-auto bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-7 sm:p-8 space-y-5 shadow-sm">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-[#14532D] dark:text-emerald-400 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-stone-950 dark:text-white">
            Grand Admin Login
          </h1>
          <p className="text-sm text-stone-600 dark:text-zinc-300 leading-relaxed">
            Authorized Grand Admin only. Anyone else is not authorized to view the dashboard or
            Members Database.
          </p>
        </div>

        {isNonAdminStudentSignedIn && currentUser && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 dark:bg-red-950/40 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <span className="font-semibold">Not Authorized:</span> Your student account (
              {currentUser.email}) cannot open the Admin Dashboard. Only the Grand Admin can sign
              in below.
            </p>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setGateError('');
            const res = onAdminSignIn(adminEmailInput, adminPasscodeInput);
            if (!res.ok) {
              setGateError(
                res.error || 'Not authorized. Only the Grand Admin can access this area.'
              );
            } else {
              setAdminPasscodeInput('');
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
              Grand Admin Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={adminEmailInput}
              onChange={(e) => setAdminEmailInput(e.target.value)}
              placeholder="Enter Grand Admin email"
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#14532D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
              5-Digit Passcode
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={5}
              required
              value={adminPasscodeInput}
              onChange={(e) =>
                setAdminPasscodeInput(e.target.value.replace(/\D/g, '').slice(0, 5))
              }
              placeholder="•••••"
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-base tracking-[0.35em] font-mono-tabular text-stone-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#14532D]"
            />
          </div>
          {gateError && (
            <p className="p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/60 text-xs font-medium">
              {gateError}
            </p>
          )}
          <div className="space-y-2.5 pt-1">
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-sm font-semibold transition-colors"
            >
              Open Admin Dashboard
            </button>
            {onNavigateHome && (
              <button
                type="button"
                onClick={onNavigateHome}
                className="w-full py-2.5 px-4 rounded-lg border border-stone-200 dark:border-zinc-700 text-xs font-medium text-stone-600 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800 transition-colors"
              >
                Back to Campus Hub
              </button>
            )}
          </div>
        </form>
      </div>
    );
  }

  // Deduplicated directory of all registered students (Members DB + Student Accounts) eligible for Admin appointment
  const registeredStudentsPool = (() => {
    const map = new Map<
      string,
      {
        key: string;
        fullName: string;
        email: string;
        regNumber: string;
        memberId?: string;
        accountId?: string;
        program: string;
      }
    >();
    const primaryLower = db.primaryAdminEmail.trim().toLowerCase();
    for (const acc of db.accounts) {
      const emailLower = acc.email.trim().toLowerCase();
      if (!emailLower || emailLower === primaryLower || acc.isPrimaryAdmin) continue;
      map.set(emailLower, {
        key: `acc:${acc.id}`,
        fullName: acc.fullName,
        email: emailLower,
        regNumber: acc.regNumber,
        accountId: acc.id,
        program: acc.program,
      });
    }
    for (const m of db.members) {
      const emailLower = m.email.trim().toLowerCase();
      if (!emailLower || emailLower === primaryLower) continue;
      const existing = map.get(emailLower);
      if (existing) {
        existing.memberId = m.id;
      } else {
        map.set(emailLower, {
          key: `mem:${m.id}`,
          fullName: m.fullName,
          email: emailLower,
          regNumber: m.regNumber,
          memberId: m.id,
          program: m.program,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.fullName.localeCompare(b.fullName));
  })();

  const copyPasscodeToClipboard = (id: string, code: string) => {
    try {
      void navigator.clipboard.writeText(code);
      setCopiedDelegateId(id);
      setTimeout(() => setCopiedDelegateId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const pendingMembers = db.members.filter((m) => m.status === 'Pending');
  const unverifiedDonations = db.donations.filter((d) => !d.verified);
  const unreadNotifs = db.adminNotifications.filter((n) => !n.read);

  const filteredMembers = db.members.filter((m) => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      m.fullName.toLowerCase().includes(q) ||
      m.regNumber.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.program.toLowerCase().includes(q)
    );
  });

  // Unified, deduplicated student directory combining Member Registrations + Portal Accounts
  const unifiedStudents = (() => {
    const map = new Map<
      string,
      {
        key: string;
        memberId?: string;
        fullName: string;
        regNumber: string;
        email: string;
        phone: string;
        gender: string;
        program: string;
        yearOfStudy: string;
        residence: string;
        nextOfKin?: string;
        status: MemberStatus;
        joinedAt: string;
        hasAccount: boolean;
        isPrimaryAdmin: boolean;
        photoDataUrl?: string;
      }
    >();

    const primaryLower = db.primaryAdminEmail.trim().toLowerCase();

    for (const m of db.members) {
      const regKey = m.regNumber.trim().toUpperCase();
      const emailKey = m.email.trim().toLowerCase();
      const key = regKey || emailKey || m.id;
      map.set(key, {
        key,
        memberId: m.id,
        fullName: m.fullName,
        regNumber: m.regNumber,
        email: m.email,
        phone: m.phone,
        gender: m.gender || 'Brother',
        program: m.program,
        yearOfStudy: m.yearOfStudy,
        residence: m.residence || m.hostel || m.placeOfResidence || 'Nagongera Campus',
        nextOfKin: m.nextOfKin,
        status: m.status,
        joinedAt: m.joinedAt,
        hasAccount: false,
        isPrimaryAdmin: emailKey === primaryLower,
        photoDataUrl: resolveStudentPhoto(m.regNumber, m.email, m.photoDataUrl),
      });
    }

    for (const acc of db.accounts) {
      const regKey = acc.regNumber.trim().toUpperCase();
      const emailKey = acc.email.trim().toLowerCase();
      let existing = regKey ? map.get(regKey) : undefined;
      if (!existing && emailKey) {
        existing = Array.from(map.values()).find(
          (item) => item.email.trim().toLowerCase() === emailKey
        );
      }
      if (existing) {
        existing.hasAccount = true;
        existing.isPrimaryAdmin = existing.isPrimaryAdmin || Boolean(acc.isPrimaryAdmin);
        if (!existing.phone && acc.phone) existing.phone = acc.phone;
        if (!existing.nextOfKin && acc.nextOfKin) existing.nextOfKin = acc.nextOfKin;
        if (!existing.photoDataUrl && acc.photoDataUrl) existing.photoDataUrl = acc.photoDataUrl;
      } else {
        const key = regKey || emailKey || acc.id;
        map.set(key, {
          key,
          fullName: acc.fullName,
          regNumber: acc.regNumber,
          email: acc.email,
          phone: acc.phone,
          gender: acc.gender || 'Brother',
          program: acc.program,
          yearOfStudy: acc.yearOfStudy,
          residence: acc.hostel || acc.placeOfResidence || 'Nagongera Campus',
          nextOfKin: acc.nextOfKin,
          status: acc.membershipStatus === 'Alumni' ? 'Alumni' : 'Active',
          joinedAt: acc.createdAt,
          hasAccount: true,
          isPrimaryAdmin: Boolean(acc.isPrimaryAdmin) || emailKey === primaryLower,
          photoDataUrl: resolveStudentPhoto(acc.regNumber, acc.email, acc.photoDataUrl),
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      if (a.status === 'Pending' && b.status !== 'Pending') return -1;
      if (a.status !== 'Pending' && b.status === 'Pending') return 1;
      return (b.joinedAt || '').localeCompare(a.joinedAt || '');
    });
  })();

  const filteredUnifiedStudents = unifiedStudents.filter((s) => {
    const q = quickStudentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.fullName.toLowerCase().includes(q) ||
      s.regNumber.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.phone.toLowerCase().includes(q) ||
      s.program.toLowerCase().includes(q)
    );
  });

  const nonAdminStudentsCount = unifiedStudents.filter((s) => !s.isPrimaryAdmin).length;

  const handleCopyStudentField = (fieldKey: string, value: string) => {
    if (!value) return;
    try {
      void navigator.clipboard.writeText(value);
      setCopiedStudentField(fieldKey);
      window.setTimeout(
        () => setCopiedStudentField((prev) => (prev === fieldKey ? null : prev)),
        1800
      );
    } catch {
      // Clipboard blocked
    }
  };

  const handleRefreshStudentsNow = async () => {
    if (!onSyncMembers) return;
    setSyncingStudents(true);
    setLastSyncBanner('Checking server for new registrations...');
    const res = await onSyncMembers();
    setLastSyncBanner(res.message);
    setMemberActionFeedback(res.message);
    setSyncingStudents(false);
  };

  const todayDateKey = getKampalaDateInfo().dateKey;
  const sortedAccessLogs = [...dailyAccessLogs].sort(
    (a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0)
  );
  const todayAccessLogs = sortedAccessLogs.filter((l) => l.dateKey === todayDateKey);
  const todayStudentsCount = todayAccessLogs.filter((l) => l.visitorType === 'student').length;
  const todayGuestsCount = todayAccessLogs.filter((l) => l.visitorType === 'guest').length;
  const todayInstalledCount = todayAccessLogs.filter((l) => l.appMode === 'installed').length;
  const availableAccessDates = Array.from(
    new Set([todayDateKey, ...sortedAccessLogs.map((l) => l.dateKey)])
  ).sort((a, b) => b.localeCompare(a));

  const filteredAccessLogs = sortedAccessLogs.filter((entry) => {
    if (accessDateFilter !== 'all' && entry.dateKey !== accessDateFilter) return false;
    if (accessTypeFilter === 'student' && entry.visitorType !== 'student') return false;
    if (accessTypeFilter === 'guest' && entry.visitorType !== 'guest') return false;
    if (accessTypeFilter === 'installed' && entry.appMode !== 'installed') return false;
    const q = accessSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      entry.fullName.toLowerCase().includes(q) ||
      (entry.email || '').toLowerCase().includes(q) ||
      (entry.regNumber || '').toLowerCase().includes(q) ||
      (entry.program || '').toLowerCase().includes(q) ||
      entry.deviceSummary.toLowerCase().includes(q) ||
      entry.dateKey.toLowerCase().includes(q)
    );
  });

  const handleExportAccessCsv = () => {
    const csvEscape = (value: string) => {
      const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const header = ['Date', 'Time (EAT)', 'Visitor Type', 'Name', 'Reg Number', 'Email', 'Program', 'Gender', 'App Mode', 'Device'];
    const rows = filteredAccessLogs.map((entry) => [
      entry.dateKey,
      entry.accessedAtLabel,
      entry.visitorType,
      entry.fullName,
      entry.regNumber || '',
      entry.email || '',
      entry.program || '',
      entry.gender || '',
      entry.appMode === 'installed' ? 'Installed App' : 'Browser',
      entry.deviceSummary,
    ]);
    const csv = [header, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bumsa-daily-access-${accessDateFilter === 'all' ? 'all-days' : accessDateFilter}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = onImportJson(String(reader.result ?? ''));
      setImportStatus(
        res.ok ? 'Database snapshot restored successfully.' : (res.error ?? 'Import failed.')
      );
    };
    reader.readAsText(file);
  };

  const newPendingApprovals = pendingMembers.filter(
    (m) => !dismissedPendingIds.includes(m.id)
  );

  const approveMemberAndMarkNotif = (member: Member) => {
    onUpdateMemberStatus(member.id, 'Active');
    const regUpper = member.regNumber.trim().toUpperCase();
    const emailLower = member.email.trim().toLowerCase();
    for (const n of db.adminNotifications) {
      if (
        !n.read &&
        (n.regNumber.trim().toUpperCase() === regUpper ||
          (emailLower && n.email.trim().toLowerCase() === emailLower))
      ) {
        onMarkNotifRead(n.id);
      }
    }
    setDismissedPendingIds((prev) => prev.filter((id) => id !== member.id));
    setMemberActionFeedback(`Approved ${member.fullName} (${member.regNumber}).`);
  };

  return (
    <div className="space-y-8">
      {/* Automatic Pop-Up for New Pending Member Approvals (Grand Admin Only) */}
      {newPendingApprovals.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="New member registrations needing approval"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#121916] border-2 border-[#14532D]/40 dark:border-emerald-700/70 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-5 py-4 bg-emerald-50 dark:bg-emerald-950/50 border-b border-emerald-200 dark:border-emerald-800 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#14532D] text-white flex items-center justify-center shrink-0">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white leading-tight">
                    New Member Approval Needed
                  </h2>
                  <p className="text-xs text-stone-600 dark:text-zinc-300 mt-0.5">
                    {newPendingApprovals.length}{' '}
                    {newPendingApprovals.length === 1
                      ? 'student registration is waiting for your approval.'
                      : 'student registrations are waiting for your approval.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDismissedPendingIds((prev) => [
                    ...new Set([...prev, ...newPendingApprovals.map((m) => m.id)]),
                  ])
                }
                className="p-1.5 rounded-lg text-stone-500 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 shrink-0"
                aria-label="Dismiss approval pop-up"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto divide-y divide-stone-200 dark:divide-zinc-800">
              {newPendingApprovals.map((m) => {
                const initials = m.fullName
                  .split(' ')
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('')
                  .toUpperCase();
                const photo = resolveStudentPhoto(m.regNumber, m.email, m.photoDataUrl);
                return (
                  <div
                    key={m.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {photo ? (
                        <img
                          src={photo}
                          alt={m.fullName}
                          className="w-11 h-11 rounded-xl object-cover border border-stone-200 dark:border-zinc-700 shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-[#14532D] dark:text-emerald-300 font-bold text-xs flex items-center justify-center shrink-0">
                          {initials || 'ST'}
                        </div>
                      )}
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-semibold text-stone-950 dark:text-white truncate">
                          {m.fullName}
                        </p>
                        <p className="text-xs font-mono-tabular text-[#14532D] dark:text-emerald-400">
                          {m.regNumber} · {m.gender}
                        </p>
                        <p className="text-xs text-stone-600 dark:text-zinc-300">
                          {m.program} · {m.yearOfStudy}
                        </p>
                        <p className="text-[11px] text-stone-500 dark:text-zinc-400 truncate">
                          {m.email} · {m.phone} · {m.joinedAt}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => approveMemberAndMarkNotif(m)}
                      className="px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="px-5 py-3.5 bg-[#FAF8F4] dark:bg-zinc-900/60 border-t border-stone-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setDismissedPendingIds((prev) => [
                    ...new Set([...prev, ...newPendingApprovals.map((m) => m.id)]),
                  ]);
                  setActiveTab('members');
                }}
                className="text-xs font-semibold text-[#14532D] dark:text-emerald-400 hover:underline"
              >
                Open Members DB
              </button>
              <div className="flex items-center gap-2">
                {newPendingApprovals.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      for (const m of newPendingApprovals) {
                        approveMemberAndMarkNotif(m);
                      }
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold"
                  >
                    Approve All ({newPendingApprovals.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setDismissedPendingIds((prev) => [
                      ...new Set([...prev, ...newPendingApprovals.map((m) => m.id)]),
                    ])
                  }
                  className="px-3.5 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800"
                >
                  Later
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header & Session Lock */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-stone-950 dark:text-white">
            BUMSA Admin Dashboard
          </h1>
          <p className="text-sm text-stone-600 dark:text-zinc-300 mt-1">
            Signed in as {adminSession.fullName} (Grand Admin) · Full Access
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportJson}
            className="px-3.5 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-medium hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Backup JSON
          </button>
          <button
            type="button"
            onClick={onLockAdmin}
            className="px-3.5 py-2 rounded-lg bg-stone-900 dark:bg-zinc-800 text-white text-xs font-semibold hover:bg-stone-800 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            Lock Console
          </button>
        </div>
      </div>

      {/* Always-visible Google Cloud Sync Bar (above all tabs) */}
      {cloudSyncState && (
        <div
          className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm ${
            cloudSyncState.status === 'connected'
              ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800/80'
              : cloudSyncState.status === 'wrong_account'
                ? 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-300 dark:border-amber-800/80'
                : 'bg-sky-50/95 dark:bg-sky-950/35 border-sky-300 dark:border-sky-800/80'
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                cloudSyncState.status === 'connected'
                  ? 'bg-[#14532D] text-white'
                  : cloudSyncState.status === 'wrong_account'
                    ? 'bg-amber-600 text-white'
                    : 'bg-sky-700 text-white'
              }`}
            >
              <Cloud className="w-4 h-4" />
            </div>
            <div className="space-y-0.5 text-xs min-w-0">
              <p
                className={`font-semibold ${
                  cloudSyncState.status === 'connected'
                    ? 'text-[#14532D] dark:text-emerald-300'
                    : cloudSyncState.status === 'wrong_account'
                      ? 'text-amber-900 dark:text-amber-200'
                      : 'text-sky-950 dark:text-sky-200'
                }`}
              >
                {cloudSyncState.status === 'connected'
                  ? `Google Cloud Connected (${cloudSyncState.email})`
                  : cloudSyncState.status === 'wrong_account'
                    ? `Wrong Google Account (${cloudSyncState.email})`
                    : cloudSyncState.status === 'offline'
                      ? 'Offline — Google Cloud Paused'
                      : 'Connect Google Cloud to Sync All Students'}
              </p>
              <p className="text-stone-700 dark:text-zinc-300 leading-relaxed">
                {cloudSyncState.status === 'connected'
                  ? `${cloudSyncState.counts.members} cloud member form(s) · ${cloudSyncState.counts.accounts} cloud account(s)${cloudSyncState.lastSyncLabel ? ` · ${cloudSyncState.lastSyncLabel}` : ''}`
                  : cloudSyncState.status === 'wrong_account'
                    ? `Sign in with ${db.primaryAdminEmail} to stream every student account and member registration from all phones.`
                    : cloudSyncState.status === 'offline'
                      ? 'Reconnect to the internet, then tap Connect Google Cloud to load registrations from all phones.'
                      : `Sign in with ${db.primaryAdminEmail} so every registered student and account appears live here from all phones.`}
              </p>
              {cloudSyncState.error && (
                <p className="text-red-700 dark:text-red-300 font-medium pt-0.5">
                  {cloudSyncState.error}
                </p>
              )}
              {lastSyncBanner && (
                <p className="text-[#14532D] dark:text-emerald-400 font-semibold pt-0.5">
                  {lastSyncBanner}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {cloudSyncState.status === 'connected' ? (
              <>
                {onSyncMembers && (
                  <button
                    type="button"
                    disabled={syncingStudents || cloudSyncState.busy}
                    onClick={() => void handleRefreshStudentsNow()}
                    className="px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 whitespace-nowrap"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncingStudents ? 'animate-spin' : ''}`} />
                    {syncingStudents ? 'Pulling...' : 'Pull Cloud Now'}
                  </button>
                )}
                {onPushLocalToCloud && (
                  <button
                    type="button"
                    disabled={cloudSyncState.busy}
                    onClick={() => {
                      void onPushLocalToCloud().then((r) => {
                        setLastSyncBanner(r.message);
                        setMemberActionFeedback(r.message);
                      });
                    }}
                    className="px-3.5 py-2 rounded-lg border border-emerald-700/40 dark:border-emerald-700 bg-white/80 dark:bg-zinc-900 text-[#14532D] dark:text-emerald-300 hover:bg-white text-xs font-semibold disabled:opacity-60 whitespace-nowrap"
                  >
                    {cloudSyncState.busy ? 'Backing up...' : 'Backup to Cloud'}
                  </button>
                )}
                {onDisconnectCloudSync && (
                  <button
                    type="button"
                    onClick={() => void onDisconnectCloudSync()}
                    className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white/70 dark:bg-zinc-900/60 text-xs font-medium hover:bg-white dark:hover:bg-zinc-800 whitespace-nowrap"
                  >
                    Disconnect
                  </button>
                )}
              </>
            ) : (
              onConnectCloudSync && (
                <button
                  type="button"
                  disabled={cloudSyncState.busy || cloudSyncState.status === 'offline'}
                  onClick={() => {
                    void onConnectCloudSync().then((res) => {
                      if (res.ok && !res.error) {
                        const msg = 'Connected to Google Cloud! Loading all registrations...';
                        setLastSyncBanner(msg);
                        setMemberActionFeedback(msg);
                      }
                    });
                  }}
                  className="px-4 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 whitespace-nowrap shadow-sm"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  {cloudSyncState.busy
                    ? 'Connecting...'
                    : cloudSyncState.status === 'wrong_account'
                      ? 'Switch Google Account'
                      : 'Connect Google Cloud'}
                </button>
              )
            )}
          </div>
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 dark:bg-zinc-900 rounded-xl border border-stone-200 dark:border-zinc-800 w-fit">
        {(
          [
            ['overview', 'Overview & Security'],
            [
              'alerts',
              unreadNotifs.length > 0
                ? `Student Alerts (${unreadNotifs.length})`
                : `Student Alerts (${db.adminNotifications.length})`,
            ],
            ['members', `Members DB (${unifiedStudents.length})`],
            ['dailyaccess', `Daily Access (${todayAccessLogs.length})`],
            ['donations', `Donations DB (${db.donations.length})`],
            ['livefeed', `Live Feed & WhatsApp (${db.liveFeed.length})`],
            ['events', `Events (${db.events.length})`],
            ['darasa', 'Sunday Darasa (12 wks)'],
            ['communications', 'Notices & Reminders'],
            ['projects', `Projects Office (${(db.projectProducts || []).length})`],
            ['leadership', 'Leadership'],
            ['branding', 'All Images, Logo & Constitution'],
          ] as [AdminTab, string][]
        ).map(([tabId, label]) => (
          <button
            key={tabId}
            type="button"
            onClick={() => setActiveTab(tabId)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tabId
                ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                : 'text-stone-600 dark:text-zinc-400 hover:text-stone-950 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: Overview, Notifications, 5-Digit Passcode & Audit Log */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <button
              type="button"
              onClick={() => setActiveTab('alerts')}
              className="text-left bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 hover:border-[#14532D] dark:hover:border-emerald-600 rounded-xl p-5 transition-colors"
            >
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                Unread Student Reg. Alerts
              </p>
              <p className="font-mono-tabular text-2xl font-semibold text-[#14532D] dark:text-emerald-400 mt-1">
                {unreadNotifs.length}
              </p>
              <p className="text-[11px] font-semibold text-[#14532D] dark:text-emerald-400 mt-1.5">
                Tap to view alerts →
              </p>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('members')}
              className="text-left bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 hover:border-amber-500 dark:hover:border-amber-600 rounded-xl p-5 transition-colors"
            >
              <p className="text-xs text-stone-500 dark:text-zinc-400">Pending Member Approvals</p>
              <p className="font-mono-tabular text-2xl font-semibold text-amber-700 dark:text-amber-400 mt-1">
                {pendingMembers.length}
              </p>
              <p className="text-[11px] text-stone-500 dark:text-zinc-400 mt-1.5">
                Tap to open Members DB →
              </p>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('donations')}
              className="text-left bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 hover:border-amber-500 dark:hover:border-amber-600 rounded-xl p-5 transition-colors"
            >
              <p className="text-xs text-stone-500 dark:text-zinc-400">Unverified Donations</p>
              <p className="font-mono-tabular text-2xl font-semibold text-amber-700 dark:text-amber-400 mt-1">
                {unverifiedDonations.length}
              </p>
              <p className="text-[11px] text-stone-500 dark:text-zinc-400 mt-1.5">
                Tap to open Donations DB →
              </p>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('members')}
              className="text-left bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 hover:border-[#14532D] dark:hover:border-emerald-600 rounded-xl p-5 transition-colors"
            >
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                Registered Students (Total)
              </p>
              <p className="font-mono-tabular text-2xl font-semibold text-stone-950 dark:text-white mt-1">
                {unifiedStudents.length}
              </p>
              <p className="text-[11px] text-stone-500 dark:text-zinc-400 mt-1.5">
                Tap to open Members DB →
              </p>
            </button>
          </div>

          {unreadNotifs.length > 0 && (
            <div className="bg-emerald-50/90 dark:bg-emerald-950/40 border-2 border-[#14532D]/35 dark:border-emerald-700/70 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#14532D] text-white flex items-center justify-center shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-base sm:text-lg font-semibold text-stone-950 dark:text-white">
                    {unreadNotifs.length} Unread Student Alert
                    {unreadNotifs.length === 1 ? '' : 's'}
                  </h2>
                  <p className="text-xs text-stone-700 dark:text-zinc-200 mt-0.5">
                    Latest: <strong>{unreadNotifs[0].studentName}</strong> (
                    {unreadNotifs[0].regNumber}) —{' '}
                    {unreadNotifs[0].type === 'account_created'
                      ? 'Created Student Account'
                      : 'Submitted Membership Registration'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('alerts')}
                className="px-4 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                <Bell className="w-3.5 h-3.5" />
                View Student Alerts
              </button>
            </div>
          )}

          {/* Daily App Access Summary Shortcut */}
          <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5 text-[#14532D] dark:text-emerald-400" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                  Daily App Access ({todayDateKey})
                </h2>
                <p className="text-xs text-stone-600 dark:text-zinc-300 mt-0.5">
                  <strong>{todayAccessLogs.length}</strong> visitor(s) today ·{' '}
                  <strong>{todayStudentsCount}</strong> signed-in student(s) ·{' '}
                  <strong>{todayGuestsCount}</strong> guest(s) ·{' '}
                  <strong>{todayInstalledCount}</strong> on installed app
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('dailyaccess')}
              className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
            >
              <Users className="w-3.5 h-3.5" />
              View Daily Visitors
            </button>
          </div>

          {/* Simplified One-Stop Registered Students & Details Directory */}
          <section className="bg-white dark:bg-[#121916] border-2 border-[#14532D]/25 dark:border-emerald-900/70 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                  Registered Students &amp; Details
                </h2>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                  All member forms and student portal accounts in one simple list. Auto-refreshes
                  every 15 seconds while you are signed in.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onSyncMembers && (
                  <button
                    type="button"
                    onClick={() => void handleRefreshStudentsNow()}
                    disabled={syncingStudents}
                    className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncingStudents ? 'animate-spin' : ''}`} />
                    {syncingStudents ? 'Checking...' : 'Refresh List'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onExportMembersCsv}
                  className="px-3.5 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-stone-50 dark:hover:bg-zinc-800"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download CSV
                </button>
              </div>
            </div>

            {cloudSyncState && (
              <div
                className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  cloudSyncState.status === 'connected'
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70'
                    : 'bg-sky-50/80 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800/70'
                }`}
              >
                <div className="space-y-0.5 text-xs">
                  <p
                    className={`font-semibold ${
                      cloudSyncState.status === 'connected'
                        ? 'text-[#14532D] dark:text-emerald-300'
                        : 'text-sky-900 dark:text-sky-200'
                    }`}
                  >
                    {cloudSyncState.status === 'connected'
                      ? `Firebase Cloud Connected (${cloudSyncState.email})`
                      : cloudSyncState.status === 'wrong_account'
                        ? `Wrong Google Account (${cloudSyncState.email}) — sign in with ${db.primaryAdminEmail}`
                        : cloudSyncState.status === 'offline'
                          ? 'Offline — showing saved local student records'
                          : 'Firebase Cloud Ready — Connect Google to see every student from all phones'}
                  </p>
                  <p className="text-stone-600 dark:text-zinc-300">
                    {cloudSyncState.status === 'connected'
                      ? `${cloudSyncState.counts.members} cloud member form(s) · ${cloudSyncState.counts.accounts} cloud account(s)${cloudSyncState.lastSyncLabel ? ` · ${cloudSyncState.lastSyncLabel}` : ''}`
                      : `Every new registration saves straight to Firebase Firestore cloud. Tap Connect Google Cloud using ${db.primaryAdminEmail} to stream them live here.`}
                  </p>
                  {cloudSyncState.error && (
                    <p className="text-red-700 dark:text-red-300 font-medium pt-0.5">
                      {cloudSyncState.error}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {cloudSyncState.status === 'connected' ? (
                    <>
                      {onPushLocalToCloud && (
                        <button
                          type="button"
                          disabled={cloudSyncState.busy}
                          onClick={() => {
                            void onPushLocalToCloud().then((r) => setLastSyncBanner(r.message));
                          }}
                          className="px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold disabled:opacity-60"
                        >
                          {cloudSyncState.busy ? 'Backing up...' : 'Backup Existing to Cloud'}
                        </button>
                      )}
                      {onDisconnectCloudSync && (
                        <button
                          type="button"
                          onClick={() => void onDisconnectCloudSync()}
                          className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-medium hover:bg-white/70 dark:hover:bg-zinc-800"
                        >
                          Disconnect
                        </button>
                      )}
                    </>
                  ) : (
                    onConnectCloudSync && (
                      <button
                        type="button"
                        disabled={cloudSyncState.busy || cloudSyncState.status === 'offline'}
                        onClick={() => {
                          void onConnectCloudSync().then((res) => {
                            if (res.ok && !res.error) {
                              setLastSyncBanner('Connected to Firebase Cloud! Loading registrations...');
                            }
                          });
                        }}
                        className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold disabled:opacity-60"
                      >
                        {cloudSyncState.busy
                          ? 'Connecting...'
                          : cloudSyncState.status === 'wrong_account'
                            ? 'Switch Google Account'
                            : 'Connect Google Cloud'}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            {lastSyncBanner && (
              <p className="text-xs font-semibold text-[#14532D] dark:text-emerald-400">
                {lastSyncBanner}
              </p>
            )}

            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickStudentSearch}
                onChange={(e) => setQuickStudentSearch(e.target.value)}
                placeholder="Search student by name, reg. no, email, or phone..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 dark:border-zinc-700 bg-[#FAF8F4] dark:bg-zinc-900 text-sm"
              />
            </div>

            {nonAdminStudentsCount === 0 && (
              <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                No new students have arrived on this app link yet (only your Grand Admin profile is
                currently listed). Ask students to register while online on this same app link,
                then tap <strong>Refresh List</strong>.
              </div>
            )}

            {filteredUnifiedStudents.length === 0 ? (
              <p className="text-sm text-stone-500 dark:text-zinc-400 py-4 text-center">
                No students match your search.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredUnifiedStudents.map((student) => {
                  const initials = student.fullName
                    .split(' ')
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join('')
                    .toUpperCase();
                  return (
                    <div
                      key={student.key}
                      className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F4]/60 dark:bg-zinc-900/50 p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {student.photoDataUrl ? (
                            <img
                              src={student.photoDataUrl}
                              alt={student.fullName}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 rounded-xl object-cover border border-stone-200 dark:border-zinc-700 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-[#14532D] dark:text-emerald-300 flex items-center justify-center text-sm font-bold shrink-0">
                              {initials}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-stone-950 dark:text-white truncate">
                              {student.fullName}
                            </p>
                            <p className="font-mono-tabular text-xs text-stone-500 dark:text-zinc-400">
                              {student.regNumber}
                            </p>
                            <p className="text-xs text-stone-600 dark:text-zinc-300">
                              {student.gender} · {student.program} ({student.yearOfStudy})
                            </p>
                          </div>
                        </div>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                            student.status === 'Active'
                              ? 'bg-emerald-100 text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300'
                              : student.status === 'Pending'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : 'bg-stone-200 text-stone-700 dark:bg-zinc-800 dark:text-zinc-300'
                          }`}
                        >
                          {student.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 text-xs border-t border-stone-200/80 dark:border-zinc-800 pt-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-500 dark:text-zinc-400 shrink-0">Email:</span>
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-mono-tabular text-stone-900 dark:text-white truncate">
                              {student.email}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyStudentField(`email:${student.key}`, student.email)
                              }
                              className="text-[11px] font-semibold text-[#14532D] dark:text-emerald-400 hover:underline shrink-0"
                            >
                              {copiedStudentField === `email:${student.key}` ? 'Copied' : 'Copy'}
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-500 dark:text-zinc-400 shrink-0">Phone:</span>
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-mono-tabular text-stone-900 dark:text-white">
                              {student.phone || 'Not provided'}
                            </span>
                            {student.phone && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyStudentField(`phone:${student.key}`, student.phone)
                                }
                                className="text-[11px] font-semibold text-[#14532D] dark:text-emerald-400 hover:underline shrink-0"
                              >
                                {copiedStudentField === `phone:${student.key}` ? 'Copied' : 'Copy'}
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-500 dark:text-zinc-400 shrink-0">
                            Residence:
                          </span>
                          <span className="text-stone-900 dark:text-white truncate">
                            {student.residence}
                          </span>
                        </div>

                        {student.nextOfKin && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-stone-500 dark:text-zinc-400 shrink-0">
                              Next of Kin:
                            </span>
                            <span className="text-stone-900 dark:text-white truncate">
                              {student.nextOfKin}
                            </span>
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-500 dark:text-zinc-400 shrink-0">
                            Portal Login:
                          </span>
                          <span className="font-semibold text-stone-900 dark:text-white">
                            {student.isPrimaryAdmin
                              ? 'Grand Admin Account'
                              : student.hasAccount
                                ? 'Account Created'
                                : 'Member Form Only'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-500 dark:text-zinc-400 shrink-0">
                            Joined:
                          </span>
                          <span className="font-mono-tabular text-stone-700 dark:text-zinc-300">
                            {student.joinedAt || 'Unknown'}
                          </span>
                        </div>
                      </div>

                      {student.memberId && student.status === 'Pending' && (
                        <div className="pt-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => onUpdateMemberStatus(student.memberId!, 'Active')}
                            className="px-3.5 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Approve Member
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <p className="text-[11px] text-stone-500 dark:text-zinc-400 border-t border-stone-200 dark:border-zinc-800 pt-3">
              Security note: Student passwords are encrypted on the server and cannot be viewed as
              plain text, so you see every student&apos;s full profile, login email, phone, and
              account status here instead.
            </p>
          </section>

          <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5 text-[#14532D] dark:text-emerald-400" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                  Student Registration Alerts
                </h2>
                <p className="text-xs text-stone-600 dark:text-zinc-300 mt-0.5">
                  <strong>{unreadNotifs.length}</strong> unread ·{' '}
                  <strong>{db.adminNotifications.length}</strong> total registration alert(s)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('alerts')}
              className="px-4 py-2 rounded-lg border border-[#14532D] text-[#14532D] dark:text-emerald-400 dark:border-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
            >
              <Bell className="w-3.5 h-3.5" />
              Open Student Alerts
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <section className="lg:col-span-7 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                Admin Audit Trail
              </h2>
              <div className="divide-y divide-stone-200 dark:divide-zinc-800 max-h-[340px] overflow-y-auto">
                {db.auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="py-3 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                  >
                    <div>
                      <p className="font-semibold text-stone-900 dark:text-white">
                        {log.action} ·{' '}
                        <span className="font-normal text-stone-600 dark:text-zinc-300">
                          {log.target}
                        </span>
                      </p>
                      <p className="text-xs text-stone-500 dark:text-zinc-400">By {log.actor}</p>
                    </div>
                    <span className="font-mono-tabular text-xs text-stone-500 dark:text-zinc-400 shrink-0">
                      {log.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 space-y-6">
              {/* Primary Admin Private Credentials & 5-Digit Passcode (Primary Admin ONLY) */}
              {adminSession.isPrimaryAdmin ? (
                <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
                      My Private Admin Credentials
                    </h2>
                    <button
                      type="button"
                      onClick={() => setShowAdminCreds((v) => !v)}
                      className="px-2.5 py-1 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold inline-flex items-center gap-1 hover:bg-stone-50 dark:hover:bg-zinc-800"
                    >
                      {showAdminCreds ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          Hide
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-stone-500 dark:text-zinc-400">
                    Only visible to you as Grand Admin ({adminSession.fullName}). Your login uses
                    only your Grand Admin email and 5-digit passcode — changeable here anytime.
                  </p>

                  <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-1.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-stone-500 dark:text-zinc-400">Grand Admin Email:</span>
                      <span className="font-mono-tabular font-semibold text-stone-950 dark:text-white">
                        {showAdminCreds ? db.primaryAdminEmail : '••••••••••••••••'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-stone-500 dark:text-zinc-400">5-Digit Passcode:</span>
                      <span className="font-mono-tabular font-semibold text-[#14532D] dark:text-emerald-400">
                        {showAdminCreds ? db.adminPasscode : '•••••'}
                      </span>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setCredMsg('');
                      const res = onUpdatePrimaryAdminCredentials({
                        email: credEmail.trim() || db.primaryAdminEmail,
                        newPasscode: credPasscode.trim() || undefined,
                      });
                      if (!res.ok) {
                        setCredMsg(res.error ?? 'Failed to update admin credentials.');
                      } else {
                        setCredMsg('Grand Admin email & 5-digit passcode updated.');
                        setCredPasscode('');
                      }
                    }}
                    className="space-y-2.5 pt-2 border-t border-stone-200 dark:border-zinc-800"
                  >
                    <p className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                      Change Grand Admin Email &amp; 5-Digit Passcode
                    </p>
                    <input
                      type="email"
                      value={credEmail || db.primaryAdminEmail}
                      onChange={(e) => setCredEmail(e.target.value)}
                      placeholder="Grand Admin Email"
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      value={credPasscode}
                      onChange={(e) =>
                        setCredPasscode(e.target.value.replace(/\D/g, '').slice(0, 5))
                      }
                      placeholder="New 5-digit passcode (leave blank to keep current)"
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono-tabular tracking-widest"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold"
                    >
                      Save Grand Admin Email &amp; Passcode
                    </button>
                    {credMsg && (
                      <p className="text-xs font-medium text-[#14532D] dark:text-emerald-400">
                        {credMsg}
                      </p>
                    )}
                  </form>
                </div>
              ) : (
                <div className="bg-white dark:bg-[#121916] border border-red-200 dark:border-red-900/50 rounded-2xl p-6 space-y-2">
                  <h2 className="font-display text-lg font-semibold text-red-700 dark:text-red-400 flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    Not Authorized
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-zinc-400 leading-relaxed">
                    Only the Grand Admin can access these controls.
                  </p>
                </div>
              )}

              <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                  Database Exports &amp; Recovery
                </h2>
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={onExportMembersCsv}
                    className="w-full py-2.5 px-4 rounded-lg border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-semibold flex items-center justify-between"
                  >
                    <span>Export Member Registry (CSV)</span>
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onExportDonationsCsv}
                    className="w-full py-2.5 px-4 rounded-lg border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-semibold flex items-center justify-between"
                  >
                    <span>Export Donations Ledger (CSV)</span>
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-2.5 px-4 rounded-lg border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-semibold flex items-center justify-between"
                  >
                    <span>Restore Snapshot from JSON</span>
                    <Upload className="w-4 h-4" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={onResetDemo}
                    className="w-full py-2.5 px-4 rounded-lg border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold flex items-center justify-between"
                  >
                    <span>Reset Database to Initial Campus Seed</span>
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
                {importStatus && (
                  <p className="text-xs text-[#14532D] dark:text-emerald-400">{importStatus}</p>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB: Student Registration Alerts (Dedicated Easy-to-Find View) */}
      {activeTab === 'alerts' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-xl p-5">
              <p className="text-xs text-stone-500 dark:text-zinc-400">Unread Alerts</p>
              <p className="font-mono-tabular text-2xl font-semibold text-[#14532D] dark:text-emerald-400 mt-1">
                {unreadNotifs.length}
              </p>
            </div>
            <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-xl p-5">
              <p className="text-xs text-stone-500 dark:text-zinc-400">Reviewed Alerts</p>
              <p className="font-mono-tabular text-2xl font-semibold text-stone-950 dark:text-white mt-1">
                {db.adminNotifications.length - unreadNotifs.length}
              </p>
            </div>
            <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-xl p-5">
              <p className="text-xs text-stone-500 dark:text-zinc-400">Total Alerts</p>
              <p className="font-mono-tabular text-2xl font-semibold text-stone-950 dark:text-white mt-1">
                {db.adminNotifications.length}
              </p>
            </div>
          </div>

          <section className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[#14532D] dark:text-emerald-400" />
                  Student Registration Alerts
                </h2>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                  Every new membership form or student portal account shows up here. Unread alerts
                  appear at the top.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onSyncMembers && (
                  <button
                    type="button"
                    onClick={() => void handleRefreshStudentsNow()}
                    disabled={syncingStudents}
                    className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncingStudents ? 'animate-spin' : ''}`} />
                    {syncingStudents ? 'Checking...' : 'Refresh'}
                  </button>
                )}
                {unreadNotifs.length > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllNotifsRead}
                    className="px-3 py-1.5 rounded-lg border border-[#14532D] text-[#14532D] dark:text-emerald-400 dark:border-emerald-600 text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                  >
                    Mark All Read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab('members')}
                  className="px-3 py-1.5 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F4022]"
                >
                  Open Members DB
                </button>
              </div>
            </div>

            {adminSession.isPrimaryAdmin && (
              <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F4] dark:bg-zinc-900/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-semibold text-stone-900 dark:text-white flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#14532D] dark:text-emerald-400 shrink-0" />
                    Grand Admin Email Alerts:{' '}
                    <span className="font-mono-tabular">{emailStatusInfo.recipientEmail}</span>
                  </p>
                  <p className="text-[11px] text-stone-600 dark:text-zinc-300">
                    {emailStatusInfo.loading
                      ? 'Checking Gmail SMTP configuration...'
                      : emailStatusInfo.configured
                        ? 'Active via Gmail (SMTP) — automatic email sent on every member or student account registration.'
                        : 'Awaiting Gmail SMTP setup: add SMTP_USER and SMTP_PASS (16-character Google App Password) in project Secrets.'}
                  </p>
                  {emailTestFeedback && (
                    <p
                      className={`text-[11px] font-semibold ${
                        emailTestFeedback.ok
                          ? 'text-[#14532D] dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {emailTestFeedback.message}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void handleSendTestEmail()}
                  disabled={testingEmail || !adminAuth}
                  className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold hover:bg-white dark:hover:bg-zinc-800 disabled:opacity-50 shrink-0"
                >
                  {testingEmail ? 'Sending...' : 'Send Test Email'}
                </button>
              </div>
            )}

            {db.adminNotifications.length === 0 ? (
              <p className="text-sm text-stone-500 dark:text-zinc-400 py-6 text-center">
                No student registration alerts recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-stone-200 dark:divide-zinc-800">
                {[...db.adminNotifications]
                  .sort((a, b) => Number(a.read) - Number(b.read))
                  .map((notif) => {
                    const notifPhoto = resolveStudentPhoto(notif.regNumber, notif.email);
                    const notifInitials = notif.studentName
                      .split(' ')
                      .slice(0, 2)
                      .map((p) => p[0])
                      .join('')
                      .toUpperCase();
                    return (
                      <div
                        key={notif.id}
                        className={`py-4 px-3 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          !notif.read ? 'bg-emerald-50/60 dark:bg-emerald-950/25' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {notifPhoto ? (
                            <button
                              type="button"
                              onClick={() =>
                                setViewingStudentPhoto({
                                  fullName: notif.studentName,
                                  regNumber: notif.regNumber,
                                  subtitle: notif.program,
                                  email: notif.email,
                                  photoDataUrl: notifPhoto,
                                })
                              }
                              title={`View photo of ${notif.studentName}`}
                              className="shrink-0 rounded-xl overflow-hidden border border-stone-200 dark:border-zinc-700 hover:ring-2 hover:ring-[#14532D] transition-all"
                            >
                              <img
                                src={notifPhoto}
                                alt={notif.studentName}
                                referrerPolicy="no-referrer"
                                className="w-11 h-11 object-cover"
                              />
                            </button>
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-[#14532D] dark:text-emerald-300 flex items-center justify-center text-xs font-semibold shrink-0">
                              {notifInitials}
                            </div>
                          )}
                          <div className="space-y-0.5 min-w-0">
                            <p className="text-sm font-semibold text-stone-900 dark:text-white flex flex-wrap items-center gap-2">
                              <span>{notif.studentName}</span>
                              {!notif.read && (
                                <span className="px-2 py-0.5 rounded-md bg-[#14532D] text-white text-[10px] font-semibold">
                                  NEW
                                </span>
                              )}
                              <span className="font-mono-tabular text-xs font-normal text-stone-500">
                                ({notif.regNumber})
                              </span>
                            </p>
                            <p className="text-xs text-stone-600 dark:text-zinc-300">
                              {notif.type === 'account_created'
                                ? 'Created Student Account'
                                : 'Submitted Membership Registration'}{' '}
                              · {notif.program} · {notif.email}
                            </p>
                            <p className="text-[11px] font-mono-tabular text-stone-400 flex flex-wrap items-center gap-2">
                              <span>{notif.createdAt}</span>
                              {notif.emailStatus === 'sent' && (
                                <span className="font-sans font-semibold text-[#14532D] dark:text-emerald-400">
                                  · Email sent
                                </span>
                              )}
                              {notif.emailStatus === 'not_configured' && (
                                <span className="font-sans font-semibold text-amber-700 dark:text-amber-300">
                                  · Email setup pending
                                </span>
                              )}
                              {notif.emailStatus === 'failed' && (
                                <span className="font-sans font-semibold text-red-700 dark:text-red-400">
                                  · Email failed
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                        {!notif.read ? (
                          <button
                            type="button"
                            onClick={() => onMarkNotifRead(notif.id)}
                            className="px-3.5 py-2 rounded-lg border border-[#14532D] text-[#14532D] dark:text-emerald-400 dark:border-emerald-600 text-xs font-semibold shrink-0 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                          >
                            Mark Read
                          </button>
                        ) : (
                          <span className="text-xs text-stone-400 shrink-0">Reviewed</span>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB: Daily App Access Tracker (Grand Admin Only) */}
      {activeTab === 'dailyaccess' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-xl p-5">
              <p className="text-xs text-stone-500 dark:text-zinc-400">Total Visitors Today</p>
              <p className="font-mono-tabular text-2xl font-semibold text-[#14532D] dark:text-emerald-400 mt-1">
                {todayAccessLogs.length}
              </p>
            </div>
            <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-xl p-5">
              <p className="text-xs text-stone-500 dark:text-zinc-400">Signed-In Students Today</p>
              <p className="font-mono-tabular text-2xl font-semibold text-stone-950 dark:text-white mt-1">
                {todayStudentsCount}
              </p>
            </div>
            <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-xl p-5">
              <p className="text-xs text-stone-500 dark:text-zinc-400">Guest Visitors Today</p>
              <p className="font-mono-tabular text-2xl font-semibold text-amber-700 dark:text-amber-400 mt-1">
                {todayGuestsCount}
              </p>
            </div>
            <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-xl p-5">
              <p className="text-xs text-stone-500 dark:text-zinc-400">Installed App Users Today</p>
              <p className="font-mono-tabular text-2xl font-semibold text-sky-700 dark:text-sky-400 mt-1">
                {todayInstalledCount}
              </p>
            </div>
          </div>

          <section className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                  Daily App Access Log (Grand Admin Only)
                </h2>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                  Tracks signed-in students and guest devices who open the BUMSA platform each day
                  (Uganda EAT). Strictly private to the Grand Admin.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onSyncMembers && (
                  <button
                    type="button"
                    onClick={() => void handleRefreshStudentsNow()}
                    disabled={syncingStudents}
                    className="px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncingStudents ? 'animate-spin' : ''}`} />
                    {syncingStudents ? 'Refreshing...' : 'Refresh'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleExportAccessCsv}
                  disabled={filteredAccessLogs.length === 0}
                  className="px-3.5 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-stone-50 dark:hover:bg-zinc-800 disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download CSV
                </button>
              </div>
            </div>

            {cloudSyncState && cloudSyncState.status !== 'connected' && (
              <div className="rounded-xl border border-sky-200 dark:border-sky-800/70 bg-sky-50/80 dark:bg-sky-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-sky-900 dark:text-sky-200 leading-relaxed">
                  Connect Google Cloud with <strong>{db.primaryAdminEmail}</strong> to stream live
                  daily visitor logs from every phone and installed app worldwide.
                </p>
                {onConnectCloudSync && (
                  <button
                    type="button"
                    disabled={cloudSyncState.busy || cloudSyncState.status === 'offline'}
                    onClick={() => void onConnectCloudSync()}
                    className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold shrink-0 disabled:opacity-60"
                  >
                    {cloudSyncState.busy ? 'Connecting...' : 'Connect Google Cloud'}
                  </button>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-3">
                <select
                  value={accessDateFilter}
                  onChange={(e) => setAccessDateFilter(e.target.value)}
                  aria-label="Filter by date"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 dark:border-zinc-700 bg-[#FAF8F4] dark:bg-zinc-900 text-xs font-medium"
                >
                  <option value={todayDateKey}>Today ({todayDateKey})</option>
                  <option value="all">All Recorded Days ({sortedAccessLogs.length})</option>
                  {availableAccessDates
                    .filter((d) => d !== todayDateKey)
                    .map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <select
                  value={accessTypeFilter}
                  onChange={(e) =>
                    setAccessTypeFilter(e.target.value as 'all' | 'student' | 'guest' | 'installed')
                  }
                  aria-label="Filter by visitor type"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 dark:border-zinc-700 bg-[#FAF8F4] dark:bg-zinc-900 text-xs font-medium"
                >
                  <option value="all">All Visitors</option>
                  <option value="student">Signed-In Students</option>
                  <option value="guest">Guest Visitors</option>
                  <option value="installed">Installed App Only</option>
                </select>
              </div>
              <div className="md:col-span-6 relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={accessSearch}
                  onChange={(e) => setAccessSearch(e.target.value)}
                  placeholder="Search by name, reg. number, email, program, or device..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 dark:border-zinc-700 bg-[#FAF8F4] dark:bg-zinc-900 text-xs"
                />
              </div>
            </div>

            {filteredAccessLogs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-300 dark:border-zinc-700 p-8 text-center space-y-1">
                <p className="text-sm font-medium text-stone-700 dark:text-zinc-200">
                  No access logs match this filter yet.
                </p>
                <p className="text-xs text-stone-500 dark:text-zinc-400">
                  Each student or visitor is recorded automatically once per day when they open the
                  app while online.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 dark:border-zinc-800 text-[11px] font-semibold text-stone-500 dark:text-zinc-400">
                      <th className="py-2.5 pr-4">Visitor</th>
                      <th className="py-2.5 pr-4">Student Details</th>
                      <th className="py-2.5 pr-4">Device &amp; Mode</th>
                      <th className="py-2.5 pr-4">Time (EAT)</th>
                      {onDeleteAccessLog && <th className="py-2.5 text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-zinc-800/70 text-xs">
                    {filteredAccessLogs.map((entry) => (
                      <tr key={entry.id} className="hover:bg-stone-50/70 dark:hover:bg-zinc-900/40">
                        <td className="py-3 pr-4 align-top">
                          <div className="font-semibold text-stone-950 dark:text-white">
                            {entry.fullName}
                          </div>
                          <span
                            className={`inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                              entry.visitorType === 'admin'
                                ? 'bg-emerald-100 text-[#14532D] dark:bg-emerald-950/60 dark:text-emerald-300'
                                : entry.visitorType === 'student'
                                  ? 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-300'
                                  : 'bg-stone-100 text-stone-700 dark:bg-zinc-800 dark:text-zinc-300'
                            }`}
                          >
                            {entry.visitorType === 'admin'
                              ? 'Grand Admin'
                              : entry.visitorType === 'student'
                                ? 'Signed-In Student'
                                : 'Guest Visitor'}
                          </span>
                        </td>
                        <td className="py-3 pr-4 align-top text-stone-700 dark:text-zinc-300">
                          {entry.visitorType === 'guest' ? (
                            <span className="text-stone-400 dark:text-zinc-500">Not signed in</span>
                          ) : (
                            <div className="space-y-0.5">
                              {entry.regNumber && (
                                <p className="font-mono-tabular font-medium text-stone-900 dark:text-zinc-100">
                                  {entry.regNumber}
                                </p>
                              )}
                              {entry.email && <p>{entry.email}</p>}
                              {entry.program && (
                                <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                                  {entry.program}
                                  {entry.gender ? ` · ${entry.gender}` : ''}
                                </p>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="py-3 pr-4 align-top">
                          <div className="flex items-center gap-1.5 text-stone-800 dark:text-zinc-200">
                            <Smartphone className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span>{entry.deviceSummary}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 align-top font-mono-tabular text-stone-600 dark:text-zinc-300 whitespace-nowrap">
                          {entry.accessedAtLabel}
                        </td>
                        {onDeleteAccessLog && (
                          <td className="py-3 text-right align-top">
                            <button
                              type="button"
                              onClick={() => onDeleteAccessLog(entry.id)}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                              aria-label="Delete access log"
                              title="Remove log entry"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: Members Database (Admin-Only) */}
      {activeTab === 'members' && (
        <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                BUMSA Member Database (Admin Only)
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                Full student directory visible exclusively to the Association Admin and authorized
                delegates.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search member, reg. no..."
                  className="pl-8 pr-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                />
              </div>
              {adminSession.isPrimaryAdmin && onRegisterMember && (
                <button
                  type="button"
                  onClick={() => {
                    setNewMemError('');
                    setShowAdminRegForm((prev) => !prev);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  {showAdminRegForm ? (
                    <>
                      <X className="w-3.5 h-3.5" />
                      Close Form
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      Register Member
                    </>
                  )}
                </button>
              )}
              {onSyncMembers && (
                <button
                  type="button"
                  onClick={async () => {
                    setMemberActionFeedback('Syncing registrations from server...');
                    const res = await onSyncMembers();
                    setMemberActionFeedback(res.message);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-[#14532D]/40 bg-emerald-50/70 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40 text-[#14532D] dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Sync Members
                </button>
              )}
              <button
                type="button"
                onClick={onExportMembersCsv}
                className="px-3.5 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
              {onDeleteAllStudentRecords && (db.members.length > 0 || db.accounts.some((a) => !a.isPrimaryAdmin)) && (
                confirmDeleteAllMembers ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const res = onDeleteAllStudentRecords();
                        setConfirmDeleteAllMembers(false);
                        setConfirmDeleteMemberId(null);
                        setEditingMemberId(null);
                        setMemberActionFeedback(
                          res.ok
                            ? `Deleted all student member records and non-primary student accounts.`
                            : 'Could not delete student records.'
                        );
                      }}
                      className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold whitespace-nowrap"
                    >
                      Confirm Delete All
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteAllMembers(false)}
                      className="px-2.5 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteAllMembers(true)}
                    className="px-3.5 py-2 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete All Records
                  </button>
                )
              )}
            </div>
          </div>

          {cloudSyncState && (
            <div
              className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                cloudSyncState.status === 'connected'
                  ? 'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70'
                  : 'bg-sky-50/80 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800/70'
              }`}
            >
              <div className="space-y-0.5 text-xs">
                <p
                  className={`font-semibold ${
                    cloudSyncState.status === 'connected'
                      ? 'text-[#14532D] dark:text-emerald-300'
                      : 'text-sky-900 dark:text-sky-200'
                  }`}
                >
                  {cloudSyncState.status === 'connected'
                    ? `Firebase Cloud Connected (${cloudSyncState.email})`
                    : cloudSyncState.status === 'wrong_account'
                      ? `Wrong Google Account (${cloudSyncState.email}) — sign in with ${db.primaryAdminEmail}`
                      : cloudSyncState.status === 'offline'
                        ? 'Offline — showing saved local student records'
                        : 'Connect Google Cloud to pull every registered student from all phones'}
                </p>
                <p className="text-stone-600 dark:text-zinc-300">
                  {cloudSyncState.status === 'connected'
                    ? `${cloudSyncState.counts.members} cloud member form(s) · ${cloudSyncState.counts.accounts} cloud account(s)${cloudSyncState.lastSyncLabel ? ` · ${cloudSyncState.lastSyncLabel}` : ''}`
                    : `Total unified records shown: ${unifiedStudents.length}. Sign in with ${db.primaryAdminEmail} to stream every account and member registration live.`}
                </p>
                {cloudSyncState.error && (
                  <p className="text-red-700 dark:text-red-300 font-medium pt-0.5">
                    {cloudSyncState.error}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {cloudSyncState.status === 'connected' ? (
                  <>
                    {onSyncMembers && (
                      <button
                        type="button"
                        disabled={syncingStudents || cloudSyncState.busy}
                        onClick={() => void handleRefreshStudentsNow()}
                        className="px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 whitespace-nowrap"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${syncingStudents ? 'animate-spin' : ''}`}
                        />
                        {syncingStudents ? 'Pulling...' : 'Pull Cloud Now'}
                      </button>
                    )}
                    {onPushLocalToCloud && (
                      <button
                        type="button"
                        disabled={cloudSyncState.busy}
                        onClick={() => {
                          void onPushLocalToCloud().then((r) => {
                            setLastSyncBanner(r.message);
                            setMemberActionFeedback(r.message);
                          });
                        }}
                        className="px-3 py-2 rounded-lg border border-emerald-700/40 dark:border-emerald-700 bg-white/80 dark:bg-zinc-900 text-[#14532D] dark:text-emerald-300 text-xs font-semibold disabled:opacity-60 whitespace-nowrap"
                      >
                        {cloudSyncState.busy ? 'Backing up...' : 'Backup to Cloud'}
                      </button>
                    )}
                  </>
                ) : (
                  onConnectCloudSync && (
                    <button
                      type="button"
                      disabled={cloudSyncState.busy || cloudSyncState.status === 'offline'}
                      onClick={() => {
                        void onConnectCloudSync().then((res) => {
                          if (res.ok && !res.error) {
                            setMemberActionFeedback(
                              'Connected to Firebase Cloud! Loading all registrations...'
                            );
                          }
                        });
                      }}
                      className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 shrink-0"
                    >
                      <Cloud className="w-3.5 h-3.5" />
                      {cloudSyncState.busy
                        ? 'Connecting...'
                        : cloudSyncState.status === 'wrong_account'
                          ? 'Switch Google Account'
                          : 'Connect Google Cloud'}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          {memberActionFeedback && (
            <p className="text-xs font-medium text-[#14532D] dark:text-emerald-400">
              {memberActionFeedback}
            </p>
          )}

          {unifiedStudents.filter((s) => !s.memberId && !s.isPrimaryAdmin).length > 0 && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/25 p-3.5 space-y-2">
              <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                Portal Accounts Without Member Form ({unifiedStudents.filter((s) => !s.memberId && !s.isPrimaryAdmin).length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {unifiedStudents
                  .filter((s) => !s.memberId && !s.isPrimaryAdmin)
                  .map((student) => (
                    <div
                      key={student.key}
                      className="rounded-lg bg-white/80 dark:bg-zinc-900/70 border border-amber-200/80 dark:border-amber-900/50 p-2.5 text-xs flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-stone-950 dark:text-white truncate">
                          {student.fullName}
                        </p>
                        <p className="text-[11px] font-mono-tabular text-stone-600 dark:text-zinc-400 truncate">
                          {student.regNumber} · {student.email}
                        </p>
                      </div>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 shrink-0">
                        Account
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {showAdminRegForm && adminSession.isPrimaryAdmin && onRegisterMember && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setNewMemError('');
                const fullName = newMemFullName.trim();
                const regNumber = newMemRegNo.trim().toUpperCase();
                const email = newMemEmail.trim();
                const phone = newMemPhone.trim();
                const program = newMemProgram.trim();
                if (!fullName || !regNumber || !email || !phone || !program) {
                  setNewMemError('Please fill in all required member fields.');
                  return;
                }
                const res = onRegisterMember({
                  fullName,
                  regNumber,
                  email,
                  phone,
                  gender: newMemGender,
                  faculty: newMemFaculty.trim() || 'Faculty of Science & Education',
                  program,
                  yearOfStudy: newMemYear,
                  residence: newMemResidence.trim() || 'Nagongera Campus',
                  hostel: newMemResidence.trim() || undefined,
                  committee: newMemCommittee.trim() || 'General Member',
                  status: newMemStatus,
                  photoDataUrl: newMemPhoto || undefined,
                });
                if (!res.ok) {
                  setNewMemError(res.error || 'Could not register member.');
                  return;
                }
                setNewMemFullName('');
                setNewMemRegNo('');
                setNewMemEmail('');
                setNewMemPhone('');
                setNewMemGender('Brother');
                setNewMemProgram('');
                setNewMemYear('Year 1');
                setNewMemResidence('');
                setNewMemCommittee('General Member');
                setNewMemStatus('Active');
                setNewMemPhoto('');
                setShowAdminRegForm(false);
                setMemberActionFeedback(
                  `Registered ${fullName} (${regNumber}) as ${res.member?.status ?? newMemStatus}.`
                );
              }}
              className="rounded-xl border border-[#14532D]/30 dark:border-emerald-800 bg-[#FAF8F4] dark:bg-zinc-900/60 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-semibold text-stone-950 dark:text-white">
                    Register New BUMSA Member (Grand Admin)
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                    Saves directly to the member registry and syncs to the cloud database.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAdminRegForm(false)}
                  className="p-1 rounded-md text-stone-500 hover:bg-stone-200/70 dark:hover:bg-zinc-800"
                  aria-label="Close register member form"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {newMemError && (
                <p className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
                  {newMemError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={newMemFullName}
                  onChange={(e) => setNewMemFullName(e.target.value)}
                  placeholder="Full Name *"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
                <input
                  type="text"
                  required
                  value={newMemRegNo}
                  onChange={(e) => setNewMemRegNo(e.target.value)}
                  placeholder="Reg. Number (e.g. BU/UP/2025/0012) *"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm uppercase"
                />
                <input
                  type="email"
                  required
                  value={newMemEmail}
                  onChange={(e) => setNewMemEmail(e.target.value)}
                  placeholder="Email Address *"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
                <input
                  type="tel"
                  required
                  value={newMemPhone}
                  onChange={(e) => setNewMemPhone(e.target.value)}
                  placeholder="Phone Number (e.g. +256...) *"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
                <select
                  value={newMemGender}
                  onChange={(e) => setNewMemGender(e.target.value as MemberGender)}
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                >
                  <option value="Brother">Brother</option>
                  <option value="Sister">Sister</option>
                </select>
                <input
                  type="text"
                  value={newMemFaculty}
                  onChange={(e) => setNewMemFaculty(e.target.value)}
                  placeholder="Faculty"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
                <input
                  type="text"
                  required
                  value={newMemProgram}
                  onChange={(e) => setNewMemProgram(e.target.value)}
                  placeholder="Program (e.g. BSc. Education) *"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
                <select
                  value={newMemYear}
                  onChange={(e) => setNewMemYear(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                >
                  <option value="Year 1">Year 1</option>
                  <option value="Year 2">Year 2</option>
                  <option value="Year 3">Year 3</option>
                  <option value="Year 4">Year 4</option>
                  <option value="Postgraduate">Postgraduate</option>
                  <option value="Alumni (Graduated)">Alumni (Graduated)</option>
                </select>
                <input
                  type="text"
                  value={newMemResidence}
                  onChange={(e) => setNewMemResidence(e.target.value)}
                  placeholder="Hostel / Place of Residence"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
                <input
                  type="text"
                  value={newMemCommittee}
                  onChange={(e) => setNewMemCommittee(e.target.value)}
                  placeholder="Committee (e.g. General Member)"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
                <select
                  value={newMemStatus}
                  onChange={(e) => setNewMemStatus(e.target.value as MemberStatus)}
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                >
                  <option value="Active">Status: Active</option>
                  <option value="Pending">Status: Pending</option>
                  <option value="Alumni">Status: Alumni</option>
                </select>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold cursor-pointer hover:border-[#14532D] whitespace-nowrap">
                    <Camera className="w-3.5 h-3.5" />
                    {newMemPhoto ? 'Change Photo' : 'Photo (Opt.)'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const dataUrl = await readAndResizeImageFile(file, 480, 0.8);
                          setNewMemPhoto(dataUrl);
                        } catch {
                          setNewMemError('Could not load selected photo.');
                        }
                      }}
                    />
                  </label>
                  {newMemPhoto && (
                    <img
                      src={newMemPhoto}
                      alt="Member preview"
                      className="w-9 h-9 rounded-full object-cover border border-stone-300 dark:border-zinc-600 shrink-0"
                    />
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAdminRegForm(false)}
                  className="px-4 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold text-stone-700 dark:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Save Member
                </button>
              </div>
            </form>
          )}

          {latestIssuedDelegate && adminSession.isPrimaryAdmin && (
            <div className="p-4 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <p className="font-semibold text-[#14532D] dark:text-emerald-300">
                  Admin Access Active for {latestIssuedDelegate.fullName}
                </p>
                <p className="text-stone-700 dark:text-zinc-300">
                  Admin Email: <span className="font-mono-tabular font-semibold">{latestIssuedDelegate.email}</span>{' '}
                  · 5-Digit Passcode:{' '}
                  <span className="font-mono-tabular font-bold text-[#14532D] dark:text-emerald-300 tracking-wider">
                    {latestIssuedDelegate.passcode}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    copyPasscodeToClipboard(latestIssuedDelegate.id, latestIssuedDelegate.passcode)
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#14532D] text-white font-semibold inline-flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedDelegateId === latestIssuedDelegate.id ? 'Copied' : 'Copy Code'}
                </button>
                <button
                  type="button"
                  onClick={() => setLatestIssuedDelegate(null)}
                  className="px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 font-semibold"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-stone-200 dark:border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                  <th className="py-3 pr-4">Student &amp; Photo</th>
                  <th className="py-3 pr-4">Reg. No &amp; Grad Date</th>
                  <th className="py-3 pr-4">Committee &amp; Contact</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-zinc-800">
                {filteredMembers.map((m) => {
                  const initials = m.fullName
                    .split(' ')
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join('')
                    .toUpperCase();
                  const memberEmailLower = m.email.trim().toLowerCase();
                  const isPrimaryMember =
                    memberEmailLower === db.primaryAdminEmail.trim().toLowerCase();
                  const delegateRec = db.delegatedAdmins.find(
                    (d) => d.email.trim().toLowerCase() === memberEmailLower
                  );
                  const studentPhoto = resolveStudentPhoto(m.regNumber, m.email, m.photoDataUrl);
                  return (
                    <tr key={m.id}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          {studentPhoto ? (
                            <button
                              type="button"
                              onClick={() =>
                                setViewingStudentPhoto({
                                  fullName: m.fullName,
                                  regNumber: m.regNumber,
                                  subtitle: `${m.program} · ${m.yearOfStudy}`,
                                  email: m.email,
                                  phone: m.phone,
                                  status: m.status,
                                  photoDataUrl: studentPhoto,
                                })
                              }
                              title={`View photo of ${m.fullName}`}
                              className="group relative shrink-0 w-12 h-12 rounded-xl overflow-hidden border border-stone-200 dark:border-zinc-700 hover:ring-2 hover:ring-[#14532D] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
                            >
                              <img
                                src={studentPhoto}
                                alt={m.fullName}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute inset-0 bg-black/0 group-hover:bg-black/35 flex items-center justify-center transition-colors">
                                <Eye className="w-3.5 h-3.5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                              </span>
                            </button>
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-[#14532D] dark:text-emerald-300 flex items-center justify-center text-xs font-semibold shrink-0 border border-stone-200/70 dark:border-zinc-800">
                              {initials}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="font-semibold text-stone-900 dark:text-white">
                                {m.fullName}
                              </p>
                              {db.accounts.some(
                                (acc) =>
                                  acc.email.trim().toLowerCase() === memberEmailLower ||
                                  acc.regNumber.trim().toUpperCase() ===
                                    m.regNumber.trim().toUpperCase()
                              ) && (
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300">
                                  Has Account
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-stone-500 dark:text-zinc-400">
                              {m.program} · {m.yearOfStudy}
                            </p>
                            {studentPhoto && (
                              <button
                                type="button"
                                onClick={() =>
                                  setViewingStudentPhoto({
                                    fullName: m.fullName,
                                    regNumber: m.regNumber,
                                    subtitle: `${m.program} · ${m.yearOfStudy}`,
                                    email: m.email,
                                    phone: m.phone,
                                    status: m.status,
                                    photoDataUrl: studentPhoto,
                                  })
                                }
                                className="mt-0.5 text-[11px] font-semibold text-[#14532D] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                              >
                                <Eye className="w-3 h-3" />
                                View Photo
                              </button>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-mono-tabular text-xs">
                        <p>{m.regNumber}</p>
                        {m.graduationDate && (
                          <p className="text-[11px] text-stone-500">Grad: {m.graduationDate}</p>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-xs text-stone-600 dark:text-zinc-300">
                        <p>{m.committee}</p>
                        <p className="font-mono-tabular text-stone-500">
                          {m.phone} · {m.email}
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          value={m.status}
                          onChange={(e) =>
                            onUpdateMemberStatus(m.id, e.target.value as MemberStatus)
                          }
                          aria-label={`Status for ${m.fullName}`}
                          className="px-2.5 py-1 rounded-md border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium"
                        >
                          <option value="Active">Active</option>
                          <option value="Pending">Pending</option>
                          <option value="Alumni">Alumni</option>
                        </select>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMemberId(m.id);
                              setMemberEditMsg('');
                              setMemberEditDraft({
                                fullName: m.fullName,
                                regNumber: m.regNumber,
                                email: m.email,
                                phone: m.phone,
                                faculty: m.faculty,
                                program: m.program,
                                yearOfStudy: m.yearOfStudy,
                                residence: m.residence,
                                committee: m.committee,
                                graduationDate:
                                  m.graduationDate || estimateGraduationDate(m.yearOfStudy),
                                status: m.status,
                                photoDataUrl: studentPhoto,
                              });
                            }}
                            className="px-2 py-1 rounded-md border border-stone-300 dark:border-zinc-700 text-xs font-semibold hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1"
                            aria-label={`Edit ${m.fullName}`}
                          >
                            <Edit3 className="w-3 h-3" />
                            Edit
                          </button>
                          {confirmDeleteMemberId === m.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteMember(m.id);
                                  setConfirmDeleteMemberId(null);
                                  if (editingMemberId === m.id) {
                                    setEditingMemberId(null);
                                    setMemberEditDraft(null);
                                  }
                                  setMemberActionFeedback(
                                    `Deleted student record for ${m.fullName} (${m.regNumber}).`
                                  );
                                }}
                                className="px-2 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-semibold whitespace-nowrap"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteMemberId(null)}
                                className="px-2 py-1 rounded-md border border-stone-300 dark:border-zinc-700 text-xs font-semibold"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteMemberId(m.id)}
                              className="px-2 py-1 rounded-md border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                              aria-label={`Delete ${m.fullName}`}
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {editingMemberId && memberEditDraft && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setMemberEditMsg('');
                const res = onAdminUpdateMember(editingMemberId, memberEditDraft);
                if (!res.ok) {
                  setMemberEditMsg(res.error ?? 'Update failed.');
                } else {
                  setEditingMemberId(null);
                  setMemberEditDraft(null);
                  setMemberEditMsg('Member record, photo, and linked student account updated.');
                }
              }}
              className="p-5 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-stone-950 dark:text-white">
                  Admin Database Editor (Syncs Member &amp; Student Account)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingMemberId(null);
                    setMemberEditDraft(null);
                  }}
                  className="text-xs text-stone-500 hover:underline"
                >
                  Cancel
                </button>
              </div>
              <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 flex flex-wrap items-center gap-3">
                {memberEditDraft.photoDataUrl ? (
                  <button
                    type="button"
                    onClick={() =>
                      setViewingStudentPhoto({
                        fullName: memberEditDraft.fullName,
                        regNumber: memberEditDraft.regNumber,
                        subtitle: `${memberEditDraft.program} · ${memberEditDraft.yearOfStudy}`,
                        email: memberEditDraft.email,
                        phone: memberEditDraft.phone,
                        status: memberEditDraft.status,
                        photoDataUrl: memberEditDraft.photoDataUrl as string,
                      })
                    }
                    title="Click to view full-size photo"
                    className="shrink-0 w-14 h-14 rounded-xl overflow-hidden border border-stone-200 dark:border-zinc-700 hover:ring-2 hover:ring-[#14532D] transition-all"
                  >
                    <img
                      src={memberEditDraft.photoDataUrl}
                      alt={memberEditDraft.fullName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ) : (
                  <div className="w-12 h-12 rounded-full bg-stone-100 dark:bg-zinc-800 text-stone-500 flex items-center justify-center shrink-0">
                    <Camera className="w-4 h-4" />
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <label className="px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white font-semibold cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    {memberEditDraft.photoDataUrl ? 'Change Student Photo' : 'Upload Student Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        if (!file) return;
                        try {
                          const resized = await readAndResizeImageFile(file, 360, 0.82);
                          setMemberEditDraft({...memberEditDraft, photoDataUrl: resized});
                        } catch {
                          // Ignore malformed image
                        }
                      }}
                    />
                  </label>
                  {memberEditDraft.photoDataUrl && (
                    <button
                      type="button"
                      onClick={() => setMemberEditDraft({...memberEditDraft, photoDataUrl: null})}
                      className="text-red-600 hover:underline font-medium"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={memberEditDraft.fullName}
                  onChange={(e) =>
                    setMemberEditDraft({...memberEditDraft, fullName: e.target.value})
                  }
                  placeholder="Full Name"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                />
                <input
                  type="text"
                  required
                  value={memberEditDraft.regNumber}
                  onChange={(e) =>
                    setMemberEditDraft({...memberEditDraft, regNumber: e.target.value})
                  }
                  placeholder="Reg. Number"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-mono-tabular"
                />
                <input
                  type="email"
                  required
                  value={memberEditDraft.email}
                  onChange={(e) =>
                    setMemberEditDraft({...memberEditDraft, email: e.target.value})
                  }
                  placeholder="Email"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="tel"
                  required
                  value={memberEditDraft.phone}
                  onChange={(e) =>
                    setMemberEditDraft({...memberEditDraft, phone: e.target.value})
                  }
                  placeholder="Phone"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-mono-tabular"
                />
                <input
                  type="text"
                  value={memberEditDraft.program}
                  onChange={(e) =>
                    setMemberEditDraft({...memberEditDraft, program: e.target.value})
                  }
                  placeholder="Program"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                />
                <input
                  type="text"
                  value={memberEditDraft.faculty}
                  onChange={(e) =>
                    setMemberEditDraft({...memberEditDraft, faculty: e.target.value})
                  }
                  placeholder="Faculty"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <select
                  value={memberEditDraft.yearOfStudy}
                  onChange={(e) =>
                    setMemberEditDraft({
                      ...memberEditDraft,
                      yearOfStudy: e.target.value,
                      graduationDate: estimateGraduationDate(e.target.value),
                    })
                  }
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                >
                  <option value="Year 1">Year 1</option>
                  <option value="Year 2">Year 2</option>
                  <option value="Year 3">Year 3</option>
                  <option value="Year 4">Year 4</option>
                  <option value="Postgraduate">Postgraduate</option>
                  <option value="Alumni (Graduated)">Alumni (Graduated)</option>
                </select>
                <input
                  type="date"
                  value={memberEditDraft.graduationDate}
                  onChange={(e) =>
                    setMemberEditDraft({...memberEditDraft, graduationDate: e.target.value})
                  }
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-mono-tabular"
                />
                <input
                  type="text"
                  value={memberEditDraft.residence}
                  onChange={(e) =>
                    setMemberEditDraft({...memberEditDraft, residence: e.target.value})
                  }
                  placeholder="Hostel / Residence"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                />
                <select
                  value={memberEditDraft.status}
                  onChange={(e) =>
                    setMemberEditDraft({
                      ...memberEditDraft,
                      status: e.target.value as MemberStatus,
                    })
                  }
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                >
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Alumni">Alumni</option>
                </select>
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold"
              >
                Save Member Changes
              </button>
            </form>
          )}
          {memberEditMsg && (
            <p className="text-xs font-medium text-[#14532D] dark:text-emerald-400">
              {memberEditMsg}
            </p>
          )}
        </div>
      )}

      {/* TAB 3: Donations Database (Admin-Only) */}
      {activeTab === 'donations' && (
        <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                Treasury Donations Database (Admin Only)
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                Verify Mobile Money / Bank transactions and download official treasury ledgers.
                Official Treasury &amp; Collections line:{' '}
                <span className="font-mono-tabular font-semibold text-[#14532D] dark:text-emerald-400">
                  +256752637862
                </span>
                .
              </p>
            </div>
            <button
              type="button"
              onClick={onExportDonationsCsv}
              className="px-3.5 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-stone-200 dark:border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                  <th className="py-3 pr-4">Receipt</th>
                  <th className="py-3 pr-4">Donor</th>
                  <th className="py-3 pr-4">Fund &amp; Ref</th>
                  <th className="py-3 pr-4 text-right">Amount (UGX)</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-zinc-800">
                {db.donations.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 pr-4 font-mono-tabular text-xs">{d.receiptCode}</td>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-stone-900 dark:text-white">
                        {d.isAnonymous ? 'Anonymous' : d.donorName}
                      </p>
                      <p className="text-xs text-stone-500">{d.donorContact}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-stone-600 dark:text-zinc-300">
                      {d.category} · {d.method} ({d.reference})
                    </td>
                    <td className="py-3 pr-4 text-right font-mono-tabular font-semibold">
                      {d.amountUgx.toLocaleString()}
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleVerifyDonation(d.id)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1 ${
                            d.verified
                              ? 'bg-emerald-50 text-[#14532D] dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                          {d.verified ? 'Verified' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteDonation(d.id)}
                          className="p-1.5 rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                          aria-label={`Delete donation ${d.receiptCode}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Campus Live Feed & BUMSA WhatsApp Groups */}
      {activeTab === 'livefeed' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Live Feed Column */}
          <div className="lg:col-span-6 space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!feedTitle.trim() || !feedMsg.trim() || feedUploadingVideo) return;
                onAddLiveFeed({
                  title: feedTitle.trim(),
                  category: feedCat,
                  message: feedMsg.trim(),
                  eventVenue: feedVenue.trim() || undefined,
                  eventTime: feedTime.trim() || undefined,
                  imageDataUrl: feedPhotos[0] || undefined,
                  photoGallery: feedPhotos.length > 0 ? feedPhotos : undefined,
                  videoDataUrl: feedVideoDataUrl || undefined,
                  videoUrl: feedVideoUrl.trim() || undefined,
                  streamUrl: feedStreamUrl.trim() || undefined,
                  isLiveNow: feedIsLive,
                });
                setFeedTitle('');
                setFeedMsg('');
                setFeedVenue('');
                setFeedTime('');
                setFeedStreamUrl('');
                setFeedVideoUrl('');
                setFeedVideoDataUrl('');
                setFeedVideoStatus('');
                setFeedPhotos([]);
                setFeedIsLive(true);
              }}
              className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
                Publish Ongoing Event, Video, Photo or Live Update
              </h2>
              <input
                type="text"
                required
                value={feedTitle}
                onChange={(e) => setFeedTitle(e.target.value)}
                placeholder="Headline (e.g. Campus Halqah Happening Now)"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
              <div className="flex flex-wrap items-center gap-4">
                <select
                  value={feedCat}
                  onChange={(e) => setFeedCat(e.target.value as LiveFeedCategory)}
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                >
                  <option value="Ongoing Event">Ongoing Event</option>
                  <option value="Campus Update">Campus Update</option>
                  <option value="Jumu'ah Live">Jumu&apos;ah Live</option>
                  <option value="Event Broadcast">Event Broadcast</option>
                  <option value="Urgent Notice">Urgent Notice</option>
                </select>
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={feedIsLive}
                    onChange={(e) => setFeedIsLive(e.target.checked)}
                    className="accent-[#14532D]"
                  />
                  Mark as LIVE right now
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={feedVenue}
                  onChange={(e) => setFeedVenue(e.target.value)}
                  placeholder="Venue (e.g. Masjid Nagongera)"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
                <input
                  type="text"
                  value={feedTime}
                  onChange={(e) => setFeedTime(e.target.value)}
                  placeholder="Time / Schedule (e.g. Today, 2:00 PM)"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
              </div>
              <textarea
                rows={3}
                required
                value={feedMsg}
                onChange={(e) => setFeedMsg(e.target.value)}
                placeholder="Write details about the ongoing event or update for all visitors..."
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="url"
                  value={feedVideoUrl}
                  onChange={(e) => setFeedVideoUrl(e.target.value)}
                  placeholder="YouTube or Video URL (optional)"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
                <input
                  type="url"
                  value={feedStreamUrl}
                  onChange={(e) => setFeedStreamUrl(e.target.value)}
                  placeholder="Live stream / Meet URL (optional)"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F4] dark:bg-zinc-900 space-y-2">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-800 dark:text-zinc-200 cursor-pointer">
                    <ImageIcon className="w-3.5 h-3.5 text-[#14532D] dark:text-emerald-400" />
                    Upload Photos (multiple)
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={async (ev) => {
                        const files = Array.from(ev.target.files ?? []);
                        if (files.length === 0) return;
                        const compressedList: string[] = [];
                        for (const file of files.slice(0, 8)) {
                          try {
                            const compressed = await readAndResizeImageFile(file, 900, 0.78);
                            compressedList.push(compressed);
                          } catch {
                            // Ignore malformed image
                          }
                        }
                        if (compressedList.length > 0) {
                          setFeedPhotos((prev) => [...prev, ...compressedList].slice(0, 10));
                        }
                        ev.target.value = '';
                      }}
                    />
                  </label>
                  <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                    Up to 10 photos per update.
                  </p>
                </div>

                <div className="p-3 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F4] dark:bg-zinc-900 space-y-2">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-800 dark:text-zinc-200 cursor-pointer">
                    <Video className="w-3.5 h-3.5 text-[#14532D] dark:text-emerald-400" />
                    {feedUploadingVideo ? 'Uploading Video...' : 'Upload Video Clip'}
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      disabled={feedUploadingVideo}
                      onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        if (!file) return;
                        setFeedUploadingVideo(true);
                        setFeedVideoStatus('Uploading video...');
                        try {
                          const res = await onUploadLiveFeedVideo(file);
                          if (res.ok && res.url) {
                            setFeedVideoDataUrl(res.url);
                            setFeedVideoStatus(`Attached: ${file.name}`);
                          } else {
                            setFeedVideoStatus(res.error || 'Could not upload video.');
                          }
                        } catch {
                          setFeedVideoStatus('Could not read video file.');
                        } finally {
                          setFeedUploadingVideo(false);
                          ev.target.value = '';
                        }
                      }}
                    />
                  </label>
                  <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                    {feedVideoStatus || 'MP4, WebM or MOV (up to 15 MB).'}
                  </p>
                </div>
              </div>

              {feedPhotos.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {feedPhotos.map((photo, pIdx) => (
                    <div key={`draft-photo-${pIdx}`} className="relative w-16 h-16">
                      <img
                        src={photo}
                        alt={`Selected photo ${pIdx + 1}`}
                        className="w-full h-full rounded-lg object-cover border border-stone-200 dark:border-zinc-700"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFeedPhotos((prev) => prev.filter((_, i) => i !== pIdx))
                        }
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center"
                        aria-label={`Remove photo ${pIdx + 1}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {feedVideoDataUrl && (
                <div className="space-y-1.5">
                  <video
                    src={feedVideoDataUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full max-h-48 rounded-xl bg-black border border-stone-200 dark:border-zinc-800"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setFeedVideoDataUrl('');
                      setFeedVideoStatus('');
                    }}
                    className="text-xs text-red-600 hover:underline font-medium"
                  >
                    Remove attached video
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={feedUploadingVideo}
                className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] disabled:opacity-60 text-white text-sm font-semibold"
              >
                {feedUploadingVideo ? 'Uploading Video...' : 'Publish to Website Live Feed'}
              </button>
            </form>

            <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-3">
              <h3 className="font-display text-base font-semibold">
                Manage Live Feed, Photos &amp; Videos
              </h3>
              <div className="divide-y divide-stone-200 dark:divide-zinc-800">
                {db.liveFeed.map((item) => {
                  const existingPhotos = getFeedPhotos(item);
                  const editStatus = feedEditVideoStatus[item.id];
                  return (
                    <div key={item.id} className="py-3 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          {existingPhotos[0] && (
                            <img
                              src={existingPhotos[0]}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 rounded-lg object-cover border border-stone-200 dark:border-zinc-700 shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-stone-900 dark:text-white">
                              {item.title}
                            </p>
                            <p className="text-xs text-stone-500 mt-0.5">
                              {item.category} · {item.postedAt} ·{' '}
                              {item.isLiveNow ? 'LIVE Badge On' : 'Archived'}
                              {existingPhotos.length > 0
                                ? ` · ${existingPhotos.length} photo${existingPhotos.length === 1 ? '' : 's'}`
                                : ''}
                              {item.videoDataUrl || item.videoUrl ? ' · Video attached' : ''}
                            </p>
                            {(item.eventVenue || item.eventTime) && (
                              <p className="text-[11px] text-[#14532D] dark:text-emerald-400">
                                {[item.eventVenue, item.eventTime].filter(Boolean).join(' · ')}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onToggleLiveFeed(item.id)}
                            className="px-2.5 py-1 rounded border border-stone-300 dark:border-zinc-700 text-xs font-semibold hover:bg-stone-50 dark:hover:bg-zinc-800"
                          >
                            {item.isLiveNow ? 'End Live' : 'Set Live'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteLiveFeed(item.id)}
                            className="p-1.5 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                            aria-label={`Delete live feed item ${item.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-stone-300 dark:border-zinc-700 font-semibold cursor-pointer hover:bg-stone-50 dark:hover:bg-zinc-800">
                          <Camera className="w-3.5 h-3.5 text-[#14532D] dark:text-emerald-400" />
                          {existingPhotos.length > 0 ? 'Add Photos' : 'Attach Photos'}
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={async (ev) => {
                              const files = Array.from(ev.target.files ?? []);
                              if (files.length === 0) return;
                              const added: string[] = [];
                              for (const file of files.slice(0, 8)) {
                                try {
                                  const compressed = await readAndResizeImageFile(file, 900, 0.78);
                                  added.push(compressed);
                                } catch {
                                  // Ignore malformed image
                                }
                              }
                              if (added.length > 0) {
                                const merged = [...existingPhotos, ...added].slice(0, 10);
                                onUpdateLiveFeed(item.id, {
                                  imageDataUrl: merged[0],
                                  photoGallery: merged,
                                });
                              }
                              ev.target.value = '';
                            }}
                          />
                        </label>
                        <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-stone-300 dark:border-zinc-700 font-semibold cursor-pointer hover:bg-stone-50 dark:hover:bg-zinc-800">
                          <Video className="w-3.5 h-3.5 text-[#14532D] dark:text-emerald-400" />
                          {item.videoDataUrl ? 'Replace Video' : 'Attach Video'}
                          <input
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime"
                            className="hidden"
                            onChange={async (ev) => {
                              const file = ev.target.files?.[0];
                              if (!file) return;
                              setFeedEditVideoStatus((prev) => ({
                                ...prev,
                                [item.id]: 'Uploading video...',
                              }));
                              try {
                                const res = await onUploadLiveFeedVideo(file);
                                if (res.ok && res.url) {
                                  onUpdateLiveFeed(item.id, {videoDataUrl: res.url});
                                  setFeedEditVideoStatus((prev) => ({
                                    ...prev,
                                    [item.id]: 'Video saved.',
                                  }));
                                } else {
                                  setFeedEditVideoStatus((prev) => ({
                                    ...prev,
                                    [item.id]: res.error || 'Upload failed.',
                                  }));
                                }
                              } catch {
                                setFeedEditVideoStatus((prev) => ({
                                  ...prev,
                                  [item.id]: 'Could not read video.',
                                }));
                              } finally {
                                ev.target.value = '';
                              }
                            }}
                          />
                        </label>
                        {existingPhotos.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateLiveFeed(item.id, {imageDataUrl: null, photoGallery: null})
                            }
                            className="text-red-600 hover:underline font-medium"
                          >
                            Remove Photos
                          </button>
                        )}
                        {item.videoDataUrl && (
                          <button
                            type="button"
                            onClick={() => onUpdateLiveFeed(item.id, {videoDataUrl: null})}
                            className="text-red-600 hover:underline font-medium"
                          >
                            Remove Video
                          </button>
                        )}
                      </div>
                      {editStatus && (
                        <p className="text-[11px] text-[#14532D] dark:text-emerald-400 font-medium">
                          {editStatus}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* WhatsApp Groups Manager Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
                  BUMSA WhatsApp Group Links
                </h2>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                  Paste each group&apos;s invite link so members just tap and join. When a link
                  expires, click Mark Expired to hide it or paste the new link and save.
                </p>
              </div>

              <div className="divide-y divide-stone-200 dark:divide-zinc-800">
                {db.whatsappGroups.map((grp) => {
                  const savedSafeUrl = getSafeWhatsappInviteUrl(grp.inviteUrl);
                  const draft = waDrafts[grp.id] ?? {inviteUrl: grp.inviteUrl};
                  const updatedLabel = formatLinkUpdatedDate(grp.linkUpdatedAt);
                  return (
                    <div key={grp.id} className="py-4 first:pt-0 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-stone-900 dark:text-white">
                              {grp.name}
                            </p>
                            <span
                              className={`text-[11px] font-semibold ${
                                savedSafeUrl
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {savedSafeUrl ? 'Active link' : 'No link / Expired'}
                            </span>
                          </div>
                          <p className="text-xs text-stone-500 dark:text-zinc-400">
                            {grp.audience}
                            {updatedLabel ? ` · Updated ${updatedLabel}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteWhatsappGroup(grp.id)}
                          className="p-1 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                          aria-label={`Remove ${grp.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-2">
                        <div className="relative">
                          <Link2 className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="url"
                            value={draft.inviteUrl}
                            onChange={(e) =>
                              setWaDrafts((prev) => ({
                                ...prev,
                                [grp.id]: {
                                  inviteUrl: e.target.value,
                                  saved: false,
                                  cleared: false,
                                  error: undefined,
                                  warning: undefined,
                                },
                              }))
                            }
                            placeholder="https://chat.whatsapp.com/..."
                            className="w-full pl-8 pr-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                          />
                        </div>

                        {draft.error && (
                          <p className="text-[11px] text-red-600 dark:text-red-400">
                            {draft.error}
                          </p>
                        )}
                        {!draft.error && draft.warning && (
                          <p className="text-[11px] text-amber-700 dark:text-amber-400">
                            {draft.warning}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const check = validateWhatsappInviteUrl(draft.inviteUrl);
                              if (!check.valid) {
                                setWaDrafts((prev) => ({
                                  ...prev,
                                  [grp.id]: {
                                    ...draft,
                                    saved: false,
                                    cleared: false,
                                    error: check.error,
                                    warning: undefined,
                                  },
                                }));
                                return;
                              }
                              onUpdateWhatsappGroup(grp.id, {
                                inviteUrl: check.normalized,
                                linkUpdatedAt: new Date().toISOString(),
                              });
                              setWaDrafts((prev) => ({
                                ...prev,
                                [grp.id]: {
                                  inviteUrl: check.normalized,
                                  saved: Boolean(check.normalized),
                                  cleared: !check.normalized,
                                  error: undefined,
                                  warning: check.warning,
                                },
                              }));
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold transition-colors"
                          >
                            {draft.saved ? 'Link Saved' : 'Save Link'}
                          </button>

                          {savedSafeUrl && (
                            <>
                              <a
                                href={savedSafeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-medium text-stone-700 dark:text-zinc-200 inline-flex items-center gap-1"
                              >
                                Test Link
                                <ExternalLink className="w-3 h-3" />
                              </a>
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateWhatsappGroup(grp.id, {
                                    inviteUrl: '',
                                    linkUpdatedAt: new Date().toISOString(),
                                  });
                                  setWaDrafts((prev) => ({
                                    ...prev,
                                    [grp.id]: {
                                      inviteUrl: '',
                                      saved: false,
                                      cleared: true,
                                      error: undefined,
                                      warning: undefined,
                                    },
                                  }));
                                }}
                                className="px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800/70 hover:bg-amber-50 dark:hover:bg-amber-950/30 text-xs font-medium text-amber-800 dark:text-amber-300"
                              >
                                Mark Expired / Clear
                              </button>
                            </>
                          )}

                          {draft.cleared && !savedSafeUrl && (
                            <span className="text-[11px] text-amber-700 dark:text-amber-400">
                              Expired link cleared. Paste the new link above when ready.
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!waNewName.trim()) return;
                const check = validateWhatsappInviteUrl(waNewUrl);
                if (!check.valid) {
                  setWaNewError(check.error ?? 'Invalid invite link.');
                  return;
                }
                setWaNewError('');
                onAddWhatsappGroup({
                  name: waNewName.trim(),
                  audience: waNewAudience,
                  adminPhone: '256752637862',
                  inviteUrl: check.normalized,
                  linkUpdatedAt: check.normalized ? new Date().toISOString() : undefined,
                  description:
                    waNewDesc.trim() ||
                    'Official BUMSA Nagongera campus WhatsApp communication channel.',
                });
                setWaNewName('');
                setWaNewUrl('');
                setWaNewDesc('');
              }}
              className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-3"
            >
              <h3 className="font-display text-base font-semibold">Add New WhatsApp Group</h3>
              <input
                type="text"
                required
                value={waNewName}
                onChange={(e) => setWaNewName(e.target.value)}
                placeholder="Group Name (e.g. BUMSA Year 1 Freshers)"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
              <select
                value={waNewAudience}
                onChange={(e) => setWaNewAudience(e.target.value as WhatsappGroupAudience)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              >
                <option value="All Members">All Members</option>
                <option value="Brothers">Brothers</option>
                <option value="Sisters">Sisters</option>
                <option value="Academics">Academics</option>
                <option value="Welfare">Welfare</option>
              </select>
              <div className="space-y-1">
                <input
                  type="url"
                  value={waNewUrl}
                  onChange={(e) => {
                    setWaNewUrl(e.target.value);
                    if (waNewError) setWaNewError('');
                  }}
                  placeholder="WhatsApp invite link (https://chat.whatsapp.com/...)"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
                {waNewError && (
                  <p className="text-[11px] text-red-600 dark:text-red-400">{waNewError}</p>
                )}
              </div>
              <textarea
                rows={2}
                value={waNewDesc}
                onChange={(e) => setWaNewDesc(e.target.value)}
                placeholder="Brief group description..."
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-sm font-semibold"
              >
                Add WhatsApp Group
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 5: Events */}
      {activeTab === 'events' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!evtTitle.trim()) return;
              onAddEvent({
                title: evtTitle.trim(),
                category: evtCategory,
                date: evtDate,
                startTime: evtStart,
                endTime: evtEnd,
                venue: evtVenue.trim(),
                speaker: evtSpeaker.trim() || 'BUMSA Executive',
                capacity: Number(evtCapacity) || 100,
                description: evtDesc.trim(),
                status: 'Upcoming',
              });
              setEvtTitle('');
              setEvtSpeaker('');
              setEvtDesc('');
            }}
            className="lg:col-span-5 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4"
          >
            <div>
              <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#14532D]" />
                Upload Islamic Calendar / Campus Event
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
                The 4 recurring Nagongera programs (Daily 5 Prayers, Friday Sermons, Friday Night
                Town Mosque Darasa &amp; Weekly Sunday Darasa) are seeded. Upload additional Islamic
                calendar events (Ramadan, Eid, Ashura, etc.) here.
              </p>
            </div>
            <input
              type="text"
              required
              value={evtTitle}
              onChange={(e) => setEvtTitle(e.target.value)}
              placeholder="Event Title"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={evtCategory}
                onChange={(e) => setEvtCategory(e.target.value as EventCategory)}
                className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              >
                <option value="Jumu'ah">Jumu&apos;ah</option>
                <option value="Halqah">Halqah</option>
                <option value="Charity">Charity</option>
                <option value="Seminar">Seminar</option>
                <option value="General">General</option>
              </select>
              <input
                type="date"
                value={evtDate}
                onChange={(e) => setEvtDate(e.target.value)}
                className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono-tabular"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input
                type="time"
                value={evtStart}
                onChange={(e) => setEvtStart(e.target.value)}
                className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono-tabular"
              />
              <input
                type="time"
                value={evtEnd}
                onChange={(e) => setEvtEnd(e.target.value)}
                className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono-tabular"
              />
              <input
                type="number"
                value={evtCapacity}
                onChange={(e) => setEvtCapacity(e.target.value)}
                placeholder="Cap"
                className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono-tabular"
              />
            </div>
            <input
              type="text"
              value={evtVenue}
              onChange={(e) => setEvtVenue(e.target.value)}
              placeholder="Venue"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            />
            <input
              type="text"
              value={evtSpeaker}
              onChange={(e) => setEvtSpeaker(e.target.value)}
              placeholder="Speaker / Coordinator"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            />
            <textarea
              rows={3}
              value={evtDesc}
              onChange={(e) => setEvtDesc(e.target.value)}
              placeholder="Event details..."
              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-sm font-semibold"
            >
              Publish Event
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
              Scheduled Events
            </h2>
            <div className="divide-y divide-stone-200 dark:divide-zinc-800">
              {db.events.map((evt) => (
                <div key={evt.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono-tabular text-stone-500 dark:text-zinc-400">
                      {evt.date} · {evt.startTime}–{evt.endTime} · {evt.category}
                    </p>
                    <p className="font-semibold text-stone-900 dark:text-white">{evt.title}</p>
                    <p className="text-xs text-stone-500 dark:text-zinc-400">
                      {evt.venue} · {evt.rsvps.length}/{evt.capacity} RSVPs
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteEvent(evt.id)}
                    className="p-1.5 rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    aria-label={`Delete ${evt.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: Announcements & Reminders */}
      {activeTab === 'communications' && (() => {
        const nagongeraWaGroup =
          db.whatsappGroups.find((g) => g.id === 'wa-nagongera') ??
          db.whatsappGroups.find((g) => g.name.toLowerCase().includes('nagongera'));
        const safeNagongeraGroupUrl = getSafeWhatsappInviteUrl(nagongeraWaGroup?.inviteUrl);

        const copyWhatsappText = async (text: string): Promise<boolean> => {
          try {
            if (navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(text);
              return true;
            }
          } catch {
            // Clipboard permission may be restricted inside some iframes/browsers
          }
          return false;
        };

        return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            {lastPostedWhatsappDraft && (
              <div className="bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-300 dark:border-emerald-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-[#14532D] text-white flex items-center justify-center shrink-0 mt-0.5">
                      <MessageCircle className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-stone-950 dark:text-white">
                        Ready to Post in BUMSA Nagongera Group
                      </h3>
                      <p className="text-xs text-stone-600 dark:text-zinc-300 mt-0.5">
                        {lastPostedWhatsappDraft.copied
                          ? 'Formatted and copied to your clipboard. Tap below to send it in WhatsApp.'
                          : 'Your announcement is live on the app. Tap below to send the formatted message in WhatsApp.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLastPostedWhatsappDraft(null)}
                    className="p-1 rounded-md text-stone-500 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 shrink-0"
                    aria-label="Dismiss WhatsApp share card"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <pre className="whitespace-pre-wrap break-words text-[11px] leading-relaxed font-sans bg-white dark:bg-[#121916] border border-emerald-200 dark:border-emerald-900/70 rounded-xl p-3 text-stone-800 dark:text-zinc-200 max-h-40 overflow-y-auto">
                  {lastPostedWhatsappDraft.message}
                </pre>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={buildWhatsappShareHref(lastPostedWhatsappDraft.message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Send via WhatsApp
                  </a>
                  {safeNagongeraGroupUrl ? (
                    <a
                      href={safeNagongeraGroupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#14532D] text-[#14532D] dark:border-emerald-500 dark:text-emerald-300 bg-white dark:bg-zinc-900 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/30 text-xs font-semibold transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open BUMSA Nagongera Group
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveTab('livefeed')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 hover:border-[#14532D] text-xs font-semibold transition-colors"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      Set Group Link
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      const copied = await copyWhatsappText(lastPostedWhatsappDraft.message);
                      if (copied) {
                        setLastPostedWhatsappDraft((prev) =>
                          prev ? {...prev, copied: true} : prev
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-semibold transition-colors"
                  >
                    {lastPostedWhatsappDraft.copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Message
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const trimmedTitle = annTitle.trim();
                const trimmedBody = annBody.trim();
                if (!trimmedTitle || !trimmedBody) return;
                const currentLeaders = getCurrentTermLeaders(
                  db.leaders,
                  db.currentLeadershipTerm
                );
                const selectedLeaders = currentLeaders.filter((l) =>
                  annLeaderIds.includes(l.id)
                );
                const leadAuthor = selectedLeaders[0];
                const categorySnapshot = annCat;
                onAddAnnouncement({
                  title: trimmedTitle,
                  body: trimmedBody,
                  category: categorySnapshot,
                  authorName: leadAuthor ? leadAuthor.fullName : 'BUMSA Nagongera',
                  authorRole: leadAuthor ? leadAuthor.title : 'BUMSA Nagongera Office',
                  leadershipTerm: db.currentLeadershipTerm,
                  concernedLeaderIds:
                    annLeaderIds.length > 0 ? annLeaderIds : undefined,
                  pinned: annPinned,
                });
                const whatsappMessage = formatAnnouncementForWhatsapp({
                  title: trimmedTitle,
                  body: trimmedBody,
                  category: categorySnapshot,
                });
                setLastPostedWhatsappDraft({
                  title: trimmedTitle,
                  message: whatsappMessage,
                  copied: false,
                });
                void copyWhatsappText(whatsappMessage).then((copied) => {
                  if (copied) {
                    setLastPostedWhatsappDraft((prev) =>
                      prev && prev.message === whatsappMessage
                        ? {...prev, copied: true}
                        : prev
                    );
                  }
                });
                setAnnTitle('');
                setAnnBody('');
                setAnnPinned(false);
                setAnnLeaderIds([]);
              }}
              className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                Publish Announcement
              </h2>
              <input
                type="text"
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Announcement headline"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
              <div className="flex items-center gap-4">
                <select
                  value={annCat}
                  onChange={(e) => setAnnCat(e.target.value as AnnouncementCategory)}
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                >
                  <option value="Official">Official</option>
                  <option value="Jumu'ah">Jumu&apos;ah</option>
                  <option value="Academic">Academic</option>
                  <option value="Welfare">Welfare</option>
                  <option value="Urgent">Urgent</option>
                </select>
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={annPinned}
                    onChange={(e) => setAnnPinned(e.target.checked)}
                    className="accent-[#14532D]"
                  />
                  Pin to top
                </label>
              </div>
              <textarea
                rows={3}
                required
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder="Announcement message..."
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-stone-700 dark:text-zinc-200">
                    Concerned Leaders ({db.currentLeadershipTerm})
                  </p>
                  {annLeaderIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setAnnLeaderIds([])}
                      className="text-[11px] font-medium text-[#14532D] dark:text-emerald-400 hover:underline"
                    >
                      Auto-match instead
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                  Select the office bearers concerned with this announcement, or leave unselected
                  to automatically show the relevant current-year leaders.
                </p>
                <div className="max-h-40 overflow-y-auto flex flex-wrap gap-1.5 p-2 rounded-lg border border-stone-200 dark:border-zinc-700 bg-[#FAF8F4] dark:bg-zinc-900/60">
                  {getCurrentTermLeaders(db.leaders, db.currentLeadershipTerm).map((ldr) => {
                    const checked = annLeaderIds.includes(ldr.id);
                    return (
                      <button
                        key={ldr.id}
                        type="button"
                        onClick={() =>
                          setAnnLeaderIds((prev) =>
                            prev.includes(ldr.id)
                              ? prev.filter((id) => id !== ldr.id)
                              : [...prev, ldr.id]
                          )
                        }
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors text-left ${
                          checked
                            ? 'bg-[#14532D] text-white border-[#14532D]'
                            : 'bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 border-stone-200 dark:border-zinc-700 hover:border-[#14532D]'
                        }`}
                      >
                        {ldr.fullName} · {ldr.title}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-sm font-semibold"
              >
                Post Announcement
              </button>
              <p className="text-[11px] text-stone-500 dark:text-zinc-400 leading-relaxed">
                Publishing saves it on the app immediately and prepares the formatted message for
                one-tap posting in the <span className="font-semibold">BUMSA Nagongera Group</span>.
                WhatsApp requires you to tap Send inside the group.
              </p>
            </form>

            <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold">Manage Announcements</h3>
                {safeNagongeraGroupUrl ? (
                  <a
                    href={safeNagongeraGroupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#14532D] dark:text-emerald-400 hover:underline shrink-0"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Nagongera Group
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveTab('livefeed')}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 dark:text-zinc-400 hover:text-[#14532D] dark:hover:text-emerald-400 shrink-0"
                  >
                    <Link2 className="w-3 h-3" />
                    Set Group Link
                  </button>
                )}
              </div>
              <div className="divide-y divide-stone-200 dark:divide-zinc-800">
                {db.announcements.map((a) => {
                  const concerned = resolveAnnouncementLeaders(
                    a,
                    db.leaders,
                    db.currentLeadershipTerm
                  );
                  const waMessage = formatAnnouncementForWhatsapp({
                    title: a.title,
                    body: a.body,
                    category: a.category,
                    publishedAt: a.publishedAt,
                  });
                  const isCopied = copiedAnnouncementId === a.id;
                  return (
                  <div key={a.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{a.title}</p>
                      <p className="text-xs text-stone-500">
                        {a.category} · {a.publishedAt}
                      </p>
                      {concerned.length > 0 && (
                        <p className="text-[11px] text-[#14532D] dark:text-emerald-400 truncate mt-0.5">
                          {concerned.map((l) => `${l.fullName} (${l.title})`).join(', ')}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await copyWhatsappText(waMessage);
                          if (ok) {
                            setCopiedAnnouncementId(a.id);
                            setTimeout(() => {
                              setCopiedAnnouncementId((cur) => (cur === a.id ? null : cur));
                            }, 2000);
                          }
                        }}
                        className="p-1.5 rounded-md border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:border-[#14532D] hover:text-[#14532D] dark:hover:text-emerald-400"
                        title="Copy message for WhatsApp"
                        aria-label="Copy message for WhatsApp"
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <a
                        href={buildWhatsappShareHref(waMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-md border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-[#14532D] dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
                        title="Share to WhatsApp"
                        aria-label="Share to WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onTogglePinAnnouncement(a.id)}
                        className={`p-1.5 rounded-md border ${
                          a.pinned
                            ? 'border-[#14532D] text-[#14532D] bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : 'border-stone-200 dark:border-zinc-700 text-stone-500'
                        }`}
                        title="Toggle pin"
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteAnnouncement(a.id)}
                        className="p-1.5 rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {(() => {
              const latestTafsir = db.reminders
                .filter((r) => r.id.startsWith('ibn-kathir-'))
                .sort((a, b) => b.date.localeCompare(a.date))[0];
              return (
                <div className="bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-stone-950 dark:text-white">
                        Daily Auto-Post · Tafsir Ibn Kathir
                      </h3>
                      <p className="text-xs text-stone-600 dark:text-zinc-300 mt-0.5">
                        A Qur&apos;an verse, translation, and commentary from Tafsir Ibn Kathir
                        posts automatically every day (Kampala time).
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={tafsirRefreshBusy || !adminAuth}
                      onClick={async () => {
                        if (!adminAuth) return;
                        setTafsirRefreshBusy(true);
                        setTafsirRefreshMsg('');
                        try {
                          const res = await fetch('/api/admin/daily-tafsir/refresh', {
                            method: 'POST',
                            headers: {'Content-Type': 'application/json'},
                            body: JSON.stringify({auth: adminAuth}),
                          });
                          const data = (await res.json()) as {
                            ok?: boolean;
                            error?: string;
                            reminder?: {title?: string};
                          };
                          if (!res.ok || !data.ok) {
                            setTafsirRefreshMsg(
                              data.error || 'Could not refresh today’s verse right now.'
                            );
                          } else {
                            if (onForceSync) {
                              await onForceSync();
                            }
                            setTafsirRefreshMsg(
                              `Updated: ${data.reminder?.title || 'Today’s Tafsir Ibn Kathir verse'}`
                            );
                          }
                        } catch {
                          setTafsirRefreshMsg('Network error while contacting Tafsir service.');
                        } finally {
                          setTafsirRefreshBusy(false);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] disabled:opacity-60 text-white text-xs font-semibold shrink-0"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${tafsirRefreshBusy ? 'animate-spin' : ''}`}
                      />
                      {tafsirRefreshBusy ? 'Fetching...' : 'Refresh Today'}
                    </button>
                  </div>
                  {latestTafsir && (
                    <p className="text-[11px] font-medium text-[#14532D] dark:text-emerald-300">
                      Latest auto-post ({latestTafsir.date}): {latestTafsir.title}
                    </p>
                  )}
                  {tafsirRefreshMsg && (
                    <p className="text-[11px] text-stone-700 dark:text-zinc-200">
                      {tafsirRefreshMsg}
                    </p>
                  )}
                </div>
              );
            })()}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!remTitle.trim() || !remTrans.trim()) return;
                onAddReminder({
                  title: remTitle.trim(),
                  category: remCat,
                  arabicText: remArabic.trim(),
                  translation: remTrans.trim(),
                  source: remSource.trim() || 'Campus Da’wah Desk',
                  reflection: remReflection.trim(),
                  author: adminSession.fullName,
                });
                setRemTitle('');
                setRemArabic('');
                setRemTrans('');
                setRemSource('');
                setRemReflection('');
              }}
              className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-3"
            >
              <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                Publish Daily Reminder
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={remTitle}
                  onChange={(e) => setRemTitle(e.target.value)}
                  placeholder="Reminder Title"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
                <select
                  value={remCat}
                  onChange={(e) => setRemCat(e.target.value as ReminderCategory)}
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                >
                  <option value="Quran">Quran</option>
                </select>
              </div>
              <input
                type="text"
                value={remArabic}
                onChange={(e) => setRemArabic(e.target.value)}
                placeholder="Arabic Qur'an verse"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-arabic"
              />
              <textarea
                rows={2}
                required
                value={remTrans}
                onChange={(e) => setRemTrans(e.target.value)}
                placeholder="English translation of the verse"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
              <input
                type="text"
                value={remSource}
                onChange={(e) => setRemSource(e.target.value)}
                placeholder="Surah & Ayah (e.g. Surah Ash-Sharh 94:5–6)"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
              <textarea
                rows={2}
                value={remReflection}
                onChange={(e) => setRemReflection(e.target.value)}
                placeholder="Brief campus reflection..."
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-sm font-semibold"
              >
                Publish Reminder
              </button>
            </form>

            <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-3">
              <h3 className="font-display text-base font-semibold">Manage Reminders</h3>
              <div className="divide-y divide-stone-200 dark:divide-zinc-800">
                {db.reminders.map((r) => (
                  <div key={r.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{r.title}</p>
                      <p className="text-xs text-stone-500">
                        {r.category} · {r.source}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteReminder(r.id)}
                      className="p-1.5 rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* TAB 7: Leadership Hierarchy Posts, Leader Credentials & Admin Delegation */}
      {activeTab === 'leadership' && (() => {
        const currentTerm = db.currentLeadershipTerm || '2026 / 2027';
        const norm = (t?: string) => (t ?? '').trim().toLowerCase().replace(/\s+/g, '');
        const termSet = new Map<string, string>();
        termSet.set(norm(currentTerm), currentTerm);
        for (const l of db.leaders) {
          const lbl = (l.term || currentTerm).trim();
          if (lbl && !termSet.has(norm(lbl))) {
            termSet.set(norm(lbl), lbl);
          }
        }
        const recordedTerms = Array.from(termSet.values());
        const suggestedNextYear = (() => {
          const match = currentTerm.match(/(20\d{2})/);
          if (!match) return '2027 / 2028';
          const yr = Number(match[1]) + 1;
          return `${yr} / ${yr + 1}`;
        })();
        const visibleLeaders = [...db.leaders]
          .filter((l) => {
            if (adminTermFilter === 'all') return true;
            if (adminTermFilter === 'current') return norm(l.term) === norm(currentTerm);
            return norm(l.term) === norm(adminTermFilter);
          })
          .sort((a, b) => a.rankOrder - b.rankOrder);

        return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-5">
            {/* Academic Year Handover Control (Preserves Former Years) */}
            {onSetActiveLeadershipTerm && (
              <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-stone-900 dark:text-white">
                      Active Leadership Academic Year:{' '}
                      <span className="font-mono-tabular text-[#14532D] dark:text-emerald-400">
                        {currentTerm}
                      </span>
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-zinc-400 mt-0.5">
                      Change the academic year when a new cabinet takes office. All previous
                      years&apos; leadership posts remain safely archived for year search.
                    </p>
                  </div>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const nextYear = (newAcademicYearInput || suggestedNextYear).trim();
                    const res = onSetActiveLeadershipTerm(nextYear);
                    if (!res.ok) {
                      setTermHandoverMsg(res.error ?? 'Could not switch academic year.');
                      return;
                    }
                    setLdrTerm(nextYear);
                    setAdminTermFilter('current');
                    setNewAcademicYearInput('');
                    setTermHandoverMsg(
                      `Switched active academic year to ${nextYear}. Former year posts are preserved in the archive.`
                    );
                  }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <input
                    type="text"
                    value={newAcademicYearInput}
                    onChange={(e) => setNewAcademicYearInput(e.target.value)}
                    placeholder={`New year (e.g. ${suggestedNextYear})`}
                    className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-mono-tabular"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold whitespace-nowrap"
                  >
                    Start New Academic Year
                  </button>
                </form>
                {termHandoverMsg && (
                  <p className="text-[11px] font-medium text-[#14532D] dark:text-emerald-400">
                    {termHandoverMsg}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                  Uploaded Leadership Posts &amp; Credentials ({visibleLeaders.length})
                </h2>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                  Add posts per academic year, reorder rank, edit or delete posts, and keep former
                  academic years archived.
                </p>
              </div>
              {onDeleteAllLeaders && db.leaders.length > 0 && (
                confirmDeleteAllLeaders ? (
                  <div className="inline-flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteAllLeaders();
                        setConfirmDeleteAllLeaders(false);
                        setConfirmDeleteLeaderId(null);
                        setEditingLeaderId(null);
                        setEditLeaderDraft(null);
                        setLdrMsg('Deleted all leadership hierarchy posts.');
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold whitespace-nowrap"
                    >
                      Confirm Delete All
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteAllLeaders(false)}
                      className="px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteAllLeaders(true)}
                    className="px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete All Posts
                  </button>
                )
              )}
            </div>

            {/* Filter by Academic Year */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAdminTermFilter('current')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold font-mono-tabular ${
                  adminTermFilter === 'current'
                    ? 'bg-[#14532D] text-white'
                    : 'border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300'
                }`}
              >
                Current: {currentTerm}
              </button>
              {recordedTerms
                .filter((t) => norm(t) !== norm(currentTerm))
                .map((formerTerm) => (
                  <button
                    key={formerTerm}
                    type="button"
                    onClick={() => setAdminTermFilter(formerTerm)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold font-mono-tabular ${
                      norm(adminTermFilter) === norm(formerTerm)
                        ? 'bg-[#14532D] text-white'
                        : 'border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300'
                    }`}
                  >
                    Former: {formerTerm}
                  </button>
                ))}
              <button
                type="button"
                onClick={() => setAdminTermFilter('all')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                  adminTermFilter === 'all'
                    ? 'bg-[#14532D] text-white'
                    : 'border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300'
                }`}
              >
                All Years ({db.leaders.length})
              </button>
            </div>

            {visibleLeaders.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 text-xs text-stone-600 dark:text-zinc-300 leading-relaxed">
                No leadership posts uploaded for this selection yet. Use the form on the right to
                upload BUMSA Nagongera leaders for{' '}
                <span className="font-semibold font-mono-tabular">{ldrTerm}</span>, or switch to
                &ldquo;All Years&rdquo; above to view archived former leadership posts.
              </div>
            ) : (
              <div className="divide-y divide-stone-200 dark:divide-zinc-800">
                {visibleLeaders.map((l, idx, arr) => {
                    const isEditing = editingLeaderId === l.id && editLeaderDraft !== null;
                    const docCount = l.credentialDocs?.length ?? 0;
                    return (
                      <div key={l.id} className="py-3.5 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            {l.photoUrl ? (
                              <img
                                src={l.photoUrl}
                                alt={l.fullName}
                                referrerPolicy="no-referrer"
                                className="w-12 h-12 rounded-lg object-cover object-top border border-stone-200 dark:border-zinc-700 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-[#14532D] text-white flex items-center justify-center text-xs font-semibold shrink-0">
                                {String(l.rankOrder).padStart(2, '0')}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-mono-tabular text-[#14532D] dark:text-emerald-400">
                                Rank {String(l.rankOrder).padStart(2, '0')} · {l.title} · {l.term}
                              </p>
                              <p className="font-semibold text-stone-900 dark:text-white truncate">
                                {l.fullName}
                              </p>
                              <p className="text-xs text-stone-500 truncate">
                                {l.wing ? `${l.wing} · ` : ''}
                                {l.portfolio}
                              </p>
                              <p className="text-[11px] text-stone-500 dark:text-zinc-400 mt-0.5">
                                {docCount} credential file{docCount === 1 ? '' : 's'}
                                {l.credentialsSummary ? ' · Credentials summary added' : ''}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                if (isEditing) {
                                  setEditingLeaderId(null);
                                  setEditLeaderDraft(null);
                                } else {
                                  setEditingLeaderId(l.id);
                                  setEditLeaderDraft({
                                    rankOrder: String(l.rankOrder),
                                    fullName: l.fullName,
                                    title: l.title,
                                    wing: l.wing || 'Nagongera Campus Executive',
                                    portfolio: l.portfolio,
                                    facultyProgram: l.facultyProgram,
                                    yearOfStudy: l.yearOfStudy,
                                    regNumber: l.regNumber || '',
                                    term: l.term,
                                    email: l.email,
                                    phone: l.phone,
                                    photoUrl: l.photoUrl,
                                    mandate: l.mandate,
                                    credentialsSummary: l.credentialsSummary || '',
                                    credentialDocs: l.credentialDocs ?? [],
                                    newDocLabel: '',
                                  });
                                }
                              }}
                              className="px-2.5 py-1 rounded border border-stone-200 dark:border-zinc-700 text-[11px] font-semibold hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1"
                            >
                              <Edit3 className="w-3 h-3" />
                              {isEditing ? 'Close' : 'Edit & Credentials'}
                            </button>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => onMoveLeaderRank(l.id, 'up')}
                              className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-30"
                              aria-label={`Move ${l.fullName} up`}
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === arr.length - 1}
                              onClick={() => onMoveLeaderRank(l.id, 'down')}
                              className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-30"
                              aria-label={`Move ${l.fullName} down`}
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            {confirmDeleteLeaderId === l.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteLeader(l.id);
                                    setConfirmDeleteLeaderId(null);
                                    if (editingLeaderId === l.id) {
                                      setEditingLeaderId(null);
                                      setEditLeaderDraft(null);
                                    }
                                    setLdrMsg(`Deleted leadership post: ${l.title} (${l.fullName}).`);
                                  }}
                                  className="px-2 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold whitespace-nowrap"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteLeaderId(null)}
                                  className="px-2 py-1 rounded border border-stone-300 dark:border-zinc-700 text-[11px] font-semibold"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteLeaderId(l.id)}
                                className="px-2 py-1 rounded border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                                aria-label={`Delete ${l.fullName}`}
                              >
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </button>
                            )}
                          </div>
                        </div>

                        {adminSession.isPrimaryAdmin && inlineExecPromoteId === l.id && (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const res = onPromoteStudentToAdmin({
                                fullName: l.fullName,
                                email: inlineExecEmail.trim(),
                                regNumber: l.regNumber,
                                leaderId: l.id,
                                leaderTitle: l.title,
                                customPasscode: inlineExecCode.trim() || undefined,
                              });
                              if (!res.ok) {
                                setLdrMsg(res.error ?? 'Could not make executive Admin.');
                                return;
                              }
                              if (res.record) {
                                setLatestIssuedDelegate(res.record);
                                setRevealedDelegateIds((prev) => ({
                                  ...prev,
                                  [res.record!.id]: true,
                                }));
                                setDelegateFeedback(
                                  `Appointed ${res.record.fullName} (${l.title}) as Admin with passcode ${res.record.passcode}.`
                                );
                                setLdrMsg(
                                  `Appointed ${res.record.fullName} as Admin — Passcode: ${res.record.passcode} (Email: ${res.record.email}).`
                                );
                              }
                              setInlineExecPromoteId(null);
                              setInlineExecEmail('');
                              setInlineExecCode('');
                            }}
                            className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center gap-2 text-xs"
                          >
                            <span className="font-semibold text-[#14532D] dark:text-emerald-300 w-full">
                              Grant Admin Access to {l.fullName} ({l.title}) — Visible Only to Primary Admin
                            </span>
                            <input
                              type="email"
                              required
                              value={inlineExecEmail}
                              onChange={(e) => setInlineExecEmail(e.target.value)}
                              placeholder="Executive's email for Admin Login"
                              className="flex-1 min-w-[180px] px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950"
                            />
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={5}
                              value={inlineExecCode}
                              onChange={(e) =>
                                setInlineExecCode(e.target.value.replace(/\D/g, '').slice(0, 5))
                              }
                              placeholder="5-digit code (opt.)"
                              className="w-32 px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 font-mono-tabular"
                            />
                            <button
                              type="submit"
                              className="px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white font-semibold"
                            >
                              Issue Passcode
                            </button>
                            <button
                              type="button"
                              onClick={() => setInlineExecPromoteId(null)}
                              className="px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 font-semibold"
                            >
                              Cancel
                            </button>
                          </form>
                        )}

                        {isEditing && editLeaderDraft && (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const parsedRank = Number(editLeaderDraft.rankOrder);
                              onUpdateLeader(l.id, {
                                rankOrder:
                                  Number.isFinite(parsedRank) && parsedRank >= 1
                                    ? parsedRank
                                    : l.rankOrder,
                                fullName: editLeaderDraft.fullName.trim() || l.fullName,
                                title: editLeaderDraft.title.trim() || l.title,
                                wing: editLeaderDraft.wing.trim() || 'Nagongera Campus Executive',
                                portfolio: editLeaderDraft.portfolio.trim() || 'Executive Committee',
                                facultyProgram: editLeaderDraft.facultyProgram.trim(),
                                yearOfStudy: editLeaderDraft.yearOfStudy.trim(),
                                regNumber: editLeaderDraft.regNumber.trim() || undefined,
                                term: editLeaderDraft.term.trim() || '2026 / 2027',
                                email: editLeaderDraft.email.trim(),
                                phone: editLeaderDraft.phone.trim(),
                                photoUrl: editLeaderDraft.photoUrl,
                                mandate: editLeaderDraft.mandate.trim(),
                                credentialsSummary:
                                  editLeaderDraft.credentialsSummary.trim() || undefined,
                                credentialDocs: editLeaderDraft.credentialDocs,
                              });
                              setEditingLeaderId(null);
                              setEditLeaderDraft(null);
                            }}
                            className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-3 text-xs"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              <div>
                                <label className="block text-[11px] font-medium text-stone-600 dark:text-zinc-400 mb-1">
                                  Hierarchy Rank #
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  value={editLeaderDraft.rankOrder}
                                  onChange={(e) =>
                                    setEditLeaderDraft({
                                      ...editLeaderDraft,
                                      rankOrder: e.target.value,
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 font-mono-tabular"
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <label className="block text-[11px] font-medium text-stone-600 dark:text-zinc-400 mb-1">
                                  Full Name
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={editLeaderDraft.fullName}
                                  onChange={(e) =>
                                    setEditLeaderDraft({
                                      ...editLeaderDraft,
                                      fullName: e.target.value,
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <input
                                type="text"
                                required
                                value={editLeaderDraft.title}
                                onChange={(e) =>
                                  setEditLeaderDraft({...editLeaderDraft, title: e.target.value})
                                }
                                placeholder="Office / Post Title"
                                className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950"
                              />
                              <select
                                value={editLeaderDraft.wing}
                                onChange={(e) =>
                                  setEditLeaderDraft({...editLeaderDraft, wing: e.target.value})
                                }
                                className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950"
                              >
                                <option value="General Executive Committee">
                                  General Executive Committee
                                </option>
                                <option value="Nagongera Campus Executive">
                                  Nagongera Campus Executive
                                </option>
                                <option value="Standing Committees">Standing Committees</option>
                                <option value="Patronage & Advisory">Patronage &amp; Advisory</option>
                              </select>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              <input
                                type="text"
                                value={editLeaderDraft.portfolio}
                                onChange={(e) =>
                                  setEditLeaderDraft({
                                    ...editLeaderDraft,
                                    portfolio: e.target.value,
                                  })
                                }
                                placeholder="Portfolio / Department"
                                className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950"
                              />
                              <input
                                type="text"
                                value={editLeaderDraft.regNumber}
                                onChange={(e) =>
                                  setEditLeaderDraft({
                                    ...editLeaderDraft,
                                    regNumber: e.target.value,
                                  })
                                }
                                placeholder="Reg. No / Staff ID"
                                className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 font-mono-tabular"
                              />
                              <input
                                type="text"
                                value={editLeaderDraft.term}
                                onChange={(e) =>
                                  setEditLeaderDraft({...editLeaderDraft, term: e.target.value})
                                }
                                placeholder="Term (e.g. 2026 / 2027)"
                                className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <input
                                type="text"
                                value={editLeaderDraft.facultyProgram}
                                onChange={(e) =>
                                  setEditLeaderDraft({
                                    ...editLeaderDraft,
                                    facultyProgram: e.target.value,
                                  })
                                }
                                placeholder="Academic Program / Faculty"
                                className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950"
                              />
                              <input
                                type="text"
                                value={editLeaderDraft.yearOfStudy}
                                onChange={(e) =>
                                  setEditLeaderDraft({
                                    ...editLeaderDraft,
                                    yearOfStudy: e.target.value,
                                  })
                                }
                                placeholder="Year / Qualification Status"
                                className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <input
                                type="email"
                                value={editLeaderDraft.email}
                                onChange={(e) =>
                                  setEditLeaderDraft({...editLeaderDraft, email: e.target.value})
                                }
                                placeholder="Official Email"
                                className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950"
                              />
                              <input
                                type="tel"
                                value={editLeaderDraft.phone}
                                onChange={(e) =>
                                  setEditLeaderDraft({...editLeaderDraft, phone: e.target.value})
                                }
                                placeholder="Phone Number"
                                className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 font-mono-tabular"
                              />
                            </div>

                            <textarea
                              rows={2}
                              value={editLeaderDraft.mandate}
                              onChange={(e) =>
                                setEditLeaderDraft({...editLeaderDraft, mandate: e.target.value})
                              }
                              placeholder="Constitutional duties and responsibilities..."
                              className="w-full px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950"
                            />

                            <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 space-y-2.5">
                              <p className="font-semibold text-[#14532D] dark:text-emerald-400 flex items-center gap-1.5">
                                <Award className="w-3.5 h-3.5" />
                                Leader Portrait &amp; Credentials Upload
                              </p>
                              <div className="flex flex-wrap items-center gap-3">
                                <label className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 font-semibold cursor-pointer hover:bg-stone-50 dark:hover:bg-zinc-800">
                                  Upload / Replace Photo
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={async (ev) => {
                                      const file = ev.target.files?.[0];
                                      if (!file) return;
                                      try {
                                        const resized = await readAndResizeImageFile(
                                          file,
                                          360,
                                          0.84
                                        );
                                        setEditLeaderDraft({
                                          ...editLeaderDraft,
                                          photoUrl: resized,
                                        });
                                      } catch {
                                        // Ignore invalid image
                                      }
                                    }}
                                  />
                                </label>
                                {editLeaderDraft.photoUrl && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditLeaderDraft({...editLeaderDraft, photoUrl: undefined})
                                    }
                                    className="text-red-600 hover:underline"
                                  >
                                    Remove Photo
                                  </button>
                                )}
                              </div>

                              <textarea
                                rows={2}
                                value={editLeaderDraft.credentialsSummary}
                                onChange={(e) =>
                                  setEditLeaderDraft({
                                    ...editLeaderDraft,
                                    credentialsSummary: e.target.value,
                                  })
                                }
                                placeholder="Leader credentials summary (Islamic studies, Hifdh, academic qualifications, prior service)..."
                                className="w-full px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                              />

                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  type="text"
                                  value={editLeaderDraft.newDocLabel}
                                  onChange={(e) =>
                                    setEditLeaderDraft({
                                      ...editLeaderDraft,
                                      newDocLabel: e.target.value,
                                    })
                                  }
                                  placeholder="Credential label (e.g. Appointment Letter / Certificate)"
                                  className="flex-1 min-w-[180px] px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                                />
                                <label className="px-3 py-1.5 rounded-lg bg-[#14532D] text-white font-semibold cursor-pointer hover:bg-[#0F4022] inline-flex items-center gap-1.5 shrink-0">
                                  <Upload className="w-3.5 h-3.5" />
                                  Upload Credential File
                                  <input
                                    type="file"
                                    accept="image/*,application/pdf"
                                    className="hidden"
                                    onChange={(ev) => {
                                      const file = ev.target.files?.[0];
                                      if (!file) return;
                                      const reader = new FileReader();
                                      reader.onload = () => {
                                        const doc: LeaderCredentialDoc = {
                                          id: `cred-${Date.now().toString(36)}`,
                                          label:
                                            editLeaderDraft.newDocLabel.trim() ||
                                            file.name.replace(/\.[^/.]+$/, ''),
                                          fileName: file.name,
                                          fileType: file.type || 'application/octet-stream',
                                          dataUrl: String(reader.result),
                                          uploadedAt: new Date().toISOString().slice(0, 10),
                                        };
                                        setEditLeaderDraft((prev) =>
                                          prev
                                            ? {
                                                ...prev,
                                                credentialDocs: [...prev.credentialDocs, doc],
                                                newDocLabel: '',
                                              }
                                            : prev
                                        );
                                      };
                                      reader.readAsDataURL(file);
                                    }}
                                  />
                                </label>
                              </div>

                              {editLeaderDraft.credentialDocs.length > 0 && (
                                <div className="space-y-1.5 pt-1">
                                  {editLeaderDraft.credentialDocs.map((doc) => (
                                    <div
                                      key={doc.id}
                                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border border-stone-200 dark:border-zinc-800 bg-[#FAF8F4] dark:bg-zinc-900"
                                    >
                                      <span className="inline-flex items-center gap-1.5 truncate">
                                        <FileText className="w-3.5 h-3.5 text-[#14532D] dark:text-emerald-400 shrink-0" />
                                        <span className="font-medium truncate">{doc.label}</span>
                                        <span className="text-[10px] text-stone-400 truncate">
                                          ({doc.fileName})
                                        </span>
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setEditLeaderDraft({
                                            ...editLeaderDraft,
                                            credentialDocs: editLeaderDraft.credentialDocs.filter(
                                              (d) => d.id !== doc.id
                                            ),
                                          })
                                        }
                                        className="text-red-600 hover:underline text-[11px] shrink-0"
                                      >
                                        Remove
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            <button
                              type="submit"
                              className="w-full py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white font-semibold"
                            >
                              Save Post &amp; Credentials Changes
                            </button>
                          </form>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            {/* Add Unlimited Leadership Posts + Leader Credentials Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!ldrName.trim() || !ldrTitle.trim()) return;
                const parsedRank = Number(ldrRank);
                onAddLeader({
                  rankOrder: Number.isFinite(parsedRank) && parsedRank >= 1 ? parsedRank : undefined,
                  fullName: ldrName.trim(),
                  title: ldrTitle.trim(),
                  wing: ldrWing,
                  portfolio: ldrPortfolio.trim() || 'Executive Committee',
                  facultyProgram: ldrProgram.trim(),
                  yearOfStudy: ldrYear.trim(),
                  regNumber: ldrRegNo.trim() || undefined,
                  term: ldrTerm.trim() || currentTerm,
                  email: ldrEmail.trim(),
                  phone: ldrPhone.trim(),
                  photoUrl: ldrPhotoDataUrl || undefined,
                  mandate: ldrMandate.trim() || 'Serves BUMSA Nagongera under the BUMSA Constitution.',
                  credentialsSummary: ldrCredSummary.trim() || undefined,
                  credentialDocs: ldrCredDocs.length > 0 ? ldrCredDocs : undefined,
                });
                setLdrMsg(
                  `Added "${ldrTitle.trim()} — ${ldrName.trim()}" (${ldrTerm.trim() || currentTerm}) to Leadership Hierarchy.`
                );
                setLdrName('');
                setLdrTitle('');
                setLdrPortfolio('');
                setLdrProgram('');
                setLdrRegNo('');
                setLdrRank('');
                setLdrTerm(currentTerm);
                setLdrEmail('');
                setLdrPhone('');
                setLdrMandate('');
                setLdrCredSummary('');
                setLdrCredDocLabel('');
                setLdrCredDocs([]);
                setLdrPhotoDataUrl('');
              }}
              className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-3"
            >
              <div>
                <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                  Upload Leadership Post &amp; Credentials
                </h2>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                  Add as many posts as needed at any time. Tap any Constitutional Post below to
                  quick-fill title &amp; wing, or enter a custom post.
                </p>
              </div>

              {/* Constitutional Quick-Fill Post Templates */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  {t: 'General Chairperson', w: 'General Executive Committee', p: 'Association Apex Leadership'},
                  {t: 'Chairperson', w: 'Nagongera Campus Executive', p: 'Campus Executive Oversight'},
                  {t: "Students' Imam", w: 'Nagongera Campus Executive', p: 'Daily Prayers & Khutbah'},
                  {t: 'Deputy Imam', w: 'Nagongera Campus Executive', p: 'Imam Office & Tarbiyah'},
                  {t: 'Sheikat (Amiirah)', w: 'Nagongera Campus Executive', p: 'Sisters Wing & Welfare'},
                  {t: 'Campus Secretary', w: 'Nagongera Campus Executive', p: 'Registry & Minutes'},
                  {t: 'Campus Coordinator', w: 'Nagongera Campus Executive', p: 'External Liaison & Transport'},
                  {t: 'Campus Treasurer', w: 'Nagongera Campus Executive', p: 'Finance & Sadaqah Records'},
                  {t: 'Publicity Secretary', w: 'Nagongera Campus Executive', p: 'Moonlight & Communications'},
                  {t: "Mu'adhin (Bilal)", w: 'Nagongera Campus Executive', p: 'Adhan & Prayer Office'},
                  {t: "Deputy Mu'adhin", w: 'Nagongera Campus Executive', p: 'Adhan Support'},
                  {t: 'Projects Secretary', w: 'Nagongera Campus Executive', p: 'Association Projects'},
                  {t: 'Custodian & Welfare Secretary', w: 'Nagongera Campus Executive', p: 'Library, Assets & Welfare'},
                  {t: "Campus Da'wa Secretary", w: 'Standing Committees', p: "Da'wah & Quran Teaching"},
                  {t: 'Advisor (Outgoing Executive)', w: 'Patronage & Advisory', p: 'Executive Advisory'},
                  {t: 'University Sheikh / Imam', w: 'Patronage & Advisory', p: 'Islamic Rulings & Arbitration'},
                  {t: 'Patron', w: 'Patronage & Advisory', p: 'Staff Oversight & Signatory'},
                ].map((preset) => (
                  <button
                    key={preset.t}
                    type="button"
                    onClick={() => {
                      setLdrTitle(preset.t);
                      setLdrWing(preset.w);
                      setLdrPortfolio(preset.p);
                    }}
                    className="px-2 py-1 rounded border border-stone-200 dark:border-zinc-700 hover:border-[#14532D] hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 text-[11px] text-stone-700 dark:text-zinc-300"
                  >
                    + {preset.t}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <input
                  type="number"
                  min={1}
                  value={ldrRank}
                  onChange={(e) => setLdrRank(e.target.value)}
                  placeholder="Rank # (auto)"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono-tabular"
                />
                <input
                  type="text"
                  required
                  value={ldrName}
                  onChange={(e) => setLdrName(e.target.value)}
                  placeholder="Leader Full Name"
                  className="col-span-2 px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={ldrTitle}
                  onChange={(e) => setLdrTitle(e.target.value)}
                  placeholder="Post / Office Title"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
                <select
                  value={ldrWing}
                  onChange={(e) => setLdrWing(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                >
                  <option value="General Executive Committee">General Executive Committee</option>
                  <option value="Nagongera Campus Executive">Nagongera Campus Executive</option>
                  <option value="Standing Committees">Standing Committees</option>
                  <option value="Patronage & Advisory">Patronage &amp; Advisory</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={ldrPortfolio}
                  onChange={(e) => setLdrPortfolio(e.target.value)}
                  placeholder="Portfolio / Department"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                />
                <input
                  type="text"
                  value={ldrTerm}
                  onChange={(e) => setLdrTerm(e.target.value)}
                  placeholder="Term (e.g. 2026 / 2027)"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={ldrProgram}
                  onChange={(e) => setLdrProgram(e.target.value)}
                  placeholder="Program / Faculty"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                />
                <input
                  type="text"
                  value={ldrYear}
                  onChange={(e) => setLdrYear(e.target.value)}
                  placeholder="Year / Staff"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                />
                <input
                  type="text"
                  value={ldrRegNo}
                  onChange={(e) => setLdrRegNo(e.target.value)}
                  placeholder="Reg. No / ID"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono-tabular"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="email"
                  value={ldrEmail}
                  onChange={(e) => setLdrEmail(e.target.value)}
                  placeholder="Email (optional)"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                />
                <input
                  type="tel"
                  value={ldrPhone}
                  onChange={(e) => setLdrPhone(e.target.value)}
                  placeholder="Phone (optional)"
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-zinc-400 mb-1">
                  Leader Portrait Photo (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (ev) => {
                    const file = ev.target.files?.[0];
                    if (!file) return;
                    try {
                      const resized = await readAndResizeImageFile(file, 360, 0.84);
                      setLdrPhotoDataUrl(resized);
                    } catch {
                      // Ignore malformed image
                    }
                  }}
                  className="w-full text-xs text-stone-600 dark:text-zinc-300"
                />
              </div>

              <textarea
                rows={2}
                value={ldrMandate}
                onChange={(e) => setLdrMandate(e.target.value)}
                placeholder="Office duties & constitutional mandate..."
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
              />

              {/* Leader Credentials Upload */}
              <div className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-2">
                <p className="text-xs font-semibold text-[#14532D] dark:text-emerald-400 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" />
                  Leader Credentials &amp; Certificates
                </p>
                <textarea
                  rows={2}
                  value={ldrCredSummary}
                  onChange={(e) => setLdrCredSummary(e.target.value)}
                  placeholder="Qualifications & credentials summary (e.g. B.Sc. Ed Year 3, Thanawi / Sharia Certificate, prior executive roles)..."
                  className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={ldrCredDocLabel}
                    onChange={(e) => setLdrCredDocLabel(e.target.value)}
                    placeholder="Document title (e.g. Appointment Letter)"
                    className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                  />
                  <label className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-semibold cursor-pointer hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    Attach File
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="hidden"
                      onChange={(ev) => {
                        const file = ev.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          const doc: LeaderCredentialDoc = {
                            id: `cred-${Date.now().toString(36)}`,
                            label:
                              ldrCredDocLabel.trim() || file.name.replace(/\.[^/.]+$/, ''),
                            fileName: file.name,
                            fileType: file.type || 'application/octet-stream',
                            dataUrl: String(reader.result),
                            uploadedAt: new Date().toISOString().slice(0, 10),
                          };
                          setLdrCredDocs((prev) => [...prev, doc]);
                          setLdrCredDocLabel('');
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                </div>
                {ldrCredDocs.length > 0 && (
                  <div className="space-y-1">
                    {ldrCredDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between gap-2 text-[11px] px-2 py-1 rounded bg-white dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800"
                      >
                        <span className="truncate">{doc.label}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setLdrCredDocs((prev) => prev.filter((d) => d.id !== doc.id))
                          }
                          className="text-red-600 hover:underline shrink-0"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {ldrMsg && (
                <p className="text-xs font-medium text-[#14532D] dark:text-emerald-400">
                  {ldrMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-sm font-semibold"
              >
                Upload Post to Leadership Hierarchy
              </button>
            </form>

            {/* Sole Grand Admin Notice */}
            <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-2">
              <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
                Grand Admin Access Only
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 leading-relaxed">
                {db.primaryAdminEmail} is the only administrator account with access to the
                Admin Dashboard and Members Database. Delegated admin accounts are disabled.
              </p>
            </div>

            {/* Admin Student Account Controls, Photo Edit & 3rd+ Self-Edit Override */}
            <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                  Student Account Controls &amp; Photo Override
                </h2>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                  Students can edit their own account details twice (2/2). From the 3rd edit
                  onward, or to replace any student&apos;s photo, update their record here.
                </p>
              </div>
              {accountEditMsg && (
                <p className="text-xs font-medium text-[#14532D] dark:text-emerald-400">
                  {accountEditMsg}
                </p>
              )}
              <div className="divide-y divide-stone-200 dark:divide-zinc-800">
                {db.accounts.map((acc) => {
                  const hidePrimaryFromDelegate =
                    acc.isPrimaryAdmin && !adminSession.isPrimaryAdmin;
                  const initials = acc.fullName
                    .split(' ')
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join('')
                    .toUpperCase();
                  const isEditingAcc = editingAccountId === acc.id && accountEditDraft;
                  const delegateRec = db.delegatedAdmins.find(
                    (d) => d.email.trim().toLowerCase() === acc.email.trim().toLowerCase()
                  );
                  const accountPhoto = resolveStudentPhoto(
                    acc.regNumber,
                    acc.email,
                    acc.photoDataUrl
                  );
                  return (
                    <div key={acc.id} className="py-3 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {accountPhoto ? (
                            <button
                              type="button"
                              onClick={() =>
                                setViewingStudentPhoto({
                                  fullName: acc.fullName,
                                  regNumber: acc.regNumber,
                                  subtitle: `${acc.program} · ${acc.yearOfStudy}`,
                                  email: hidePrimaryFromDelegate
                                    ? 'Confidential'
                                    : acc.email,
                                  phone: hidePrimaryFromDelegate ? undefined : acc.phone,
                                  status: acc.membershipStatus ?? 'Active',
                                  photoDataUrl: accountPhoto,
                                })
                              }
                              title={`View photo of ${acc.fullName}`}
                              className="group relative shrink-0 w-11 h-11 rounded-xl overflow-hidden border border-stone-200 dark:border-zinc-700 hover:ring-2 hover:ring-[#14532D] transition-all"
                            >
                              <img
                                src={accountPhoto}
                                alt={acc.fullName}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute inset-0 bg-black/0 group-hover:bg-black/35 flex items-center justify-center transition-colors">
                                <Eye className="w-3.5 h-3.5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                              </span>
                            </button>
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-[#14532D] dark:text-emerald-300 flex items-center justify-center text-[11px] font-semibold shrink-0 border border-stone-200/70 dark:border-zinc-800">
                              {initials}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold truncate text-stone-900 dark:text-white">
                              {acc.fullName}
                            </p>
                            <p className="text-stone-500 truncate">
                              {hidePrimaryFromDelegate ? 'Confidential Primary Admin' : acc.email}
                            </p>
                            <p className="text-[11px] text-stone-500 font-mono-tabular flex flex-wrap items-center gap-x-2">
                              <span>
                                {acc.membershipStatus === 'Alumni' ? 'Alumni' : 'Active'} · Self-Edits:{' '}
                                {acc.profileEditCount ?? 0}/2
                              </span>
                              {accountPhoto && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setViewingStudentPhoto({
                                      fullName: acc.fullName,
                                      regNumber: acc.regNumber,
                                      subtitle: `${acc.program} · ${acc.yearOfStudy}`,
                                      email: hidePrimaryFromDelegate
                                        ? 'Confidential'
                                        : acc.email,
                                      phone: hidePrimaryFromDelegate ? undefined : acc.phone,
                                      status: acc.membershipStatus ?? 'Active',
                                      photoDataUrl: accountPhoto,
                                    })
                                  }
                                  className="font-sans font-semibold text-[#14532D] dark:text-emerald-400 hover:underline inline-flex items-center gap-0.5"
                                >
                                  <Eye className="w-3 h-3" />
                                  Photo
                                </button>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {!hidePrimaryFromDelegate && (
                            <button
                              type="button"
                              onClick={() => {
                                if (isEditingAcc) {
                                  setEditingAccountId(null);
                                  setAccountEditDraft(null);
                                } else {
                                  setEditingAccountId(acc.id);
                                  setAccountEditMsg('');
                                  setAccountEditDraft({
                                    fullName: acc.fullName,
                                    regNumber: acc.regNumber,
                                    email: acc.email,
                                    phone: acc.phone,
                                    faculty: acc.faculty,
                                    program: acc.program,
                                    gender: acc.gender ?? 'Brother',
                                    yearOfStudy: acc.yearOfStudy,
                                    yearOfEntry: acc.yearOfEntry ?? '2024',
                                    hostel: acc.hostel ?? '',
                                    placeOfResidence: acc.placeOfResidence ?? '',
                                    nextOfKin: acc.nextOfKin ?? '',
                                    graduationDate:
                                      acc.graduationDate || estimateGraduationDate(acc.yearOfStudy),
                                    membershipStatus: acc.membershipStatus ?? 'Active',
                                    photoDataUrl: accountPhoto,
                                    resetEditCount: false,
                                  });
                                }
                              }}
                              className="px-2 py-1 rounded border border-stone-300 dark:border-zinc-700 font-semibold hover:bg-stone-50 dark:hover:bg-zinc-800 whitespace-nowrap"
                            >
                              {isEditingAcc ? 'Close' : 'Edit & Photo'}
                            </button>
                          )}

                          {acc.isPrimaryAdmin && (
                            <span className="px-2.5 py-1 rounded bg-[#14532D] text-white font-semibold whitespace-nowrap">
                              Grand Admin
                            </span>
                          )}

                          {!acc.isPrimaryAdmin && (
                            confirmDeleteAccountId === acc.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = onDeleteStudentAccount(acc.id);
                                    setConfirmDeleteAccountId(null);
                                    if (!res.ok) {
                                      setAccountEditMsg(res.error ?? 'Could not delete student account.');
                                    } else {
                                      if (editingAccountId === acc.id) {
                                        setEditingAccountId(null);
                                        setAccountEditDraft(null);
                                      }
                                      setAccountEditMsg(
                                        `Deleted student account and DB record for ${acc.fullName}.`
                                      );
                                    }
                                  }}
                                  className="px-2 py-1 rounded bg-red-600 hover:bg-red-700 text-white font-semibold whitespace-nowrap"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteAccountId(null)}
                                  className="px-2 py-1 rounded border border-stone-300 dark:border-zinc-700 font-semibold"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteAccountId(acc.id)}
                                className="px-2 py-1 rounded border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                                aria-label={`Delete account ${acc.fullName}`}
                              >
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      {isEditingAcc && accountEditDraft && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const res = onAdminUpdateAccount(acc.id, accountEditDraft);
                            if (!res.ok) {
                              setAccountEditMsg(res.error ?? 'Could not update student account.');
                            } else {
                              setEditingAccountId(null);
                              setAccountEditDraft(null);
                              setAccountEditMsg(
                                `Updated ${accountEditDraft.fullName} & photo across Student Account & Member Database.`
                              );
                            }
                          }}
                          className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-2"
                        >
                          <div className="p-2.5 rounded-lg bg-white dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 flex flex-wrap items-center gap-3">
                            {accountEditDraft.photoDataUrl ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setViewingStudentPhoto({
                                    fullName: accountEditDraft.fullName,
                                    regNumber: accountEditDraft.regNumber,
                                    subtitle: `${accountEditDraft.program} · ${accountEditDraft.yearOfStudy}`,
                                    email: accountEditDraft.email,
                                    phone: accountEditDraft.phone,
                                    status: accountEditDraft.membershipStatus,
                                    photoDataUrl: accountEditDraft.photoDataUrl as string,
                                  })
                                }
                                title="Click to view full-size photo"
                                className="shrink-0 w-12 h-12 rounded-xl overflow-hidden border border-stone-200 dark:border-zinc-700 hover:ring-2 hover:ring-[#14532D] transition-all"
                              >
                                <img
                                  src={accountEditDraft.photoDataUrl}
                                  alt={accountEditDraft.fullName}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </button>
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-stone-100 dark:bg-zinc-800 text-stone-500 flex items-center justify-center shrink-0">
                                <Camera className="w-4 h-4" />
                              </div>
                            )}
                            <label className="px-2.5 py-1 rounded bg-[#14532D] hover:bg-[#0F4022] text-white font-semibold cursor-pointer inline-flex items-center gap-1">
                              <Upload className="w-3 h-3" />
                              {accountEditDraft.photoDataUrl ? 'Change Photo' : 'Upload Photo'}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (ev) => {
                                  const file = ev.target.files?.[0];
                                  if (!file) return;
                                  try {
                                    const resized = await readAndResizeImageFile(file, 360, 0.82);
                                    setAccountEditDraft({
                                      ...accountEditDraft,
                                      photoDataUrl: resized,
                                    });
                                  } catch {
                                    // Ignore malformed image
                                  }
                                }}
                              />
                            </label>
                            {accountEditDraft.photoDataUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setAccountEditDraft({...accountEditDraft, photoDataUrl: null})
                                }
                                className="text-red-600 hover:underline font-medium"
                              >
                                Remove Photo
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              required
                              value={accountEditDraft.fullName}
                              onChange={(e) =>
                                setAccountEditDraft({
                                  ...accountEditDraft,
                                  fullName: e.target.value,
                                })
                              }
                              placeholder="Full Name"
                              className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                            />
                            <input
                              type="text"
                              required
                              value={accountEditDraft.regNumber}
                              onChange={(e) =>
                                setAccountEditDraft({
                                  ...accountEditDraft,
                                  regNumber: e.target.value,
                                })
                              }
                              placeholder="Reg. No"
                              className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-mono-tabular"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="email"
                              required
                              value={accountEditDraft.email}
                              onChange={(e) =>
                                setAccountEditDraft({...accountEditDraft, email: e.target.value})
                              }
                              placeholder="Email"
                              className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                            />
                            <input
                              type="tel"
                              required
                              value={accountEditDraft.phone}
                              onChange={(e) =>
                                setAccountEditDraft({...accountEditDraft, phone: e.target.value})
                              }
                              placeholder="Phone"
                              className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-mono-tabular"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={accountEditDraft.program}
                              onChange={(e) =>
                                setAccountEditDraft({
                                  ...accountEditDraft,
                                  program: e.target.value,
                                })
                              }
                              placeholder="Course / Program"
                              className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                            />
                            <select
                              value={accountEditDraft.yearOfStudy}
                              onChange={(e) =>
                                setAccountEditDraft({
                                  ...accountEditDraft,
                                  yearOfStudy: e.target.value,
                                  graduationDate: estimateGraduationDate(e.target.value),
                                })
                              }
                              className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                            >
                              <option value="Year 1">Year 1</option>
                              <option value="Year 2">Year 2</option>
                              <option value="Year 3">Year 3</option>
                              <option value="Year 4">Year 4</option>
                              <option value="Postgraduate">Postgraduate</option>
                              <option value="Alumni (Graduated)">Alumni (Graduated)</option>
                            </select>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <select
                              value={accountEditDraft.gender}
                              onChange={(e) =>
                                setAccountEditDraft({
                                  ...accountEditDraft,
                                  gender: e.target.value as 'Brother' | 'Sister',
                                })
                              }
                              className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                            >
                              <option value="Brother">Brother</option>
                              <option value="Sister">Sister</option>
                            </select>
                            <input
                              type="text"
                              value={accountEditDraft.yearOfEntry}
                              onChange={(e) =>
                                setAccountEditDraft({
                                  ...accountEditDraft,
                                  yearOfEntry: e.target.value,
                                })
                              }
                              placeholder="Y.O.E (e.g. 2024)"
                              className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-mono-tabular"
                            />
                            <input
                              type="text"
                              value={accountEditDraft.hostel}
                              onChange={(e) =>
                                setAccountEditDraft({
                                  ...accountEditDraft,
                                  hostel: e.target.value,
                                })
                              }
                              placeholder="Hostel"
                              className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={accountEditDraft.placeOfResidence}
                              onChange={(e) =>
                                setAccountEditDraft({
                                  ...accountEditDraft,
                                  placeOfResidence: e.target.value,
                                })
                              }
                              placeholder="Place of residence"
                              className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                            />
                            <input
                              type="text"
                              value={accountEditDraft.nextOfKin}
                              onChange={(e) =>
                                setAccountEditDraft({
                                  ...accountEditDraft,
                                  nextOfKin: e.target.value,
                                })
                              }
                              placeholder="Next of kin"
                              className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="date"
                              value={accountEditDraft.graduationDate}
                              onChange={(e) =>
                                setAccountEditDraft({
                                  ...accountEditDraft,
                                  graduationDate: e.target.value,
                                })
                              }
                              className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-mono-tabular"
                            />
                            <select
                              value={accountEditDraft.membershipStatus}
                              onChange={(e) =>
                                setAccountEditDraft({
                                  ...accountEditDraft,
                                  membershipStatus: e.target.value as MemberStatus,
                                })
                              }
                              className="px-2.5 py-1.5 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
                            >
                              <option value="Active">Active</option>
                              <option value="Alumni">Alumni</option>
                              <option value="Pending">Pending</option>
                            </select>
                          </div>
                          <label className="flex items-center gap-2 text-[11px] text-stone-600 dark:text-zinc-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={accountEditDraft.resetEditCount}
                              onChange={(e) =>
                                setAccountEditDraft({
                                  ...accountEditDraft,
                                  resetEditCount: e.target.checked,
                                })
                              }
                              className="accent-[#14532D]"
                            />
                            Reset student self-edit counter back to 0/2
                          </label>
                          <button
                            type="submit"
                            className="w-full py-1.5 rounded bg-[#14532D] hover:bg-[#0F4022] text-white font-semibold"
                          >
                            Save Account &amp; DB Changes
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* Projects Office Products Manager */}
      {activeTab === 'projects' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!onAddProjectProduct) return;
              const name = prodName.trim();
              const price = Number(prodPrice);
              if (!name || !Number.isFinite(price) || price < 0) return;
              onAddProjectProduct({
                name,
                category: prodCategory,
                priceUgx: Math.round(price),
                description: prodDesc.trim(),
                imageDataUrl: prodPhoto || undefined,
                inStock: prodInStock,
              });
              setProdName('');
              setProdPrice('');
              setProdDesc('');
              setProdPhoto('');
              setProdInStock(true);
              setProdStatusMsg(`Posted "${name}" to Projects Office.`);
              window.setTimeout(() => setProdStatusMsg(''), 3000);
            }}
            className="lg:col-span-5 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4"
          >
            <div>
              <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                Post Projects Office Product
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                List BUMSA T-shirts, stickers, caps, hoodies, or books for students to browse and
                order via WhatsApp (+256752637862).
              </p>
            </div>

            {prodStatusMsg && (
              <p className="text-xs font-medium text-[#14532D] dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg px-3 py-2">
                {prodStatusMsg}
              </p>
            )}

            <input
              type="text"
              required
              value={prodName}
              onChange={(e) => setProdName(e.target.value)}
              placeholder="Product name (e.g. BUMSA Official T-Shirt)"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            />

            <div className="grid grid-cols-2 gap-3">
              <select
                value={prodCategory}
                onChange={(e) => setProdCategory(e.target.value as ProjectProductCategory)}
                className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              >
                <option value="T-Shirt">T-Shirt</option>
                <option value="Sticker">Sticker</option>
                <option value="Hoodie">Hoodie</option>
                <option value="Cap">Cap</option>
                <option value="Books & Mushaf">Books &amp; Mushaf</option>
                <option value="Other">Other</option>
              </select>
              <input
                type="number"
                min={0}
                required
                value={prodPrice}
                onChange={(e) => setProdPrice(e.target.value)}
                placeholder="Price (UGX)"
                className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
            </div>

            <textarea
              rows={3}
              value={prodDesc}
              onChange={(e) => setProdDesc(e.target.value)}
              placeholder="Short description, available sizes, or colors..."
              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            />

            <div className="space-y-2">
              <label className="text-xs font-semibold text-stone-700 dark:text-zinc-300 block">
                Product Photo (Optional)
              </label>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-900 text-xs font-semibold cursor-pointer hover:border-[#14532D]">
                <Upload className="w-3.5 h-3.5" />
                {prodPhoto ? 'Change Photo' : 'Upload Photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const dataUrl = await readAndResizeImageFile(file, 900, 0.82);
                      setProdPhoto(dataUrl);
                    } catch {
                      setProdStatusMsg('Could not read that image file.');
                    }
                  }}
                />
              </label>
              {prodPhoto && (
                <div className="relative w-32 h-24 rounded-lg overflow-hidden border border-stone-200 dark:border-zinc-700">
                  <img src={prodPhoto} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setProdPhoto('')}
                    className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white"
                    aria-label="Remove product photo"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={prodInStock}
                onChange={(e) => setProdInStock(e.target.checked)}
                className="accent-[#14532D]"
              />
              Available in stock
            </label>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-sm font-semibold"
            >
              Post to Projects Office
            </button>
          </form>

          <section className="lg:col-span-7 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
              Posted Products ({(db.projectProducts || []).length})
            </h3>
            {(db.projectProducts || []).length === 0 ? (
              <p className="text-sm text-stone-500 dark:text-zinc-400 py-8 text-center">
                No products posted yet. Use the form on the left to post BUMSA T-shirts, stickers,
                or other Projects Office items.
              </p>
            ) : (
              <div className="divide-y divide-stone-200 dark:divide-zinc-800">
                {(db.projectProducts || []).map((prod) => (
                  <div key={prod.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {prod.imageDataUrl ? (
                        <img
                          src={prod.imageDataUrl}
                          alt={prod.name}
                          className="w-12 h-12 rounded-lg object-cover border border-stone-200 dark:border-zinc-700 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-700 flex items-center justify-center text-stone-400 shrink-0">
                          <ImageIcon className="w-4 h-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{prod.name}</p>
                        <p className="text-xs text-stone-500 dark:text-zinc-400">
                          {prod.category} · UGX {prod.priceUgx.toLocaleString('en-UG')} ·{' '}
                          {prod.inStock !== false ? 'In Stock' : 'Out of Stock'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleProjectProductStock?.(prod.id)}
                        className="px-2.5 py-1 rounded-md border border-stone-300 dark:border-zinc-700 text-[11px] font-semibold text-stone-700 dark:text-zinc-200 hover:border-[#14532D]"
                      >
                        {prod.inStock !== false ? 'Mark Sold Out' : 'Mark Available'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProjectProduct?.(prod.id)}
                        className="p-1.5 rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                        aria-label={`Delete ${prod.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Sunday Darasa 12-Week Attendance Tab */}
      {activeTab === 'darasa' && (
        <AdminDarasaAttendanceTab
          adminAuth={adminAuth}
          members={db.members}
          accounts={db.accounts}
        />
      )}

      {/* TAB 8: All Platform Images, Logo, Mosque Photo & Constitution Upload */}
      {activeTab === 'branding' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section className="lg:col-span-5 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-6">
            <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
              Portal Images &amp; Official Logo
            </h2>

            <div className="space-y-3 pb-5 border-b border-stone-200 dark:border-zinc-800">
              <p className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                Official BUMSA Logo (App Icon &amp; Header Seal)
              </p>
              <div className="flex items-center gap-4">
                <img
                  src={db.branding?.logoDataUrl || BUMSA_LOGO_IMAGE}
                  alt="Current BUMSA Logo"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-xl object-cover border border-stone-200 dark:border-zinc-700 bg-[#FAF7F2]"
                />
                <div className="space-y-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532D] text-white text-xs font-semibold cursor-pointer hover:bg-[#0F4022]">
                    <Upload className="w-3.5 h-3.5" />
                    Upload BUMSA Logo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        if (!file) return;
                        try {
                          const resized = await readAndResizeImageFile(file, 512, 0.9);
                          onUpdateBranding({logoDataUrl: resized});
                          setBrandingFeedback(
                            'Official BUMSA logo updated across portal and app icon.'
                          );
                        } catch {
                          // Ignore invalid image
                        }
                      }}
                    />
                  </label>
                  {db.branding?.logoDataUrl && (
                    <button
                      type="button"
                      onClick={() => onUpdateBranding({logoDataUrl: undefined})}
                      className="block text-xs text-stone-500 hover:underline"
                    >
                      Revert to default emblem
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-3 pb-5 border-b border-stone-200 dark:border-zinc-800">
              <p className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                Nagongera Campus Mosque Photo (Welcome Page &amp; About Hero)
              </p>
              <div className="space-y-3">
                <img
                  src={db.branding?.mosquePhotoDataUrl || HERO_MOSQUE_IMAGE}
                  alt="Nagongera Campus Mosque"
                  referrerPolicy="no-referrer"
                  className="w-full h-40 rounded-xl object-cover object-[center_28%] border border-stone-200 dark:border-zinc-700"
                />
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532D] text-white text-xs font-semibold cursor-pointer hover:bg-[#0F4022]">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Mosque Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        if (!file) return;
                        try {
                          const resized = await readAndResizeImageFile(file, 1280, 0.85);
                          onUpdateBranding({mosquePhotoDataUrl: resized});
                          setBrandingFeedback('Nagongera Campus Mosque photo updated.');
                        } catch {
                          // Ignore invalid image
                        }
                      }}
                    />
                  </label>
                  {db.branding?.mosquePhotoDataUrl && (
                    <button
                      type="button"
                      onClick={() => onUpdateBranding({mosquePhotoDataUrl: undefined})}
                      className="text-xs text-stone-500 hover:underline"
                    >
                      Revert default
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-3 pb-5 border-b border-stone-200 dark:border-zinc-800">
              <p className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                Holy Quran Library Banner Image
              </p>
              <div className="space-y-3">
                <img
                  src={db.branding?.quranBannerDataUrl || QURAN_BANNER_IMAGE}
                  alt="Holy Quran Banner Preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-28 rounded-xl object-cover border border-stone-200 dark:border-zinc-700"
                />
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532D] text-white text-xs font-semibold cursor-pointer hover:bg-[#0F4022]">
                    <ImageIcon className="w-3.5 h-3.5" />
                    Change Quran Banner
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        if (!file) return;
                        try {
                          const resized = await readAndResizeImageFile(file, 1280, 0.85);
                          onUpdateBranding({quranBannerDataUrl: resized});
                          setBrandingFeedback('Holy Quran Library banner image updated.');
                        } catch {
                          // Ignore invalid image
                        }
                      }}
                    />
                  </label>
                  {db.branding?.quranBannerDataUrl && (
                    <button
                      type="button"
                      onClick={() => onUpdateBranding({quranBannerDataUrl: undefined})}
                      className="text-xs text-stone-500 hover:underline"
                    >
                      Revert default
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-2 text-xs">
              <p className="font-semibold text-stone-900 dark:text-white">
                Other Editable Portal Images
              </p>
              <p className="text-stone-500 dark:text-zinc-400 leading-relaxed">
                Admins can also replace or remove photos anywhere else on the platform:
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('members')}
                  className="px-2.5 py-1 rounded border border-stone-300 dark:border-zinc-700 font-semibold hover:bg-white dark:hover:bg-zinc-800"
                >
                  Member Photos (Members DB)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('leadership')}
                  className="px-2.5 py-1 rounded border border-stone-300 dark:border-zinc-700 font-semibold hover:bg-white dark:hover:bg-zinc-800"
                >
                  Leaders &amp; Account Photos
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('livefeed')}
                  className="px-2.5 py-1 rounded border border-stone-300 dark:border-zinc-700 font-semibold hover:bg-white dark:hover:bg-zinc-800"
                >
                  Live Feed Photos
                </button>
              </div>
            </div>

            {brandingFeedback && (
              <p className="text-xs font-medium text-[#14532D] dark:text-emerald-400">
                {brandingFeedback}
              </p>
            )}
          </section>

          <section className="lg:col-span-7 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                Official BUMSA Constitution Document
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
                Active PDF:{' '}
                <span className="font-semibold text-stone-800 dark:text-zinc-200">
                  {db.branding?.constitutionFileName || 'BUMSA_Constitution_2020.pdf'}
                </span>{' '}
                ({db.branding?.constitutionUpdatedAt || 'Adopted 2020'}). Upload a newer signed PDF
                or TXT/Markdown file to update the Constitution across the portal.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold cursor-pointer hover:bg-stone-50 dark:hover:bg-zinc-800">
                <Upload className="w-3.5 h-3.5" />
                Upload Constitution PDF (.pdf)
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(ev) => {
                    const file = ev.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      onUpdateBranding({
                        constitutionFileName: file.name,
                        constitutionPdfDataUrl: String(reader.result),
                        constitutionUpdatedAt: new Date().toISOString().slice(0, 10),
                      });
                      setBrandingFeedback(`Uploaded PDF: ${file.name}`);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>

              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold cursor-pointer hover:bg-stone-50 dark:hover:bg-zinc-800">
                <Upload className="w-3.5 h-3.5" />
                Load Text / Markdown (.txt, .md)
                <input
                  type="file"
                  accept=".txt,.md,text/plain"
                  className="hidden"
                  onChange={(ev) => {
                    const file = ev.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      const txt = String(reader.result ?? '');
                      setConstitutionDraft(txt);
                      onUpdateBranding({
                        constitutionCustomText: txt,
                        constitutionUpdatedAt: new Date().toISOString().slice(0, 10),
                      });
                      setBrandingFeedback(`Loaded Constitution text from ${file.name}`);
                    };
                    reader.readAsText(file);
                  }}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1.5">
                Custom Constitution Full Text (Optional — overrides default Constitution articles when
                saved)
              </label>
              <textarea
                rows={10}
                value={constitutionDraft}
                onChange={(e) => setConstitutionDraft(e.target.value)}
                placeholder="Paste the full text of the BUMSA Constitution here (separated by blank lines per section/article)..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm leading-relaxed"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onUpdateBranding({
                    constitutionCustomText: constitutionDraft,
                    constitutionUpdatedAt: new Date().toISOString().slice(0, 10),
                  });
                  setBrandingFeedback('Saved Constitution text to portal.');
                }}
                className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold"
              >
                Publish Constitution Text
              </button>
              <button
                type="button"
                onClick={() => {
                  setConstitutionDraft('');
                  onUpdateBranding({
                    constitutionCustomText: undefined,
                    constitutionPdfDataUrl: BUMSA_CONSTITUTION_PDF,
                    constitutionFileName: 'BUMSA_Constitution_2020.pdf',
                    constitutionUpdatedAt: 'Adopted 2020 · BUMSA Assembly 2019/2020',
                  });
                  setBrandingFeedback(
                    'Restored official 2020 BUMSA Constitution PDF and 20-page compendium.'
                  );
                }}
                className="px-4 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-medium hover:bg-stone-50 dark:hover:bg-zinc-800"
              >
                Restore Official 2020 Constitution
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Admin-Only Student Photo Lightbox Viewer */}
      {viewingStudentPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setViewingStudentPhoto(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Photo of ${viewingStudentPhoto.fullName}`}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-stone-200 dark:border-zinc-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-display text-lg font-semibold text-stone-950 dark:text-white truncate">
                  {viewingStudentPhoto.fullName}
                </h3>
                <p className="text-xs font-mono-tabular text-stone-500 dark:text-zinc-400 truncate">
                  {viewingStudentPhoto.regNumber}
                  {viewingStudentPhoto.status ? ` · ${viewingStudentPhoto.status}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingStudentPhoto(null)}
                className="p-2 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800 shrink-0"
                aria-label="Close photo viewer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-stone-950/95 flex items-center justify-center p-3">
              <img
                src={viewingStudentPhoto.photoDataUrl}
                alt={viewingStudentPhoto.fullName}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] w-auto max-w-full rounded-lg object-contain"
              />
            </div>
            <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-600 dark:text-zinc-300">
              <div className="space-y-0.5 min-w-0">
                <p className="font-medium text-stone-900 dark:text-white truncate">
                  {viewingStudentPhoto.subtitle}
                </p>
                <p className="font-mono-tabular text-stone-500 dark:text-zinc-400 truncate">
                  {viewingStudentPhoto.email}
                  {viewingStudentPhoto.phone ? ` · ${viewingStudentPhoto.phone}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingStudentPhoto(null)}
                className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white font-semibold shrink-0 self-start sm:self-auto"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
