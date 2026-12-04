import { Compass } from 'lucide-react';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

export function NotFoundPage() {
  const { t } = useLanguage();

  useDocumentTitle('404 Not Found');

  return (
    <div className="py-16 sm:py-24">
      <Container>
        <div className="mx-auto max-w-lg rounded-lg border border-[#F7E5D2] bg-white p-8 text-center shadow-xs sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#F7E5D2] bg-[#F7E5D2]/50 text-[#702900]">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-4 font-mono text-sm font-bold text-[#702900]">
            {t.notFoundPage.code}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#702900]">
            {t.notFoundPage.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#702900]/80">
            {t.notFoundPage.description}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <PrimaryButton to="/">{t.notFoundPage.backHome}</PrimaryButton>
            <SecondaryButton to="/sources">{t.notFoundPage.exploreSources}</SecondaryButton>
          </div>
        </div>
      </Container>
    </div>
  );
}
