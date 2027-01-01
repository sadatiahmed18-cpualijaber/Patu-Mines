import React, {useEffect, useState} from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Calendar,
  ExternalLink,
  HandCoins,
  HeartHandshake,
  Lock,
  MapPin,
  MessageCircle,
  Radio,
  ShoppingBag,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import {BUMSA_LOGO_IMAGE, HERO_MOSQUE_IMAGE} from '../data/seedData';
import {getTodayQuranReminder, getTodaySiyarStory} from '../data/dailyQuranAndSiyar';
import {getTodayNawawiHadith} from '../data/nawawi50Hadiths';
import {
  getTodayRamadanBulughHadith,
  getTodayRamadanQuranReminder,
  isRamadanMonth,
} from '../data/ramadanContent';
import {BumsaDatabaseState} from '../store/useBumsaStore';
import {NavSection} from '../types/bumsa';
import {
  calculatePrayerTimes,
  getHijriDateParts,
  getNextPrayer,
} from '../utils/islamicMath';
import {getFeedPhotos} from '../utils/mediaHelpers';
import {getSafeWhatsappInviteUrl} from '../utils/whatsappHelpers';
import {
  getCurrentTermLeaders,
  resolveAnnouncementLeaders,
  resolveLiveFeedLeaders,
} from '../utils/leadershipHelpers';
import {BumsaPrayerClock} from './BumsaPrayerClock';
import {ConcernedLeadersStrip} from './ConcernedLeadersStrip';
import {AppUpdateControl, PWAInstallButton, ShareAppButton} from './PWAInstallControls';
import {QuranReminderPoster} from './QuranReminderPoster';
import {AnnouncementPoster} from './AnnouncementPoster';
import {HadithPoster} from './HadithPoster';

interface DashboardOverviewProps {
  db: BumsaDatabaseState;
  isAdminAuthenticated?: boolean;
  isPrimaryAdmin?: boolean;
  onNavigate: (section: NavSection) => void;
  onForceSync?: () => Promise<{ok: boolean; updated: boolean; message: string}>;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  db,
  isAdminAuthenticated = false,
  isPrimaryAdmin = false,
  onNavigate,
  onForceSync,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [isSistersLeaderVerified, setIsSistersLeaderVerified] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isAdminAuthenticated) {
      setIsSistersLeaderVerified(true);
      return;
    }
    let cancelled = false;
    let savedLeaderAuth: {email: string; passcode: string} | null = null;
    try {
      const raw = sessionStorage.getItem('bumsa_sisters_leader_session_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as {email?: unknown; passcode?: unknown};
        if (
          typeof parsed?.email === 'string' &&
          parsed.email.includes('@') &&
          typeof parsed?.passcode === 'string' &&
          /^\d{5}$/.test(parsed.passcode)
        ) {
          savedLeaderAuth = {
            email: parsed.email.trim().toLowerCase(),
            passcode: parsed.passcode,
          };
        }
      }
    } catch {
      savedLeaderAuth = null;
    }

    if (!savedLeaderAuth) {
      setIsSistersLeaderVerified(false);
      return;
    }

    fetch('/api/sisters/access', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({sistersLeaderAuth: savedLeaderAuth}),
    })
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) {
          setIsSistersLeaderVerified(false);
          return;
        }
        const data = (await res.json()) as {ok?: boolean; role?: string};
        setIsSistersLeaderVerified(
          Boolean(
            data.ok &&
              (data.role === 'grand_admin' ||
                data.role === 'shekhat' ||
                data.role === 'vice_shekhat')
          )
        );
      })
      .catch(() => {
        if (!cancelled) setIsSistersLeaderVerified(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdminAuthenticated]);

  const canViewSistersDescription = isAdminAuthenticated || isSistersLeaderVerified;

  const prayers = calculatePrayerTimes(now);
  const nextPrayer = getNextPrayer(prayers, now);
  const hijriToday = getHijriDateParts(now);

  const activeMembersCount = db.members.filter((m) => m.status === 'Active').length;
  const totalDonationsUgx = db.donations.reduce((sum, d) => sum + d.amountUgx, 0);
  const upcomingEvents = db.events.filter((e) => e.status === 'Upcoming').slice(0, 3);
  const pinnedAnnouncements = [...db.announcements]
    .sort((a, b) => Number(b.pinned) - Number(a.pinned))
    .slice(0, 3);
  const ramadanActive = isRamadanMonth(now);
  const latestRamadanIbnKathir = [...db.reminders]
    .filter((r) => r.category === 'Quran' && r.id.startsWith('ibn-kathir-ramadan-'))
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  const latestIbnKathirReminder = [...db.reminders]
    .filter(
      (r) =>
        r.category === 'Quran' &&
        r.id.startsWith('ibn-kathir-') &&
        !r.id.startsWith('ibn-kathir-ramadan-')
    )
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  const todaysReminder = ramadanActive
    ? latestRamadanIbnKathir ?? getTodayRamadanQuranReminder(now)
    : latestIbnKathirReminder ?? getTodayQuranReminder(now);
  const todaysNawawi = getTodayNawawiHadith(now);
  const todaysRamadanHadith = getTodayRamadanBulughHadith(now);
  const todaysSiyarStory = getTodaySiyarStory(now);
  const latestFeed = db.liveFeed.slice(0, 2);

  const mosquePhoto = db.branding?.mosquePhotoDataUrl || HERO_MOSQUE_IMAGE;
  const logoSrc = db.branding?.logoDataUrl || BUMSA_LOGO_IMAGE;

  const publicWhatsappGroups = db.whatsappGroups.filter(
    (grp) => grp.audience.toLowerCase() !== 'sisters'
  );
  const currentTermLeaders = getCurrentTermLeaders(db.leaders, db.currentLeadershipTerm);
  const shekhatLeader = currentTermLeaders.find((l) => {
    const t = `${l.title} ${l.portfolio}`.toLowerCase();
    return t.includes('shekhat') && !t.includes('ass') && !t.includes('vice');
  });
  const viceShekhatLeader = currentTermLeaders.find((l) => {
    const t = `${l.title} ${l.portfolio}`.toLowerCase();
    return t.includes('shekhat') && (t.includes('ass') || t.includes('vice'));
  });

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
              Holy Quran online and offline across eleven reciters, and join BUMSA WhatsApp groups.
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

      {/* Nagongera Daily Prayer Clock & Schedule */}
      <BumsaPrayerClock logoSrc={logoSrc} onLaunchQibla={() => onNavigate('qibla')} />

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
                      {isAdminAuthenticated && (
                        <ConcernedLeadersStrip
                          leaders={resolveLiveFeedLeaders(
                            item,
                            db.leaders,
                            db.currentLeadershipTerm
                          ).slice(0, 3)}
                          label={`Concerned (${db.currentLeadershipTerm})`}
                          compact
                        />
                      )}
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
              All {publicWhatsappGroups.length} groups
            </button>
          </div>
          <div className="divide-y divide-stone-200 dark:divide-zinc-800">
            {publicWhatsappGroups.slice(0, 4).map((grp) => {
              const safeInviteUrl = getSafeWhatsappInviteUrl(grp.inviteUrl);
              return (
                <div
                  key={grp.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-stone-900 dark:text-white truncate">
                      {grp.name}
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-zinc-400 truncate">
                      {safeInviteUrl ? grp.audience : 'Link being updated'}
                    </p>
                  </div>
                  {safeInviteUrl ? (
                    <a
                      href={safeInviteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-xs font-semibold text-white inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
                    >
                      Join Group
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-[11px] font-medium text-stone-400 dark:text-zinc-500 whitespace-nowrap shrink-0">
                      Link updating
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sisters Affairs Card (Led by Shekhat & Assistant Shekhat) */}
      <section className="bg-white dark:bg-[#121916] border border-emerald-200/80 dark:border-emerald-900/60 rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#14532D] dark:text-emerald-400">
            <HeartHandshake className="w-4 h-4" />
            <span>Sisters Affairs &amp; Amirah</span>
            <span className="inline-flex items-center gap-1 text-stone-500 dark:text-zinc-400 font-medium">
              · <Lock className="w-3 h-3" /> Private Access
            </span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-stone-950 dark:text-white">
            Sisters Affairs &amp; Private WhatsApp Group
          </h2>
          {canViewSistersDescription && (
            <p className="text-sm text-stone-600 dark:text-zinc-300 leading-relaxed">
              Dedicated space led by the Shekhat and her Assistant for Muslim sisters to discuss
              Islamic sisters&apos; affairs, halaqahs, and welfare with their own separate WhatsApp
              group. Accessible only to registered sisters, the Grand Admin, the Shekhat, and her
              Vice.
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-4 min-w-0">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            {[
              {leader: shekhatLeader, role: 'Shekhat', fallback: 'Nambehera Sharifah'},
              {leader: viceShekhatLeader, role: 'Ass. Shekhat', fallback: 'Nantabo Aisha'},
            ].map(({leader, role, fallback}) => (
              <div key={role} className="flex items-center gap-2.5">
                {leader?.photoUrl ? (
                  <img
                    src={leader.photoUrl}
                    alt={leader.fullName}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-xl object-cover border border-stone-200 dark:border-zinc-700 shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-[#14532D] dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <UserCheck className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#14532D] dark:text-emerald-400">
                    {role}
                  </p>
                  <p className="text-xs font-semibold text-stone-900 dark:text-white whitespace-nowrap">
                    {leader?.fullName || fallback}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('sisters')}
            className="px-5 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
          >
            Open Sisters Affairs
            <ArrowRight className="w-4 h-4" />
          </button>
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
            <span>{isPrimaryAdmin ? 'Registered Members' : 'Member Registration'}</span>
            <Users className="w-4 h-4" />
          </div>
          {isPrimaryAdmin ? (
            <>
              <p className="font-mono-tabular text-2xl font-semibold text-stone-950 dark:text-white mt-2">
                {db.members.length}
              </p>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1 tabular-nums">
                {activeMembersCount} verified active · {db.members.length - activeMembersCount} pending
              </p>
            </>
          ) : (
            <>
              <p className="font-display text-xl font-semibold text-stone-950 dark:text-white mt-2">
                Join BUMSA
              </p>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
                Private &amp; confidential registry
              </p>
            </>
          )}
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
        <div className="lg:col-span-5 space-y-6">
          {/* Daily Qur'an Verse Reminder Poster (Auto-Posted Daily from Tafsir Ibn Kathir) */}
          <div className="space-y-3">
            <QuranReminderPoster
              reminder={todaysReminder}
              isToday
              logoSrc={logoSrc}
            />
            <button
              type="button"
              onClick={() => onNavigate('community')}
              className="text-sm font-semibold text-[#14532D] dark:text-emerald-400 hover:underline inline-flex items-center gap-1.5"
            >
              View all daily posters &amp; stories
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Daily Hadith Poster: Valid Bulugh al-Maram Fasting Hadiths during Ramadan, Arba'un al-Nawawi (1–50) otherwise */}
          <div className="space-y-3">
            {ramadanActive ? (
              <>
                <HadithPoster
                  hadith={todaysRamadanHadith.hadith}
                  dateLabel={`Ramadan Day ${todaysRamadanHadith.dayOfRamadan} · ${todaysRamadanHadith.dateKey}`}
                  isDaily
                  logoSrc={logoSrc}
                />
                <button
                  type="button"
                  onClick={() => onNavigate('bulugh')}
                  className="text-sm font-semibold text-[#14532D] dark:text-emerald-400 hover:underline inline-flex items-center gap-1.5"
                >
                  Open Bulugh al-Maram (Valid Fasting &amp; Fiqh Hadiths)
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <HadithPoster
                  hadith={todaysNawawi.hadith}
                  dateLabel={todaysNawawi.dateKey}
                  isDaily
                  logoSrc={logoSrc}
                />
                <button
                  type="button"
                  onClick={() => onNavigate('nawawi')}
                  className="text-sm font-semibold text-[#14532D] dark:text-emerald-400 hover:underline inline-flex items-center gap-1.5"
                >
                  Open Book of Arba&apos;un al-Nawawi (All 50 Hadiths)
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Daily Story from Siyar A'lam an-Nubala (Imam adh-Dhahabi) */}
          <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-3.5">
            <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-400">
              <span className="font-semibold text-[#8E6B28] dark:text-[#DFBD7C]">
                Siyar A&apos;lam an-Nubala
              </span>
              <span className="tabular-nums">{todaysSiyarStory.date}</span>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                {todaysSiyarStory.title}
              </h3>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                {todaysSiyarStory.figure} · {todaysSiyarStory.era}
              </p>
            </div>
            <p className="text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
              {todaysSiyarStory.story}
            </p>
            <p className="text-xs font-medium text-[#14532D] dark:text-emerald-300 pt-2 border-t border-stone-200 dark:border-zinc-800">
              Lesson: {todaysSiyarStory.lesson}
            </p>
            <p className="text-[11px] text-stone-500 dark:text-zinc-400">
              {todaysSiyarStory.source}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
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
            {pinnedAnnouncements.length === 0 ? (
              <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 text-center text-sm text-stone-500 dark:text-zinc-400">
                No announcements posted yet.
              </div>
            ) : (
              <div className="space-y-4">
                {pinnedAnnouncements.map((item) => {
                  const concerned = resolveAnnouncementLeaders(
                    item,
                    db.leaders,
                    db.currentLeadershipTerm
                  );
                  return (
                    <div key={item.id} className="space-y-2">
                      <AnnouncementPoster announcement={item} logoSrc={logoSrc} />
                      {isAdminAuthenticated && concerned.length > 0 && (
                        <div className="px-1">
                          <ConcernedLeadersStrip
                            leaders={concerned.slice(0, 3)}
                            label={`Concerned Leaders (${db.currentLeadershipTerm})`}
                            compact
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="w-full text-left bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 hover:border-[#14532D] dark:hover:border-emerald-600 rounded-2xl p-6 flex items-center justify-between gap-4 transition-colors"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-[#14532D] dark:text-emerald-300 shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                  Projects Office
                </h3>
                <p className="text-xs text-stone-600 dark:text-zinc-300 mt-0.5">
                  Browse official BUMSA T-shirts, stickers &amp; campus merchandise
                  {db.projectProducts?.length ? ` · ${db.projectProducts.length} items` : ''}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#14532D] dark:text-emerald-400 shrink-0" />
          </button>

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
