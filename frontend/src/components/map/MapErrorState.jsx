import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { SecondaryButton } from '../ui/SecondaryButton';

export function MapErrorState({ onRetry }) {
  const { t } = useLanguage();

  return (
    <div
      role="alert"
      className="flex flex-wrap items-start justify-between gap-4 rounded-[10px] border border-[#F5A000] bg-[#F7E5D2] px-4 py-3 text-sm text-[#702900]"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D95A00]" aria-hidden="true" />
        <div>
          <p className="font-bold text-[#702900]">{t.map.tileErrorTitle}</p>
          <p className="mt-0.5 text-xs text-[#702900]/85">{t.map.tileErrorDescription}</p>
        </div>
      </div>
      {onRetry && (
        <SecondaryButton onClick={onRetry} className="shrink-0 px-3 py-1.5 text-xs">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          {t.map.retryTiles}
        </SecondaryButton>
      )}
    </div>
  );
}
