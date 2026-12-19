import {Announcement, BumsaEvent, LeaderProfile, LiveFeedItem} from '../types/bumsa';

const YEAR_WORDS: Record<number, string> = {
  1: 'One',
  2: 'Two',
  3: 'Three',
  4: 'Four',
};

const YEAR_WORDS_LOWER: Record<number, string> = {
  1: 'one',
  2: 'two',
  3: 'three',
  4: 'four',
};

function normalizeTermKey(term?: string): string {
  return (term ?? '').trim().toLowerCase().replace(/\s+/g, '');
}

/**
 * Extracts the starting 4-digit year from a term string like "2026 / 2027" -> 2026.
 */
export function extractTermStartYear(term?: string): number {
  const match = (term ?? '').match(/(19|20)\d{2}/);
  return match ? Number(match[0]) : 2026;
}

/**
 * Computes the active Busitema University academic start year in Africa/Kampala.
 * Academic years start in August (Aug-Dec of Y => Y, Jan-Jul of Y => Y - 1).
 */
export function getCurrentAcademicStartYear(now: Date = new Date()): number {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Kampala',
      year: 'numeric',
      month: '2-digit',
    }).formatToParts(now);
    const year = Number(parts.find((p) => p.type === 'year')?.value ?? now.getUTCFullYear());
    const month = Number(parts.find((p) => p.type === 'month')?.value ?? now.getUTCMonth() + 1);
    return month >= 8 ? year : year - 1;
  } catch {
    const year = now.getUTCFullYear();
    const month = now.getUTCMonth() + 1;
    return month >= 8 ? year : year - 1;
  }
}

/**
 * Parses a numeric year of study (1..4) from titles like "Year One", "Year 2", "Yr.3", etc.
 */
export function parseYearNumber(text?: string): number | null {
  if (!text) return null;
  const lower = text.toLowerCase();
  if (/\b(?:year|yr\.?)\s*(?:1|one|i)\b/.test(lower)) return 1;
  if (/\b(?:year|yr\.?)\s*(?:2|two|ii)\b/.test(lower)) return 2;
  if (/\b(?:year|yr\.?)\s*(?:3|three|iii)\b/.test(lower)) return 3;
  if (/\b(?:year|yr\.?)\s*(?:4|four|iv)\b/.test(lower)) return 4;
  return null;
}

/**
 * Checks whether a leader holds a Year Coordinator post (e.g., "Male Coordinator Year One").
 */
export function isYearCoordinator(leader: Pick<LeaderProfile, 'title' | 'portfolio' | 'yearOfStudy'>): boolean {
  const roleText = `${leader.title ?? ''} ${leader.portfolio ?? ''}`.toLowerCase();
  const isCoord = /\bcoordinator\b|\bcord\.?\b/.test(roleText);
  if (!isCoord) return false;
  // General Coordinator is campus-wide, not a single-year cohort coordinator
  if (roleText.includes('general coordinator') && parseYearNumber(roleText) === null) {
    return false;
  }
  return parseYearNumber(roleText) !== null || parseYearNumber(leader.yearOfStudy) !== null;
}

function replaceYearText(text: string, nextYear: number): string {
  const pattern = /\b(year|yr\.?)\s*(one|two|three|four|1|2|3|4)\b/i;
  if (!pattern.test(text)) return text;

  if (nextYear > 4) {
    return text.replace(pattern, 'Alumni');
  }

  return text.replace(pattern, (_match, prefixRaw: string, valRaw: string) => {
    const prefix = prefixRaw;
    const isNumeric = /^\d$/.test(valRaw);
    if (isNumeric) {
      return `${prefix} ${nextYear}`;
    }
    const isCapitalized = valRaw[0] === valRaw[0].toUpperCase();
    const word = isCapitalized ? YEAR_WORDS[nextYear] : YEAR_WORDS_LOWER[nextYear];
    return `${prefix} ${word}`;
  });
}

/**
 * Synchronizes a coordinator leader's title, portfolio, yearOfStudy, and mandate
 * to a specified academic year number (1..4, or >4 => Alumni).
 */
export function syncCoordinatorRoleToYear(
  leader: LeaderProfile,
  nextYear: number
): LeaderProfile {
  const safeYear = Math.max(1, nextYear);
  const nextTitle = replaceYearText(leader.title, safeYear);
  const nextPortfolio = replaceYearText(leader.portfolio, safeYear);
  const nextMandate = replaceYearText(leader.mandate, safeYear);
  const nextYearOfStudy = safeYear <= 4 ? `Year ${safeYear}` : 'Alumni (Graduated)';

  return {
    ...leader,
    title: nextTitle,
    portfolio: nextPortfolio,
    mandate: nextMandate,
    yearOfStudy: nextYearOfStudy,
  };
}

/**
 * Automatically advances active-term Year Coordinators when the academic year or
 * active leadership term progresses. Past/archived terms (e.g., 2024 / 2025) are
 * never altered so historical records stay intact.
 */
export function progressCurrentCoordinators(
  leaders: LeaderProfile[],
  currentLeadershipTerm: string,
  now: Date = new Date()
): {leaders: LeaderProfile[]; changed: boolean} {
  const currentTermKey = normalizeTermKey(currentLeadershipTerm);
  const targetStartYear = Math.max(
    extractTermStartYear(currentLeadershipTerm),
    getCurrentAcademicStartYear(now)
  );

  let changed = false;
  const nextLeaders = leaders.map((leader) => {
    const leaderTermKey = normalizeTermKey(leader.term || currentLeadershipTerm);
    if (leaderTermKey !== currentTermKey) {
      return leader;
    }
    if (!isYearCoordinator(leader)) {
      return leader;
    }

    const baseYear =
      typeof leader.coordinatorBaseYear === 'number' && leader.coordinatorBaseYear >= 1
        ? leader.coordinatorBaseYear
        : parseYearNumber(leader.title) ??
          parseYearNumber(leader.portfolio) ??
          parseYearNumber(leader.yearOfStudy);

    if (baseYear === null) return leader;

    const baseTermStartYear =
      typeof leader.coordinatorBaseTermStartYear === 'number' &&
      leader.coordinatorBaseTermStartYear >= 2000
        ? leader.coordinatorBaseTermStartYear
        : extractTermStartYear(leader.term || currentLeadershipTerm);

    const yearsElapsed = Math.max(0, targetStartYear - baseTermStartYear);
    const computedYear = baseYear + yearsElapsed;

    const seededBaseChanged =
      leader.coordinatorBaseYear !== baseYear ||
      leader.coordinatorBaseTermStartYear !== baseTermStartYear;

    const withBase: LeaderProfile = {
      ...leader,
      coordinatorBaseYear: baseYear,
      coordinatorBaseTermStartYear: baseTermStartYear,
    };

    if (yearsElapsed === 0) {
      if (seededBaseChanged) {
        changed = true;
        return withBase;
      }
      return leader;
    }

    const currentNumeric =
      parseYearNumber(leader.title) ??
      parseYearNumber(leader.yearOfStudy);

    if (currentNumeric === computedYear || (computedYear > 4 && leader.yearOfStudy.toLowerCase().includes('alumni'))) {
      if (seededBaseChanged) {
        changed = true;
        return withBase;
      }
      return leader;
    }

    changed = true;
    return syncCoordinatorRoleToYear(withBase, computedYear);
  });

  return {leaders: nextLeaders, changed};
}

/**
 * Returns only the leaders belonging to the active/current academic year hierarchy,
 * sorted by rank order.
 */
export function getCurrentTermLeaders(
  leaders: LeaderProfile[],
  currentLeadershipTerm: string
): LeaderProfile[] {
  const key = normalizeTermKey(currentLeadershipTerm);
  const current = leaders
    .filter((l) => normalizeTermKey(l.term || currentLeadershipTerm) === key)
    .sort((a, b) => a.rankOrder - b.rankOrder);
  if (current.length > 0) return current;
  return [...leaders].sort((a, b) => a.rankOrder - b.rankOrder);
}

function findCurrentByRoleKeywords(
  currentLeaders: LeaderProfile[],
  keywords: string[],
  excludeIds: Set<string> = new Set()
): LeaderProfile[] {
  return currentLeaders.filter((l) => {
    if (excludeIds.has(l.id)) return false;
    const role = `${l.title} ${l.portfolio}`.toLowerCase();
    return keywords.some((kw) => role.includes(kw));
  });
}

function pushUnique(target: LeaderProfile[], items: LeaderProfile[], maxCount: number) {
  for (const item of items) {
    if (target.length >= maxCount) return;
    if (!target.some((t) => t.id === item.id)) {
      target.push(item);
    }
  }
}

/**
 * Resolves the concerned current-year executive leaders for any announcement,
 * live feed post, or campus program.
 */
export function resolveConcernedLeaders(options: {
  explicitIds?: string[];
  category?: string;
  text?: string;
  leaders: LeaderProfile[];
  currentLeadershipTerm: string;
  maxCount?: number;
}): LeaderProfile[] {
  const {
    explicitIds,
    category = '',
    text = '',
    leaders,
    currentLeadershipTerm,
    maxCount = 4,
  } = options;

  const currentLeaders = getCurrentTermLeaders(leaders, currentLeadershipTerm);
  if (currentLeaders.length === 0) return [];

  const resolved: LeaderProfile[] = [];

  // 1. Honor explicit selections first (matching current term by id or same office/role)
  if (explicitIds && explicitIds.length > 0) {
    for (const id of explicitIds) {
      const exact = currentLeaders.find((l) => l.id === id);
      if (exact) {
        pushUnique(resolved, [exact], maxCount);
        continue;
      }
      // If an older term leader ID was referenced, map by matching office title in current term
      const older = leaders.find((l) => l.id === id);
      if (older) {
        const sameRole = currentLeaders.find(
          (l) => l.title.trim().toLowerCase() === older.title.trim().toLowerCase()
        );
        if (sameRole) pushUnique(resolved, [sameRole], maxCount);
      }
    }
    if (resolved.length > 0) return resolved;
  }

  // 2. Smart auto-match from category and text keywords against the current hierarchy
  const haystack = `${category} ${text}`.toLowerCase();

  // Sisters-specific programs
  if (/\bsisters?\b|\bshekhat\b|\bamirah\b|\bhijab\b|\bladies\b|\bfemale\b/.test(haystack)) {
    pushUnique(
      resolved,
      findCurrentByRoleKeywords(currentLeaders, ['shekhat']),
      maxCount
    );
  }

  // Spiritual / Mosque / Jumu'ah / Darasa
  if (
    /jumu'?ah|khutbah|salah|prayer|masjid|mosque|imam|imaam|adhan|muazin|darasa|tafsir|fiqh|quran|dawa|halaqah|halqah/.test(
      haystack
    )
  ) {
    pushUnique(
      resolved,
      currentLeaders.filter((l) => {
        const r = `${l.title} ${l.portfolio}`.toLowerCase();
        return r === 'imam imam' || /\bimam\b|\bass imam\b|\bdawa secretary\b|\bmuazin\b/.test(r);
      }),
      maxCount
    );
  }

  // Donations / Finance / Charity / Projects
  if (
    /donat|sadaqah|zakat|momo|airtel|treasur|finance|fund|charity|contribution|project|solar|maintenance|budget/.test(
      haystack
    )
  ) {
    pushUnique(
      resolved,
      findCurrentByRoleKeywords(currentLeaders, ['treasurer', 'projects manager', 'chairperson']),
      maxCount
    );
  }

  // Specific year cohorts
  if (/\byear\s*(1|one)\b|fresher/.test(haystack)) {
    pushUnique(
      resolved,
      currentLeaders.filter(
        (l) => isYearCoordinator(l) && (parseYearNumber(l.title) === 1 || parseYearNumber(l.yearOfStudy) === 1)
      ),
      maxCount
    );
  }
  if (/\byear\s*(2|two)\b/.test(haystack)) {
    pushUnique(
      resolved,
      currentLeaders.filter(
        (l) => isYearCoordinator(l) && (parseYearNumber(l.title) === 2 || parseYearNumber(l.yearOfStudy) === 2)
      ),
      maxCount
    );
  }
  if (/\byear\s*(3|three)\b/.test(haystack)) {
    pushUnique(
      resolved,
      currentLeaders.filter(
        (l) => isYearCoordinator(l) && (parseYearNumber(l.title) === 3 || parseYearNumber(l.yearOfStudy) === 3)
      ),
      maxCount
    );
  }

  // Academic / Mentorship / Revision
  if (/academic|mentorship|revision|exam|calculus|chemistry|semester|study/.test(haystack)) {
    pushUnique(
      resolved,
      [
        ...findCurrentByRoleKeywords(currentLeaders, ['general coordinator']),
        ...currentLeaders.filter((l) => isYearCoordinator(l)),
      ],
      maxCount
    );
  }

  // Welfare / Custodian / Assets / Property
  if (/custodian|equipment|asset|property|sound|carpet|welfare|hostel|outreach/.test(haystack)) {
    pushUnique(
      resolved,
      findCurrentByRoleKeywords(currentLeaders, ['custodian', 'general coordinator', 'projects manager', 'treasurer']),
      maxCount
    );
  }

  // Official Governance / Shura / Assembly
  if (/shura|assembly|executive|consultation|secretary|minutes|registration|official|notice/.test(haystack)) {
    pushUnique(
      resolved,
      findCurrentByRoleKeywords(currentLeaders, ['chairperson', 'secretary', 'general coordinator']),
      maxCount
    );
  }

  // Safe default: Chairperson & Secretary from the current year hierarchy
  if (resolved.length === 0) {
    pushUnique(
      resolved,
      findCurrentByRoleKeywords(currentLeaders, ['chairperson', 'secretary']),
      maxCount
    );
  }
  if (resolved.length === 0) {
    pushUnique(resolved, currentLeaders.slice(0, 2), maxCount);
  }

  return resolved;
}

export function resolveAnnouncementLeaders(
  announcement: Announcement,
  leaders: LeaderProfile[],
  currentLeadershipTerm: string
): LeaderProfile[] {
  return resolveConcernedLeaders({
    explicitIds: announcement.concernedLeaderIds,
    category: announcement.category,
    text: `${announcement.title} ${announcement.body}`,
    leaders,
    currentLeadershipTerm,
    maxCount: 5,
  });
}

export function resolveLiveFeedLeaders(
  item: LiveFeedItem,
  leaders: LeaderProfile[],
  currentLeadershipTerm: string
): LeaderProfile[] {
  return resolveConcernedLeaders({
    explicitIds: item.concernedLeaderIds,
    category: item.category,
    text: `${item.title} ${item.message} ${item.eventVenue ?? ''}`,
    leaders,
    currentLeadershipTerm,
    maxCount: 4,
  });
}

export function resolveEventLeaders(
  event: BumsaEvent,
  leaders: LeaderProfile[],
  currentLeadershipTerm: string
): LeaderProfile[] {
  return resolveConcernedLeaders({
    explicitIds: event.concernedLeaderIds,
    category: event.category,
    text: `${event.title} ${event.description} ${event.speaker}`,
    leaders,
    currentLeadershipTerm,
    maxCount: 4,
  });
}
