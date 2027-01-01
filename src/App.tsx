import {useEffect, useRef, useState} from 'react';
import {AboutConstitutionView} from './components/AboutConstitutionView';
import {AdminDashboardView} from './components/AdminDashboardView';
import {AppShell} from './components/AppShell';
import {BumsaSplashScreen} from './components/BumsaSplashScreen';
import {
  AnnouncementsAndRemindersView,
  LeadershipHierarchyView,
} from './components/CommunityViews';
import {DashboardOverview} from './components/DashboardOverview';
import {ProjectsOfficeView} from './components/ProjectsOfficeView';
import {DonationsView} from './components/DonationsView';
import {HolyQuranHub} from './components/HolyQuranHub';
import {IslamicCalendarEventsView} from './components/IslamicCalendarEventsView';
import {MembersView} from './components/MembersView';
import {ClassicalHadithBookView} from './components/ClassicalHadithBookView';
import {NawawiHadithBookView} from './components/NawawiHadithBookView';
import {QiblaCompassView} from './components/QiblaCompassView';
import {SistersAffairsView} from './components/SistersAffairsView';
import {StudentAccountView} from './components/StudentAccountView';
import {
  countCachedScriptSurahs,
  downloadFullQuranScriptOffline,
  fetchAndCacheAudioUrl,
  getSurahAudioUrl,
  QURAN_RECITERS,
} from './data/quranCatalog';
import {
  BUMSA_CONSTITUTION_PDF,
  BUMSA_LOGO_IMAGE,
  HERO_MOSQUE_IMAGE,
  QURAN_BANNER_IMAGE,
} from './data/seedData';
import {useBumsaStore} from './store/useBumsaStore';
import {NavSection} from './types/bumsa';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('bumsa_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [showSplash, setShowSplash] = useState(true);

  const store = useBumsaStore();
  const isPrimaryAdmin = Boolean(
    store.isAdminAuthenticated && store.adminSession?.isPrimaryAdmin
  );
  const unreadAdminNotifs = isPrimaryAdmin
    ? store.db.adminNotifications.filter((n) => !n.read).length
    : 0;

  useEffect(() => {
    const checkPrivateAdminTrigger = () => {
      const hash = window.location.hash.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      if (hash === '#admin' || params.get('admin') === '1') {
        setActiveSection('admin');
      }
    };
    checkPrivateAdminTrigger();
    window.addEventListener('hashchange', checkPrivateAdminTrigger);

    const handleAdminShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setActiveSection('admin');
      }
    };
    window.addEventListener('keydown', handleAdminShortcut);

    return () => {
      window.removeEventListener('hashchange', checkPrivateAdminTrigger);
      window.removeEventListener('keydown', handleAdminShortcut);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('bumsa_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [darkMode]);

  // Dynamically sync custom BUMSA logo to browser favicon when uploaded
  useEffect(() => {
    const customLogo = store.db.branding?.logoDataUrl;
    const iconLinks = document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]');
    iconLinks.forEach((link) => {
      link.href = customLogo || '/bumsa-icon-192.png';
    });
    const shortcutLink = document.querySelector<HTMLLinkElement>('link[rel="shortcut icon"]');
    if (shortcutLink) {
      shortcutLink.href = customLogo || '/bumsa-favicon.ico';
    }
    const appleLink = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    if (appleLink) {
      appleLink.href = customLogo || '/bumsa-apple-touch-icon.png';
    }
  }, [store.db.branding?.logoDataUrl]);

  // Automatic background offline pre-sync after download/open so core assets & full Quran work offline
  const offlinePrewarmAttemptedRef = useRef(false);
  useEffect(() => {
    const runOfflinePrewarm = async () => {
      if (offlinePrewarmAttemptedRef.current) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      offlinePrewarmAttemptedRef.current = true;

      try {
        if (navigator.storage?.persist) {
          await navigator.storage.persist();
        }
      } catch {
        // Ignore storage persistence denial
      }

      if (!import.meta.env.DEV && typeof caches !== 'undefined') {
        try {
          const assetCache = await caches.open('bumsa-app-assets-v3');
          const coreAssets = [
            '/',
            '/index.html',
            BUMSA_LOGO_IMAGE,
            HERO_MOSQUE_IMAGE,
            QURAN_BANNER_IMAGE,
            BUMSA_CONSTITUTION_PDF,
            '/assets/leaders/waiswa_iman.jpg',
            '/assets/leaders/lule_ukasha_sufian.jpg',
            '/assets/leaders/namukoma_saum.jpg',
            '/assets/leaders/makiika_abdul_rahman.jpg',
            '/assets/leaders/ahmed_sadati.jpg',
            '/assets/leaders/ahmed_sadati_kanzu.jpg',
            '/assets/leaders/ssembusi_kassim.jpg',
            '/assets/leaders/nambeherwa_sharifah.jpg',
            '/assets/leaders/nantabo_aisha.jpg',
            '/assets/leaders/nakato_jalia.jpg',
            '/assets/leaders/mutesi_anisa_nakisanda.jpg',
            '/assets/leaders/kaketo_ahmed.jpg',
            '/assets/leaders/musamba_asilam.jpg',
            '/assets/leaders/kintu_ashraf.jpg',
            '/assets/leaders/waiswa_musa.jpg',
            '/assets/leaders/masimo_shamina.jpg',
            '/assets/leaders/maseluka_ashraf.jpg',
            '/assets/leaders/buganzi_rukia.jpg',
            '/assets/leaders/muwanika_saharu.jpg',
            '/assets/leaders/balenzi_ramadan.jpg',
            '/assets/leaders/bukalamu_salafa.jpg',
            '/assets/leaders/muhammed_etiawu_joshua.jpg',
            '/assets/leaders/wasswa_ashraf.jpg',
            '/assets/leaders_2024/bogere_sharif.jpg',
            '/assets/leaders_2024/kemba_aisha.jpg',
            '/assets/leaders_2024/wasswa_ashiraf_2024.jpg',
            '/assets/leaders_2024/muduwa_aisha.jpg',
            '/assets/leaders_2024/mungoma_abdul.jpg',
            '/assets/leaders_2024/namuganza_khadija.jpg',
            '/assets/leaders_2024/ahmed_sadat_2024.jpg',
            '/assets/leaders_2024/mulyani_huzaima.jpg',
            '/assets/leaders_2024/kayuuyu_ashiraf.jpg',
            '/assets/leaders_2024/namaganda_lukiya.jpg',
            '/assets/leaders_2024/ssemakula_ashiraf.jpg',
            '/assets/leaders_2024/nabirye_rahmah.jpg',
            '/assets/leaders_2024/mugwabi_musa.jpg',
            '/assets/leaders_2024/tushabe_zaidi.jpg',
            '/assets/leaders_2024/imran_gadaffi.jpg',
            '/assets/leaders_2024/ssebutinde_kareem.jpg',
            '/assets/leaders_2024/ssentumbwe_hamis.jpg',
            '/assets/leaders_2024/wephukulu_edrisa.jpg',
            '/assets/leaders_2024/mafabi_abdallah.jpg',
            '/assets/leaders_2025/ssembusi_kassim.jpg',
            '/assets/leaders_2025/mivule_abdul_shakul.jpg',
            '/assets/leaders_2025/nansamba_husna.jpg',
            '/assets/leaders_2025/makiika_abdul_rahman.jpg',
            '/assets/leaders_2025/waiswa_iman.jpg',
            '/assets/leaders_2025/lubega_abdul_aziz.jpg',
            '/assets/leaders_2025/mugoya_abdul_rahman.jpg',
            '/assets/leaders_2025/ssentumbwe_hamis.jpg',
            '/assets/leaders_2025/nakadama_salama.jpg',
            '/assets/leaders_2025/muduwa_aisha.jpg',
            '/assets/aistudio/IMG-20261221-WA0001_39d8750c.jpg',
            '/manifest.webmanifest',
          ];
          await Promise.all(
            coreAssets.map(async (assetUrl) => {
              const hit = await assetCache.match(assetUrl);
              if (!hit) {
                const res = await fetch(assetUrl);
                if (res.ok) {
                  await assetCache.put(assetUrl, res.clone());
                }
              }
            })
          );
        } catch {
          // Ignore asset cache prewarm failure
        }
      }

      if (countCachedScriptSurahs() < 114) {
        const res = await downloadFullQuranScriptOffline();
        if (res.ok) {
          window.dispatchEvent(new Event('bumsa-offline-sync-updated'));
        }
      }

      const defaultReciterId = QURAN_RECITERS[0]?.id;
      if (defaultReciterId) {
        const starterSurahs = [1, 103, 112, 113, 114];
        await Promise.all(
          starterSurahs.map((s) => fetchAndCacheAudioUrl(getSurahAudioUrl(defaultReciterId, s)))
        );
        window.dispatchEvent(new Event('bumsa-offline-sync-updated'));
      }
    };

    const timer = window.setTimeout(() => {
      void runOfflinePrewarm();
    }, 1500);

    const handleOnline = () => {
      if (countCachedScriptSurahs() < 114) {
        offlinePrewarmAttemptedRef.current = false;
        void runOfflinePrewarm();
      }
    };

    window.addEventListener('online', handleOnline);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  return (
    <>
      {showSplash && (
        <BumsaSplashScreen
          logoUrl={store.db.branding?.logoDataUrl}
          onFinish={() => setShowSplash(false)}
        />
      )}
      <AppShell
      activeSection={activeSection}
      onNavigate={setActiveSection}
      currentUser={store.currentUser}
      isAdminAuthenticated={store.isAdminAuthenticated}
      unreadAdminNotifs={unreadAdminNotifs}
      logoUrl={store.db.branding?.logoDataUrl}
      darkMode={darkMode}
      onToggleDarkMode={() => setDarkMode((d) => !d)}
      onForceSync={store.forceSyncNow}
    >
      {activeSection === 'overview' && (
        <DashboardOverview
          db={store.db}
          isAdminAuthenticated={store.isAdminAuthenticated}
          isPrimaryAdmin={isPrimaryAdmin}
          onNavigate={setActiveSection}
          onForceSync={store.forceSyncNow}
        />
      )}
      {activeSection === 'about' && (
        <AboutConstitutionView
          branding={store.db.branding}
          customPages={store.db.customAboutPages}
        />
      )}
      {activeSection === 'quran' && (
        <HolyQuranHub
          currentUser={store.currentUser}
          bannerUrl={store.db.branding?.quranBannerDataUrl}
          onToggleSaveSurah={store.toggleSavedSurah}
          onMarkSurahRevised={store.markSurahRevised}
          onNavigateSalahTimes={() => {
            setActiveSection('overview');
            window.setTimeout(() => {
              document
                .getElementById('bumsa-prayer-clock')
                ?.scrollIntoView({behavior: 'smooth', block: 'start'});
            }, 140);
          }}
        />
      )}
      {activeSection === 'nawawi' && (
        <NawawiHadithBookView logoSrc={store.db.branding?.logoDataUrl || undefined} />
      )}
      {activeSection === 'umdat' && (
        <ClassicalHadithBookView
          book="umdat"
          logoSrc={store.db.branding?.logoDataUrl || undefined}
        />
      )}
      {activeSection === 'bulugh' && (
        <ClassicalHadithBookView
          book="bulugh"
          logoSrc={store.db.branding?.logoDataUrl || undefined}
        />
      )}
      {activeSection === 'qibla' && <QiblaCompassView />}
      {activeSection === 'calendar' && (
        <IslamicCalendarEventsView
          events={store.db.events}
          leaders={store.db.leaders}
          currentLeadershipTerm={store.db.currentLeadershipTerm}
          currentUser={store.currentUser}
          onToggleRsvp={(eventId) => store.toggleEventRsvp(eventId)}
          onNavigateAccount={() => setActiveSection('account')}
        />
      )}
      {activeSection === 'community' && (
        <AnnouncementsAndRemindersView
          announcements={store.db.announcements}
          reminders={store.db.reminders}
          liveFeed={store.db.liveFeed}
          whatsappGroups={store.db.whatsappGroups}
          leaders={store.db.leaders}
          currentLeadershipTerm={store.db.currentLeadershipTerm}
          currentUser={store.currentUser}
          isAdminAuthenticated={store.isAdminAuthenticated}
          onToggleSaveReminder={store.toggleSavedReminder}
        />
      )}
      {activeSection === 'leadership' && (
        <LeadershipHierarchyView
          leaders={store.db.leaders}
          currentLeadershipTerm={store.db.currentLeadershipTerm}
          isAdminAuthenticated={store.isAdminAuthenticated}
          onNavigateAdmin={() => setActiveSection('admin')}
          onDeleteLeader={store.deleteLeader}
        />
      )}
      {activeSection === 'members' && (
        <MembersView
          memberCount={store.db.members.length}
          isAdminAuthenticated={store.isAdminAuthenticated}
          isPrimaryAdmin={isPrimaryAdmin}
          onNavigateAdmin={() => setActiveSection('admin')}
          onRegisterMember={store.addMember}
        />
      )}
      {activeSection === 'donations' && (
        <DonationsView
          donations={store.db.donations}
          isAdminAuthenticated={store.isAdminAuthenticated}
          onNavigateAdmin={() => setActiveSection('admin')}
          onRecordDonation={store.addDonation}
        />
      )}
      {activeSection === 'account' && (
        <StudentAccountView
          currentUser={store.currentUser}
          logoUrl={store.db.branding?.logoDataUrl}
          events={store.db.events}
          donations={store.db.donations}
          reminders={store.db.reminders}
          emailNotifications={store.db.emailNotifications}
          onSignIn={store.signIn}
          onRegisterAccount={store.registerAccount}
          onUpdateStudentPhoto={store.updateStudentPhoto}
          onUpdateAccountDetails={store.updateOwnAccountDetails}
          onSignOut={store.signOut}
          onNavigate={setActiveSection}
        />
      )}
      {activeSection === 'sisters' && (
        <SistersAffairsView
          leaders={store.db.leaders}
          currentLeadershipTerm={store.db.currentLeadershipTerm}
          currentUser={store.currentUser}
          adminAuth={store.activeAdminAuth}
          isAdminAuthenticated={store.isAdminAuthenticated}
          onNavigate={setActiveSection}
        />
      )}
      {activeSection === 'projects' && (
        <ProjectsOfficeView
          products={store.db.projectProducts || []}
          isAdminAuthenticated={store.isAdminAuthenticated}
          onOpenAdminProjects={() => setActiveSection('admin')}
        />
      )}
      {activeSection === 'admin' && (
        <AdminDashboardView
          db={store.db}
          currentUser={store.currentUser}
          adminSession={store.adminSession}
          adminAuth={store.activeAdminAuth}
          isAdminAuthenticated={store.isAdminAuthenticated}
          onAdminSignIn={store.signInAdmin}
          onUpdatePrimaryAdminCredentials={store.updatePrimaryAdminCredentials}
          onPromoteStudentToAdmin={store.promoteStudentToAdmin}
          onRegenerateDelegatedPasscode={store.regenerateDelegatedAdminPasscode}
          onRevokeDelegatedAdmin={store.revokeDelegatedAdmin}
          onLockAdmin={store.lockAdminConsole}
          onMarkNotifRead={store.markAdminNotificationRead}
          onMarkAllNotifsRead={store.markAllAdminNotificationsRead}
          onUpdateMemberStatus={store.updateMemberStatus}
          onRegisterMember={store.addMember}
          onAdminUpdateMember={store.adminUpdateMemberDetails}
          onAdminUpdateAccount={store.adminUpdateAccountDetails}
          onDeleteMember={store.deleteMember}
          onDeleteStudentAccount={store.deleteStudentAccount}
          onDeleteAllStudentRecords={store.deleteAllStudentRecords}
          onAddEvent={store.addEvent}
          onDeleteEvent={store.deleteEvent}
          onToggleVerifyDonation={store.toggleVerifyDonation}
          onDeleteDonation={store.deleteDonation}
          onAddLiveFeed={store.addLiveFeedItem}
          onUpdateLiveFeed={store.updateLiveFeedItem}
          onUploadLiveFeedVideo={store.uploadLiveFeedVideo}
          onToggleLiveFeed={store.toggleLiveFeedStatus}
          onDeleteLiveFeed={store.deleteLiveFeedItem}
          onUpdateWhatsappGroup={store.updateWhatsappGroup}
          onAddWhatsappGroup={store.addWhatsappGroup}
          onDeleteWhatsappGroup={store.deleteWhatsappGroup}
          onAddAnnouncement={store.addAnnouncement}
          onTogglePinAnnouncement={store.togglePinAnnouncement}
          onDeleteAnnouncement={store.deleteAnnouncement}
          onAddReminder={store.addReminder}
          onDeleteReminder={store.deleteReminder}
          onAddLeader={store.addLeader}
          onUpdateLeader={store.updateLeader}
          onMoveLeaderRank={store.moveLeaderRank}
          onDeleteLeader={store.deleteLeader}
          onDeleteAllLeaders={store.deleteAllLeaders}
          onSetActiveLeadershipTerm={store.setActiveLeadershipTerm}
          onUpdateBranding={store.updateBranding}
          onExportJson={store.exportDatabaseJson}
          onExportMembersCsv={store.exportMembersCsv}
          onExportDonationsCsv={store.exportDonationsCsv}
          onImportJson={store.importDatabaseJson}
          onResetDemo={store.resetDemoDatabase}
          onSyncMembers={store.syncPrivateStateNow}
          cloudSyncState={store.cloudSyncState}
          onConnectCloudSync={store.connectCloudSync}
          onDisconnectCloudSync={store.disconnectCloudSync}
          onPushLocalToCloud={store.pushLocalRecordsToCloud}
          dailyAccessLogs={store.dailyAccessLogs}
          onDeleteAccessLog={store.deleteAccessLog}
          onAddProjectProduct={store.addProjectProduct}
          onToggleProjectProductStock={store.toggleProjectProductStock}
          onDeleteProjectProduct={store.deleteProjectProduct}
          onForceSync={store.forceSyncNow}
          onNavigateHome={() => setActiveSection('overview')}
          onNavigateAccount={() => setActiveSection('account')}
        />
      )}
      </AppShell>
    </>
  );
}
