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

function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Build the full contiguous Islamic (Hijri) month containing `anchorDate`. */
function buildHijriMonth(anchorDate: Date): {
  monthName: string;
  year: number;
  startDayOfWeek: number;
  days: {date: Date; iso: string; hijriDay: number; hijriMonthName: string; hijriYear: number}[];
} {
  const anchorParts = getHijriDateParts(anchorDate);
  // Step backward to find day 1 of this Hijri month
  const start = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate());
  for (let i = 0; i < 32; i++) {
    const prev = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 1);
    const pp = getHijriDateParts(prev);
    if (pp.month !== anchorParts.month || pp.year !== anchorParts.year) break;
    start.setDate(start.getDate() - 1);
  }

  const days: {
    date: Date;
    iso: string;
    hijriDay: number;
    hijriMonthName: string;
    hijriYear: number;
  }[] = [];
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  for (let i = 0; i < 31; i++) {
    const p = getHijriDateParts(cursor);
    if (i > 0 && (p.month !== anchorParts.month || p.year !== anchorParts.year)) break;
    days.push({
      date: new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate()),
      iso: toIsoDate(cursor),
      hijriDay: p.day,
      hijriMonthName: p.monthName,
      hijriYear: p.year,
    });
    cursor.setDate(cursor.getDate() + 1);
  }

  return {
    monthName: anchorParts.monthName,
    year: anchorParts.year,
    startDayOfWeek: start.getDay(),
    days,
  };
}

export const IslamicCalendarEventsView: React.FC<IslamicCalendarEventsViewProps> = ({
  events,
  leaders = [],
  currentLeadershipTerm = '2026 / 2027',
  currentUser,
  onToggleRsvp,
  onNavigateAccount,
}) => {
  const [calendarMode, setCalendarMode] = useState<'hijri' | 'gregorian'>('hijri');
  const [hijriAnchor, setHijriAnchor] = useState<Date>(() => new Date());
  const [gregorianDate, setGregorianDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedIsoDate, setSelectedIsoDate] = useState<string>(() => toIsoDate(new Date()));
  const [categoryFilter, setCategoryFilter] = useState<'All' | EventCategory>('All');

  const hijriMonth = useMemo(() => buildHijriMonth(hijriAnchor), [hijriAnchor]);

  const gregorianMonth = useMemo(() => {
    const year = gregorianDate.getFullYear();
    const month = gregorianDate.getMonth();
    const first = new Date(year, month, 1);
    const total = new Date(year, month + 1, 0).getDate();
    const days: {date: Date; iso: string; dayNum: number}[] = [];
    for (let d = 1; d <= total; d++) {
      const dt = new Date(year, month, d);
      days.push({date: dt, iso: toIsoDate(dt), dayNum: d});
    }
    return {
      label: new Intl.DateTimeFormat('en-US', {month: 'long', year: 'numeric'}).format(first),
      startDayOfWeek: first.getDay(),
      days,
    };
  }, [gregorianDate]);

  const selectedDateObj = useMemo(() => {
    const [y, m, d] = selectedIsoDate.split('-').map(Number);
    if (!y || !m || !d) return new Date();
    return new Date(y, m - 1, d);
  }, [selectedIsoDate]);

  const selectedHijri = useMemo(() => getHijriDateParts(selectedDateObj), [selectedDateObj]);
  const selectedGregorianLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(selectedDateObj),
    [selectedDateObj]
  );

  const filteredEvents = events.filter((evt) =>
    categoryFilter === 'All' ? true : evt.category === categoryFilter
  );

  const stepHijriMonth = (delta: number) => {
    if (hijriMonth.days.length === 0) return;
    if (delta > 0) {
      const last = hijriMonth.days[hijriMonth.days.length - 1].date;
      setHijriAnchor(new Date(last.getFullYear(), last.getMonth(), last.getDate() + 10));
    } else {
      const first = hijriMonth.days[0].date;
      setHijriAnchor(new Date(first.getFullYear(), first.getMonth(), first.getDate() - 10));
    }
  };

  const stepGregorianMonth = (delta: number) => {
    setGregorianDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const jumpToToday = () => {
    const today = new Date();
    setSelectedIsoDate(toIsoDate(today));
    if (calendarMode === 'hijri') {
      setHijriAnchor(today);
    } else {
      setGregorianDate(new Date(today.getFullYear(), today.getMonth(), 1));
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-stone-950 dark:text-white">
            Calendars &amp; Campus Events
          </h1>
          <p className="text-sm text-stone-600 dark:text-zinc-300 mt-1">
            Switch cleanly between the Islamic (Hijri) calendar and the Gregorian calendar, and
            RSVP to BUMSA Nagongera campus programs.
          </p>
        </div>

        {/* Dedicated Calendar Switcher — shows ONLY one calendar at a time */}
        <div
          role="tablist"
          aria-label="Choose calendar view"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 shrink-0 self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={calendarMode === 'hijri'}
            onClick={() => setCalendarMode('hijri')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              calendarMode === 'hijri'
                ? 'bg-[#14532D] text-white'
                : 'text-stone-700 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white'
            }`}
          >
            Islamic Calendar (Hijri)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={calendarMode === 'gregorian'}
            onClick={() => setCalendarMode('gregorian')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              calendarMode === 'gregorian'
                ? 'bg-[#14532D] text-white'
                : 'text-stone-700 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white'
            }`}
          >
            Gregorian Calendar
          </button>
        </div>
      </div>

      {/* Single Active Calendar + Additional Events Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-stone-200 dark:border-zinc-800">
            <div>
              <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                {calendarMode === 'hijri'
                  ? `${hijriMonth.monthName} ${hijriMonth.year} AH`
                  : gregorianMonth.label}
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5 tabular-nums">
                {calendarMode === 'hijri'
                  ? `Selected: ${selectedHijri.formatted}`
                  : `Selected: ${selectedGregorianLabel}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  calendarMode === 'hijri' ? stepHijriMonth(-1) : stepGregorianMonth(-1)
                }
                className="min-h-[40px] min-w-[40px] p-2 inline-flex items-center justify-center rounded-lg border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={jumpToToday}
                className="min-h-[40px] px-3 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-700 text-xs font-medium hover:bg-stone-50 dark:hover:bg-zinc-800 whitespace-nowrap"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() =>
                  calendarMode === 'hijri' ? stepHijriMonth(1) : stepGregorianMonth(1)
                }
                className="min-h-[40px] min-w-[40px] p-2 inline-flex items-center justify-center rounded-lg border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800"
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

          {calendarMode === 'hijri' ? (
            /* Pure Islamic (Hijri) Calendar Grid — NO Gregorian day numbers mixed inside */
            <div className="grid grid-cols-7 gap-2 mt-2">
              {Array.from({length: hijriMonth.startDayOfWeek}).map((_, i) => (
                <div key={`hpad-${i}`} className="h-16 sm:h-20" />
              ))}
              {hijriMonth.days.map((cell) => {
                const isSelected = cell.iso === selectedIsoDate;
                const isFriday = cell.date.getDay() === 5;
                const isWhiteDay = [13, 14, 15].includes(cell.hijriDay);
                const dayEvents = events.filter((e) => e.date === cell.iso);
                return (
                  <button
                    key={`h-${cell.iso}`}
                    type="button"
                    onClick={() => setSelectedIsoDate(cell.iso)}
                    className={`h-16 sm:h-20 p-2 rounded-xl border text-left flex flex-col justify-between transition-colors ${
                      isSelected
                        ? 'border-[#14532D] bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/50'
                        : 'border-stone-200 dark:border-zinc-800 hover:bg-stone-50 dark:hover:bg-zinc-900'
                    }`}
                  >
                    <span className="font-mono-tabular text-base font-semibold text-stone-900 dark:text-white">
                      {cell.hijriDay}
                    </span>
                    <div className="text-[10px] truncate text-stone-600 dark:text-zinc-400">
                      {dayEvents.length > 0
                        ? `${dayEvents.length} Event`
                        : isWhiteDay
                          ? 'Ayyam Beed'
                          : isFriday
                            ? "Jumu'ah"
                            : ''}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            /* Pure Gregorian Calendar Grid — NO Hijri day numbers mixed inside */
            <div className="grid grid-cols-7 gap-2 mt-2">
              {Array.from({length: gregorianMonth.startDayOfWeek}).map((_, i) => (
                <div key={`gpad-${i}`} className="h-16 sm:h-20" />
              ))}
              {gregorianMonth.days.map((cell) => {
                const isSelected = cell.iso === selectedIsoDate;
                const isFriday = cell.date.getDay() === 5;
                const dayEvents = events.filter((e) => e.date === cell.iso);
                return (
                  <button
                    key={`g-${cell.iso}`}
                    type="button"
                    onClick={() => setSelectedIsoDate(cell.iso)}
                    className={`h-16 sm:h-20 p-2 rounded-xl border text-left flex flex-col justify-between transition-colors ${
                      isSelected
                        ? 'border-[#14532D] bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/50'
                        : 'border-stone-200 dark:border-zinc-800 hover:bg-stone-50 dark:hover:bg-zinc-900'
                    }`}
                  >
                    <span className="font-mono-tabular text-base font-semibold text-stone-900 dark:text-white">
                      {cell.dayNum}
                    </span>
                    <div className="text-[10px] truncate text-stone-600 dark:text-zinc-400">
                      {dayEvents.length > 0
                        ? `${dayEvents.length} Event`
                        : isFriday
                          ? "Jumu'ah"
                          : ''}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Additional Scheduled Events Sidebar */}
        <div className="lg:col-span-4 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
              {calendarMode === 'hijri' ? 'Scheduled Islamic Events' : 'Scheduled Campus Events'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Only 4 recurring programs are fixed at Nagongera Campus. Additional Islamic calendar
              events (Ramadan, Eid, Ashura, campus seminars) are published by BUMSA Nagongera.
            </p>
          </div>

          {(() => {
            const coreIds = new Set(['evt-1', 'evt-2', 'evt-3', 'evt-4']);
            const extraEvents = events.filter((e) => !coreIds.has(e.id));
            if (extraEvents.length === 0) {
              return (
                <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-2 text-xs text-stone-600 dark:text-zinc-300 leading-relaxed">
                  <p className="font-semibold text-stone-900 dark:text-white">
                    No extra events uploaded yet
                  </p>
                  <p>
                    Additional campus events and special assemblies will appear here once scheduled.
                  </p>
                </div>
              );
            }
            return (
              <div className="divide-y divide-stone-200 dark:divide-zinc-800 max-h-[380px] overflow-y-auto pr-1">
                {extraEvents.map((evt) => (
                  <div key={evt.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-xs font-mono-tabular text-[#14532D] dark:text-emerald-400">
                      {calendarMode === 'hijri'
                        ? `${getHijriDateParts(new Date(`${evt.date}T00:00:00`)).formatted} · ${evt.startTime}`
                        : `${evt.date} · ${evt.startTime} · ${evt.category}`}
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
              Weekly Sunday Darasa) &amp; Scheduled Campus Programs.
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
                      {calendarMode === 'hijri'
                        ? `${getHijriDateParts(new Date(`${evt.date}T00:00:00`)).formatted} · ${evt.startTime}–${evt.endTime}`
                        : `${evt.date} · ${evt.startTime}–${evt.endTime}`}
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
                {(evt.id === 'evt-4' || evt.title.toLowerCase().includes('weekly sunday darasa')) && (
                  <div className="pt-3 border-t border-dashed border-stone-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-stone-600 dark:text-zinc-400">
                      12-week semester attendance (✓ / ✗) is marked by the Admin.
                    </span>
                    <button
                      type="button"
                      onClick={onNavigateAccount}
                      className="font-semibold text-[#14532D] dark:text-emerald-400 hover:underline whitespace-nowrap"
                    >
                      View My Attendance
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
