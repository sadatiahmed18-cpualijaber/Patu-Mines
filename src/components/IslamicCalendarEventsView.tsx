import React, {useMemo, useState} from 'react';
import {CalendarCheck, ChevronLeft, ChevronRight, MapPin, User} from 'lucide-react';
import {BumsaEvent, EventCategory, LeaderProfile, StudentAccount} from '../types/bumsa';
import {getHijriDateParts} from '../utils/islamicMath';
import {resolveEventLeaders} from '../utils/leadershipHelpers';
import {ConcernedLeadersStrip} from './ConcernedLeadersStrip';

interface IslamicCalendarEventsViewProps {
  events: BumsaEvent[];
  leaders?: LeaderProfile[];
  currentLeadershipTerm?: string;
  currentUser: StudentAccount | null;
  onToggleRsvp: (eventId: string) => void;
  onNavigateAccount: () => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const EVENT_FILTERS: ('All' | EventCategory)[] = [
  'All',
  "Jumu'ah",
  'Halqah',
  'Charity',
  'Seminar',
  'General',
];

export const IslamicCalendarEventsView: React.FC<IslamicCalendarEventsViewProps> = ({
  events,
  leaders = [],
  currentLeadershipTerm = '2026 / 2027',
  currentUser,
  onToggleRsvp,
  onNavigateAccount,
}) => {
  const [viewDate, setViewDate] = useState<Date>(() => new Date(2026, 11, 1));
  const [selectedIsoDate, setSelectedIsoDate] = useState<string>(
    () => new Date().toISOString().slice(0, 10)
  );
  const [categoryFilter, setCategoryFilter] = useState<'All' | EventCategory>('All');

  const monthStart = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
  const startDayOfWeek = monthStart.getDay();

  const calendarCells = useMemo(() => {
    const cells: {date: Date; iso: string; hijriDay: number; hijriMonth: number; hijriMonthName: string}[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(viewDate.getFullYear(), viewDate.getMonth(), d);
      const iso = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const hijri = getHijriDateParts(dateObj);
      cells.push({
        date: dateObj,
        iso,
        hijriDay: hijri.day,
        hijriMonth: hijri.month,
        hijriMonthName: hijri.monthName,
      });
    }
    return cells;
  }, [viewDate, daysInMonth]);

  const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(viewDate);

  const selectedHijri = useMemo(() => {
    const [y, m, d] = selectedIsoDate.split('-').map(Number);
    if (!y || !m || !d) return getHijriDateParts(new Date());
    return getHijriDateParts(new Date(y, m - 1, d));
  }, [selectedIsoDate]);

  const filteredEvents = events.filter((evt) =>
    categoryFilter === 'All' ? true : evt.category === categoryFilter
  );

  const changeMonth = (delta: number) => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl font-semibold text-stone-950 dark:text-white">
          Islamic Calendar &amp; Campus Events
        </h1>
        <p className="text-sm text-stone-600 dark:text-zinc-300 mt-1">
          Dual Hijri–Gregorian schedule, Ayyam al-Beed fasting reminders, Jumu&apos;ah dates, and
          BUMSA Nagongera program RSVPs.
        </p>
      </div>

      {/* Calendar + Annual Islamic Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-stone-200 dark:border-zinc-800">
            <div>
              <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                {monthLabel}
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                Selected Date: {selectedIsoDate} · {selectedHijri.formatted}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                className="p-2 rounded-lg border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewDate(new Date())}
                className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-700 text-xs font-medium hover:bg-stone-50 dark:hover:bg-zinc-800"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                className="p-2 rounded-lg border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 pt-4 text-center text-xs font-semibold text-stone-500 dark:text-zinc-400">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2 mt-2">
            {Array.from({length: startDayOfWeek}).map((_, i) => (
              <div key={`pad-${i}`} className="h-16 sm:h-20" />
            ))}
            {calendarCells.map((cell) => {
              const isSelected = cell.iso === selectedIsoDate;
              const isFriday = cell.date.getDay() === 5;
              const isWhiteDay = [13, 14, 15].includes(cell.hijriDay);
              const dayEvents = events.filter((e) => e.date === cell.iso);
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedIsoDate(cell.iso)}
                  className={`h-16 sm:h-20 p-2 rounded-xl border text-left flex flex-col justify-between transition-colors ${
                    isSelected
                      ? 'border-[#14532D] bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/50'
                      : 'border-stone-200 dark:border-zinc-800 hover:bg-stone-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-mono-tabular text-sm font-semibold text-stone-900 dark:text-white">
                      {cell.date.getDate()}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-stone-500 dark:text-zinc-400">
                      {cell.hijriDay}
                    </span>
                  </div>
                  <div className="text-[10px] truncate text-stone-600 dark:text-zinc-400">
                    {dayEvents.length > 0
                      ? `${dayEvents.length} Event`
                      : isFriday
                        ? "Jumu'ah"
                        : isWhiteDay
                          ? 'Ayyam Beed'
                          : ''}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Admin-Uploaded Islamic Calendar Events */}
        <div className="lg:col-span-4 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
              Admin-Uploaded Islamic Calendar Events
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Only 4 recurring programs are fixed at Nagongera Campus. Additional Islamic calendar
              events (Ramadan, Eid, Ashura, campus seminars) are uploaded by BUMSA Admins.
            </p>
          </div>

          {(() => {
            const coreIds = new Set(['evt-1', 'evt-2', 'evt-3', 'evt-4']);
            const adminUploaded = events.filter((e) => !coreIds.has(e.id));
            if (adminUploaded.length === 0) {
              return (
                <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-2 text-xs text-stone-600 dark:text-zinc-300 leading-relaxed">
                  <p className="font-semibold text-stone-900 dark:text-white">
                    No extra Islamic calendar events uploaded yet
                  </p>
                  <p>
                    Admins can publish upcoming Islamic calendar dates and special assemblies from{' '}
                    <span className="font-semibold">Admin Dashboard &rarr; Events</span>.
                  </p>
                </div>
              );
            }
            return (
              <div className="divide-y divide-stone-200 dark:divide-zinc-800 max-h-[380px] overflow-y-auto pr-1">
                {adminUploaded.map((evt) => (
                  <div key={evt.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-xs font-mono-tabular text-[#14532D] dark:text-emerald-400">
                      {evt.date} · {evt.startTime} · {evt.category}
                    </p>
                    <p className="text-sm font-semibold text-stone-900 dark:text-white mt-0.5">
                      {evt.title}
                    </p>
                    <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">{evt.venue}</p>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </div>

      {/* Campus Event Management Board */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-stone-950 dark:text-white">
              BUMSA Nagongera Events
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
              Core Campus Programs (Daily 5 Prayers, Friday Sermons, Friday Night Town Darasa,
              Weekly Sunday Darasa) &amp; Admin-Scheduled Events.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 dark:bg-zinc-900 rounded-lg border border-stone-200 dark:border-zinc-800">
            {EVENT_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === cat
                    ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                    : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEvents.map((evt) => {
            const isAttending = currentUser ? evt.rsvps.includes(currentUser.id) : false;
            return (
              <article
                key={evt.id}
                className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-stone-500 dark:text-zinc-400">
                    <span>
                      {evt.category} · {evt.status}
                    </span>
                    <span className="font-mono-tabular">
                      {evt.date} · {evt.startTime}–{evt.endTime}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                    {evt.title}
                  </h3>
                  <p className="text-sm text-stone-600 dark:text-zinc-300 leading-relaxed">
                    {evt.description}
                  </p>
                  <div className="pt-2 space-y-1.5 text-xs text-stone-600 dark:text-zinc-400">
                    <p className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{evt.venue}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 shrink-0" />
                      <span>Speaker / Lead: {evt.speaker}</span>
                    </p>
                  </div>
                  {leaders.length > 0 && (
                    <ConcernedLeadersStrip
                      leaders={resolveEventLeaders(evt, leaders, currentLeadershipTerm)}
                      label={`In Charge (${currentLeadershipTerm})`}
                      compact
                    />
                  )}
                </div>

                <div className="pt-4 border-t border-stone-200 dark:border-zinc-800 flex items-center justify-between gap-4">
                  <span className="text-xs font-mono-tabular text-stone-600 dark:text-zinc-400">
                    {evt.rsvps.length} / {evt.capacity} seats confirmed
                  </span>
                  {currentUser ? (
                    <button
                      type="button"
                      onClick={() => onToggleRsvp(evt.id)}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                        isAttending
                          ? 'bg-emerald-50 text-[#14532D] border border-[#14532D] dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-[#14532D] hover:bg-[#0F4022] text-white'
                      }`}
                    >
                      <CalendarCheck className="w-3.5 h-3.5" />
                      {isAttending ? 'RSVP Confirmed' : 'Confirm Attendance'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onNavigateAccount}
                      className="px-4 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-medium text-stone-700 dark:text-zinc-200 hover:bg-stone-50 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0"
                    >
                      Sign in to RSVP
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
