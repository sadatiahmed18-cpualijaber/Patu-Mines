import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ExternalLink,
  HeartHandshake,
  KeyRound,
  Link2,
  Lock,
  MessageCircle,
  MessageSquarePlus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  LeaderProfile,
  NavSection,
  SistersAffairsCategory,
  SistersAffairsLeaderConfig,
  SistersAffairsPost,
  SistersAffairsRole,
  StudentAccount,
} from '../types/bumsa';
import {getCurrentTermLeaders} from '../utils/leadershipHelpers';
import {getSafeWhatsappInviteUrl, formatLinkUpdatedDate} from '../utils/whatsappHelpers';

interface SistersAffairsViewProps {
  leaders: LeaderProfile[];
  currentLeadershipTerm: string;
  currentUser: StudentAccount | null;
  adminAuth: {email: string; passcode: string} | null;
  isAdminAuthenticated: boolean;
  onNavigate: (section: NavSection) => void;
}

interface SistersAccessResponse {
  ok: boolean;
  error?: string;
  role: SistersAffairsRole;
  displayName: string;
  whatsappInviteUrl: string;
  whatsappLinkUpdatedAt?: string;
  posts: SistersAffairsPost[];
  leaderConfig?: SistersAffairsLeaderConfig;
}

interface StoredSistersLeaderAuth {
  email: string;
  passcode: string;
}

const SISTERS_LEADER_SESSION_KEY = 'bumsa_sisters_leader_session_v1';

const CATEGORIES: SistersAffairsCategory[] = [
  'Halaqah & Study',
  'Islamic Reminder',
  'Modesty & Character',
  'Welfare & Support',
  'Discussion',
  'Notice',
];

function loadLeaderAuth(): StoredSistersLeaderAuth | null {
  try {
    const raw = sessionStorage.getItem(SISTERS_LEADER_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSistersLeaderAuth>;
    if (
      typeof parsed?.email === 'string' &&
      parsed.email.includes('@') &&
      typeof parsed?.passcode === 'string' &&
      /^\d{5}$/.test(parsed.passcode)
    ) {
      return {email: parsed.email.trim().toLowerCase(), passcode: parsed.passcode};
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function saveLeaderAuth(auth: StoredSistersLeaderAuth | null): void {
  try {
    if (!auth) {
      sessionStorage.removeItem(SISTERS_LEADER_SESSION_KEY);
    } else {
      sessionStorage.setItem(SISTERS_LEADER_SESSION_KEY, JSON.stringify(auth));
    }
  } catch {
    // Ignore storage errors
  }
}

function roleLabel(role: SistersAffairsRole): string {
  switch (role) {
    case 'grand_admin':
      return 'Grand Admin';
    case 'shekhat':
      return 'Shekhat';
    case 'vice_shekhat':
      return 'Assistant Shekhat';
    case 'sister':
      return 'Registered Sister';
  }
}

export const SistersAffairsView: React.FC<SistersAffairsViewProps> = ({
  leaders,
  currentLeadershipTerm,
  currentUser,
  adminAuth,
  isAdminAuthenticated,
  onNavigate,
}) => {
  const [leaderAuth, setLeaderAuth] = useState<StoredSistersLeaderAuth | null>(() =>
    loadLeaderAuth()
  );
  const [sisterCreds, setSisterCreds] = useState<{email: string; password: string} | null>(() =>
    currentUser?.gender === 'Sister' && currentUser.password
      ? {email: currentUser.email, password: currentUser.password}
      : null
  );

  const [accessData, setAccessData] = useState<SistersAccessResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [gateError, setGateError] = useState('');
  const [loginMode, setLoginMode] = useState<'sister' | 'leader'>('sister');

  const [sisterEmailInput, setSisterEmailInput] = useState(
    currentUser?.gender === 'Sister' ? currentUser.email : ''
  );
  const [sisterPasswordInput, setSisterPasswordInput] = useState('');
  const [leaderEmailInput, setLeaderEmailInput] = useState('');
  const [leaderPasscodeInput, setLeaderPasscodeInput] = useState('');

  // Post composer
  const [postTitle, setPostTitle] = useState('');
  const [postMessage, setPostMessage] = useState('');
  const [postCategory, setPostCategory] = useState<SistersAffairsCategory>('Discussion');
  const [postFeedback, setPostFeedback] = useState('');
  const [submittingPost, setSubmittingPost] = useState(false);

  // Separate Sisters WhatsApp link editor (Grand Admin, Shekhat & Vice only)
  const [waDraft, setWaDraft] = useState('');
  const [waFeedback, setWaFeedback] = useState('');
  const [savingWa, setSavingWa] = useState(false);

  // Grand Admin-only Shekhat & Vice login config
  const [shekhatEmailDraft, setShekhatEmailDraft] = useState('');
  const [shekhatPasscodeDraft, setShekhatPasscodeDraft] = useState('');
  const [viceEmailDraft, setViceEmailDraft] = useState('');
  const [vicePasscodeDraft, setVicePasscodeDraft] = useState('');
  const [leaderCfgFeedback, setLeaderCfgFeedback] = useState('');
  const [savingLeaderCfg, setSavingLeaderCfg] = useState(false);

  // Find current Shekhat & Assistant Shekhat from live leadership hierarchy
  const {shekhatLeader, viceShekhatLeader} = useMemo(() => {
    const activeLeaders = getCurrentTermLeaders(leaders, currentLeadershipTerm);
    const shekhat = activeLeaders.find((l) => {
      const t = `${l.title} ${l.portfolio}`.toLowerCase();
      return t.includes('shekhat') && !t.includes('ass') && !t.includes('vice');
    });
    const vice = activeLeaders.find((l) => {
      const t = `${l.title} ${l.portfolio}`.toLowerCase();
      return t.includes('shekhat') && (t.includes('ass') || t.includes('vice'));
    });
    return {shekhatLeader: shekhat ?? null, viceShekhatLeader: vice ?? null};
  }, [leaders, currentLeadershipTerm]);

  const buildAuthPayload = useCallback(
    (overrides?: {
      sisterAuth?: {email: string; password: string} | null;
      sistersLeaderAuth?: StoredSistersLeaderAuth | null;
    }) => {
      const payload: Record<string, unknown> = {};
      if (isAdminAuthenticated && adminAuth) {
        payload.auth = adminAuth;
      }
      const lAuth =
        overrides?.sistersLeaderAuth !== undefined ? overrides.sistersLeaderAuth : leaderAuth;
      if (lAuth) {
        payload.sistersLeaderAuth = lAuth;
      }
      const sAuth = overrides?.sisterAuth !== undefined ? overrides.sisterAuth : sisterCreds;
      if (sAuth) {
        payload.sisterAuth = sAuth;
      }
      return payload;
    },
    [isAdminAuthenticated, adminAuth, leaderAuth, sisterCreds]
  );

  const fetchAccess = useCallback(
    async (overrides?: {
      sisterAuth?: {email: string; password: string} | null;
      sistersLeaderAuth?: StoredSistersLeaderAuth | null;
      silent?: boolean;
    }): Promise<SistersAccessResponse | null> => {
      const payload = buildAuthPayload(overrides);
      if (Object.keys(payload).length === 0) {
        setAccessData(null);
        return null;
      }
      if (!overrides?.silent) setLoading(true);
      try {
        const res = await fetch('/api/sisters/access', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as SistersAccessResponse;
        if (!res.ok || !data.ok) {
          if (!overrides?.silent) {
            setGateError(
              data.error || 'Not authorized. Sisters Affairs is restricted to registered sisters, the Grand Admin, Shekhat, and Assistant Shekhat.'
            );
          }
          setAccessData(null);
          return null;
        }
        setAccessData(data);
        setWaDraft(data.whatsappInviteUrl || '');
        if (data.leaderConfig) {
          setShekhatEmailDraft(data.leaderConfig.shekhatEmail || '');
          setViceEmailDraft(data.leaderConfig.viceShekhatEmail || '');
        }
        setGateError('');
        return data;
      } catch {
        if (!overrides?.silent) {
          setGateError('Could not reach server. Please check your connection and try again.');
        }
        return null;
      } finally {
        if (!overrides?.silent) setLoading(false);
      }
    },
    [buildAuthPayload]
  );

  // Auto-unlock when Grand Admin, saved Shekhat/Vice session, or signed-in local Sister is present
  useEffect(() => {
    const canAutoTry =
      (isAdminAuthenticated && Boolean(adminAuth)) ||
      Boolean(leaderAuth) ||
      Boolean(currentUser?.gender === 'Sister' && currentUser.password);
    if (!canAutoTry) {
      setAccessData(null);
      return;
    }
    const nextSisterAuth =
      currentUser?.gender === 'Sister' && currentUser.password
        ? {email: currentUser.email, password: currentUser.password}
        : sisterCreds;
    if (nextSisterAuth && !sisterCreds) {
      setSisterCreds(nextSisterAuth);
    }
    void fetchAccess({sisterAuth: nextSisterAuth, silent: true});
  }, [
    isAdminAuthenticated,
    adminAuth?.email,
    adminAuth?.passcode,
    leaderAuth?.email,
    leaderAuth?.passcode,
    currentUser?.id,
    currentUser?.gender,
  ]);

  const handleSisterLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError('');
    const nextCreds = {
      email: sisterEmailInput.trim().toLowerCase(),
      password: sisterPasswordInput,
    };
    const res = await fetchAccess({sisterAuth: nextCreds, sistersLeaderAuth: null});
    if (res) {
      setSisterCreds(nextCreds);
      setSisterPasswordInput('');
    }
  };

  const handleLeaderLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError('');
    const nextAuth: StoredSistersLeaderAuth = {
      email: leaderEmailInput.trim().toLowerCase(),
      passcode: leaderPasscodeInput.trim(),
    };
    if (!/^\d{5}$/.test(nextAuth.passcode)) {
      setGateError('Enter your exact 5-digit Shekhat or Assistant Shekhat passcode.');
      return;
    }
    const res = await fetchAccess({sistersLeaderAuth: nextAuth, sisterAuth: null});
    if (res && (res.role === 'shekhat' || res.role === 'vice_shekhat' || res.role === 'grand_admin')) {
      setLeaderAuth(nextAuth);
      saveLeaderAuth(nextAuth);
      setLeaderPasscodeInput('');
    }
  };

  const handleLock = () => {
    setLeaderAuth(null);
    saveLeaderAuth(null);
    setSisterCreds(null);
    setAccessData(null);
    setGateError('');
  };

  const canManage =
    accessData?.role === 'grand_admin' ||
    accessData?.role === 'shekhat' ||
    accessData?.role === 'vice_shekhat';

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostFeedback('');
    if (!postTitle.trim() || !postMessage.trim()) {
      setPostFeedback('Please enter both a topic title and your message.');
      return;
    }
    setSubmittingPost(true);
    try {
      const res = await fetch('/api/sisters/posts', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          ...buildAuthPayload(),
          title: postTitle.trim(),
          message: postMessage.trim(),
          category: postCategory,
        }),
      });
      const data = (await res.json()) as {ok?: boolean; error?: string; post?: SistersAffairsPost};
      if (!res.ok || !data.ok || !data.post) {
        setPostFeedback(data.error || 'Could not publish post.');
        return;
      }
      setAccessData((prev) =>
        prev ? {...prev, posts: [data.post!, ...prev.posts]} : prev
      );
      setPostTitle('');
      setPostMessage('');
      setPostFeedback('Published to Sisters Affairs.');
    } catch {
      setPostFeedback('Network error — could not publish post.');
    } finally {
      setSubmittingPost(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      const res = await fetch('/api/sisters/posts/delete', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...buildAuthPayload(), postId}),
      });
      const data = (await res.json()) as {ok?: boolean; error?: string};
      if (!res.ok || !data.ok) {
        setPostFeedback(data.error || 'Could not delete post.');
        return;
      }
      setAccessData((prev) =>
        prev ? {...prev, posts: prev.posts.filter((p) => p.id !== postId)} : prev
      );
    } catch {
      setPostFeedback('Network error — could not delete post.');
    }
  };

  const handleSaveWhatsappLink = async (inviteUrlToSave: string) => {
    setWaFeedback('');
    setSavingWa(true);
    try {
      const res = await fetch('/api/sisters/whatsapp', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          ...buildAuthPayload(),
          inviteUrl: inviteUrlToSave.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        whatsappInviteUrl?: string;
        whatsappLinkUpdatedAt?: string;
      };
      if (!res.ok || !data.ok) {
        setWaFeedback(data.error || 'Could not update Sisters WhatsApp link.');
        return;
      }
      setAccessData((prev) =>
        prev
          ? {
              ...prev,
              whatsappInviteUrl: data.whatsappInviteUrl ?? '',
              whatsappLinkUpdatedAt: data.whatsappLinkUpdatedAt,
            }
          : prev
      );
      setWaDraft(data.whatsappInviteUrl ?? '');
      setWaFeedback(
        data.whatsappInviteUrl
          ? 'Sisters WhatsApp group link updated.'
          : 'Expired Sisters WhatsApp link cleared.'
      );
    } catch {
      setWaFeedback('Network error — could not save link.');
    } finally {
      setSavingWa(false);
    }
  };

  const handleSaveLeaderConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeaderCfgFeedback('');
    setSavingLeaderCfg(true);
    try {
      const res = await fetch('/api/sisters/leaders', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          auth: adminAuth,
          shekhatEmail: shekhatEmailDraft.trim(),
          shekhatPasscode: shekhatPasscodeDraft.trim(),
          viceShekhatEmail: viceEmailDraft.trim(),
          viceShekhatPasscode: vicePasscodeDraft.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        leaderConfig?: SistersAffairsLeaderConfig;
      };
      if (!res.ok || !data.ok) {
        setLeaderCfgFeedback(data.error || 'Could not save Shekhat & Vice credentials.');
        return;
      }
      setShekhatPasscodeDraft('');
      setVicePasscodeDraft('');
      setAccessData((prev) => (prev ? {...prev, leaderConfig: data.leaderConfig} : prev));
      setLeaderCfgFeedback('Shekhat and Assistant Shekhat access updated.');
    } catch {
      setLeaderCfgFeedback('Network error — could not save credentials.');
    } finally {
      setSavingLeaderCfg(false);
    }
  };

  // Public leadership strip (safe to show on both gate and inside)
  const LeadershipCards = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {[
        {leader: shekhatLeader, role: 'Shekhat', fallbackName: 'Nambehera Sharifah'},
        {leader: viceShekhatLeader, role: 'Assistant Shekhat', fallbackName: 'Nantabo Aisha'},
      ].map(({leader, role, fallbackName}) => (
        <div
          key={role}
          className="flex items-center gap-3.5 p-4 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800"
        >
          {leader?.photoUrl ? (
            <img
              src={leader.photoUrl}
              alt={leader.fullName}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-xl object-cover border border-stone-200 dark:border-zinc-700 shrink-0"
            />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-[#14532D] dark:text-emerald-300 flex items-center justify-center shrink-0">
              <UserCheck className="w-6 h-6" />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#14532D] dark:text-emerald-400">
              {role}
            </p>
            <p className="font-display text-base font-semibold text-stone-950 dark:text-white truncate">
              {leader?.fullName || fallbackName}
            </p>
            <p className="text-xs text-stone-500 dark:text-zinc-400 truncate">
              Sisters Affairs &amp; Amirah · {currentLeadershipTerm}
            </p>
          </div>
        </div>
      ))}
    </div>
  );

  // RESTRICTED GATE: shown to brothers, unregistered visitors, or signed-out users
  if (!accessData) {
    const isBrotherSignedIn = currentUser?.gender === 'Brother';

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <section className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-7 sm:p-8 space-y-5">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-[#14532D] dark:text-emerald-400 flex items-center justify-center mx-auto">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-stone-950 dark:text-white">
              Sisters Affairs
            </h1>
            <p className="text-sm text-stone-600 dark:text-zinc-300 max-w-lg mx-auto leading-relaxed">
              Private Islamic sisters&apos; space led by the Shekhat and her Assistant. Accessible
              only to registered Muslim sisters, the Grand Admin, the Shekhat, and her Vice.
            </p>
          </div>

          <LeadershipCards />

          {isBrotherSignedIn && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <span className="font-semibold">Not Authorized:</span> Your signed-in account (
                {currentUser?.email}) is registered as a Brother. Sisters Affairs and its WhatsApp
                group are reserved exclusively for Muslim sisters, the Grand Admin, the Shekhat,
                and her Assistant.
              </p>
            </div>
          )}

          {/* Switcher between Sister Sign In and Shekhat / Vice Login */}
          <div className="space-y-4 pt-2 border-t border-stone-200 dark:border-zinc-800">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setLoginMode('sister');
                  setGateError('');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                  loginMode === 'sister'
                    ? 'bg-white dark:bg-zinc-800 text-[#14532D] dark:text-emerald-300 shadow-sm'
                    : 'text-stone-600 dark:text-zinc-400'
                }`}
              >
                Registered Sister
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMode('leader');
                  setGateError('');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                  loginMode === 'leader'
                    ? 'bg-white dark:bg-zinc-800 text-[#14532D] dark:text-emerald-300 shadow-sm'
                    : 'text-stone-600 dark:text-zinc-400'
                }`}
              >
                Shekhat / Vice Login
              </button>
            </div>

            {loginMode === 'sister' ? (
              <form onSubmit={handleSisterLogin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                    Registered Sister Email
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={sisterEmailInput}
                    onChange={(e) => setSisterEmailInput(e.target.value)}
                    placeholder="Enter your registered sister email"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                    Student Account Password
                  </label>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={sisterPasswordInput}
                    onChange={(e) => setSisterPasswordInput(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-950 dark:text-white"
                  />
                </div>
                {gateError && (
                  <p className="p-3 rounded-lg bg-red-50 border border-red-200 dark:bg-red-950/40 dark:border-red-900/60 text-xs font-medium text-red-700 dark:text-red-300">
                    {gateError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {loading ? 'Verifying...' : 'Open Sisters Affairs'}
                </button>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => onNavigate('account')}
                    className="font-semibold text-[#14532D] dark:text-emerald-400 hover:underline"
                  >
                    New sister? Register Student Account
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('admin')}
                    className="font-medium text-stone-500 hover:text-[#14532D] dark:text-zinc-400 dark:hover:text-emerald-400"
                  >
                    Grand Admin Login
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleLeaderLogin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                    Shekhat or Assistant Shekhat Email
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={leaderEmailInput}
                    onChange={(e) => setLeaderEmailInput(e.target.value)}
                    placeholder="Enter authorized leader email"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                    5-Digit Passcode
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={5}
                    required
                    value={leaderPasscodeInput}
                    onChange={(e) =>
                      setLeaderPasscodeInput(e.target.value.replace(/\D/g, '').slice(0, 5))
                    }
                    placeholder="•••••"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-base tracking-[0.35em] font-mono-tabular text-stone-950 dark:text-white"
                  />
                </div>
                {gateError && (
                  <p className="p-3 rounded-lg bg-red-50 border border-red-200 dark:bg-red-950/40 dark:border-red-900/60 text-xs font-medium text-red-700 dark:text-red-300">
                    {gateError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {loading ? 'Verifying...' : 'Unlock Sisters Affairs'}
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    );
  }

  // AUTHORIZED SISTERS AFFAIRS SPACE
  const safeSistersWaUrl = getSafeWhatsappInviteUrl(accessData.whatsappInviteUrl);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="bg-[#14532D] dark:bg-emerald-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-200">
            <ShieldCheck className="w-4 h-4" />
            <span>
              Private Space · Signed in as {accessData.displayName} ({roleLabel(accessData.role)})
            </span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-white">
            BUMSA Sisters Affairs
          </h1>
          <p className="text-sm text-emerald-100/90 leading-relaxed">
            A dedicated and confidential space led by the Shekhat and her Assistant for Muslim
            sisters to discuss halaqahs, modesty, spiritual growth, and campus welfare.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void fetchAccess()}
            className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          {(leaderAuth || sisterCreds) && accessData.role !== 'grand_admin' && (
            <button
              type="button"
              onClick={handleLock}
              className="px-3.5 py-2 rounded-lg bg-white text-[#14532D] hover:bg-emerald-50 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              Lock Space
            </button>
          )}
        </div>
      </section>

      {/* Shekhat & Assistant Shekhat Leadership */}
      <LeadershipCards />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: Discussions & Board */}
        <div className="lg:col-span-8 space-y-6">
          {/* New Post / Discussion Form */}
          <section className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
              Share a Sisters Discussion or Reminder
            </h2>
            <form onSubmit={handleCreatePost} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="Topic title (e.g. Saturday Sisters Halaqah)"
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-950 dark:text-white"
                />
                <select
                  value={postCategory}
                  onChange={(e) => setPostCategory(e.target.value as SistersAffairsCategory)}
                  className="px-3 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-950 dark:text-white"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                required
                rows={3}
                value={postMessage}
                onChange={(e) => setPostMessage(e.target.value)}
                placeholder="Write a message, Islamic question, reminder, or announcement for the sisters..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-950 dark:text-white"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#14532D] dark:text-emerald-400 font-medium">
                  {postFeedback}
                </span>
                <button
                  type="submit"
                  disabled={submittingPost}
                  className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
                >
                  {submittingPost ? 'Posting...' : 'Post to Sisters Affairs'}
                </button>
              </div>
            </form>
          </section>

          {/* Discussion Feed */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
              Sisters Affairs Board ({accessData.posts.length})
            </h2>
            {accessData.posts.length === 0 ? (
              <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 text-sm text-stone-500 dark:text-zinc-400">
                No discussions posted yet. The Shekhat, Assistant Shekhat, or registered sisters can
                start the first topic above.
              </div>
            ) : (
              <div className="space-y-4">
                {accessData.posts.map((post) => (
                  <article
                    key={post.id}
                    className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-[#14532D] dark:text-emerald-400">
                            {post.category}
                          </span>
                          <span className="text-stone-400">·</span>
                          <span className="text-stone-500 dark:text-zinc-400 font-mono-tabular">
                            {post.postedAt}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                          {post.title}
                        </h3>
                      </div>
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => void handleDeletePost(post.id)}
                          aria-label={`Delete ${post.title}`}
                          className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-stone-700 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap">
                      {post.message}
                    </p>
                    {canManage && (
                      <p className="text-xs text-stone-500 dark:text-zinc-400 pt-1">
                        Posted by <span className="font-semibold">{post.authorName}</span> (
                        {post.authorRole})
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right column: Private Sisters WhatsApp Group + Grand Admin Controls */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-white dark:bg-[#121916] border border-emerald-200 dark:border-emerald-900/60 rounded-2xl p-6 space-y-4">
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-[#14532D] dark:text-emerald-400" />
                Sisters-Only WhatsApp Group
              </h2>
              <p className="text-xs text-stone-600 dark:text-zinc-300 leading-relaxed">
                Separate WhatsApp group strictly for registered BUMSA sisters to discuss their
                affairs privately. Hidden from brothers and unregistered visitors.
              </p>
            </div>

            {safeSistersWaUrl ? (
              <div className="space-y-2">
                <a
                  href={safeSistersWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  Join Sisters WhatsApp Group
                  <ExternalLink className="w-4 h-4" />
                </a>
                {accessData.whatsappLinkUpdatedAt && (
                  <p className="text-[11px] text-stone-500 dark:text-zinc-400 text-center">
                    Link updated: {formatLinkUpdatedDate(accessData.whatsappLinkUpdatedAt)}
                  </p>
                )}
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 text-xs text-stone-500 dark:text-zinc-400">
                WhatsApp invite link is currently being updated by the Shekhat or Grand Admin.
              </div>
            )}

            {canManage && (
              <div className="pt-4 border-t border-stone-200 dark:border-zinc-800 space-y-2.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-zinc-300">
                  <Link2 className="w-3.5 h-3.5 text-[#14532D] dark:text-emerald-400" />
                  Manage Invite Link ({roleLabel(accessData.role)})
                </label>
                <input
                  type="url"
                  value={waDraft}
                  onChange={(e) => setWaDraft(e.target.value)}
                  placeholder="https://chat.whatsapp.com/..."
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-stone-950 dark:text-white"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={savingWa}
                    onClick={() => void handleSaveWhatsappLink(waDraft)}
                    className="flex-1 py-2 px-3 rounded-lg bg-[#14532D] hover:bg-[#0F4022] disabled:opacity-60 text-white text-xs font-semibold"
                  >
                    {savingWa ? 'Saving...' : 'Save Link'}
                  </button>
                  {accessData.whatsappInviteUrl && (
                    <button
                      type="button"
                      disabled={savingWa}
                      onClick={() => void handleSaveWhatsappLink('')}
                      className="py-2 px-3 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      Clear Expired
                    </button>
                  )}
                </div>
                {waFeedback && (
                  <p className="text-xs font-medium text-[#14532D] dark:text-emerald-400">
                    {waFeedback}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Grand Admin-Only: Manage Shekhat & Vice/Assistant Shekhat Access */}
          {accessData.role === 'grand_admin' && (
            <section className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
                  Shekhat &amp; Vice Access
                </h2>
                <p className="text-xs text-stone-500 dark:text-zinc-400 leading-relaxed">
                  Only visible to you as Grand Admin. Set the email and 5-digit passcode for the
                  Shekhat and her Assistant so they can manage Sisters Affairs and its WhatsApp
                  group link.
                </p>
              </div>
              <form onSubmit={handleSaveLeaderConfig} className="space-y-3">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-stone-700 dark:text-zinc-300">
                    Shekhat Email ({shekhatLeader?.fullName || 'Nambehera Sharifah'})
                  </label>
                  <input
                    type="email"
                    value={shekhatEmailDraft}
                    onChange={(e) => setShekhatEmailDraft(e.target.value)}
                    placeholder="shekhat@gmail.com"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={5}
                    value={shekhatPasscodeDraft}
                    onChange={(e) =>
                      setShekhatPasscodeDraft(e.target.value.replace(/\D/g, '').slice(0, 5))
                    }
                    placeholder={
                      accessData.leaderConfig?.shekhatPasscode
                        ? 'New 5-digit code (blank to keep)'
                        : 'Set 5-digit passcode'
                    }
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono-tabular tracking-widest"
                  />
                </div>

                <div className="space-y-1.5 pt-2 border-t border-stone-200 dark:border-zinc-800">
                  <label className="block text-[11px] font-semibold text-stone-700 dark:text-zinc-300">
                    Assistant Shekhat Email ({viceShekhatLeader?.fullName || 'Nantabo Aisha'})
                  </label>
                  <input
                    type="email"
                    value={viceEmailDraft}
                    onChange={(e) => setViceEmailDraft(e.target.value)}
                    placeholder="assistant.shekhat@gmail.com"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={5}
                    value={vicePasscodeDraft}
                    onChange={(e) =>
                      setVicePasscodeDraft(e.target.value.replace(/\D/g, '').slice(0, 5))
                    }
                    placeholder={
                      accessData.leaderConfig?.viceShekhatPasscode
                        ? 'New 5-digit code (blank to keep)'
                        : 'Set 5-digit passcode'
                    }
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono-tabular tracking-widest"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingLeaderCfg}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] disabled:opacity-60 text-white text-xs font-semibold"
                >
                  {savingLeaderCfg ? 'Saving...' : 'Save Shekhat & Vice Access'}
                </button>
                {leaderCfgFeedback && (
                  <p className="text-xs font-medium text-[#14532D] dark:text-emerald-400">
                    {leaderCfgFeedback}
                  </p>
                )}
              </form>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
