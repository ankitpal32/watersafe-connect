import { RefreshCw, WifiOff } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useLanguage } from '../../hooks/useLanguage';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { listOfflinePublicSources } from '../../utils/offline/offlineSourceStore';
import { Container } from '../ui/Container';

export function ConnectionStatusBanner() {
  const isOnline = useOnlineStatus();
  const { t } = useLanguage();
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  const savedCount = listOfflinePublicSources().length;

  if (isOnline && !needRefresh) {
    return null;
  }

  return (
    <div className="border-b border-[#F5A000] bg-[#F7E5D2] text-xs text-[#702900]">
      <Container className="flex flex-wrap items-center justify-between gap-2 py-2.5">
        {!isOnline && (
          <div role="status" aria-live="polite" className="flex items-center gap-2 font-semibold">
            <WifiOff className="h-4 w-4 shrink-0 text-[#D95A00]" aria-hidden="true" />
            <span>
              {savedCount > 0
                ? t.offline.offlineWithData
                : t.offline.offlineWithoutData}
            </span>
          </div>
        )}

        {needRefresh && (
          <div role="status" aria-live="polite" className="ml-auto flex items-center gap-3">
            <span className="font-semibold text-[#702900]">{t.offline.updateAvailable}</span>
            <button
              type="button"
              onClick={() => updateServiceWorker(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] bg-[#D95A00] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#702900] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              {t.offline.updateReloadBtn}
            </button>
          </div>
        )}
      </Container>
    </div>
  );
}
