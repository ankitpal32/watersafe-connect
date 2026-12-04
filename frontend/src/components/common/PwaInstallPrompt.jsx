import { Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { PrimaryButton } from '../ui/PrimaryButton';

export function PwaInstallPrompt() {
  const { t } = useLanguage();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice?.outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  if (installed) return null;

  return (
    <div className="ws-card space-y-3 p-5">
      <h2 className="text-base font-bold text-[#702900]">{t.offline.installTitle}</h2>
      <p className="text-xs leading-relaxed text-[#702900]/85">
        {t.offline.installDescription}
      </p>
      {deferredPrompt ? (
        <PrimaryButton onClick={handleInstall} className="text-sm">
          <Download className="h-4 w-4" aria-hidden="true" />
          {t.offline.installBtn}
        </PrimaryButton>
      ) : (
        <p className="rounded-[8px] border border-[#F7E5D2] bg-[#F7E5D2]/50 p-3 text-xs text-[#702900]">
          {t.offline.installIosHint}
        </p>
      )}
    </div>
  );
}
