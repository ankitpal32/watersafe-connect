import { MapExplorer } from '../components/map/MapExplorer';
import { Container } from '../components/ui/Container';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

export function MapPage() {
  const { t } = useLanguage();

  useDocumentTitle(t.nav.map);

  return (
    <div className="py-8 sm:py-10">
      <Container className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#702900] sm:text-3xl">
            {t.map.pageTitle}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#702900]/80 sm:text-base">
            {t.map.pageSubtitle}
          </p>
        </div>

        <MapExplorer />
      </Container>
    </div>
  );
}
