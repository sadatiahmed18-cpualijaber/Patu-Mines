import React, {useEffect, useState} from 'react';
import {
  Bookmark,
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Pin,
  Play,
  Radio,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  Announcement,
  AnnouncementCategory,
  DailyReminder,
  LeaderProfile,
  LiveFeedItem,
  StudentAccount,
  WhatsappGroup,
} from '../types/bumsa';
import {
  DailySiyarStory,
  getRecentQuranReminders,
  getRecentSiyarStories,
} from '../data/dailyQuranAndSiyar';
import {getFeedPhotos, getYouTubeEmbedUrl} from '../utils/mediaHelpers';
import {getSafeWhatsappInviteUrl} from '../utils/whatsappHelpers';
import {
  resolveAnnouncementLeaders,
  resolveLiveFeedLeaders,
} from '../utils/leadershipHelpers';
import {ConcernedLeadersStrip} from './ConcernedLeadersStrip';

interface AnnouncementsAndRemindersProps {
  announcements: Announcement[];
  reminders: DailyReminder[];
  liveFeed: LiveFeedItem[];
  whatsappGroups: WhatsappGroup[];
  leaders: LeaderProfile[];
  currentLeadershipTerm?: string;
  currentUser: StudentAccount | null;
  isAdminAuthenticated?: boolean;
  onToggleSaveReminder: (id: string) => void;
}

const ANN_FILTERS: ('All' | AnnouncementCategory)[] = [
  'All',
  'Official',
  "Jumu'ah",
  'Academic',
  'Welfare',
  'Urgent',
];

export const AnnouncementsAndRemindersView: React.FC<AnnouncementsAndRemindersProps> = ({
  announcements,
  reminders,
  liveFeed,
  whatsappGroups,
  leaders,
  currentLeadershipTerm = '2026 / 2027',
  currentUser,
  isAdminAuthenticated = false,
  onToggleSaveReminder,
}) => {
  const [filter, setFilter] = useState<'All' | AnnouncementCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<{url: string; title: string} | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const sortedAnnouncements = [...announcements]
    .filter((a) => (filter === 'All' ? true : a.category === filter))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  // Daily rotating Qur'an-only reminders (today first) + any admin-added Qur'an verses
  const dailyQuranFeed: DailyReminder[] = (() => {
    const autoRecent = getRecentQuranReminders(4, now);
    const adminQuranOnly = reminders.filter((r) => r.category === 'Quran');
    const seen = new Set<string>();
    const combined: DailyReminder[] = [];
    for (const item of [autoRecent[0], ...adminQuranOnly, ...autoRecent.slice(1)]) {
      if (!item) continue;
      const key = item.source.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      combined.push(item);
    }
    return combined;
  })();

  const siyarStories = getRecentSiyarStories(3, now);

  const handleCopyReminder = async (rem: DailyReminder) => {
    const text = `${rem.title}\n\n${rem.arabicText}\n"${rem.translation}"\n— ${rem.source}\n\n${rem.reflection}\n\nShared via BUMSA Nagongera Campus`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(rem.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard denial
    }
  };

  const handleCopyStory = async (story: DailySiyarStory) => {
    const text = `${story.title}\n${story.figure} · ${story.era}\n\n${story.story}\n\nLesson: ${story.lesson}\nSource: ${story.source}\n\nShared via BUMSA Nagongera Campus`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(story.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard denial
    }
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl font-semibold text-stone-950 dark:text-white">
          Live Feed, WhatsApp Groups &amp; Notices
        </h1>
        <p className="text-sm text-stone-600 dark:text-zinc-300 mt-1">
          Latest campus uploads and updates, direct connections to all BUMSA Nagongera WhatsApp
          groups, official announcements, and daily Islamic reminders.
        </p>
      </div>

      {/* Campus Live Feed */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
            BUMSA Campus Live Feed
          </h2>
          <span className="text-xs text-stone-500 dark:text-zinc-400 font-mono-tabular">
            {liveFeed.length} updates
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {liveFeed.map((item) => {
            const photos = getFeedPhotos(item);
            const mediaLink = item.videoUrl || item.streamUrl;
            const youtubeEmbed = getYouTubeEmbedUrl(mediaLink);
            return (
              <article
                key={item.id}
                className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-3"
              >
                <div className="flex items-center justify-between gap-3 text-xs text-stone-500 dark:text-zinc-400">
                  <div className="flex items-center gap-2">
                    {item.isLiveNow && (
                      <span className="px-2 py-0.5 rounded bg-[#14532D] text-white font-semibold text-[10px] tracking-wider uppercase">
                        LIVE
                      </span>
                    )}
                    <span className="font-medium text-stone-700 dark:text-zinc-300">
                      {item.category}
                    </span>
                  </div>
                  <span className="font-mono-tabular">{item.postedAt}</span>
                </div>

                <h3 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                  {item.title}
                </h3>

                {(item.eventVenue || item.eventTime) && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#14532D] dark:text-emerald-400 font-medium">
                    {item.eventVenue && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        {item.eventVenue}
                      </span>
                    )}
                    {item.eventTime && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        {item.eventTime}
                      </span>
                    )}
                  </div>
                )}

                {item.videoDataUrl && (
                  <video
                    src={item.videoDataUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full max-h-72 rounded-xl bg-black border border-stone-200 dark:border-zinc-800"
                  />
                )}

                {!item.videoDataUrl && youtubeEmbed && (
                  <div className="aspect-video w-full rounded-xl overflow-hidden border border-stone-200 dark:border-zinc-800 bg-black">
                    <iframe
                      src={youtubeEmbed}
                      title={item.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>
                )}

                {photos.length === 1 && (
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto({url: photos[0], title: item.title})}
                    className="block w-full rounded-xl overflow-hidden border border-stone-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  >
                    <img
                      src={photos[0]}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-52 object-cover hover:scale-[1.02] transition-transform"
                    />
                  </button>
                )}

                {photos.length > 1 && (
                  <div className="grid grid-cols-2 gap-2">
                    {photos.slice(0, 6).map((photoUrl, pIdx) => (
                      <button
                        key={`${item.id}-p-${pIdx}`}
                        type="button"
                        onClick={() =>
                          setLightboxPhoto({
                            url: photoUrl,
                            title: `${item.title} (${pIdx + 1}/${photos.length})`,
                          })
                        }
                        className={`relative rounded-xl overflow-hidden border border-stone-200 dark:border-zinc-800 ${
                          photos.length === 3 && pIdx === 0 ? 'col-span-2 h-48' : 'h-36'
                        }`}
                      >
                        <img
                          src={photoUrl}
                          alt={`${item.title} photo ${pIdx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover hover:scale-[1.03] transition-transform"
                        />
                        {pIdx === 5 && photos.length > 6 && (
                          <span className="absolute inset-0 bg-black/55 text-white font-semibold text-sm flex items-center justify-center">
                            +{photos.length - 6} more
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                <p className="text-sm text-stone-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                  {item.message}
                </p>

                {isAdminAuthenticated && (
                  <ConcernedLeadersStrip
                    leaders={resolveLiveFeedLeaders(item, leaders, currentLeadershipTerm)}
                    label={`Concerned Leaders (${currentLeadershipTerm})`}
                    compact
                  />
                )}

                {mediaLink && (
                  <div className="pt-2 border-t border-stone-200 dark:border-zinc-800 flex items-center justify-end gap-3 text-xs text-stone-500 dark:text-zinc-400">
                    <a
                      href={mediaLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#14532D] dark:text-emerald-400 hover:underline"
                    >
                      {item.videoUrl ? (
                        <>
                          <Play className="w-3 h-3" />
                          Watch Video
                        </>
                      ) : (
                        <>
                          Open Live Link
                          <ExternalLink className="w-3 h-3" />
                        </>
                      )}
                    </a>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {lightboxPhoto && (
          <div
            className="fixed inset-0 z-50 bg-black/85 p-4 flex items-center justify-center"
            onClick={() => setLightboxPhoto(null)}
          >
            <div
              className="relative max-w-4xl w-full space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between text-white text-sm">
                <p className="font-medium truncate pr-4">{lightboxPhoto.title}</p>
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(null)}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20"
                  aria-label="Close photo preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <img
                src={lightboxPhoto.url}
                alt={lightboxPhoto.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[80vh] object-contain rounded-xl bg-black"
              />
            </div>
          </div>
        )}
      </section>

      {/* Official BUMSA WhatsApp Groups Directory */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
              Official BUMSA Nagongera WhatsApp Groups
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
              Tap a group link below to join directly on WhatsApp.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {whatsappGroups
            .filter((grp) => grp.audience.toLowerCase() !== 'sisters')
            .map((grp) => {
            const safeInviteUrl = getSafeWhatsappInviteUrl(grp.inviteUrl);
            return (
              <article
                key={grp.id}
                className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="text-xs">
                    <span className="font-semibold text-[#14532D] dark:text-emerald-400">
                      {grp.audience}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-stone-950 dark:text-white">
                    {grp.name}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-zinc-300 leading-relaxed">
                    {grp.description}
                  </p>
                </div>

                {safeInviteUrl ? (
                  <a
                    href={safeInviteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-3.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Tap to Join on WhatsApp
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <div className="w-full py-2.5 px-3.5 rounded-lg border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-900/60 text-stone-500 dark:text-zinc-400 text-xs font-medium text-center">
                    Invite link being updated — check back soon.
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Announcements Board */}
        <section className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
              Announcements Board
            </h2>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 dark:bg-zinc-900 rounded-lg border border-stone-200 dark:border-zinc-800">
              {ANN_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    filter === cat
                      ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                      : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {sortedAnnouncements.length === 0 ? (
              <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-8 text-center text-sm text-stone-500 dark:text-zinc-400">
                No announcements found under this category.
              </div>
            ) : (
              sortedAnnouncements.map((item) => {
                const concerned = resolveAnnouncementLeaders(
                  item,
                  leaders,
                  currentLeadershipTerm
                );
                const leadAuthor = concerned[0];
                return (
                  <article
                    key={item.id}
                    className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-400">
                      <span className="flex items-center gap-1.5">
                        {item.pinned && (
                          <Pin className="w-3.5 h-3.5 text-[#14532D] dark:text-emerald-400" />
                        )}
                        {item.category} · {item.publishedAt}
                      </span>
                      {isAdminAuthenticated && (
                        <span className="font-medium text-stone-600 dark:text-zinc-300">
                          {leadAuthor
                            ? `${leadAuthor.fullName} · ${leadAuthor.title}`
                            : `${item.authorName} · ${item.authorRole}`}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-stone-600 dark:text-zinc-300 leading-relaxed">
                      {item.body}
                    </p>
                    {isAdminAuthenticated && (
                      <div className="pt-2 border-t border-stone-200 dark:border-zinc-800">
                        <ConcernedLeadersStrip
                          leaders={concerned}
                          label={`Concerned Leaders · ${currentLeadershipTerm}`}
                          compact
                        />
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* Daily Qur'an Reminders & Siyar A'lam an-Nubala Stories */}
        <section className="lg:col-span-5 space-y-6">
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                Daily Qur&apos;an Reminders
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                Updates automatically every day with a selected Qur&apos;an verse.
              </p>
            </div>
            <div className="space-y-4">
              {dailyQuranFeed.map((rem, idx) => {
                const isSaved = currentUser?.savedReminders.includes(rem.id) ?? false;
                const isCopied = copiedId === rem.id;
                return (
                  <article
                    key={`${rem.id}-${rem.date}`}
                    className={`bg-white dark:bg-[#121916] border rounded-2xl p-6 space-y-3.5 ${
                      idx === 0
                        ? 'border-[#14532D]/40 dark:border-emerald-700/60'
                        : 'border-stone-200 dark:border-zinc-800'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs text-stone-500 dark:text-zinc-400">
                      <span className="font-medium">
                        {idx === 0 ? "Today's Verse · " : ''}Qur&apos;an · {rem.date}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyReminder(rem)}
                          className="p-1.5 rounded-md border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-stone-600 dark:text-zinc-300"
                          title="Copy verse"
                          aria-label="Copy verse"
                        >
                          {isCopied ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {currentUser && (
                          <button
                            type="button"
                            onClick={() => onToggleSaveReminder(rem.id)}
                            className={`p-1.5 rounded-md border transition-colors ${
                              isSaved
                                ? 'border-[#14532D] bg-emerald-50 text-[#14532D] dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800'
                            }`}
                            title={isSaved ? 'Remove bookmark' : 'Bookmark verse'}
                            aria-label={isSaved ? 'Remove bookmark' : 'Bookmark verse'}
                          >
                            <Bookmark className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                      {rem.title}
                    </h3>
                    <p className="font-arabic text-xl leading-loose text-[#14532D] dark:text-emerald-300">
                      {rem.arabicText}
                    </p>
                    <p className="text-sm italic text-stone-800 dark:text-zinc-200 leading-relaxed">
                      &ldquo;{rem.translation}&rdquo;
                    </p>
                    <p className="text-xs font-medium text-stone-500 dark:text-zinc-400">
                      {rem.source}
                    </p>
                    <p className="text-sm text-stone-600 dark:text-zinc-300 leading-relaxed pt-2 border-t border-stone-200 dark:border-zinc-800">
                      {rem.reflection}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Daily Stories from Siyar A'lam an-Nubala (Imam adh-Dhahabi) */}
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                Daily Stories · Siyar A&apos;lam an-Nubala
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                At least one inspiring biography every day from Imam adh-Dhahabi&apos;s classic
                work.
              </p>
            </div>
            <div className="space-y-4">
              {siyarStories.map((story, idx) => {
                const isCopied = copiedId === story.id;
                return (
                  <article
                    key={`${story.id}-${story.date}`}
                    className={`bg-white dark:bg-[#121916] border rounded-2xl p-6 space-y-3 ${
                      idx === 0
                        ? 'border-[#C8A464]/70 dark:border-[#C8A464]/50'
                        : 'border-stone-200 dark:border-zinc-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-400">
                      <span className="font-semibold text-[#8E6B28] dark:text-[#DFBD7C]">
                        {idx === 0 ? "Today's Story" : 'Earlier Story'} · {story.date}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyStory(story)}
                        className="p-1.5 rounded-md border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-stone-600 dark:text-zinc-300"
                        title="Copy story"
                        aria-label="Copy story"
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                        {story.title}
                      </h3>
                      <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                        {story.figure} · {story.era}
                      </p>
                    </div>
                    <p className="text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
                      {story.story}
                    </p>
                    <p className="text-xs font-medium text-[#14532D] dark:text-emerald-300 pt-2 border-t border-stone-200 dark:border-zinc-800">
                      Lesson: {story.lesson}
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                      {story.source}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

interface LeadershipHierarchyProps {
  leaders: LeaderProfile[];
  currentLeadershipTerm?: string;
  isAdminAuthenticated?: boolean;
  onNavigateAdmin?: () => void;
  onDeleteLeader?: (id: string) => void;
}

function normalizeYearQuery(term?: string): string {
  return (term ?? '').trim().toLowerCase().replace(/\s+/g, '');
}

function extractLeadingYear(term?: string): number {
  const m = (term ?? '').match(/(20\d{2}|19\d{2})/);
  return m ? Number(m[1]) : 0;
}

function termMatchesYearQuery(term: string | undefined, query: string): boolean {
  const normTerm = normalizeYearQuery(term).replace(/[-–—]/g, '/');
  const normQuery = normalizeYearQuery(query).replace(/[-–—]/g, '/');
  if (!normQuery) return true;
  if (normTerm.includes(normQuery)) return true;
  // Support shorthand like "2024/25" matching "2024/2025"
  const shortTerm = normTerm.replace(/\/(19|20)(\d{2})$/, '/$2');
  const shortQuery = normQuery.replace(/\/(19|20)(\d{2})$/, '/$2');
  return shortTerm.includes(shortQuery) || normTerm.replace(/\//g, '').includes(normQuery.replace(/\//g, ''));
}

export const LeadershipHierarchyView: React.FC<LeadershipHierarchyProps> = ({
  leaders,
  currentLeadershipTerm = '2026 / 2027',
  isAdminAuthenticated = false,
  onNavigateAdmin,
  onDeleteLeader,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedTerm, setSelectedTerm] = useState<string>(currentLeadershipTerm);
  const [yearSearchInput, setYearSearchInput] = useState<string>('');
  const [wingFilter, setWingFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  React.useEffect(() => {
    setSelectedTerm(currentLeadershipTerm);
  }, [currentLeadershipTerm]);

  const termMap = new Map<string, string>();
  if (currentLeadershipTerm.trim()) {
    termMap.set(normalizeYearQuery(currentLeadershipTerm), currentLeadershipTerm.trim());
  }
  for (const l of leaders) {
    const label = (l.term || currentLeadershipTerm).trim();
    const key = normalizeYearQuery(label);
    if (key && !termMap.has(key)) {
      termMap.set(key, label);
    }
  }
  const availableTerms = Array.from(termMap.values()).sort((a, b) => {
    const aIsCurrent = normalizeYearQuery(a) === normalizeYearQuery(currentLeadershipTerm);
    const bIsCurrent = normalizeYearQuery(b) === normalizeYearQuery(currentLeadershipTerm);
    if (aIsCurrent && !bIsCurrent) return -1;
    if (!aIsCurrent && bIsCurrent) return 1;
    return extractLeadingYear(b) - extractLeadingYear(a);
  });

  const normalizedTypedYear = normalizeYearQuery(yearSearchInput);
  const isSearchingYear = normalizedTypedYear.length > 0;

  const yearScopedLeaders = [...leaders]
    .filter((l) => {
      if (isSearchingYear) {
        return termMatchesYearQuery(l.term, yearSearchInput);
      }
      if (selectedTerm === '__ALL__') return true;
      return normalizeYearQuery(l.term) === normalizeYearQuery(selectedTerm);
    })
    .sort((a, b) => {
      if (selectedTerm === '__ALL__' || isSearchingYear) {
        const yearDiff = extractLeadingYear(b.term) - extractLeadingYear(a.term);
        if (yearDiff !== 0) return yearDiff;
      }
      return a.rankOrder - b.rankOrder;
    });

  const availableWings = [
    'All',
    ...Array.from(
      new Set(yearScopedLeaders.map((l) => l.wing || 'Executive Committee').filter(Boolean))
    ),
  ];

  const filteredLeaders = yearScopedLeaders.filter((l) => {
    const matchesWing =
      wingFilter === 'All' || (l.wing || 'Executive Committee') === wingFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      l.fullName.toLowerCase().includes(q) ||
      l.title.toLowerCase().includes(q) ||
      l.portfolio.toLowerCase().includes(q) ||
      (l.credentialsSummary ?? '').toLowerCase().includes(q);
    return matchesWing && matchesSearch;
  });

  const showTierSplit =
    !isSearchingYear && selectedTerm !== '__ALL__' && wingFilter === 'All' && !searchQuery.trim();
  const topExecutive = showTierSplit ? filteredLeaders[0] : undefined;
  const seniorCabinet = topExecutive ? filteredLeaders.slice(1, 4) : [];
  const remainingLeaders = topExecutive ? filteredLeaders.slice(4) : filteredLeaders;

  const renderLeaderPortrait = (leader: LeaderProfile) => {
    const showImg = Boolean(leader.photoUrl) && !failedImages[leader.id];
    if (showImg) {
      return (
        <img
          src={leader.photoUrl}
          alt={`${leader.fullName} — ${leader.title}`}
          referrerPolicy="no-referrer"
          onError={() => setFailedImages((prev) => ({...prev, [leader.id]: true}))}
          className="w-full h-full object-cover object-top"
        />
      );
    }

    const initials = leader.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();

    return (
      <div className="w-full h-full bg-[#FAF8F4] dark:bg-zinc-900 flex flex-col items-center justify-center text-stone-500 dark:text-zinc-400">
        <span className="font-display text-2xl font-semibold text-[#14532D] dark:text-emerald-400">
          {initials || 'B'}
        </span>
        <span className="text-xs mt-1">Photo</span>
      </div>
    );
  };

  const renderAdminDeleteControl = (leader: LeaderProfile) => {
    if (!isAdminAuthenticated || !onDeleteLeader) return null;
    if (confirmDeleteId === leader.id) {
      return (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onDeleteLeader(leader.id);
              setConfirmDeleteId(null);
            }}
            className="px-2.5 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-semibold whitespace-nowrap"
          >
            Confirm Delete
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteId(null)}
            className="px-2.5 py-1 rounded-md border border-stone-300 dark:border-zinc-700 text-xs font-semibold"
          >
            Cancel
          </button>
        </div>
      );
    }
    return (
      <button
        type="button"
        onClick={() => setConfirmDeleteId(leader.id)}
        className="px-2.5 py-1 rounded-md border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
        aria-label={`Delete leadership post ${leader.fullName}`}
      >
        <Trash2 className="w-3 h-3" />
        Delete Post
      </button>
    );
  };

  const renderLeaderSketchCard = (leader: LeaderProfile) => {
    const roleLabel =
      leader.portfolio &&
      leader.portfolio.trim().toLowerCase() !== leader.title.trim().toLowerCase()
        ? `${leader.title} (${leader.portfolio})`
        : leader.title;

    return (
      <article
        key={leader.id}
        className="bg-white dark:bg-[#121916] border-2 border-stone-300 dark:border-zinc-700 rounded-2xl p-5 flex flex-col justify-between gap-4"
      >
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="w-28 h-32 sm:w-32 sm:h-36 rounded-lg border-2 border-stone-300 dark:border-zinc-700 overflow-hidden bg-[#FAF8F4] dark:bg-zinc-900 shrink-0">
              {renderLeaderPortrait(leader)}
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-stone-400 dark:text-zinc-500">
              #{String(leader.rankOrder).padStart(2, '0')}
            </span>
          </div>

          <dl className="space-y-1.5 text-sm">
            <div className="flex items-baseline gap-2">
              <dt className="font-semibold text-stone-600 dark:text-zinc-400 shrink-0">Name –</dt>
              <dd className="font-semibold text-stone-950 dark:text-white break-words">
                {leader.fullName}
              </dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="font-semibold text-stone-600 dark:text-zinc-400 shrink-0">
                Post / Role –
              </dt>
              <dd className="font-semibold text-[#14532D] dark:text-emerald-400 break-words">
                {roleLabel}
              </dd>
            </div>
            {leader.mandate && leader.mandate.trim() && (
              <div className="pt-1 text-xs text-stone-600 dark:text-zinc-300 leading-relaxed">
                <dt className="font-semibold text-stone-600 dark:text-zinc-400 inline mr-1.5">
                  Duties –
                </dt>
                <dd className="inline">{leader.mandate}</dd>
              </div>
            )}
            {(selectedTerm === '__ALL__' || isSearchingYear) && leader.term && (
              <div className="flex items-baseline gap-2 text-xs text-stone-500 dark:text-zinc-400 pt-0.5">
                <dt className="shrink-0">Year –</dt>
                <dd className="font-mono-tabular">{leader.term}</dd>
              </div>
            )}
          </dl>
        </div>

        {isAdminAuthenticated && onDeleteLeader && (
          <div className="pt-3 border-t border-stone-200 dark:border-zinc-800 flex justify-end">
            {renderAdminDeleteControl(leader)}
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-stone-950 dark:text-white">
            Executive Leadership Hierarchy
          </h1>
          <p className="text-sm text-stone-600 dark:text-zinc-300 mt-1">
            View the current {currentLeadershipTerm} executive or tap in any past academic year to
            look up former BUMSA Nagongera leadership hierarchy records.
          </p>
        </div>
        {isAdminAuthenticated && onNavigateAdmin && (
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="px-4 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-semibold text-stone-800 dark:text-zinc-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#14532D] dark:text-emerald-400" />
            Manage Leadership Posts
          </button>
        )}
      </div>

      {/* Academic Year Lookup & Switcher */}
      <section className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-stone-950 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
              Search Academic Year Leadership Hierarchy
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
              Tap in any academic year (e.g. 2024/25, 2026 / 2027) or select a recorded year below
              to view its separate executive leadership hierarchy.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={yearSearchInput}
              onChange={(e) => setYearSearchInput(e.target.value)}
              placeholder="Search year (e.g. 2024 or 2024/25)..."
              className="w-full pl-8 pr-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-[#FAF8F4] dark:bg-zinc-900 text-xs font-mono-tabular"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {availableTerms.map((termLabel) => {
            const isCurrent =
              normalizeYearQuery(termLabel) === normalizeYearQuery(currentLeadershipTerm);
            const countForTerm = leaders.filter(
              (l) => normalizeYearQuery(l.term) === normalizeYearQuery(termLabel)
            ).length;
            const isActive =
              !isSearchingYear &&
              normalizeYearQuery(selectedTerm) === normalizeYearQuery(termLabel);
            return (
              <button
                key={termLabel}
                type="button"
                onClick={() => {
                  setYearSearchInput('');
                  setSelectedTerm(termLabel);
                  setWingFilter('All');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap font-mono-tabular ${
                  isActive
                    ? 'bg-[#14532D] text-white'
                    : 'bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:border-[#14532D]'
                }`}
              >
                {termLabel} {isCurrent ? '(Current)' : '(Former)'} · {countForTerm}
              </button>
            );
          })}
          {leaders.length > 0 && availableTerms.length > 1 && (
            <button
              type="button"
              onClick={() => {
                setYearSearchInput('');
                setSelectedTerm('__ALL__');
                setWingFilter('All');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                !isSearchingYear && selectedTerm === '__ALL__'
                  ? 'bg-[#14532D] text-white'
                  : 'bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:border-[#14532D]'
              }`}
            >
              All Recorded Years ({leaders.length})
            </button>
          )}
        </div>
      </section>

      {leaders.length === 0 ? (
        <section className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-8 text-center space-y-3">
          <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
            {isSearchingYear
              ? `No Leadership Hierarchy Found for "${yearSearchInput.trim()}"`
              : `No Leadership Posts Published for ${selectedTerm}`}
          </h2>
          <p className="text-sm text-stone-600 dark:text-zinc-300 max-w-xl mx-auto leading-relaxed">
            {isSearchingYear
              ? `There are no archived leadership hierarchy records matching academic year "${yearSearchInput.trim()}" yet.`
              : 'BUMSA Nagongera Campus executive posts, office bearers, and portraits are published here. Check back shortly once the current term hierarchy is updated.'}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            {isSearchingYear && (
              <button
                type="button"
                onClick={() => setYearSearchInput('')}
                className="px-4 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-semibold"
              >
                Clear Year Search
              </button>
            )}
            {isAdminAuthenticated && onNavigateAdmin && (
              <button
                type="button"
                onClick={onNavigateAdmin}
                className="px-5 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold"
              >
                Upload Leadership Posts Now
              </button>
            )}
          </div>
        </section>
      ) : yearScopedLeaders.length === 0 ? (
        <section className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-8 text-center space-y-3">
          <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
            {isSearchingYear
              ? `No Leadership Hierarchy Found for "${yearSearchInput.trim()}"`
              : `No Posts Recorded for Academic Year ${selectedTerm}`}
          </h2>
          <p className="text-sm text-stone-600 dark:text-zinc-300 max-w-lg mx-auto leading-relaxed">
            {isSearchingYear
              ? `No leadership hierarchy information exists in the archive for "${yearSearchInput.trim()}". Try searching another year or select one of the recorded academic years above.`
              : `No leadership posts have been uploaded for ${selectedTerm} yet. Former academic years remain saved and selectable above.`}
          </p>
          <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
            {isSearchingYear && (
              <button
                type="button"
                onClick={() => setYearSearchInput('')}
                className="px-4 py-2 rounded-lg bg-[#14532D] text-white text-xs font-semibold"
              >
                Return to {currentLeadershipTerm}
              </button>
            )}
          </div>
        </section>
      ) : (
        <>
          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {availableWings.length > 2 ? (
              <div className="flex flex-wrap gap-1.5">
                {availableWings.map((wing) => (
                  <button
                    key={wing}
                    type="button"
                    onClick={() => setWingFilter(wing)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      wingFilter === wing
                        ? 'bg-[#14532D] text-white'
                        : 'bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {wing}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs font-mono-tabular text-stone-600 dark:text-zinc-300">
                {isSearchingYear
                  ? `Showing ${yearScopedLeaders.length} post${yearScopedLeaders.length === 1 ? '' : 's'} matching year "${yearSearchInput.trim()}"`
                  : selectedTerm === '__ALL__'
                    ? `Showing all ${yearScopedLeaders.length} recorded posts across academic years`
                    : `${selectedTerm} (${normalizeYearQuery(selectedTerm) === normalizeYearQuery(currentLeadershipTerm) ? 'Current Executive' : 'Former Executive Archive'}) · ${yearScopedLeaders.length} post${yearScopedLeaders.length === 1 ? '' : 's'}`}
              </p>
            )}

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or post / role..."
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#121916] text-xs"
              />
            </div>
          </div>

          {filteredLeaders.length === 0 ? (
            <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-8 text-center text-sm text-stone-500 dark:text-zinc-400">
              No leadership posts matched your search or wing filter.
            </div>
          ) : (
            <div className="space-y-8">
              {/* Top Executive Post */}
              {topExecutive && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {renderLeaderSketchCard(topExecutive)}
                </div>
              )}

              {/* Senior Cabinet */}
              {seniorCabinet.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                    Senior Executive Cabinet
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {seniorCabinet.map((leader) => renderLeaderSketchCard(leader))}
                  </div>
                </section>
              )}

              {/* Additional Portfolio Posts */}
              {remainingLeaders.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
                    {topExecutive ? 'Secretariat, Committee & Portfolio Posts' : 'Leadership Posts'}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {remainingLeaders.map((leader) => renderLeaderSketchCard(leader))}
                  </div>
                </section>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
