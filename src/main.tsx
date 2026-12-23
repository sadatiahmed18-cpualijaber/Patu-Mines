import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if ('serviceWorker' in navigator) {
  if (import.meta.env.DEV) {
    // Prevent stale dev service workers from caching mismatched Vite dep hashes (which can split React copies)
    navigator.serviceWorker
      .getRegistrations()
      .then(async (registrations) => {
        const hadRegs = registrations.length > 0;
        await Promise.all(registrations.map((reg) => reg.unregister().catch(() => false)));
        if (typeof caches !== 'undefined') {
          const keys = await caches.keys();
          await Promise.all(
            keys
              .filter(
                (key) =>
                  key.startsWith('bumsa-app-assets-') ||
                  key.startsWith('workbox-precache-')
              )
              .map((key) => caches.delete(key).catch(() => false))
          );
        }
        if (hadRegs && !sessionStorage.getItem('bumsa_dev_sw_cleaned')) {
          sessionStorage.setItem('bumsa_dev_sw_cleaned', '1');
          window.location.reload();
        }
      })
      .catch(() => {});
  } else {
    let hasReloadedForUpdate = false;
    const hadExistingController = Boolean(navigator.serviceWorker.controller);

    const isAutoUpdateOn = () => {
      try {
        return localStorage.getItem('bumsa_auto_update_v1') !== '0';
      } catch {
        return true;
      }
    };

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadExistingController || hasReloadedForUpdate || !isAutoUpdateOn()) return;
      hasReloadedForUpdate = true;
      window.location.reload();
    });

    registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;
        const checkForUpdates = () => {
          if (typeof navigator !== 'undefined' && navigator.onLine && isAutoUpdateOn()) {
            registration.update().catch(() => {});
          }
        };
        checkForUpdates();
        window.addEventListener('online', checkForUpdates);
        window.addEventListener('bumsa-auto-update-changed', checkForUpdates);
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            checkForUpdates();
          }
        });
      },
    });
  }
}

createRoot(document.getElementById('root')!).render(<App />);
