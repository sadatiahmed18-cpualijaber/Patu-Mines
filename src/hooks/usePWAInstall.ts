import {useEffect, useState} from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome: 'accepted' | 'dismissed'; platform: string}>;
}

declare global {
  interface Window {
    __bumsaDeferredPrompt?: BeforeInstallPromptEvent | null;
  }
}

const INSTALLED_STORAGE_KEY = 'bumsa_pwa_installed_v1';
const INSTALLED_EVENT = 'bumsa-pwa-installed-changed';

function readPersistedInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.localStorage.getItem(INSTALLED_STORAGE_KEY) === '1') return true;
  } catch {
    // Ignore storage errors
  }
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as {standalone?: boolean}).standalone === true
  );
}

function persistInstalledFlag(): void {
  try {
    window.localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(INSTALLED_EVENT));
  }
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() =>
    typeof window !== 'undefined' ? (window.__bumsaDeferredPrompt ?? null) : null
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(() => readPersistedInstalled());
  const [isIOS, setIsIOS] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as {standalone?: boolean}).standalone === true;
    if (isStandalone) {
      persistInstalledFlag();
      setIsInstalled(true);
    } else if (readPersistedInstalled()) {
      setIsInstalled(true);
    }

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    try {
      setIsInIframe(window.self !== window.top);
    } catch {
      setIsInIframe(true);
    }

    if (window.__bumsaDeferredPrompt) {
      setDeferredPrompt(window.__bumsaDeferredPrompt);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      if (readPersistedInstalled()) {
        setIsInstalled(true);
        window.__bumsaDeferredPrompt = null;
        setDeferredPrompt(null);
        return;
      }
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__bumsaDeferredPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
    };

    const handleInstallReady = () => {
      if (readPersistedInstalled()) {
        setIsInstalled(true);
        return;
      }
      if (window.__bumsaDeferredPrompt) {
        setDeferredPrompt(window.__bumsaDeferredPrompt);
      }
    };

    const handleAppInstalled = () => {
      persistInstalledFlag();
      setIsInstalled(true);
      window.__bumsaDeferredPrompt = null;
      setDeferredPrompt(null);
    };

    const handleInstalledSync = () => {
      if (readPersistedInstalled()) {
        setIsInstalled(true);
        window.__bumsaDeferredPrompt = null;
        setDeferredPrompt(null);
      }
    };

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === INSTALLED_STORAGE_KEY && e.newValue === '1') {
        handleInstalledSync();
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('bumsa-install-ready', handleInstallReady);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener(INSTALLED_EVENT, handleInstalledSync);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('bumsa-install-ready', handleInstallReady);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener(INSTALLED_EVENT, handleInstalledSync);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const install = async () => {
    const activePrompt = deferredPrompt ?? window.__bumsaDeferredPrompt ?? null;
    if (!activePrompt) return false;
    await activePrompt.prompt();
    const {outcome} = await activePrompt.userChoice;
    if (outcome === 'accepted') {
      persistInstalledFlag();
      setIsInstalled(true);
      window.__bumsaDeferredPrompt = null;
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !isInstalled && Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    isInIframe,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return isOnline;
}
