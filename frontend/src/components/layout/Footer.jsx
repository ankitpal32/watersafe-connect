import { Link } from 'react-router';
import { MAP_CONFIG } from '../../config/mapConfig';
import { useLanguage } from '../../hooks/useLanguage';
import { Logo } from '../common/Logo';
import { Container } from '../ui/Container';
import { Reveal } from '../ui/Reveal';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t-4 border-[#F5A000] bg-[#702900] text-white">
      <Container className="py-12">
        <Reveal>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Mission */}
          <div className="lg:col-span-4 space-y-3">
            <div className="inline-block rounded-[10px] bg-white px-3 py-1.5">
              <Logo compact />
            </div>
            <p className="text-sm leading-relaxed text-[#F7E5D2]">{t.brand.tagline}</p>
            <p className="text-xs leading-relaxed text-[#F7E5D2]/85">
              {t.footer.referencesNote}
            </p>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F5A000]">
              {t.footer.navigationHeading}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#F7E5D2]">
              <li>
                <Link to="/" className="hover:text-white hover:underline transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link to="/sources" className="hover:text-white hover:underline transition-colors">
                  {t.nav.sources}
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-white hover:underline transition-colors">
                  {t.nav.map}
                </Link>
              </li>
              <li>
                <Link to="/learn" className="hover:text-white hover:underline transition-colors">
                  {t.nav.learn}
                </Link>
              </li>
              <li>
                <Link to="/laboratories" className="hover:text-white hover:underline transition-colors">
                  {t.nav.laboratories}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white hover:underline transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link to="/report-issue" className="hover:text-white hover:underline transition-colors">
                  Report Observation
                </Link>
              </li>
              <li>
                <Link to="/request-testing" className="hover:text-white hover:underline transition-colors">
                  Request Water Testing
                </Link>
              </li>
              <li>
                <Link to="/track-request" className="hover:text-white hover:underline transition-colors">
                  Track Submission
                </Link>
              </li>
              <li>
                <Link to="/community-guidelines" className="hover:text-white hover:underline transition-colors">
                  Community Guidelines
                </Link>
              </li>
              <li>
                <Link to="/help" className="hover:text-white hover:underline transition-colors">
                  Help &amp; Offline Settings
                </Link>
              </li>
            </ul>
          </div>

          {/* Data Reliability & Scientific Disclaimer */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F5A000]">
              {t.footer.reliabilityHeading}
            </h3>
            <p className="text-sm leading-relaxed text-[#F7E5D2]">
              {t.footer.reliabilityText}
            </p>
            <div className="pt-1">
              <p className="text-xs font-bold text-white">
                {t.footer.referencesHeading}:
              </p>
              <p className="mt-1 text-xs text-[#F7E5D2]/90">
                BIS IS 10500:2012 • WHO Guidelines • CGWB • WB PHED • Jal Jeevan Mission • National Water Data Portal • © OpenStreetMap contributors
              </p>
              <a
                href={MAP_CONFIG.reportMapIssueUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-xs font-bold text-[#F5A000] hover:text-white hover:underline"
              >
                {t.footer.reportMapIssue} ↗
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#F7E5D2]/25 pt-6 text-xs text-[#F7E5D2]/90 sm:flex-row sm:items-center sm:justify-between">
          <p>{t.footer.copyright}</p>
          <p>West Bengal, India • EN / বাংলা</p>
        </div>
        </Reveal>
      </Container>
    </footer>
  );
}
