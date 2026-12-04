import { Loader2 } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';

export function MapLoadingState({ heightClass = 'h-[420px]' }) {
  const { t } = useLanguage();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex w-full flex-col items-center justify-center rounded-[12px] border border-[#F7E5D2] bg-[#F7E5D2]/40 p-6 text-center ${heightClass}`}
    >
      <Loader2 className="h-7 w-7 animate-spin text-[#D95A00]" aria-hidden="true" />
      <p className="mt-3 text-sm font-semibold text-[#702900]">
        {t.map.loadingMap}
      </p>
    </div>
  );
}
