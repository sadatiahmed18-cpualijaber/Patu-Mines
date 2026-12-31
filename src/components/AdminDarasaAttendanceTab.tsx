import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Check,
  Download,
  RefreshCw,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import type {
  DarasaAttendanceState,
  DarasaAttendanceStatus,
  Member,
  StudentAccount,
} from '../types/bumsa';

interface AdminDarasaAttendanceTabProps {
  adminAuth: {email: string; passcode: string} | null | undefined;
  members: Member[];
  accounts: StudentAccount[];
}

interface RosterStudent {
  studentKey: string;
  regNumber: string;
  fullName: string;
  email: string;
  gender: 'Brother' | 'Sister' | '';
  program: string;
}

const TOTAL_WEEKS = 12;
const WEEK_NUMBERS = Array.from({length: TOTAL_WEEKS}, (_, i) => i + 1);

function normalizeStudentKey(regNumber?: string, email?: string): string {
  const reg = (regNumber || '').trim().toUpperCase().replace(/\s+/g, '');
  if (reg.length >= 3) return reg;
  const mail = (email || '').trim().toLowerCase();
  if (mail && mail.includes('@')) return mail;
  return '';
}

function createEmptyState(): DarasaAttendanceState {
  return {
    semesterLabel: 'Semester I · 2026/2027',
    totalWeeks: TOTAL_WEEKS,
    sessions: WEEK_NUMBERS.map((w) => ({week: w, date: '', topic: ''})),
    records: {},
    updatedAt: 0,
  };
}

export const AdminDarasaAttendanceTab: React.FC<AdminDarasaAttendanceTabProps> = ({
  adminAuth,
  members,
  accounts,
}) => {
  const [attendance, setAttendance] = useState<DarasaAttendanceState>(() => createEmptyState());
  const [loading, setLoading] = useState(false);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [viewMode, setViewMode] = useState<'rollcall' | 'matrix'>('rollcall');
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<
    'all' | 'brothers' | 'sisters' | 'present' | 'absent' | 'unmarked'
  >('all');

  const [semesterDraft, setSemesterDraft] = useState('Semester I · 2026/2027');
  const [weekDateDraft, setWeekDateDraft] = useState('');
  const [weekTopicDraft, setWeekTopicDraft] = useState('');

  const [showEnrollForm, setShowEnrollForm] = useState(false);
  const [enrollName, setEnrollName] = useState('');
  const [enrollReg, setEnrollReg] = useState('');
  const [enrollEmail, setEnrollEmail] = useState('');

  const showToast = useCallback((msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => {
      setStatusMsg((prev) => (prev === msg ? '' : prev));
    }, 3000);
  }, []);

  const loadAttendance = useCallback(async () => {
    if (!adminAuth) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/admin/darasa-attendance', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({auth: adminAuth}),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        attendance?: DarasaAttendanceState;
      };
      if (!res.ok || !data.ok || !data.attendance) {
        setErrorMsg(data.error || 'Could not load Sunday Darasa attendance.');
        return;
      }
      setAttendance(data.attendance);
      setSemesterDraft(data.attendance.semesterLabel || 'Semester I · 2026/2027');
    } catch {
      setErrorMsg('Network error loading attendance. Check your connection and retry.');
    } finally {
      setLoading(false);
    }
  }, [adminAuth]);

  useEffect(() => {
    void loadAttendance();
  }, [loadAttendance]);

  const activeSession = useMemo(() => {
    return (
      attendance.sessions.find((s) => s.week === selectedWeek) ?? {
        week: selectedWeek,
        date: '',
        topic: '',
      }
    );
  }, [attendance.sessions, selectedWeek]);

  useEffect(() => {
    setWeekDateDraft(activeSession.date || '');
    setWeekTopicDraft(activeSession.topic || '');
  }, [activeSession.date, activeSession.topic, selectedWeek]);

  // Merge registered members + portal accounts + any already-enrolled attendance records
  const roster = useMemo<RosterStudent[]>(() => {
    const map = new Map<string, RosterStudent>();

    const upsert = (entry: RosterStudent) => {
      if (!entry.studentKey) return;
      const existing = map.get(entry.studentKey);
      if (!existing) {
        map.set(entry.studentKey, entry);
        return;
      }
      map.set(entry.studentKey, {
        ...existing,
        fullName: existing.fullName || entry.fullName,
        regNumber: existing.regNumber || entry.regNumber,
        email: existing.email || entry.email,
        gender: existing.gender || entry.gender,
        program: existing.program || entry.program,
      });
    };

    for (const m of members) {
      if (m.status === 'Alumni') continue;
      const key = normalizeStudentKey(m.regNumber, m.email);
      upsert({
        studentKey: key,
        regNumber: (m.regNumber || '').trim().toUpperCase(),
        fullName: (m.fullName || 'Student').trim(),
        email: (m.email || '').trim().toLowerCase(),
        gender: m.gender === 'Sister' ? 'Sister' : m.gender === 'Brother' ? 'Brother' : '',
        program: (m.program || '').trim(),
      });
    }

    for (const a of accounts) {
      if (a.isPrimaryAdmin) continue;
      if (a.membershipStatus === 'Alumni') continue;
      const key = normalizeStudentKey(a.regNumber, a.email);
      upsert({
        studentKey: key,
        regNumber: (a.regNumber || '').trim().toUpperCase(),
        fullName: (a.fullName || 'Student').trim(),
        email: (a.email || '').trim().toLowerCase(),
        gender: a.gender === 'Sister' ? 'Sister' : a.gender === 'Brother' ? 'Brother' : '',
        program: (a.program || '').trim(),
      });
    }

    for (const rec of Object.values(attendance.records)) {
      const key = normalizeStudentKey(rec.regNumber || rec.studentKey, rec.email);
      upsert({
        studentKey: key,
        regNumber: (rec.regNumber || key).trim().toUpperCase(),
        fullName: (rec.fullName || 'Student').trim(),
        email: (rec.email || '').trim().toLowerCase(),
        gender: '',
        program: '',
      });
    }

    return Array.from(map.values()).sort((a, b) =>
      a.fullName.localeCompare(b.fullName, undefined, {sensitivity: 'base'})
    );
  }, [members, accounts, attendance.records]);

  const getStudentStatus = useCallback(
    (studentKey: string, week: number): DarasaAttendanceStatus | null => {
      const rec = attendance.records[studentKey];
      const st = rec?.weeks?.[String(week)];
      return st === 'present' || st === 'absent' ? st : null;
    },
    [attendance.records]
  );

  const getStudentPresentCount = useCallback(
    (studentKey: string): number => {
      const weeks = attendance.records[studentKey]?.weeks;
      if (!weeks) return 0;
      let count = 0;
      for (const w of WEEK_NUMBERS) {
        if (weeks[String(w)] === 'present') count++;
      }
      return count;
    },
    [attendance.records]
  );

  const filteredRoster = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return roster.filter((st) => {
      if (q) {
        const matches =
          st.fullName.toLowerCase().includes(q) ||
          st.regNumber.toLowerCase().includes(q) ||
          st.email.toLowerCase().includes(q) ||
          st.program.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (filterMode === 'brothers') return st.gender === 'Brother';
      if (filterMode === 'sisters') return st.gender === 'Sister';
      if (filterMode === 'present') return getStudentStatus(st.studentKey, selectedWeek) === 'present';
      if (filterMode === 'absent') return getStudentStatus(st.studentKey, selectedWeek) === 'absent';
      if (filterMode === 'unmarked') return getStudentStatus(st.studentKey, selectedWeek) === null;
      return true;
    });
  }, [roster, searchTerm, filterMode, selectedWeek, getStudentStatus]);

  const weekCounts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let unmarked = 0;
    for (const st of roster) {
      const s = getStudentStatus(st.studentKey, selectedWeek);
      if (s === 'present') present++;
      else if (s === 'absent') absent++;
      else unmarked++;
    }
    return {present, absent, unmarked};
  }, [roster, selectedWeek, getStudentStatus]);

  const markStatus = useCallback(
    async (
      student: RosterStudent,
      week: number,
      nextStatus: DarasaAttendanceStatus | null
    ) => {
      if (!adminAuth) {
        setErrorMsg('Grand Admin verification required to mark attendance.');
        return;
      }
      const key = `${student.studentKey}:${week}`;
      setSavingKey(key);
      setErrorMsg('');
      try {
        const res = await fetch('/api/admin/darasa-attendance/mark', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            auth: adminAuth,
            regNumber: student.regNumber,
            email: student.email,
            fullName: student.fullName,
            week,
            status: nextStatus,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          attendance?: DarasaAttendanceState;
        };
        if (!res.ok || !data.ok || !data.attendance) {
          setErrorMsg(data.error || 'Could not save attendance mark.');
          return;
        }
        setAttendance(data.attendance);
        const label =
          nextStatus === 'present'
            ? `Marked ${student.fullName} Present (✓) for Week ${week}.`
            : nextStatus === 'absent'
              ? `Marked ${student.fullName} Absent (✗) for Week ${week}.`
              : `Cleared Week ${week} mark for ${student.fullName}.`;
        showToast(label);
      } catch {
        setErrorMsg('Network error saving attendance. Please retry.');
      } finally {
        setSavingKey(null);
      }
    },
    [adminAuth, showToast]
  );

  const handleBulkMark = useCallback(
    async (status: DarasaAttendanceStatus | null) => {
      if (!adminAuth || filteredRoster.length === 0) return;
      setSavingKey(`bulk:${selectedWeek}`);
      setErrorMsg('');
      try {
        const res = await fetch('/api/admin/darasa-attendance/bulk', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            auth: adminAuth,
            week: selectedWeek,
            status,
            students: filteredRoster.map((s) => ({
              regNumber: s.regNumber,
              email: s.email,
              fullName: s.fullName,
            })),
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          attendance?: DarasaAttendanceState;
        };
        if (!res.ok || !data.ok || !data.attendance) {
          setErrorMsg(data.error || 'Bulk update failed.');
          return;
        }
        setAttendance(data.attendance);
        showToast(
          status === 'present'
            ? `Marked ${filteredRoster.length} student(s) Present for Week ${selectedWeek}.`
            : status === 'absent'
              ? `Marked ${filteredRoster.length} student(s) Absent for Week ${selectedWeek}.`
              : `Cleared Week ${selectedWeek} marks for ${filteredRoster.length} student(s).`
        );
      } catch {
        setErrorMsg('Network error applying bulk update.');
      } finally {
        setSavingKey(null);
      }
    },
    [adminAuth, filteredRoster, selectedWeek, showToast]
  );

  const handleSaveSession = useCallback(
    async (opts: {saveSemester?: boolean; saveWeek?: boolean}) => {
      if (!adminAuth) return;
      setSavingKey('session');
      setErrorMsg('');
      try {
        const res = await fetch('/api/admin/darasa-attendance/session', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            auth: adminAuth,
            ...(opts.saveSemester ? {semesterLabel: semesterDraft.trim()} : {}),
            ...(opts.saveWeek
              ? {
                  week: selectedWeek,
                  date: weekDateDraft.trim(),
                  topic: weekTopicDraft.trim(),
                }
              : {}),
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          attendance?: DarasaAttendanceState;
        };
        if (!res.ok || !data.ok || !data.attendance) {
          setErrorMsg(data.error || 'Could not save Darasa details.');
          return;
        }
        setAttendance(data.attendance);
        showToast(
          opts.saveWeek
            ? `Saved Week ${selectedWeek} date & topic.`
            : 'Saved semester label.'
        );
      } catch {
        setErrorMsg('Network error saving Darasa details.');
      } finally {
        setSavingKey(null);
      }
    },
    [adminAuth, semesterDraft, selectedWeek, weekDateDraft, weekTopicDraft, showToast]
  );

  const handleEnrollStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullName = enrollName.trim();
    const regNumber = enrollReg.trim().toUpperCase();
    const email = enrollEmail.trim().toLowerCase();
    const key = normalizeStudentKey(regNumber, email);
    if (!fullName || !key) {
      setErrorMsg('Enter the student name and registration number (or email).');
      return;
    }
    await markStatus(
      {
        studentKey: key,
        regNumber: regNumber || key,
        fullName,
        email,
        gender: '',
        program: '',
      },
      selectedWeek,
      'present'
    );
    setEnrollName('');
    setEnrollReg('');
    setEnrollEmail('');
    setShowEnrollForm(false);
  };

  const handleExportCsv = () => {
    const header = [
      'Full Name',
      'Reg Number',
      'Email',
      ...WEEK_NUMBERS.map((w) => `Week ${w}`),
      'Total Present (/12)',
    ];
    const rows = roster.map((st) => {
      const cells = WEEK_NUMBERS.map((w) => {
        const v = getStudentStatus(st.studentKey, w);
        return v === 'present' ? 'Present' : v === 'absent' ? 'Absent' : '';
      });
      return [
        `"${st.fullName.replace(/"/g, '""')}"`,
        `"${st.regNumber.replace(/"/g, '""')}"`,
        `"${st.email.replace(/"/g, '""')}"`,
        ...cells,
        String(getStudentPresentCount(st.studentKey)),
      ].join(',');
    });
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BUMSA_Sunday_Darasa_Attendance_${attendance.semesterLabel.replace(/[^a-zA-Z0-9]+/g, '_')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Semester Control */}
      <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-stone-950 dark:text-white">
              Weekly Sunday Darasa Attendance (12 Weeks)
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1 max-w-2xl leading-relaxed">
              Mark each student with a tick (<span className="font-semibold text-[#14532D] dark:text-emerald-400">✓</span>)
              if they attended or a cross (<span className="font-semibold text-red-600 dark:text-red-400">✗</span>)
              if absent. Only you (the Admin) can mark attendance — students see their own 12-week record automatically on their Student Account.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadAttendance()}
              disabled={loading}
              className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold text-stone-700 dark:text-zinc-200 hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold text-stone-700 dark:text-zinc-200 hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Semester Label Editor */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-3 border-t border-stone-200 dark:border-zinc-800">
          <label className="text-xs font-semibold text-stone-600 dark:text-zinc-300 whitespace-nowrap">
            Semester Label:
          </label>
          <input
            type="text"
            value={semesterDraft}
            onChange={(e) => setSemesterDraft(e.target.value)}
            placeholder="e.g. Semester I · 2026/2027"
            className="flex-1 max-w-xs px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-stone-900 dark:text-white"
          />
          <button
            type="button"
            disabled={savingKey === 'session'}
            onClick={() => void handleSaveSession({saveSemester: true})}
            className="px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold disabled:opacity-60 w-fit"
          >
            Save Semester
          </button>

          <div className="sm:ml-auto flex items-center gap-1 p-1 bg-stone-100 dark:bg-zinc-900 rounded-lg border border-stone-200 dark:border-zinc-800 w-fit">
            <button
              type="button"
              onClick={() => setViewMode('rollcall')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                viewMode === 'rollcall'
                  ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-zinc-400'
              }`}
            >
              Roll Call
            </button>
            <button
              type="button"
              onClick={() => setViewMode('matrix')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                viewMode === 'matrix'
                  ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-zinc-400'
              }`}
            >
              12-Week Sheet
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800">
            <p className="text-[11px] font-medium text-stone-500 dark:text-zinc-400">
              Students on Roll
            </p>
            <p className="font-mono-tabular text-2xl font-semibold text-stone-950 dark:text-white mt-0.5">
              {roster.length}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
            <p className="text-[11px] font-medium text-[#14532D] dark:text-emerald-300">
              Wk {selectedWeek} Present (✓)
            </p>
            <p className="font-mono-tabular text-2xl font-semibold text-[#14532D] dark:text-emerald-400 mt-0.5">
              {weekCounts.present}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-red-50/70 dark:bg-red-950/30 border border-red-200 dark:border-red-900">
            <p className="text-[11px] font-medium text-red-700 dark:text-red-300">
              Wk {selectedWeek} Absent (✗)
            </p>
            <p className="font-mono-tabular text-2xl font-semibold text-red-600 dark:text-red-400 mt-0.5">
              {weekCounts.absent}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800">
            <p className="text-[11px] font-medium text-stone-500 dark:text-zinc-400">
              Wk {selectedWeek} Unmarked
            </p>
            <p className="font-mono-tabular text-2xl font-semibold text-stone-700 dark:text-zinc-300 mt-0.5">
              {weekCounts.unmarked}
            </p>
          </div>
        </div>

        {errorMsg && (
          <p className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 text-xs">
            {errorMsg}
          </p>
        )}
        {statusMsg && (
          <p className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-[#14532D] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-medium">
            {statusMsg}
          </p>
        )}
      </div>

      {/* Week Selector Bar (for Roll Call) */}
      {viewMode === 'rollcall' && (
        <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {WEEK_NUMBERS.map((w) => {
              const hasAnyMark = roster.some((s) => getStudentStatus(s.studentKey, w) !== null);
              const active = w === selectedWeek;
              return (
                <button
                  key={w}
                  type="button"
                  onClick={() => setSelectedWeek(w)}
                  className={`min-w-[52px] px-2.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[#14532D] text-white border-[#14532D]'
                      : hasAnyMark
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/40 text-[#14532D] dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100/70'
                        : 'bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  Wk {w}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-stone-200 dark:border-zinc-800">
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-medium text-stone-500 dark:text-zinc-400 mb-1">
                Week {selectedWeek} Sunday Date
              </label>
              <input
                type="date"
                value={weekDateDraft}
                onChange={(e) => setWeekDateDraft(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono-tabular"
              />
            </div>
            <div className="sm:col-span-6">
              <label className="block text-[11px] font-medium text-stone-500 dark:text-zinc-400 mb-1">
                Darasa Topic (Optional)
              </label>
              <input
                type="text"
                value={weekTopicDraft}
                onChange={(e) => setWeekTopicDraft(e.target.value)}
                placeholder="e.g. Tafsir Surah Al-Asr & Fiqh of Salah"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
              />
            </div>
            <div className="sm:col-span-3 flex items-end">
              <button
                type="button"
                disabled={savingKey === 'session'}
                onClick={() => void handleSaveSession({saveWeek: true})}
                className="w-full px-3 py-2 rounded-lg bg-stone-900 dark:bg-zinc-800 hover:bg-stone-800 text-white text-xs font-semibold disabled:opacity-60"
              >
                Save Week {selectedWeek} Info
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search, Filter & Enroll Controls */}
      <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search student by name, reg no, or email..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {viewMode === 'rollcall' && (
              <>
                <select
                  value={filterMode}
                  onChange={(e) => setFilterMode(e.target.value as typeof filterMode)}
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                >
                  <option value="all">All Students</option>
                  <option value="brothers">Brothers</option>
                  <option value="sisters">Sisters</option>
                  <option value="present">Present (✓)</option>
                  <option value="absent">Absent (✗)</option>
                  <option value="unmarked">Unmarked</option>
                </select>
                <button
                  type="button"
                  disabled={savingKey !== null || filteredRoster.length === 0}
                  onClick={() => void handleBulkMark('present')}
                  className="px-3 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold disabled:opacity-50 inline-flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  All Present
                </button>
                <button
                  type="button"
                  disabled={savingKey !== null || filteredRoster.length === 0}
                  onClick={() => void handleBulkMark('absent')}
                  className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-50 inline-flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  All Absent
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowEnrollForm((v) => !v)}
              className="px-3 py-2 rounded-lg border border-[#14532D] text-[#14532D] dark:border-emerald-500 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Enroll Student
            </button>
          </div>
        </div>

        {/* Manual Enroll Form for walk-in Sunday Darasa students */}
        {showEnrollForm && (
          <form
            onSubmit={handleEnrollStudent}
            className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-[11px] font-medium text-stone-600 dark:text-zinc-400 mb-1">
                Student Full Name *
              </label>
              <input
                type="text"
                required
                value={enrollName}
                onChange={(e) => setEnrollName(e.target.value)}
                placeholder="e.g. Musa Ibrahim"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-stone-600 dark:text-zinc-400 mb-1">
                Reg. Number *
              </label>
              <input
                type="text"
                required
                value={enrollReg}
                onChange={(e) => setEnrollReg(e.target.value)}
                placeholder="BU/UG/2026/0123"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-stone-600 dark:text-zinc-400 mb-1">
                Email (Optional)
              </label>
              <input
                type="email"
                value={enrollEmail}
                onChange={(e) => setEnrollEmail(e.target.value)}
                placeholder="student@busitema.ac.ug"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={savingKey !== null}
              className="px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold disabled:opacity-60"
            >
              Enroll &amp; Mark ✓ (Wk {selectedWeek})
            </button>
          </form>
        )}

        {/* Roll Call List */}
        {roster.length === 0 ? (
          <div className="p-8 text-center rounded-xl border border-dashed border-stone-300 dark:border-zinc-700 text-xs text-stone-500 dark:text-zinc-400">
            No registered students found yet. Register members or use <strong>Enroll Student</strong> above to begin marking the 12 weekly Sunday Darasas.
          </div>
        ) : viewMode === 'rollcall' ? (
          <div className="divide-y divide-stone-200 dark:divide-zinc-800 border border-stone-200 dark:border-zinc-800 rounded-xl overflow-hidden">
            {filteredRoster.length === 0 ? (
              <p className="p-6 text-center text-xs text-stone-500 dark:text-zinc-400">
                No students match your current search or filter.
              </p>
            ) : (
              filteredRoster.map((st) => {
                const status = getStudentStatus(st.studentKey, selectedWeek);
                const totalPresent = getStudentPresentCount(st.studentKey);
                const isBusy = savingKey === `${st.studentKey}:${selectedWeek}` || savingKey === `bulk:${selectedWeek}`;
                return (
                  <div
                    key={st.studentKey}
                    className="p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#121916] hover:bg-stone-50/70 dark:hover:bg-zinc-900/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-stone-950 dark:text-white truncate">
                        {st.fullName}
                      </p>
                      <p className="text-xs text-stone-500 dark:text-zinc-400 font-mono-tabular mt-0.5 truncate">
                        {st.regNumber}
                        {st.gender ? ` · ${st.gender}` : ''}
                        {st.email ? ` · ${st.email}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono-tabular font-semibold text-stone-600 dark:text-zinc-300 mr-1 whitespace-nowrap">
                        {totalPresent} / {TOTAL_WEEKS}
                      </span>

                      <button
                        type="button"
                        disabled={isBusy}
                        aria-label={`Mark ${st.fullName} present for Week ${selectedWeek}`}
                        aria-pressed={status === 'present'}
                        onClick={() =>
                          void markStatus(
                            st,
                            selectedWeek,
                            status === 'present' ? null : 'present'
                          )
                        }
                        className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1 transition-colors disabled:opacity-60 ${
                          status === 'present'
                            ? 'bg-[#14532D] text-white border-[#14532D]'
                            : 'bg-white dark:bg-zinc-900 text-[#14532D] dark:text-emerald-400 border-emerald-300 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        Tick
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        aria-label={`Mark ${st.fullName} absent for Week ${selectedWeek}`}
                        aria-pressed={status === 'absent'}
                        onClick={() =>
                          void markStatus(
                            st,
                            selectedWeek,
                            status === 'absent' ? null : 'absent'
                          )
                        }
                        className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1 transition-colors disabled:opacity-60 ${
                          status === 'absent'
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 border-red-300 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-950/50'
                        }`}
                      >
                        <X className="w-4 h-4" />
                        Absent
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          /* 12-Week Full Matrix Table */
          <div className="overflow-x-auto border border-stone-200 dark:border-zinc-800 rounded-xl">
            <table className="w-full text-xs border-collapse">
              <thead className="bg-[#FAF8F4] dark:bg-zinc-900 text-stone-600 dark:text-zinc-300">
                <tr>
                  <th className="sticky left-0 z-10 bg-[#FAF8F4] dark:bg-zinc-900 text-left px-3 py-2.5 font-semibold border-b border-r border-stone-200 dark:border-zinc-800 min-w-[180px]">
                    Student
                  </th>
                  {WEEK_NUMBERS.map((w) => (
                    <th
                      key={w}
                      className="px-2 py-2.5 font-semibold border-b border-stone-200 dark:border-zinc-800 text-center min-w-[44px]"
                    >
                      W{w}
                    </th>
                  ))}
                  <th className="px-3 py-2.5 font-semibold border-b border-l border-stone-200 dark:border-zinc-800 text-center min-w-[68px]">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-zinc-800">
                {filteredRoster.map((st) => {
                  const totalPresent = getStudentPresentCount(st.studentKey);
                  return (
                    <tr key={st.studentKey} className="bg-white dark:bg-[#121916]">
                      <td className="sticky left-0 z-10 bg-white dark:bg-[#121916] px-3 py-2 border-r border-stone-200 dark:border-zinc-800">
                        <p className="font-semibold text-stone-900 dark:text-white truncate max-w-[180px]">
                          {st.fullName}
                        </p>
                        <p className="text-[10px] font-mono-tabular text-stone-500 dark:text-zinc-400 truncate max-w-[180px]">
                          {st.regNumber}
                        </p>
                      </td>
                      {WEEK_NUMBERS.map((w) => {
                        const cell = getStudentStatus(st.studentKey, w);
                        const nextStatus: DarasaAttendanceStatus | null =
                          cell === null ? 'present' : cell === 'present' ? 'absent' : null;
                        const busy = savingKey === `${st.studentKey}:${w}`;
                        return (
                          <td key={w} className="p-1 text-center">
                            <button
                              type="button"
                              disabled={busy}
                              title={`Week ${w}: ${cell === 'present' ? 'Present' : cell === 'absent' ? 'Absent' : 'Unmarked'} (tap to change)`}
                              onClick={() => void markStatus(st, w, nextStatus)}
                              className={`w-8 h-8 rounded-md inline-flex items-center justify-center font-bold border transition-colors disabled:opacity-50 ${
                                cell === 'present'
                                  ? 'bg-[#14532D] text-white border-[#14532D]'
                                  : cell === 'absent'
                                    ? 'bg-red-600 text-white border-red-600'
                                    : 'bg-stone-50 dark:bg-zinc-900 text-stone-400 border-stone-200 dark:border-zinc-700 hover:border-[#14532D]'
                              }`}
                            >
                              {cell === 'present' ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : cell === 'absent' ? (
                                <X className="w-3.5 h-3.5" />
                              ) : (
                                '—'
                              )}
                            </button>
                          </td>
                        );
                      })}
                      <td className="px-3 py-2 border-l border-stone-200 dark:border-zinc-800 text-center font-mono-tabular font-semibold text-stone-900 dark:text-white">
                        {totalPresent}/{TOTAL_WEEKS}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="px-3 py-2 text-[11px] text-stone-500 dark:text-zinc-400 bg-[#FAF8F4] dark:bg-zinc-900 border-t border-stone-200 dark:border-zinc-800">
              Tip: Tap any week box to cycle Unmarked → Tick (✓ Present) → Cross (✗ Absent) → Unmarked.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
