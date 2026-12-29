import React, {useState} from 'react';
import {CheckCircle2, Lock, Mail, ShieldCheck, Upload, UserPlus} from 'lucide-react';
import {estimateGraduationDate} from '../store/useBumsaStore';
import {EmailNotificationRecord, Member, MemberGender} from '../types/bumsa';
import {readAndResizeImageFile} from '../utils/imageResize';

interface MembersViewProps {
  memberCount: number;
  isAdminAuthenticated: boolean;
  isPrimaryAdmin?: boolean;
  onNavigateAdmin: () => void;
  onRegisterMember: (
    payload: Omit<Member, 'id' | 'joinedAt' | 'status'>
  ) => {
    ok: boolean;
    error?: string;
    member?: Member;
    welcomeEmail?: EmailNotificationRecord;
  };
}

const COMMITTEES = [
  "Da'wah & Mosque",
  'Sisters Affairs',
  'Welfare & Hospitality',
  'Academics & Library',
  'Finance & Treasury',
  'Secretariat',
  'Media & Publicity',
];

export const MembersView: React.FC<MembersViewProps> = ({
  memberCount,
  isAdminAuthenticated,
  isPrimaryAdmin = false,
  onNavigateAdmin,
  onRegisterMember,
}) => {
  const [fullName, setFullName] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<MemberGender>('Brother');
  const [faculty, setFaculty] = useState('Faculty of Science & Education');
  const [program, setProgram] = useState('B.Sc. Education');
  const [yearOfStudy, setYearOfStudy] = useState('Year 1');
  const [graduationDate, setGraduationDate] = useState(() => estimateGraduationDate('Year 1'));
  const [residence, setResidence] = useState('');
  const [committee, setCommittee] = useState(COMMITTEES[0]);
  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [formMsg, setFormMsg] = useState<{type: 'success' | 'error'; text: string} | null>(null);
  const [dispatchedEmail, setDispatchedEmail] = useState<EmailNotificationRecord | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await readAndResizeImageFile(file, 360, 0.8);
      setPhotoDataUrl(compressed);
    } catch {
      setFormMsg({type: 'error', text: 'Could not process the selected photo.'});
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormMsg(null);
    setDispatchedEmail(null);
    if (!fullName.trim() || !regNumber.trim() || !phone.trim() || !email.trim()) {
      setFormMsg({
        type: 'error',
        text: 'Please complete your full name, registration number, email, and phone contact.',
      });
      return;
    }

    const result = onRegisterMember({
      fullName: fullName.trim(),
      regNumber: regNumber.trim(),
      email: email.trim(),
      phone: phone.trim(),
      gender,
      faculty: faculty.trim(),
      program: program.trim(),
      yearOfStudy,
      graduationDate,
      residence: residence.trim() || 'Nagongera Campus Hostel',
      committee,
      photoDataUrl: photoDataUrl || undefined,
    });

    if (!result.ok) {
      setFormMsg({type: 'error', text: result.error ?? 'Could not register member.'});
      return;
    }

    setFormMsg({
      type: 'success',
      text: `Alhamdulillah! Registration received for ${result.member?.fullName} (${result.member?.regNumber}) with status "${result.member?.status}". BUMSA Nagongera Office has recorded your registration and prepared a confirmation notice for ${result.member?.email}.`,
    });
    if (result.welcomeEmail) {
      setDispatchedEmail(result.welcomeEmail);
    }
    setFullName('');
    setRegNumber('');
    setEmail('');
    setPhone('');
    setResidence('');
    setPhotoDataUrl('');
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-stone-950 dark:text-white">
            Member Registration
          </h1>
          <p className="text-sm text-stone-600 dark:text-zinc-300 mt-1">
            Apply for official membership in Busitema University Muslim Students Association
            (Nagongera Campus). Member records are kept strictly private and confidential.
          </p>
        </div>
        <div className="text-sm">
          {isPrimaryAdmin ? (
            <>
              <p className="text-xs text-stone-500 dark:text-zinc-400">Registered Campus Ummah</p>
              <p className="font-mono-tabular text-xl font-semibold text-[#14532D] dark:text-emerald-400">
                {memberCount} Members
              </p>
            </>
          ) : (
            <>
              <p className="text-xs text-stone-500 dark:text-zinc-400">Registry Privacy</p>
              <p className="font-display text-base font-semibold text-[#14532D] dark:text-emerald-400">
                Private &amp; Confidential
              </p>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Registration Form */}
        <section className="lg:col-span-7 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-5">
            <UserPlus className="w-5 h-5 text-[#14532D] dark:text-emerald-400" />
            <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
              New Member Application
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Optional Student Photo */}
            <div className="flex items-center gap-4 p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800">
              {photoDataUrl ? (
                <img
                  src={photoDataUrl}
                  alt="Applicant Preview"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover border border-stone-300 dark:border-zinc-700 shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-stone-200 dark:bg-zinc-800 flex items-center justify-center text-stone-500 text-xs shrink-0">
                  Photo
                </div>
              )}
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-semibold text-stone-800 dark:text-zinc-200">
                  Student Passport Photo
                </p>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold cursor-pointer hover:bg-stone-50">
                  <Upload className="w-3.5 h-3.5" />
                  {photoDataUrl ? 'Change Photo' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Kasozi Umar Farouk"
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  University Reg. Number
                </label>
                <input
                  type="text"
                  required
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  placeholder="BU/UG/2026/0000"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono-tabular text-stone-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Brother / Sister
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as MemberGender)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
                >
                  <option value="Brother">Brother</option>
                  <option value="Sister">Sister</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Registered Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@students.busitema.ac.ug"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Phone / WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+256 7XX XXX XXX"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono-tabular text-stone-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Academic Program
                </label>
                <input
                  type="text"
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                  placeholder="B.Sc. Education"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Year of Study
                </label>
                <select
                  value={yearOfStudy}
                  onChange={(e) => {
                    const nextYear = e.target.value;
                    setYearOfStudy(nextYear);
                    setGraduationDate(estimateGraduationDate(nextYear));
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
                >
                  <option value="Year 1">Year 1</option>
                  <option value="Year 2">Year 2</option>
                  <option value="Year 3">Year 3</option>
                  <option value="Year 4">Year 4</option>
                  <option value="Postgraduate">Postgraduate</option>
                  <option value="Graduated / Alumni">Graduated / Alumni</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Faculty
                </label>
                <input
                  type="text"
                  value={faculty}
                  onChange={(e) => setFaculty(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Hostel / Hall
                </label>
                <input
                  type="text"
                  value={residence}
                  onChange={(e) => setResidence(e.target.value)}
                  placeholder="e.g. Kirewa Hall"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Expected / Actual Completion Date
                </label>
                <input
                  type="date"
                  value={graduationDate}
                  onChange={(e) => setGraduationDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono-tabular text-stone-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Preferred BUMSA Committee
                </label>
                <select
                  value={committee}
                  onChange={(e) => setCommittee(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
                >
                  {COMMITTEES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-[11px] text-stone-500 dark:text-zinc-400">
              Upon reaching your completion date, your database record and student portal account
              automatically transition to Alumni status per Article 6(f).
            </p>

            {formMsg && (
              <div
                className={`p-3.5 rounded-xl text-xs flex items-start gap-2 ${
                  formMsg.type === 'success'
                    ? 'bg-emerald-50 text-[#14532D] border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                    : 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900'
                }`}
              >
                {formMsg.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                <span>{formMsg.text}</span>
              </div>
            )}

            {dispatchedEmail && (
              <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-700 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-stone-900 dark:text-white inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#14532D] dark:text-emerald-400" />
                    Email Confirmation Ready ({dispatchedEmail.recipientEmail})
                  </p>
                  <span className="font-mono-tabular text-[11px] text-stone-500">
                    {dispatchedEmail.sentAt}
                  </span>
                </div>
                <p className="text-xs text-stone-600 dark:text-zinc-300 whitespace-pre-line max-h-32 overflow-y-auto">
                  {dispatchedEmail.body}
                </p>
                <a
                  href={`mailto:${encodeURIComponent(dispatchedEmail.recipientEmail)}?subject=${encodeURIComponent(dispatchedEmail.subject)}&body=${encodeURIComponent(dispatchedEmail.body)}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F4022]"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Send / Save Confirmation via Email App
                </a>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-sm font-semibold transition-colors"
            >
              Submit Membership Application
            </button>
          </form>
        </section>

        {/* Privacy & Constitutional Membership Guide */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-[#14532D] dark:text-emerald-400 flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                  Member Privacy &amp; Confidentiality
                </h2>
                <p className="text-xs text-stone-500 dark:text-zinc-400">
                  Member directory privacy &amp; notification policy
                </p>
              </div>
            </div>
            <p className="text-sm text-stone-600 dark:text-zinc-300 leading-relaxed">
              In accordance with member privacy and BUMSA Secretariat stewardship, full student
              records, contacts, and registration directories are kept strictly confidential by the
              BUMSA Nagongera Office. When you submit your form, your registration is recorded
              securely and a confirmation notice is prepared for your registered email.
            </p>
            {isPrimaryAdmin && (
              <button
                type="button"
                onClick={onNavigateAdmin}
                className="w-full py-2.5 px-4 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-semibold inline-flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
                Open Member Database
              </button>
            )}
          </div>

          <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-base font-semibold text-stone-950 dark:text-white">
              Constitutional Membership Rights (Article 6)
            </h3>
            <ul className="space-y-2 text-xs text-stone-600 dark:text-zinc-300 list-disc list-inside leading-relaxed">
              <li>Every Muslim student at Busitema University is eligible for Ordinary Membership.</li>
              <li>Equal access to Nagongera Mosque programs, Iftar drives, and peer academic mentorship.</li>
              <li>Eligibility to serve in standing committees (Da&apos;wa, Finance, Publicity, Transport &amp; Welfare).</li>
              <li>Direct updates through BUMSA Live Feed and official campus WhatsApp wings.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};
