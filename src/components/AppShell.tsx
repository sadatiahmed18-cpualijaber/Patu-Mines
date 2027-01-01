import React, {useState} from 'react';
import {
  BookMarked,
  BookOpen,
  CalendarDays,
  Compass,
  HandCoins,
  HeartHandshake,
  LayoutDashboard,
  Lock,
  Megaphone,
  Menu,
  Moon,
  Scale,
  ScrollText,
  ShieldCheck,
  ShoppingBag,
  Sun,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {BUMSA_LOGO_IMAGE} from '../data/seedData';
import {NavSection, StudentAccount} from '../types/bumsa';
import {
  AppUpdateControl,
  OfflineIndicator,
  PWAInstallButton,
  ShareAppButton,
} from './PWAInstallControls';

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  currentUser: StudentAccount | null;
  isAdminAuthenticated: boolean;
  unreadAdminNotifs?: number;
  logoUrl?: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onForceSync?: () => Promise<{ok: boolean; updated: boolean; message: string}>;
  children: React.ReactNode;
}

const SECTION_LABELS: Record<NavSection, string> = {
  overview: 'Campus Hub',
  about: 'About BUMSA & Constitution',
  quran: 'Holy Quran & Reciters',
  nawawi: "Arba'un al-Nawawi (50 Hadiths)",
  umdat: 'Umdat al-Ahkam',
  bulugh: 'Bulugh al-Maram',
  qibla: 'Qibla Direction',
  calendar: 'Islamic Calendar & Events',
  community: 'Live Feed, Notices & WhatsApp',
  leadership: 'Leadership Hierarchy',
  members: 'Member Registration',
  donations: 'Donations & Sadaqah',
  account: 'Student Account',
  sisters: 'Sisters Affairs',
  projects: 'Projects Office',
  admin: 'Executive Admin Console',
};

interface NavGroup {
  label: string;
  items: {id: NavSection; label: string; icon: React.ComponentType<{className?: string}>}[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Campus Portal',
    items: [
      {id: 'overview', label: 'Campus Hub', icon: LayoutDashboard},
      {id: 'about', label: 'About & Constitution', icon: BookMarked},
      {id: 'community', label: 'Live Feed & WhatsApp', icon: Megaphone},
      {id: 'calendar', label: 'Islamic Calendar & Events', icon: CalendarDays},
      {id: 'sisters', label: 'Sisters Affairs', icon: HeartHandshake},
    ],
  },
  {
    label: 'Spiritual Resources',
    items: [
      {id: 'quran', label: 'Holy Quran Audio', icon: BookOpen},
      {id: 'nawawi', label: "Arba'un al-Nawawi", icon: ScrollText},
      {id: 'umdat', label: 'Umdat al-Ahkam', icon: Scale},
      {id: 'bulugh', label: 'Bulugh al-Maram', icon: BookMarked},
      {id: 'qibla', label: 'Qibla Compass', icon: Compass},
    ],
  },
  {
    label: 'Membership & Giving',
    items: [
      {id: 'members', label: 'Member Registration', icon: Users},
      {id: 'donations', label: 'Donations & Sadaqah', icon: HandCoins},
      {id: 'projects', label: 'Projects Office', icon: ShoppingBag},
      {id: 'leadership', label: 'Leadership Hierarchy', icon: UserCheck},
    ],
  },
  {
    label: 'Accounts & Governance',
    items: [
      {id: 'account', label: 'Student Account', icon: UserCheck},
      {id: 'admin', label: 'Admin Dashboard', icon: ShieldCheck},
    ],
  },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  onNavigate,
  currentUser,
  isAdminAuthenticated,
  unreadAdminNotifs = 0,
  logoUrl,
  darkMode,
  onToggleDarkMode,
  onForceSync,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const logoTapCountRef = React.useRef(0);
  const logoTapTimerRef = React.useRef<number | null>(null);

  const handleLogoClick = () => {
    handleNav('overview');
    logoTapCountRef.current += 1;
    if (logoTapTimerRef.current) {
      window.clearTimeout(logoTapTimerRef.current);
    }
    if (logoTapCountRef.current >= 5) {
      logoTapCountRef.current = 0;
      onNavigate('admin');
      return;
    }
    logoTapTimerRef.current = window.setTimeout(() => {
      logoTapCountRef.current = 0;
    }, 2200);
  };

  const handleNav = (section: NavSection) => {
    onNavigate(section);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#FAF8F4] text-[#18181B] dark:bg-[#0D1310] dark:text-[#F3F4F1]">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-[#121916] border-r border-stone-200 dark:border-zinc-800 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-stone-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={handleLogoClick}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] rounded min-w-0"
          >
            <img
              src={logoUrl || BUMSA_LOGO_IMAGE}
              alt="BUMSA Emblem"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover shrink-0 bg-[#FAF7F2] border border-stone-200 dark:border-zinc-700"
            />
            <span className="font-display text-base font-semibold tracking-tight text-[#14532D] dark:text-emerald-400 whitespace-nowrap truncate">
              BUMSA Nagongera
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-2 rounded-md text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-white"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Primary Navigation">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter(
              (item) => item.id !== 'admin' || isAdminAuthenticated
            );
            if (visibleItems.length === 0) return null;
            return (
            <div key={group.label}>
              <p className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-stone-400 dark:text-zinc-500 uppercase">
                {group.label === 'Accounts & Governance' && !isAdminAuthenticated
                  ? 'My Account'
                  : group.label}
              </p>
              <div className="space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                        active
                          ? 'bg-[#14532D] text-white dark:bg-emerald-800 dark:text-white'
                          : 'text-stone-700 hover:bg-stone-100 hover:text-stone-950 dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate flex-1">{item.label}</span>
                      {item.id === 'admin' && isAdminAuthenticated && unreadAdminNotifs > 0 && (
                        <span className="font-mono-tabular text-[11px] font-semibold px-1.5 py-0.5 rounded bg-amber-500 text-stone-950 shrink-0">
                          {unreadAdminNotifs}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-stone-200 dark:border-zinc-800 space-y-2.5">
          <PWAInstallButton compact />
          <AppUpdateControl compact variant="sidebar" onForceSync={onForceSync} />
          <ShareAppButton compact />
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-700 text-xs font-medium text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
          >
            <span className="flex items-center gap-2">
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {darkMode ? 'Light Appearance' : 'Dark Appearance'}
            </span>
          </button>
          {!isAdminAuthenticated && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-[#14532D]/40 bg-emerald-50/70 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/70 text-xs font-semibold text-[#14532D] dark:text-emerald-300 transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Admin Dashboard Login</span>
            </button>
          )}
          <div className="px-1 pt-0.5">
            <p className="text-[11px] leading-relaxed text-stone-500 dark:text-zinc-400">
              Busitema University · Est. 2007
              {isAdminAuthenticated ? ' · Admin Active' : ''}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean 3-Zone Top Header */}
        <header className="h-16 px-3 sm:px-8 bg-white dark:bg-[#121916] border-b border-stone-200 dark:border-zinc-800 flex items-center justify-between gap-2 sm:gap-6 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden shrink-0 w-10 h-10 inline-flex items-center justify-center rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-800 hover:bg-stone-100 dark:text-zinc-200 dark:hover:bg-zinc-800 transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-stone-500 dark:text-zinc-400 truncate min-w-0">
              <span className="text-stone-900 dark:text-zinc-100 font-semibold sm:text-stone-500 sm:dark:text-zinc-400 sm:font-medium">
                BUMSA Nagongera
              </span>
              <span className="hidden sm:inline">
                {' '}
                <span aria-hidden="true">/</span>{' '}
                <span className="text-stone-900 dark:text-zinc-100 font-semibold">
                  {SECTION_LABELS[activeSection]}
                </span>
              </span>
            </span>
          </div>

          <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-stone-600 dark:text-zinc-300">
            <button
              type="button"
              onClick={() => handleNav('about')}
              className="hover:text-[#14532D] dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0"
            >
              About &amp; Constitution
            </button>
            <button
              type="button"
              onClick={() => handleNav('quran')}
              className="hover:text-[#14532D] dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0"
            >
              Holy Quran
            </button>
            <button
              type="button"
              onClick={() => handleNav('leadership')}
              className="hover:text-[#14532D] dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0"
            >
              Leadership
            </button>
            <button
              type="button"
              onClick={() => handleNav('donations')}
              className="hover:text-[#14532D] dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0"
            >
              Donations
            </button>
          </nav>

          <div className="shrink-0 flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => handleNav('account')}
              className="px-2.5 sm:px-3 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 sm:gap-2"
            >
              {currentUser?.photoDataUrl && (
                <img
                  src={currentUser.photoDataUrl}
                  alt={currentUser.fullName}
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full object-cover border border-white/40"
                />
              )}
              <span className="sm:hidden">
                {currentUser ? currentUser.fullName.split(' ')[0] : 'Student'}
              </span>
              <span className="hidden sm:inline">
                {currentUser ? `${currentUser.fullName.split(' ')[0]} Account` : 'Student Sign In'}
              </span>
            </button>
            {isAdminAuthenticated ? (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className="px-2.5 sm:px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border border-[#14532D] bg-emerald-50 text-[#14532D] dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="sm:hidden">Admin</span>
                <span className="hidden sm:inline">Admin Active</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                aria-label="Grand Admin Login"
                title="Grand Admin Login"
                className="px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border border-[#14532D]/60 bg-emerald-50 text-[#14532D] hover:bg-[#14532D] hover:text-white dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-700 dark:hover:text-white"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="sm:hidden">Admin</span>
                <span className="hidden sm:inline">Grand Admin</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-8">
          {children}
        </main>

        <footer className="w-full max-w-[1280px] mx-auto px-4 sm:px-8 pb-8 pt-4 border-t border-stone-200/80 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-zinc-400">
          <p>
            BUMSA Nagongera Campus · Busitema University · Official line:{' '}
            <span className="font-mono-tabular font-medium">+256752637862</span>
          </p>
          {!isAdminAuthenticated && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="self-start sm:self-auto inline-flex items-center gap-1 text-stone-500 hover:text-[#14532D] dark:text-zinc-400 dark:hover:text-emerald-400 font-medium transition-colors"
            >
              <Lock className="w-3 h-3" />
              <span>Admin Sign In</span>
            </button>
          )}
        </footer>
      </div>

      <OfflineIndicator />
    </div>
  );
};
