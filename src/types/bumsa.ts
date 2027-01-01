export type NavSection =
  | 'overview'
  | 'about'
  | 'quran'
  | 'nawawi'
  | 'umdat'
  | 'bulugh'
  | 'qibla'
  | 'calendar'
  | 'community'
  | 'leadership'
  | 'members'
  | 'donations'
  | 'account'
  | 'sisters'
  | 'projects'
  | 'admin';

export interface CampusBrandingConfig {
  logoDataUrl?: string;
  mosquePhotoDataUrl?: string;
  quranBannerDataUrl?: string;
  constitutionTitle: string;
  constitutionFileName?: string;
  constitutionPdfDataUrl?: string;
  constitutionCustomText?: string;
  constitutionUpdatedAt?: string;
}

export interface DelegatedAdminRecord {
  id: string;
  fullName: string;
  regNumber?: string;
  email: string;
  passcode: string;
  memberId?: string;
  accountId?: string;
  leaderId?: string;
  leaderTitle?: string;
  assignedAt: string;
  assignedBy: string;
}

export interface AdminSessionInfo {
  email: string;
  fullName: string;
  isPrimaryAdmin: boolean;
  loggedInAt: string;
}

export type MemberGender = 'Brother' | 'Sister';
export type MemberStatus = 'Active' | 'Pending' | 'Alumni';

export interface Member {
  id: string;
  fullName: string;
  regNumber: string;
  email: string;
  phone: string;
  gender: MemberGender;
  faculty: string;
  program: string;
  yearOfStudy: string;
  yearOfEntry?: string;
  residence: string;
  hostel?: string;
  placeOfResidence?: string;
  nextOfKin?: string;
  committee: string;
  status: MemberStatus;
  joinedAt: string;
  graduationDate?: string;
  photoDataUrl?: string;
  notes?: string;
}

export type EventCategory = "Jumu'ah" | 'Halqah' | 'Charity' | 'Seminar' | 'General';
export type EventStatus = 'Upcoming' | 'Ongoing' | 'Completed';

export interface BumsaEvent {
  id: string;
  title: string;
  category: EventCategory;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  speaker: string;
  capacity: number;
  rsvps: string[];
  description: string;
  status: EventStatus;
  concernedLeaderIds?: string[];
}

export type DonationCategory =
  | 'Mosque Maintenance'
  | 'Iftar & Ramadan'
  | 'Zakat & Welfare'
  | "Da'wah & Literature"
  | 'General Sadaqah';

export type PaymentMethod = 'MTN MoMo' | 'Airtel Money' | 'Cash' | 'Bank Transfer';

export interface Donation {
  id: string;
  receiptCode: string;
  donorName: string;
  isAnonymous: boolean;
  donorContact: string;
  category: DonationCategory;
  amountUgx: number;
  method: PaymentMethod;
  reference: string;
  date: string;
  verified: boolean;
}

export interface DonationGoal {
  category: DonationCategory;
  targetUgx: number;
  description: string;
}

export type AnnouncementCategory = 'Official' | "Jumu'ah" | 'Academic' | 'Welfare' | 'Urgent';

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: AnnouncementCategory;
  authorName: string;
  authorRole: string;
  publishedAt: string;
  pinned: boolean;
  concernedLeaderIds?: string[];
  leadershipTerm?: string;
}

export type ReminderCategory = 'Hadith' | 'Quran' | 'Sunnah' | 'Character';

export interface DailyReminder {
  id: string;
  title: string;
  arabicText: string;
  translation: string;
  source: string;
  reflection: string;
  category: ReminderCategory;
  date: string;
  author: string;
}

export type LiveFeedCategory =
  | 'Ongoing Event'
  | "Jumu'ah Live"
  | 'Campus Update'
  | 'Event Broadcast'
  | 'Urgent Notice';

export interface LiveFeedItem {
  id: string;
  title: string;
  message: string;
  category: LiveFeedCategory;
  streamUrl?: string;
  videoUrl?: string;
  videoDataUrl?: string;
  imageDataUrl?: string;
  photoGallery?: string[];
  eventVenue?: string;
  eventTime?: string;
  isLiveNow: boolean;
  postedAt: string;
  postedBy: string;
  concernedLeaderIds?: string[];
}

export type WhatsappGroupAudience = 'All Members' | 'Brothers' | 'Sisters' | 'Academics' | 'Welfare';

export interface WhatsappGroup {
  id: string;
  name: string;
  audience: WhatsappGroupAudience;
  description: string;
  inviteUrl: string;
  adminPhone: string;
  linkUpdatedAt?: string;
}

export type ProjectProductCategory =
  | 'T-Shirt'
  | 'Sticker'
  | 'Hoodie'
  | 'Cap'
  | 'Books & Mushaf'
  | 'Other';

export interface ProjectProduct {
  id: string;
  name: string;
  category: ProjectProductCategory;
  priceUgx: number;
  description: string;
  imageDataUrl?: string;
  inStock: boolean;
  postedAt: string;
}

export type SistersAffairsRole = 'grand_admin' | 'shekhat' | 'vice_shekhat' | 'sister';

export type SistersAffairsCategory =
  | 'Halaqah & Study'
  | 'Islamic Reminder'
  | 'Modesty & Character'
  | 'Welfare & Support'
  | 'Discussion'
  | 'Notice';

export interface SistersAffairsPost {
  id: string;
  title: string;
  message: string;
  category: SistersAffairsCategory;
  authorName: string;
  authorRole: string;
  postedAt: string;
}

export interface SistersAffairsLeaderConfig {
  shekhatEmail: string;
  shekhatPasscode: string;
  viceShekhatEmail: string;
  viceShekhatPasscode: string;
}

export interface AdminNotification {
  id: string;
  type: 'member_registration' | 'account_created';
  studentName: string;
  regNumber: string;
  email: string;
  program: string;
  createdAt: string;
  read: boolean;
  emailStatus?: 'sent' | 'not_configured' | 'failed';
  emailSentAt?: string;
  emailRecipient?: string;
  emailError?: string;
}

export interface DailyAccessLog {
  id: string;
  dateKey: string;
  visitorType: 'student' | 'admin' | 'guest';
  visitorKey: string;
  fullName: string;
  email?: string;
  regNumber?: string;
  program?: string;
  gender?: MemberGender;
  deviceSummary: string;
  appMode: 'installed' | 'browser';
  accessedAtLabel: string;
  createdAtMs: number;
}

export interface EmailNotificationRecord {
  id: string;
  recipientEmail: string;
  recipientName: string;
  subject: string;
  body: string;
  sentAt: string;
}

export interface LeaderCredentialDoc {
  id: string;
  label: string;
  fileName: string;
  fileType: string;
  dataUrl: string;
  uploadedAt: string;
}

export interface LeaderProfile {
  id: string;
  rankOrder: number;
  fullName: string;
  title: string;
  wing?: string;
  portfolio: string;
  facultyProgram: string;
  yearOfStudy: string;
  regNumber?: string;
  term: string;
  email: string;
  phone: string;
  photoUrl?: string;
  mandate: string;
  credentialsSummary?: string;
  credentialDocs?: LeaderCredentialDoc[];
  coordinatorBaseYear?: number;
  coordinatorBaseTermStartYear?: number;
}

export type AccountRole = 'student' | 'admin';

export interface StudentAccount {
  id: string;
  fullName: string;
  regNumber: string;
  email: string;
  password: string;
  role: AccountRole;
  isPrimaryAdmin?: boolean;
  photoDataUrl?: string;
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
  profileEditCount?: number;
  phone: string;
  savedSurahs: number[];
  savedReminders: string[];
  revisedSurahs?: Record<number, string>;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface SurahMeta {
  number: number;
  nameArabic: string;
  nameEnglish: string;
  meaning: string;
  ayahCount: number;
  revelationType: 'Meccan' | 'Medinan';
  juzRange: string;
}

export interface QuranReciter {
  id: string;
  everyAyahFolder: string;
  quranicAudioFolder: string;
  name: string;
  arabicName: string;
  style: string;
  country: string;
  isLugandaTafsir?: boolean;
}

export type ArabicScriptStyle = 'uthmani' | 'simple' | 'simple-clean';

export interface AyahItem {
  numberInSurah: number;
  globalNumber: number;
  juz?: number;
  page?: number;
  arabic: string;
  arabicSimple?: string;
  arabicSimpleClean?: string;
  tajweed?: string;
  latin?: string;
  english: string;
}

export type DarasaAttendanceStatus = 'present' | 'absent';

export interface DarasaSessionMeta {
  week: number;
  date?: string;
  topic?: string;
}

export interface DarasaStudentRecord {
  studentKey: string;
  regNumber: string;
  fullName: string;
  email: string;
  weeks: Record<string, DarasaAttendanceStatus>;
  updatedAt: string;
}

export interface DarasaAttendanceState {
  semesterLabel: string;
  totalWeeks: number;
  sessions: DarasaSessionMeta[];
  records: Record<string, DarasaStudentRecord>;
  updatedAt: number;
}

export interface StudentDarasaAttendanceSummary {
  semesterLabel: string;
  totalWeeks: number;
  sessions: DarasaSessionMeta[];
  weeks: Record<string, DarasaAttendanceStatus>;
  presentCount: number;
  absentCount: number;
  unmarkedCount: number;
  updatedAt: number;
}

