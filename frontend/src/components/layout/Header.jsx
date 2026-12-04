import { Menu, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { Logo } from '../common/Logo';
import { ScrollProgressBar } from '../common/ScrollProgressBar';
import { Container } from '../ui/Container';
import { PrimaryButton } from '../ui/PrimaryButton';

export function Header() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/sources', label: t.nav.sources },
    { to: '/map', label: t.nav.map },
    { to: '/learn', label: t.nav.learn },
    { to: '/laboratories', label: t.nav.laboratories },
    { to: '/about', label: t.nav.about },
  ];

  const desktopLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors whitespace-nowrap px-1.5 py-2 border-b-2 ${
      isActive
        ? 'border-[#D95A00] text-[#702900] font-bold'
        : 'border-transparent text-[#702900]/80 hover:text-[#702900] hover:border-[#F5A000]'
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `block min-h-[44px] rounded-[10px] px-3.5 py-2.5 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-[#F7E5D2] text-[#702900] font-bold border border-[#D95A00]/40'
        : 'text-[#702900] hover:bg-[#F7E5D2]/60'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#F7E5D2] bg-white">
      <Container>
        <div className="flex min-h-[68px] items-center justify-between gap-3 py-2">
          <Logo />

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-5 xl:gap-6 lg:flex">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={desktopLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <LanguageSwitcher />
            <NavLink
              to={user ? '/admin' : '/login'}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[#F7E5D2] bg-white px-3 py-1.5 text-xs font-bold text-[#702900] hover:bg-[#F7E5D2] transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#D95A00]" aria-hidden="true" />
              {user ? 'Admin' : 'Sign In'}
            </NavLink>
            <PrimaryButton to="/sources" className="px-4 py-2 text-sm">
              {t.nav.exploreCta}
            </PrimaryButton>
          </div>

          {/* Mobile & Tablet Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#F7E5D2] bg-white text-[#702900] hover:bg-[#F7E5D2] cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </Container>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="ws-mobile-drawer max-h-[calc(100vh-72px)] overflow-y-auto border-t border-[#F7E5D2] bg-white lg:hidden"
        >
          <Container className="py-4 space-y-2">
            <nav aria-label="Mobile navigation" className="space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={mobileLinkClass}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="space-y-2.5 border-t border-[#F7E5D2] pt-3">
              <NavLink
                to={user ? '/admin' : '/login'}
                onClick={() => setMobileMenuOpen(false)}
                className={mobileLinkClass}
              >
                {user ? 'Admin Dashboard' : 'Staff Sign In'}
              </NavLink>
              <PrimaryButton
                to="/sources"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full"
              >
                {t.nav.exploreCta}
              </PrimaryButton>
            </div>
          </Container>
        </div>
      )}
      <ScrollProgressBar />
    </header>
  );
}
