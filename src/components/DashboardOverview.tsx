import React, {useEffect, useState} from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Calendar,
  Compass,
  ExternalLink,
  HandCoins,
  MapPin,
  MessageCircle,
  Radio,
  Users,
  Video,
} from 'lucide-react';
import {BUMSA_LOGO_IMAGE, HERO_MOSQUE_IMAGE} from '../data/seedData';
import {BumsaDatabaseState} from '../store/useBumsaStore';
import {NavSection, WhatsappGroup} from '../types/bumsa';
import {
  calculatePrayerTimes,
  calculateQiblaInfo,
  getHijriDateParts,
  getNextPrayer,
  NAGONGERA_COORDS,
} from '../utils/islamicMath';
import {getFeedPhotos} from '../utils/mediaHelpers';
import {
  resolveAnnouncementLeaders,
  resolveLiveFeedLeaders,
} from '../utils/leadershipHelpers';
import {ConcernedLeadersStrip} from './ConcernedLeadersStrip';
import {AppUpdateControl, PWAInstallButton, ShareAppButton} from './PWAInstallControls';

interface DashboardOverviewProps {
  db: BumsaDatabaseState;
  onNavigate: (section: NavSection) => void;
  onForceSync?: () => Promise<{ok: boolean; updated: boolean; message: string}>;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  db,
  onNavigate,
  onForceSync,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const prayers = calculatePrayerTimes(now);
  const nextPrayer = getNextPrayer(prayers, now);
  const hijriToday = getHijriDateParts(now);
  const qiblaNagongera = calculateQiblaInfo(
    NAGONGERA_COORDS.latitude,
    NAGONGERA_COORDS.longitude
  );

  const activeMembersCount = db.members.filter((m) => m.status === 'Active').length;
  const totalDonationsUgx = db.donations.reduce((sum, d) => sum + d.amountUgx, 0);
  const upcomingEvents = db.events.filter((e) => e.status === 'Upcoming').slice(0, 3);
  const pinnedAnnouncements = [...db.announcements]
    .sort((a, b) => Number(b.pinned) - Number(a.pinned))
    .slice(0, 3);
  const todaysReminder = db.reminders[0];
  const latestFeed = db.liveFeed.slice(0, 2);

  const mosquePhoto = db.branding?.mosquePhotoDataUrl || HERO_MOSQUE_IMAGE;
  const logoSrc = db.branding?.logoDataUrl || BUMSA_LOGO_IMAGE;

  const buildWhatsappHref = (grp: WhatsappGroup): string => {
    if (grp.inviteUrl && grp.inviteUrl.trim()) {
      return grp.inviteUrl.trim();
    }
    const digits = grp.adminPhone.replace(/\D/g, '') || '256756390118';
    return `https://wa.me/${digits}?text=${encodeURIComponent(`Assalamu Alaikum! Please add me to the "${grp.name}" WhatsApp group for BUMSA Nagongera.`)}`;
  };

  return (
    <div className="space-y-10">
      {/* Official Salaam Greeting Welcome Banner */}
      <section className="bg-[#14532D] dark:bg-emerald-950 text-white rounded-2xl p-6 sm:p-8 border border-emerald-900/30 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-3xl">
          <p className="font-arabic text-2xl sm:text-3xl text-emerald-100 leading-relaxed text-left dir-rtl">
            ٱلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ ٱللَّٰهِ وَبَرَكَاتُهُ
          </p>
          <p className="font-display text-xl sm:text-2xl font-semibold text-white">
            Assalamu Alaikum Warahmatullahi Wabarakatuh — Welcome to BUMSA Nagongera
          </p>
          <p className="text-sm text-emerald-100/90 leading-relaxed">
            Peace, mercy, and blessings of Allah be upon you. Welcome to the official portal of
            Busitema University Muslim Students Association (Founded 2007), Nagongera Campus.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <PWAInstallButton />
          <ShareAppButton />
          <AppUpdateControl variant="banner" onForceSync={onForceSync} />
        </div>
      </section>

      {/* Institutional Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-7 sm:p-9 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={logoSrc}
                alt="BUMSA Logo"
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-xl object-cover border border-stone-200 dark:border-zinc-700 bg-[#FAF7F2] shrink-0"
              />
              <p className="text-xs font-medium text-stone-500 dark:text-zinc-400">
                Busitema University · Founded 2007 · {hijriToday.formatted}
              </p>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-stone-950 dark:text-white leading-tight text-balance">
              Busitema University Muslim Students Association
            </h1>
            <p className="text-base text-stone-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
              Official campus portal for BUMSA Nagongera. Create your student account with your
              photo ID, explore our 20-page history and official BUMSA Constitution, listen to the
              Holy Quran online and offline across ten reciters, and join BUMSA WhatsApp groups.
            </p>
          </div>

          <div className="pt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('members')}
              className="px-5 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
            >
              Register as Member
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="px-5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-stone-800 dark:text-zinc-100 text-sm font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
            >
              <BookMarked className="w-4 h-4" />
              About BUMSA &amp; Constitution
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quran')}
              className="px-5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-stone-800 dark:text-zinc-100 text-sm font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              Holy Quran
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-stone-200 dark:border-zinc-800 min-h-[300px] bg-stone-900">
          {!heroImgFailed ? (
            <img
              src={mosquePhoto}
              alt="Busitema University Nagongera Campus Mosque"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover object-[center_28%] lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#14532D] to-[#0B2E19] p-6 text-white">
              <span className="font-display text-xl">BUMSA Nagongera Campus Mosque</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6">
            <p className="text-xs font-medium text-emerald-200">
              Next Congregational Salah · {nextPrayer.remainingLabel}
            </p>
            <div className="flex items-baseline justify-between mt-1">
              <p className="font-display text-2xl font-semibold text-white">
                {nextPrayer.next.name}
              </p>
              <p className="font-mono-tabular text-2xl font-semibold text-white">
                {nextPrayer.next.time24} EAT
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Nagongera Daily Prayer Schedule Strip */}
      <section className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-zinc-800">
          <div>
            <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-white">
              Nagongera Campus Prayer Times
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
              Calculated for {NAGONGERA_COORDS.label} · Qibla {qiblaNagongera.bearingDegrees}°{' '}
              {qiblaNagongera.cardinal}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('qibla')}
            className="text-xs font-semibold text-[#14532D] dark:text-emerald-400 hover:underline inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Compass className="w-3.5 h-3.5" />
            Launch Qibla Compass
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 pt-5">
          {prayers.map((prayer) => {
            const isNext = prayer.name === nextPrayer.next.name;
            return (
              <div
                key={prayer.name}
                className={`p-3.5 rounded-xl border transition-colors ${
                  isNext
                    ? 'border-[#14532D] bg-emerald-50/60 dark:border-emerald-600 dark:bg-emerald-950/40'
                    : 'border-stone-200 dark:border-zinc-800 bg-[#FAF8F4] dark:bg-zinc-900/50'
                }`}
              >
                <p className="text-xs font-medium text-stone-500 dark:text-zinc-400">
                  {prayer.name}
                </p>
                <p className="font-mono-tabular text-xl font-semibold text-stone-900 dark:text-white mt-1">
                  {prayer.time24}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Campus Feed & Official BUMSA WhatsApp Groups */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
              BUMSA Campus Live Feed
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('community')}
              className="text-xs font-semibold text-[#14532D] dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              All live updates
            </button>
          </div>
          <div className="divide-y divide-stone-200 dark:divide-zinc-800">
            {latestFeed.map((item) => {
              const photos = getFeedPhotos(item);
              const hasVideo = Boolean(item.videoDataUrl || item.videoUrl);
              return (
                <article key={item.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-400">
                    <div className="flex items-center gap-2">
                      {item.isLiveNow && (
                        <span className="px-1.5 py-0.5 rounded bg-[#14532D] text-white font-semibold text-[10px]">
                          LIVE
                        </span>
                      )}
                      <span>{item.category}</span>
                      {hasVideo && (
                        <span className="inline-flex items-center gap-1 text-[#14532D] dark:text-emerald-400 font-medium">
                          <Video className="w-3 h-3" />
                          Video
                        </span>
                      )}
                    </div>
                    <span className="font-mono-tabular">{item.postedAt}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    {photos[0] && (
                      <img
                        src={photos[0]}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-lg object-cover border border-stone-200 dark:border-zinc-700 shrink-0"
                      />
                    )}
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-sm font-semibold text-stone-900 dark:text-white">
                        {item.title}
                      </h3>
                      {item.eventVenue && (
                        <p className="text-[11px] font-medium text-[#14532D] dark:text-emerald-400 inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 shrink-0" />
                          {item.eventVenue}
                          {item.eventTime ? ` · ${item.eventTime}` : ''}
                        </p>
                      )}
                      <p className="text-xs text-stone-600 dark:text-zinc-300 leading-relaxed line-clamp-2">
                        {item.message}
                      </p>
                      <ConcernedLeadersStrip
                        leaders={resolveLiveFeedLeaders(
                          item,
                          db.leaders,
                          db.currentLeadershipTerm
                        ).slice(0, 3)}
                        label={`Concerned (${db.currentLeadershipTerm})`}
                        compact
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
              BUMSA WhatsApp Groups
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('community')}
              className="text-xs font-semibold text-[#14532D] dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              All {db.whatsappGroups.length} groups
            </button>
          </div>
          <div className="divide-y divide-stone-200 dark:divide-zinc-800">
            {db.whatsappGroups.slice(0, 4).map((grp) => (
              <div
                key={grp.id}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-stone-900 dark:text-white truncate">
                    {grp.name}
                  </p>
                  <p className="text-[11px] text-stone-500 dark:text-zinc-400 truncate">
                    {grp.audience}
                  </p>
                </div>
                <a
                  href={buildWhatsappHref(grp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-semibold text-[#14532D] dark:text-emerald-400 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  {grp.inviteUrl ? 'Join' : 'Request'}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Association KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <button
          type="button"
          onClick={() => onNavigate('members')}
          className="text-left bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700 rounded-xl p-5 transition-colors"
        >
          <div className="flex items-center justify-between text-stone-500 dark:text-zinc-400 text-xs font-medium">
            <span>Registered Members</span>
            <Users className="w-4 h-4" />
          </div>
          <p className="font-mono-tabular text-2xl font-semibold text-stone-950 dark:text-white mt-2">
            {db.members.length}
          </p>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1 tabular-nums">
            {activeMembersCount} verified active · {db.members.length - activeMembersCount} pending
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('donations')}
          className="text-left bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700 rounded-xl p-5 transition-colors"
        >
          <div className="flex items-center justify-between text-stone-500 dark:text-zinc-400 text-xs font-medium">
            <span>Sadaqah &amp; Zakat Ledger</span>
            <HandCoins className="w-4 h-4" />
          </div>
          <p className="font-mono-tabular text-2xl font-semibold text-stone-950 dark:text-white mt-2">
            UGX {totalDonationsUgx.toLocaleString()}
          </p>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1 tabular-nums">
            {db.donations.length} recorded contributions
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('calendar')}
          className="text-left bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700 rounded-xl p-5 transition-colors"
        >
          <div className="flex items-center justify-between text-stone-500 dark:text-zinc-400 text-xs font-medium">
            <span>Upcoming Programs</span>
            <Calendar className="w-4 h-4" />
          </div>
          <p className="font-mono-tabular text-2xl font-semibold text-stone-950 dark:text-white mt-2">
            {upcomingEvents.length}
          </p>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
            Jumu&apos;ah, Halqah &amp; Outreach
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('about')}
          className="text-left bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700 rounded-xl p-5 transition-colors"
        >
          <div className="flex items-center justify-between text-stone-500 dark:text-zinc-400 text-xs font-medium">
            <span>Heritage &amp; Governance</span>
            <BookMarked className="w-4 h-4" />
          </div>
          <p className="font-mono-tabular text-2xl font-semibold text-stone-950 dark:text-white mt-2">
            Est. 2007
          </p>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
            20-Page Profile &amp; Constitution
          </p>
        </button>
      </section>

      {/* Two-Column Daily Reminder + Announcements & Events */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-7 flex flex-col justify-between">
          {todaysReminder ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-stone-500 dark:text-zinc-400">
                <span>Daily Islamic Reminder · {todaysReminder.category}</span>
                <span className="tabular-nums">{todaysReminder.date}</span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-stone-950 dark:text-white">
                {todaysReminder.title}
              </h2>
              <p className="font-arabic text-2xl leading-loose text-[#14532D] dark:text-emerald-300 pt-2">
                {todaysReminder.arabicText}
              </p>
              <blockquote className="text-sm font-medium text-stone-800 dark:text-zinc-200 italic leading-relaxed">
                &ldquo;{todaysReminder.translation}&rdquo;
              </blockquote>
              <p className="text-xs font-medium text-stone-500 dark:text-zinc-400">
                Source: {todaysReminder.source}
              </p>
              <p className="text-sm text-stone-600 dark:text-zinc-300 leading-relaxed pt-2 border-t border-stone-200 dark:border-zinc-800">
                {todaysReminder.reflection}
              </p>
            </div>
          ) : null}
          <div className="pt-6">
            <button
              type="button"
              onClick={() => onNavigate('community')}
              className="text-sm font-semibold text-[#14532D] dark:text-emerald-400 hover:underline inline-flex items-center gap-1.5"
            >
              Read all reminders &amp; notices
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-7">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                Campus Announcements
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('community')}
                className="text-xs font-semibold text-[#14532D] dark:text-emerald-400 hover:underline"
              >
                View board
              </button>
            </div>
            <div className="divide-y divide-stone-200 dark:divide-zinc-800">
              {pinnedAnnouncements.map((item) => {
                const concerned = resolveAnnouncementLeaders(
                  item,
                  db.leaders,
                  db.currentLeadershipTerm
                );
                return (
                  <article key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                    <p className="text-xs text-stone-500 dark:text-zinc-400">
                      {item.category} · {item.publishedAt}
                      {item.pinned ? ' · Pinned' : ''}
                    </p>
                    <h3 className="text-base font-semibold text-stone-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-stone-600 dark:text-zinc-300 line-clamp-2">
                      {item.body}
                    </p>
                    <ConcernedLeadersStrip
                      leaders={concerned.slice(0, 3)}
                      label={`Concerned Leaders (${db.currentLeadershipTerm})`}
                      compact
                    />
                  </article>
                );
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-7">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                Upcoming Campus Events
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-xs font-semibold text-[#14532D] dark:text-emerald-400 hover:underline"
              >
                Full calendar
              </button>
            </div>
            <div className="divide-y divide-stone-200 dark:divide-zinc-800">
              {upcomingEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs text-stone-500 dark:text-zinc-400 tabular-nums">
                      {evt.date} · {evt.startTime}–{evt.endTime} · {evt.venue}
                    </p>
                    <p className="text-sm font-semibold text-stone-900 dark:text-white mt-0.5">
                      {evt.title}
                    </p>
                  </div>
                  <span className="text-xs font-mono-tabular text-stone-600 dark:text-zinc-400 shrink-0">
                    {evt.rsvps.length} / {evt.capacity} attending
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
