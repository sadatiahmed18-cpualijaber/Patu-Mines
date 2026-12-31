import React, {useCallback, useEffect, useState} from 'react';
import {Check, Lock, RefreshCw, X} from 'lucide-react';
import type {StudentAccount, StudentDarasaAttendanceSummary} from '../types/bumsa';

interface StudentDarasaAttendanceCardProps {
  currentUser: StudentAccount;
}

const TOTAL_WEEKS = 12;
const WEEK_NUMBERS = Array.from({length: TOTAL_WEEKS}, (_, i) => i + 1);

function getCacheKey(user: StudentAccount): string {
  const reg = (user.regNumber || user.email || user.id).trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_');
  return `bumsa_darasa_att_cache_${reg}`;
}

function createEmptySummary(): StudentDarasaAttendanceSummary {
  return {
    semesterLabel: 'Semester I · 2026/2027',
    totalWeeks: TOTAL_WEEKS,
    sessions: WEEK_NUMBERS.map((w) => ({week: w, date: '', topic: ''})),
    weeks: {},
    presentCount: 0,
    absentCount: 0,
    unmarkedCount: TOTAL_WEEKS,
    updatedAt: 0,
  };
}

export const StudentDarasaAttendanceCard: React.FC<StudentDarasaAttendanceCardProps> = ({
  currentUser,
}) => {
  const [summary, setSummary] = useState<StudentDarasaAttendanceSummary>(() => {
    try {
      const raw = localStorage.getItem(getCacheKey(currentUser));
      if (raw) {
        const parsed = JSON.parse(raw) as StudentDarasaAttendanceSummary;
        if (parsed && typeof parsed === 'object' && parsed.weeks) {
          return parsed;
        }
      }
    } catch {
      // Ignore cache error
    }
    return createEmptySummary();
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);

  const fetchAttendance = useCallback(async () => {
    if (!currentUser.regNumber && !currentUser.email) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/student/darasa-attendance', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          regNumber: currentUser.regNumber,
          email: currentUser.email,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        summary?: StudentDarasaAttendanceSummary;
      };
      if (!res.ok || !data.ok || !data.summary) {
        setErrorMsg(data.error || 'Could not load attendance right now.');
        return;
      }
      setSummary(data.summary);
      try {
        localStorage.setItem(getCacheKey(currentUser), JSON.stringify(data.summary));
      } catch {
        // Ignore storage error
      }
    } catch {
      setErrorMsg('Offline — showing your last synced Sunday Darasa attendance.');
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void fetchAttendance();
  }, [fetchAttendance]);

  const progressPct = Math.round((summary.presentCount / TOTAL_WEEKS) * 100);
  const activeSession =
    selectedWeek !== null
      ? summary.sessions.find((s) => s.week === selectedWeek) ?? null
      : null;

  return (
    <section
      aria-label="Weekly Sunday Darasa Attendance"
      className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
            Weekly Sunday Darasa Attendance
          </h2>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
            {summary.semesterLabel} · {TOTAL_WEEKS} weekly Sunday darasas per semester
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchAttendance()}
          disabled={loading}
          className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold text-stone-700 dark:text-zinc-200 hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 self-start shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Attendance Summary Strip */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-stone-900 dark:text-white">
            Attended:{' '}
            <span className="font-mono-tabular text-[#14532D] dark:text-emerald-400">
              {summary.presentCount} / {TOTAL_WEEKS}
            </span>{' '}
            ({progressPct}%)
          </span>
          <div className="flex items-center gap-4 text-[11px] font-medium">
            <span className="inline-flex items-center gap-1 text-[#14532D] dark:text-emerald-400">
              <Check className="w-3.5 h-3.5" />
              {summary.presentCount} Present
            </span>
            <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
              <X className="w-3.5 h-3.5" />
              {summary.absentCount} Absent
            </span>
            <span className="text-stone-500 dark:text-zinc-400">
              {summary.unmarkedCount} Remaining
            </span>
          </div>
        </div>
        <div className="w-full h-2.5 rounded-full bg-stone-200 dark:bg-zinc-800 overflow-hidden">
          <div
            className="h-full bg-[#14532D] dark:bg-emerald-500 transition-all duration-300"
            style={{width: `${progressPct}%`}}
          />
        </div>
      </div>

      {errorMsg && (
        <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg px-3 py-2">
          {errorMsg}
        </p>
      )}

      {/* 12-Week Read-Only Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
        {WEEK_NUMBERS.map((week) => {
          const st = summary.weeks[String(week)];
          const meta = summary.sessions.find((s) => s.week === week);
          const isSelected = selectedWeek === week;
          return (
            <button
              key={week}
              type="button"
              onClick={() => setSelectedWeek((prev) => (prev === week ? null : week))}
              className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center gap-1.5 transition-colors ${
                st === 'present'
                  ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
                  : st === 'absent'
                    ? 'bg-red-50/80 dark:bg-red-950/40 border-red-300 dark:border-red-900'
                    : 'bg-[#FAF8F4] dark:bg-zinc-900 border-stone-200 dark:border-zinc-800'
              } ${isSelected ? 'ring-2 ring-[#14532D] dark:ring-emerald-400' : ''}`}
            >
              <span className="text-[11px] font-semibold text-stone-600 dark:text-zinc-300">
                Week {week}
              </span>
              {st === 'present' ? (
                <span className="w-8 h-8 rounded-full bg-[#14532D] text-white inline-flex items-center justify-center">
                  <Check className="w-4 h-4 stroke-[2.75]" />
                </span>
              ) : st === 'absent' ? (
                <span className="w-8 h-8 rounded-full bg-red-600 text-white inline-flex items-center justify-center">
                  <X className="w-4 h-4 stroke-[2.75]" />
                </span>
              ) : (
                <span className="w-8 h-8 rounded-full bg-stone-200/80 dark:bg-zinc-800 text-stone-500 dark:text-zinc-400 inline-flex items-center justify-center text-sm font-semibold">
                  —
                </span>
              )}
              <span className="text-[10px] font-medium text-stone-500 dark:text-zinc-400">
                {st === 'present' ? 'Attended' : st === 'absent' ? 'Absent' : meta?.date ? meta.date.slice(5) : 'Pending'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Week Detail Drawer */}
      {activeSession && (
        <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 text-xs text-stone-700 dark:text-zinc-300 space-y-1">
          <p className="font-semibold text-stone-950 dark:text-white">
            Sunday Darasa · Week {activeSession.week}
            {activeSession.date ? ` (${activeSession.date})` : ''}
          </p>
          <p>
            Status:{' '}
            <span className="font-semibold">
              {summary.weeks[String(activeSession.week)] === 'present'
                ? 'Attended (✓)'
                : summary.weeks[String(activeSession.week)] === 'absent'
                  ? 'Absent (✗)'
                  : 'Not marked yet'}
            </span>
          </p>
          {activeSession.topic && <p>Topic: {activeSession.topic}</p>}
        </div>
      )}

      {/* Read-only attribution */}
      <p className="text-[11px] text-stone-500 dark:text-zinc-400 flex items-center gap-1.5 pt-2 border-t border-stone-200 dark:border-zinc-800">
        <Lock className="w-3.5 h-3.5 shrink-0" />
        Read-only record — attendance ticks (✓) and crosses (✗) are marked solely by the BUMSA Admin.
      </p>
    </section>
  );
};
