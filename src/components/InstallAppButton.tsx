import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/**
 * Compact install-app helper for Android/Desktop Chromium & iOS guidance.
 * Shows only when installable or via explicit trigger event `bharat:trigger_install`.
 */
export function useInstallAppPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.matchMedia?.('(display-mode: fullscreen)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (isStandalone) setInstalled(true);

    const onBefore = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener('beforeinstallprompt', onBefore);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBefore);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferred) return 'unavailable';
    await deferred.prompt();
    const res = await deferred.userChoice;
    if (res.outcome === 'accepted') {
      setInstalled(true);
      setDeferred(null);
    }
    return res.outcome;
  };

  return { canInstall: Boolean(deferred) && !installed, installed, install };
}

export function InstallAppBadge() {
  const { canInstall, install } = useInstallAppPrompt();
  if (!canInstall) return null;
  return (
    <button
      type="button"
      onClick={() => void install()}
      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-[#0d1c18]/90 px-2.5 py-1 text-[11px] font-bold text-emerald-200 shadow-lg hover:bg-emerald-500/25"
    >
      <Download className="h-3.5 w-3.5" />
      <span>Install App</span>
    </button>
  );
}
