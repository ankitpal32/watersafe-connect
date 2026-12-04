import { useLocation } from 'react-router';
import { useLanguage } from '../../hooks/useLanguage';
import { BackToTopButton } from '../common/BackToTopButton';
import { ConnectionStatusBanner } from '../common/ConnectionStatusBanner';
import { ScrollToTop } from '../common/ScrollToTop';
import { Footer } from './Footer';
import { Header } from './Header';

export function Layout({ children }) {
  const { t } = useLanguage();
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#702900]">
      <ScrollToTop />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-[#D95A00] focus:px-4 focus:py-2.5 focus:text-base focus:font-bold focus:text-white focus:shadow-md"
      >
        {t.help.skipToContent}
      </a>
      <Header />
      <ConnectionStatusBanner />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <div key={pathname} className="ws-page-enter">
          {children}
        </div>
      </main>
      <Footer />
      <BackToTopButton />
    </div>
  );
}
