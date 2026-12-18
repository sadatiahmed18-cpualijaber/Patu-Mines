import React, {useEffect, useState} from 'react';
import {
  BookOpen,
  CalendarCheck,
  Camera,
  CheckCircle2,
  Edit3,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {BUMSA_LOGO_IMAGE} from '../data/seedData';
import {SURAH_CATALOG} from '../data/quranCatalog';
import {deriveYearOfEntry, estimateGraduationDate} from '../store/useBumsaStore';
import {
  BumsaEvent,
  DailyReminder,
  Donation,
  EmailNotificationRecord,
  MemberGender,
  NavSection,
  StudentAccount,
} from '../types/bumsa';
import {readAndResizeImageFile} from '../utils/imageResize';

interface StudentAccountViewProps {
  currentUser: StudentAccount | null;
  logoUrl?: string;
  events: BumsaEvent[];
  donations: Donation[];
  reminders: DailyReminder[];
  emailNotifications: EmailNotificationRecord[];
  onSignIn: (identifier: string, password: string) => {ok: boolean; error?: string};
  onRegisterAccount: (payload: {
    fullName: string;
    regNumber: string;
    email: string;
    password: string;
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
    photoDataUrl: string;
  }) => {ok: boolean; error?: string; welcomeEmail?: EmailNotificationRecord};
  onUpdateAccountDetails: (patch: {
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
  }) => {ok: boolean; error?: string; editsUsed?: number};
  onUpdateStudentPhoto: (photoDataUrl: string) => void;
  onSignOut: () => void;
  onNavigate: (section: NavSection) => void;
}

export const StudentAccountView: React.FC<StudentAccountViewProps> = ({
  currentUser,
  logoUrl,
  events,
  donations,
  reminders,
  emailNotifications,
  onSignIn,
  onRegisterAccount,
  onUpdateAccountDetails,
  onUpdateStudentPhoto,
  onSignOut,
  onNavigate,
}) => {
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [justRegisteredEmail, setJustRegisteredEmail] =
    useState<EmailNotificationRecord | null>(null);

  // Sign Up state
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState<MemberGender>('Brother');
  const [regNumber, setRegNumber] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [faculty, setFaculty] = useState('Faculty of Science & Education');
  const [program, setProgram] = useState('B.Sc. Education');
  const [yearOfEntry, setYearOfEntry] = useState('2026');
  const [yearOfStudy, setYearOfStudy] = useState('Year 1');
  const [hostel, setHostel] = useState('');
  const [placeOfResidence, setPlaceOfResidence] = useState('');
  const [nextOfKin, setNextOfKin] = useState('');
  const [graduationDate, setGraduationDate] = useState(() => estimateGraduationDate('Year 1'));
  const [phone, setPhone] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoProcessing, setPhotoProcessing] = useState(false);

  // Student Self-Edit State (Max 2 Edits)
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editFullName, setEditFullName] = useState('');
  const [editGender, setEditGender] = useState<MemberGender>('Brother');
  const [editRegNumber, setEditRegNumber] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editFaculty, setEditFaculty] = useState('');
  const [editProgram, setEditProgram] = useState('');
  const [editYearOfEntry, setEditYearOfEntry] = useState('');
  const [editYearOfStudy, setEditYearOfStudy] = useState('Year 1');
  const [editHostel, setEditHostel] = useState('');
  const [editPlaceOfResidence, setEditPlaceOfResidence] = useState('');
  const [editNextOfKin, setEditNextOfKin] = useState('');
  const [editGraduationDate, setEditGraduationDate] = useState('');
  const [editFeedback, setEditFeedback] = useState<{type: 'success' | 'error'; text: string} | null>(
    null
  );

  useEffect(() => {
    if (!currentUser) return;
    setEditFullName(currentUser.fullName);
    setEditGender(currentUser.gender ?? 'Brother');
    setEditRegNumber(currentUser.regNumber);
    setEditEmail(currentUser.email);
    setEditPhone(currentUser.phone);
    setEditFaculty(currentUser.faculty);
    setEditProgram(currentUser.program);
    setEditYearOfEntry(
      currentUser.yearOfEntry || deriveYearOfEntry(currentUser.regNumber, currentUser.createdAt)
    );
    setEditYearOfStudy(currentUser.yearOfStudy);
    setEditHostel(currentUser.hostel ?? '');
    setEditPlaceOfResidence(currentUser.placeOfResidence ?? '');
    setEditNextOfKin(currentUser.nextOfKin ?? '');
    setEditGraduationDate(
      currentUser.graduationDate || estimateGraduationDate(currentUser.yearOfStudy)
    );
  }, [currentUser]);

  const handlePhotoUpload = async (
    file: File | undefined,
    onDone: (dataUrl: string) => void
  ) => {
    if (!file) return;
    setPhotoProcessing(true);
    setAuthError('');
    try {
      const resized = await readAndResizeImageFile(file, 360, 0.82);
      onDone(resized);
    } catch {
      setAuthError('Unable to process that image file. Please try another photo.');
    } finally {
      setPhotoProcessing(false);
    }
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setJustRegisteredEmail(null);
    const res = onSignIn(identifier, password);
    if (!res.ok) setAuthError(res.error ?? 'Sign in failed.');
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!photoDataUrl) {
      setAuthError(
        'Please upload your passport/portrait photo to complete your student account.'
      );
      return;
    }
    if (newPassword.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    const res = onRegisterAccount({
      fullName,
      regNumber,
      email,
      password: newPassword,
      faculty,
      program,
      gender,
      yearOfStudy,
      yearOfEntry,
      hostel,
      placeOfResidence,
      nextOfKin,
      graduationDate,
      phone,
      photoDataUrl,
    });
    if (!res.ok) {
      setAuthError(res.error ?? 'Account registration failed.');
      return;
    }
    if (res.welcomeEmail) {
      setJustRegisteredEmail(res.welcomeEmail);
    }
  };

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold text-stone-950 dark:text-white">
              BUMSA Student Portal Account
            </h1>
            <p className="text-sm text-stone-600 dark:text-zinc-300 mt-1">
              Sign in or create your student account with your photo ID to receive your welcome
              confirmation by email, manage event RSVPs, and keep your digital BUMSA profile card.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="px-4 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold text-stone-700 dark:text-zinc-200 hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <ShieldCheck className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
            Admin Login Console
          </button>
        </div>

        <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-7 space-y-6">
          <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-zinc-900 rounded-lg border border-stone-200 dark:border-zinc-800 w-fit">
            <button
              type="button"
              onClick={() => {
                setAuthTab('signin');
                setAuthError('');
              }}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                authTab === 'signin'
                  ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-zinc-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('signup');
                setAuthError('');
              }}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                authTab === 'signup'
                  ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-zinc-400'
              }`}
            >
              Create Student Account
            </button>
          </div>

          {authTab === 'signin' ? (
            <form onSubmit={handleSignInSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Email or Registration Number
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="student@busitema.ac.ug or BU/UG/2024/0000"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
                />
              </div>

              {authError && (
                <p className="p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-sm font-semibold transition-colors"
              >
                Sign In to Student Portal
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              {/* Mandatory Student Photo Upload */}
              <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900/70 border border-stone-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center gap-4">
                {photoDataUrl ? (
                  <img
                    src={photoDataUrl}
                    alt="Student account preview"
                    referrerPolicy="no-referrer"
                    className="w-20 h-24 rounded-lg object-cover border-2 border-[#14532D] shrink-0"
                  />
                ) : (
                  <div className="w-20 h-24 rounded-lg bg-stone-200 dark:bg-zinc-800 text-stone-500 dark:text-zinc-400 flex flex-col items-center justify-center shrink-0 text-[11px] font-medium">
                    <Camera className="w-5 h-5 mb-1" />
                    Photo
                  </div>
                )}
                <div className="space-y-1.5 flex-1 text-center sm:text-left">
                  <p className="text-xs font-semibold text-stone-900 dark:text-white">
                    Student Portrait Photo <span className="text-red-600">*</span>
                  </p>
                  <p className="text-xs text-stone-500 dark:text-zinc-400">
                    Required for every student account and displayed on your BUMSA profile card.
                  </p>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold cursor-pointer mt-1">
                    <Upload className="w-3.5 h-3.5" />
                    {photoProcessing
                      ? 'Preparing photo...'
                      : photoDataUrl
                        ? 'Change Photo'
                        : 'Upload Student Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        void handlePhotoUpload(e.target.files?.[0], setPhotoDataUrl)
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ahmed Sadati"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                    Gender
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as MemberGender)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  >
                    <option value="Brother">Brother (Male)</option>
                    <option value="Sister">Sister (Female)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                    University Reg. Number
                  </label>
                  <input
                    type="text"
                    required
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                    placeholder="BU/UG/2026/0123"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                    Course
                  </label>
                  <input
                    type="text"
                    required
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                    placeholder="e.g. B.Sc. Computer Science"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                    Y.O.E (Year of Entry)
                  </label>
                  <input
                    type="text"
                    required
                    value={yearOfEntry}
                    onChange={(e) => setYearOfEntry(e.target.value)}
                    placeholder="e.g. 2026"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                    Hostel
                  </label>
                  <input
                    type="text"
                    required
                    value={hostel}
                    onChange={(e) => setHostel(e.target.value)}
                    placeholder="e.g. Kirewa Hall / Nile Sisters Hostel"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                    Place of Residence
                  </label>
                  <input
                    type="text"
                    required
                    value={placeOfResidence}
                    onChange={(e) => setPlaceOfResidence(e.target.value)}
                    placeholder="e.g. Nagongera Town Council, Tororo"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                    Next of Kin (Name &amp; Contact)
                  </label>
                  <input
                    type="text"
                    required
                    value={nextOfKin}
                    onChange={(e) => setNextOfKin(e.target.value)}
                    placeholder="e.g. Parent / Guardian (+256 7XX XXX XXX)"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                    Tel no (Phone Number)
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+256 7XX XXX XXX"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                    Email Address (Welcome Email Sent Here)
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@busitema.ac.ug"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                    Faculty
                  </label>
                  <input
                    type="text"
                    value={faculty}
                    onChange={(e) => setFaculty(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                    Current Year of Study
                  </label>
                  <select
                    value={yearOfStudy}
                    onChange={(e) => {
                      const nextYear = e.target.value;
                      setYearOfStudy(nextYear);
                      setGraduationDate(estimateGraduationDate(nextYear));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  >
                    <option value="Year 1">Year 1</option>
                    <option value="Year 2">Year 2</option>
                    <option value="Year 3">Year 3</option>
                    <option value="Year 4">Year 4</option>
                    <option value="Postgraduate">Postgraduate</option>
                    <option value="Graduated / Alumni">Graduated / Alumni</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                    Expected Graduation Date
                  </label>
                  <input
                    type="date"
                    value={graduationDate}
                    onChange={(e) => setGraduationDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                    Password (min. 6 characters)
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                </div>
              </div>
              <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                Accounts automatically transition to Alumni status once the graduation date is
                reached.
              </p>

              {authError && (
                <p className="p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={photoProcessing}
                className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                Create Student Account &amp; Send Email Confirmation
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const myEvents = events.filter((e) => e.rsvps.includes(currentUser.id));
  const myDonations = donations.filter(
    (d) =>
      d.donorName.toLowerCase() === currentUser.fullName.toLowerCase() ||
      d.donorContact.toLowerCase() === currentUser.email.toLowerCase()
  );
  const mySavedSurahs = SURAH_CATALOG.filter((s) =>
    currentUser.savedSurahs.includes(s.number)
  );
  const mySavedReminders = reminders.filter((r) =>
    currentUser.savedReminders.includes(r.id)
  );

  const myEmails = emailNotifications.filter(
    (n) => n.recipientEmail.toLowerCase() === currentUser.email.toLowerCase()
  );
  const latestEmail = justRegisteredEmail || myEmails[0] || null;
  const studentInitials = currentUser.fullName
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const editsUsed = currentUser.profileEditCount ?? 0;
  const editsRemaining = Math.max(0, 2 - editsUsed);
  const isAlumni = currentUser.membershipStatus === 'Alumni';
  const displayYoe =
    currentUser.yearOfEntry || deriveYearOfEntry(currentUser.regNumber, currentUser.createdAt);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-stone-950 dark:text-white">
            Student Account
          </h1>
          <p className="text-sm text-stone-600 dark:text-zinc-300 mt-1">
            {currentUser.fullName} · {currentUser.regNumber} ·{' '}
            <span
              className={`font-semibold ${
                isAlumni
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-[#14532D] dark:text-emerald-400'
              }`}
            >
              {isAlumni ? 'Alumni (Graduated)' : 'Active Student Member'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="px-4 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold text-stone-700 dark:text-zinc-200 hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
            Switch to Admin Console
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="px-4 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-medium text-stone-700 dark:text-zinc-200 hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out Student
          </button>
        </div>
      </div>

      {/* Email Notification Confirmation Card */}
      {latestEmail && (
        <section className="bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-900 rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#14532D] dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                  Registered Email Confirmation Ready
                </h2>
                <p className="text-xs text-stone-600 dark:text-zinc-300 mt-0.5">
                  Addressed to <span className="font-semibold">{latestEmail.recipientEmail}</span>{' '}
                  · The Association Admin has also been notified of your registration.
                </p>
              </div>
            </div>
            <a
              href={`mailto:${encodeURIComponent(latestEmail.recipientEmail)}?subject=${encodeURIComponent(latestEmail.subject)}&body=${encodeURIComponent(latestEmail.body)}`}
              className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Mail className="w-3.5 h-3.5" />
              Open in Email App
            </a>
          </div>
          <div className="bg-white dark:bg-[#121916] border border-emerald-200/80 dark:border-emerald-900/60 rounded-xl p-4 text-xs text-stone-700 dark:text-zinc-300 space-y-2">
            <p className="font-semibold text-stone-950 dark:text-white">
              Subject: {latestEmail.subject}
            </p>
            <pre className="whitespace-pre-wrap font-sans leading-relaxed text-stone-600 dark:text-zinc-300">
              {latestEmail.body}
            </pre>
          </div>
        </section>
      )}

      {/* Main Layout: 3-Compartment Sketch Student Account Sheet + Events & Bookmarks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Student Account Sheet (Matches Hand-Drawn Sketch Structure) */}
        <section
          aria-label="Student Account Profile Sheet"
          className="lg:col-span-7 bg-white dark:bg-[#121916] border-2 border-stone-300 dark:border-zinc-700 rounded-2xl overflow-hidden"
        >
          {/* Compartment 1: Photo (top-left) + Name, Gender, Course, Y.O.E, Hostel */}
          <div className="p-5 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              {/* Top-left Photo Box */}
              <div className="space-y-2">
                <div className="w-32 h-36 sm:w-36 sm:h-40 rounded-lg border-2 border-stone-300 dark:border-zinc-700 bg-[#FAF8F4] dark:bg-zinc-900 overflow-hidden flex items-center justify-center">
                  {currentUser.photoDataUrl ? (
                    <img
                      src={currentUser.photoDataUrl}
                      alt={`${currentUser.fullName} portrait`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-stone-500 dark:text-zinc-400">
                      <span className="font-display text-2xl font-semibold text-[#14532D] dark:text-emerald-400">
                        {studentInitials}
                      </span>
                      <span className="text-xs mt-1">Photo</span>
                    </div>
                  )}
                </div>

                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] dark:text-emerald-400 hover:underline cursor-pointer">
                  <Camera className="w-3.5 h-3.5" />
                  {photoProcessing ? 'Updating...' : 'Update Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      void handlePhotoUpload(e.target.files?.[0], onUpdateStudentPhoto)
                    }
                  />
                </label>
              </div>

              {/* Clean Top-Right Institutional Mark & Edit Action */}
              <div className="flex flex-col items-end text-right gap-2.5 ml-auto">
                <div className="flex items-center gap-2.5">
                  <div className="text-right">
                    <p className="text-xs font-semibold text-stone-900 dark:text-white">
                      BUMSA Nagongera
                    </p>
                    <p className="text-xs font-mono-tabular text-stone-500 dark:text-zinc-400">
                      {currentUser.regNumber}
                    </p>
                  </div>
                  <img
                    src={logoUrl || BUMSA_LOGO_IMAGE}
                    alt="BUMSA Official Logo"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-lg object-cover bg-[#FAF7F2] border border-stone-200 dark:border-zinc-700 shrink-0"
                  />
                </div>

                <div className="text-xs text-stone-500 dark:text-zinc-400">
                  Self-edits left:{' '}
                  <span className="font-mono-tabular font-semibold text-[#14532D] dark:text-emerald-400">
                    {editsRemaining} of 2
                  </span>
                </div>

                {editsRemaining > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingProfile((v) => !v);
                      setEditFeedback(null);
                    }}
                    className="px-3.5 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-semibold text-stone-800 dark:text-zinc-200 inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    {isEditingProfile ? 'Cancel Edit' : 'Edit Account Details'}
                  </button>
                ) : (
                  <span className="text-xs font-medium text-amber-700 dark:text-amber-400 inline-flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" />
                    2/2 Edits Used · Contact Admin
                  </span>
                )}
              </div>
            </div>

            {editFeedback && (
              <p
                className={`p-3 rounded-lg text-xs border ${
                  editFeedback.type === 'success'
                    ? 'bg-emerald-50 text-[#14532D] border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                    : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900'
                }`}
              >
                {editFeedback.text}
              </p>
            )}

            {isEditingProfile && editsRemaining > 0 ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setEditFeedback(null);
                  const res = onUpdateAccountDetails({
                    fullName: editFullName,
                    regNumber: editRegNumber,
                    email: editEmail,
                    phone: editPhone,
                    faculty: editFaculty,
                    program: editProgram,
                    gender: editGender,
                    yearOfStudy: editYearOfStudy,
                    yearOfEntry: editYearOfEntry,
                    hostel: editHostel,
                    placeOfResidence: editPlaceOfResidence,
                    nextOfKin: editNextOfKin,
                    graduationDate: editGraduationDate,
                  });
                  if (!res.ok) {
                    setEditFeedback({
                      type: 'error',
                      text: res.error ?? 'Could not save account details.',
                    });
                  } else {
                    setIsEditingProfile(false);
                    const used = res.editsUsed ?? editsUsed + 1;
                    setEditFeedback({
                      type: 'success',
                      text: `Your account and BUMSA database record have been updated (Self-edit ${used} of 2 used).`,
                    });
                  }
                }}
                className="space-y-3 pt-2 border-t border-stone-200 dark:border-zinc-800"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      value={editFullName}
                      onChange={(e) => setEditFullName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                      Gender
                    </label>
                    <select
                      value={editGender}
                      onChange={(e) => setEditGender(e.target.value as MemberGender)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                    >
                      <option value="Brother">Brother</option>
                      <option value="Sister">Sister</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                      Course
                    </label>
                    <input
                      type="text"
                      required
                      value={editProgram}
                      onChange={(e) => setEditProgram(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                      Y.O.E (Year of Entry)
                    </label>
                    <input
                      type="text"
                      required
                      value={editYearOfEntry}
                      onChange={(e) => setEditYearOfEntry(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono-tabular"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                      Hostel
                    </label>
                    <input
                      type="text"
                      value={editHostel}
                      onChange={(e) => setEditHostel(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                      Place of Residence
                    </label>
                    <input
                      type="text"
                      value={editPlaceOfResidence}
                      onChange={(e) => setEditPlaceOfResidence(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                      Next of Kin
                    </label>
                    <input
                      type="text"
                      value={editNextOfKin}
                      onChange={(e) => setEditNextOfKin(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                      Tel no
                    </label>
                    <input
                      type="tel"
                      required
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono-tabular"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                      Registration Number
                    </label>
                    <input
                      type="text"
                      required
                      value={editRegNumber}
                      onChange={(e) => setEditRegNumber(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono-tabular"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                      Faculty
                    </label>
                    <input
                      type="text"
                      value={editFaculty}
                      onChange={(e) => setEditFaculty(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                      Year of Study
                    </label>
                    <select
                      value={editYearOfStudy}
                      onChange={(e) => {
                        const nextYr = e.target.value;
                        setEditYearOfStudy(nextYr);
                        setEditGraduationDate(estimateGraduationDate(nextYr));
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                    >
                      <option value="Year 1">Year 1</option>
                      <option value="Year 2">Year 2</option>
                      <option value="Year 3">Year 3</option>
                      <option value="Year 4">Year 4</option>
                      <option value="Postgraduate">Postgraduate</option>
                      <option value="Graduated / Alumni">Graduated / Alumni</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                      Completion Date
                    </label>
                    <input
                      type="date"
                      value={editGraduationDate}
                      onChange={(e) => setEditGraduationDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono-tabular"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold"
                >
                  Save Updates to Account &amp; Database (Uses 1 of 2 Self-Edits)
                </button>
              </form>
            ) : (
              /* Top Compartment Fields Directly Under Photo (Name, Gender, Course, Y.O.E, Hostel) */
              <dl className="space-y-2.5 text-sm sm:text-base">
                <div className="grid grid-cols-[120px_1fr] sm:grid-cols-[155px_1fr] items-baseline gap-x-3">
                  <dt className="font-semibold text-stone-700 dark:text-zinc-300">Name</dt>
                  <dd className="font-semibold text-stone-950 dark:text-white break-words">
                    <span className="text-stone-400 dark:text-zinc-500 mr-2" aria-hidden="true">
                      –
                    </span>
                    {currentUser.fullName}
                  </dd>
                </div>

                <div className="grid grid-cols-[120px_1fr] sm:grid-cols-[155px_1fr] items-baseline gap-x-3">
                  <dt className="font-semibold text-stone-700 dark:text-zinc-300">Gender</dt>
                  <dd className="text-stone-900 dark:text-zinc-100">
                    <span className="text-stone-400 dark:text-zinc-500 mr-2" aria-hidden="true">
                      –
                    </span>
                    {currentUser.gender || 'Not specified'}
                  </dd>
                </div>

                <div className="grid grid-cols-[120px_1fr] sm:grid-cols-[155px_1fr] items-baseline gap-x-3">
                  <dt className="font-semibold text-stone-700 dark:text-zinc-300">Course</dt>
                  <dd className="text-stone-900 dark:text-zinc-100 break-words">
                    <span className="text-stone-400 dark:text-zinc-500 mr-2" aria-hidden="true">
                      –
                    </span>
                    {currentUser.program}
                  </dd>
                </div>

                <div className="grid grid-cols-[120px_1fr] sm:grid-cols-[155px_1fr] items-baseline gap-x-3">
                  <dt className="font-semibold text-stone-700 dark:text-zinc-300">Y.O.E</dt>
                  <dd className="font-mono-tabular text-stone-900 dark:text-zinc-100">
                    <span className="text-stone-400 dark:text-zinc-500 mr-2" aria-hidden="true">
                      –
                    </span>
                    {displayYoe}
                    <span className="text-xs font-sans text-stone-500 dark:text-zinc-400 ml-2">
                      ({currentUser.yearOfStudy})
                    </span>
                  </dd>
                </div>

                <div className="grid grid-cols-[120px_1fr] sm:grid-cols-[155px_1fr] items-baseline gap-x-3">
                  <dt className="font-semibold text-stone-700 dark:text-zinc-300">Hostel</dt>
                  <dd className="text-stone-900 dark:text-zinc-100 break-words">
                    <span className="text-stone-400 dark:text-zinc-500 mr-2" aria-hidden="true">
                      –
                    </span>
                    {currentUser.hostel || 'Not provided'}
                  </dd>
                </div>
              </dl>
            )}
          </div>

          {!isEditingProfile && (
            <>
              {/* Compartment 2: Place of residence, Next of kin, Tel no */}
              <div className="px-5 py-4 sm:px-7 sm:py-5 border-t-2 border-stone-300 dark:border-zinc-700">
                <dl className="space-y-2.5 text-sm sm:text-base">
                  <div className="grid grid-cols-[120px_1fr] sm:grid-cols-[155px_1fr] items-baseline gap-x-3">
                    <dt className="font-semibold text-stone-700 dark:text-zinc-300">
                      Place of residence
                    </dt>
                    <dd className="text-stone-900 dark:text-zinc-100 break-words">
                      <span className="text-stone-400 dark:text-zinc-500 mr-2" aria-hidden="true">
                        –
                      </span>
                      {currentUser.placeOfResidence || 'Not provided'}
                    </dd>
                  </div>

                  <div className="grid grid-cols-[120px_1fr] sm:grid-cols-[155px_1fr] items-baseline gap-x-3">
                    <dt className="font-semibold text-stone-700 dark:text-zinc-300">Next of kin</dt>
                    <dd className="text-stone-900 dark:text-zinc-100 break-words">
                      <span className="text-stone-400 dark:text-zinc-500 mr-2" aria-hidden="true">
                        –
                      </span>
                      {currentUser.nextOfKin || 'Not provided'}
                    </dd>
                  </div>

                  <div className="grid grid-cols-[120px_1fr] sm:grid-cols-[155px_1fr] items-baseline gap-x-3">
                    <dt className="font-semibold text-stone-700 dark:text-zinc-300">Tel no</dt>
                    <dd className="font-mono-tabular text-stone-900 dark:text-zinc-100">
                      <span className="text-stone-400 dark:text-zinc-500 mr-2" aria-hidden="true">
                        –
                      </span>
                      {currentUser.phone}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Compartment 3: Email */}
              <div className="px-5 py-4 sm:px-7 sm:py-5 border-t-2 border-stone-300 dark:border-zinc-700">
                <dl className="text-sm sm:text-base">
                  <div className="grid grid-cols-[120px_1fr] sm:grid-cols-[155px_1fr] items-baseline gap-x-3">
                    <dt className="font-semibold text-stone-700 dark:text-zinc-300">Email</dt>
                    <dd className="text-stone-950 dark:text-white font-medium break-all">
                      <span className="text-stone-400 dark:text-zinc-500 mr-2" aria-hidden="true">
                        –
                      </span>
                      {currentUser.email}
                    </dd>
                  </div>
                </dl>
              </div>
            </>
          )}

          {editsRemaining === 0 && (
            <div className="px-5 py-3.5 sm:px-7 border-t border-stone-200 dark:border-zinc-800 bg-[#FAF8F4] dark:bg-zinc-900/60 text-xs text-stone-600 dark:text-zinc-300 leading-relaxed">
              You have used both allowed student edits (2/2). To make a 3rd edit or correction to
              your account and BUMSA database record, please contact the Association Admin (
              <span className="font-semibold">Ahmed Sadati</span>).
            </div>
          )}
        </section>

        {/* Right Column: Confirmed Events, Contributions Summary & Saved Surahs */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
                My Confirmed Events
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-xs font-semibold text-[#14532D] dark:text-emerald-400 hover:underline"
              >
                Browse Events
              </button>
            </div>
            {myEvents.length === 0 ? (
              <p className="text-sm text-stone-500 dark:text-zinc-400">
                You have not confirmed attendance for any upcoming events yet.
              </p>
            ) : (
              <ul className="divide-y divide-stone-200 dark:divide-zinc-800 text-sm">
                {myEvents.map((e) => (
                  <li key={e.id} className="py-3">
                    <p className="font-semibold text-stone-900 dark:text-white">{e.title}</p>
                    <p className="text-xs text-stone-500 dark:text-zinc-400 font-mono-tabular mt-0.5">
                      {e.date} · {e.startTime} · {e.venue}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <div className="pt-3 border-t border-stone-200 dark:border-zinc-800 flex items-center justify-between text-xs text-stone-500 dark:text-zinc-400">
              <span>Contributions logged</span>
              <span className="font-mono-tabular font-semibold text-stone-900 dark:text-white">
                {myDonations.length}
              </span>
            </div>
          </section>

          <section className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
                Bookmarked Surahs &amp; Reminders
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('quran')}
                className="text-xs font-semibold text-[#14532D] dark:text-emerald-400 hover:underline"
              >
                Open Quran
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <p className="text-xs font-semibold text-stone-500 dark:text-zinc-400">
                Saved Surahs ({mySavedSurahs.length})
              </p>
              <div className="divide-y divide-stone-200 dark:divide-zinc-800">
                {mySavedSurahs.map((s) => (
                  <div key={s.number} className="py-2 flex items-center justify-between">
                    <span className="font-medium text-stone-900 dark:text-white">
                      {s.number}. {s.nameEnglish}
                    </span>
                    <span className="font-arabic text-base text-[#14532D] dark:text-emerald-400">
                      {s.nameArabic}
                    </span>
                  </div>
                ))}
              </div>

              {mySavedReminders.length > 0 && (
                <div className="pt-3">
                  <p className="text-xs font-semibold text-stone-500 dark:text-zinc-400 mb-2">
                    Saved Reminders ({mySavedReminders.length})
                  </p>
                  <ul className="space-y-2">
                    {mySavedReminders.map((r) => (
                      <li key={r.id} className="text-xs text-stone-700 dark:text-zinc-300">
                        {r.title} — {r.source}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
