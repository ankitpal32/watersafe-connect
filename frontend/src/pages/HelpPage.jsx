import { HelpCircle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { PwaInstallPrompt } from '../components/common/PwaInstallPrompt';
import { Container } from '../components/ui/Container';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import {
  clearOfflinePublicSources,
  listOfflinePublicSources,
} from '../utils/offline/offlineSourceStore';

export function HelpPage() {
  const { t } = useLanguage();
  const [savedCount, setSavedCount] = useState(() => listOfflinePublicSources().length);
  const [clearedMsg, setClearedMsg] = useState('');

  useDocumentTitle(t.help.helpTitle);

  const handleClearOffline = () => {
    clearOfflinePublicSources();
    setSavedCount(0);
    setClearedMsg(t.offline.offlineCleared);
  };

  return (
    <div className="py-10 sm:py-12">
      <Container className="space-y-8">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-[#D95A00]">
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-[#702900] sm:text-3xl">
              {t.help.helpTitle}
            </h1>
          </div>
          <p className="mt-2 text-sm text-[#702900]/80 sm:text-base">
            {t.help.helpSubtitle}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {t.help.sections.map((sec) => (
            <section
              key={sec.title}
              className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-2"
            >
              <h2 className="text-base font-bold text-[#702900]">{sec.title}</h2>
              <p className="text-xs leading-relaxed text-[#702900] sm:text-sm">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <PwaInstallPrompt />

          <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-[#702900]">
              {t.offline.savedCountLabel}: <span className="font-mono">{savedCount}</span>
            </h2>
            {clearedMsg && (
              <p role="status" className="text-xs font-medium text-[#702900]">
                {clearedMsg}
              </p>
            )}
            <SecondaryButton onClick={handleClearOffline} className="text-xs">
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {t.offline.clearOfflineData}
            </SecondaryButton>
          </div>
        </div>
      </Container>
    </div>
  );
}
