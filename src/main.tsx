import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if ('serviceWorker' in navigator) {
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

createRoot(document.getElementById('root')!).render(<App />);
