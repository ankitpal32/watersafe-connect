import {
  BookOpen,
  Building2,
  CalendarClock,
  CheckCircle2,
  Droplets,
  FileSearch,
  FileText,
  FlaskConical,
  History,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { lazy, Suspense } from 'react';
import { useNavigate } from 'react-router';
import { Disclaimer } from '../components/common/Disclaimer';
import { SourceSearchForm } from '../components/common/SourceSearchForm';
import { MapLoadingState } from '../components/map/MapLoadingState';
import { Container } from '../components/ui/Container';
import { FeatureCard } from '../components/ui/FeatureCard';
import { InfoCard } from '../components/ui/InfoCard';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { Reveal } from '../components/ui/Reveal';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { SectionHeading } from '../components/ui/SectionHeading';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

const LazyWaterMap = lazy(() =>
  import('../components/map/WaterMap').then((mod) => ({ default: mod.WaterMap }))
);

export function HomePage() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  useDocumentTitle('Home');

  const handleSearch = ({ q, district, location }) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (district) params.set('district', district);
    if (location) params.set('location', location);
    const searchStr = params.toString();
    navigate(searchStr ? `/sources?${searchStr}` : '/sources');
  };

  const featureIcons = [Droplets, History, BookOpen, FlaskConical];
  const transparencyIcons = [
    FileText,
    ShieldCheck,
    CalendarClock,
    CheckCircle2,
    History,
    Info,
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-[#F7E5D2] bg-white py-10 sm:py-14 lg:py-18">
        <Container>
          <div className="max-w-3xl">
            <span
              className="ws-hero-enter inline-flex items-center gap-2 rounded-[10px] border border-[#F7E5D2] bg-[#F7E5D2]/60 px-3 py-1.5 text-xs font-bold text-[#702900]"
              style={{ '--ws-delay': '0ms' }}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#F5A000]" aria-hidden="true" />
              {t.hero.badge}
            </span>

            <h1
              className="ws-hero-enter heading-hero mt-4 font-bold tracking-tight text-[#702900]"
              style={{ '--ws-delay': '60ms' }}
            >
              {t.hero.title}
            </h1>

            <p
              className="ws-hero-enter mt-4 text-base leading-relaxed text-[#702900]/85 sm:text-lg"
              style={{ '--ws-delay': '120ms' }}
            >
              {t.hero.description}
            </p>

            <div
              className="ws-hero-enter mt-7 flex flex-wrap gap-3"
              style={{ '--ws-delay': '180ms' }}
            >
              <PrimaryButton to="/sources">{t.hero.primaryBtn}</PrimaryButton>
              <SecondaryButton to="/learn">{t.hero.secondaryBtn}</SecondaryButton>
            </div>
          </div>

          {/* Prominent Source Search Interface */}
          <div className="mt-10">
            <h2 className="mb-3 text-sm font-bold text-[#702900]">
              {t.search.heading}
            </h2>
            <SourceSearchForm onSubmit={handleSearch} />
          </div>

          <div className="mt-6">
            <Disclaimer
              title={t.home.noticeTitle}
              text={t.home.noticeText}
              variant="warning"
            />
          </div>
        </Container>
      </section>

      {/* Section 1: How WaterSafe Works */}
      <section className="bg-[#F7E5D2]/35 py-12 sm:py-16">
        <Container>
          <SectionHeading
            title={t.home.howItWorksTitle}
            subtitle={t.home.howItWorksSubtitle}
          />
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {t.home.steps.map((step, idx) => (
              <Reveal key={step.number} delay={idx * 80}>
                <div className="ws-card ws-card-interactive h-full p-6">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#F5A000] text-xs font-bold text-[#702900]">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-base font-bold text-[#702900]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#702900]/85">
                    {step.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Section 2: What You Can Explore */}
      <section className="border-t border-[#F7E5D2] bg-white py-12 sm:py-16">
        <Container>
          <SectionHeading
            title={t.home.exploreTitle}
            subtitle={t.home.exploreSubtitle}
          />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.home.features.map((feat, idx) => (
              <Reveal key={feat.title} delay={idx * 75}>
                <FeatureCard
                  icon={featureIcons[idx]}
                  title={feat.title}
                  description={feat.description}
                  linkLabel={feat.linkLabel}
                  to={feat.to}
                />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Homepage Map Preview (Nadia Pilot Viewport) */}
      <section className="border-t border-[#F7E5D2] bg-[#F7E5D2]/35 py-12 sm:py-16">
        <Container>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-5">
              <SectionHeading
                title={t.mapPreview.title}
                subtitle={t.mapPreview.description}
              />
              <div className="flex flex-wrap gap-3 pt-2">
                <PrimaryButton to="/sources">{t.hero.primaryBtn}</PrimaryButton>
                <SecondaryButton to="/map">{t.mapPreview.openMapBtn}</SecondaryButton>
              </div>
            </div>
            <Reveal className="lg:col-span-7" delay={80}>
              <Suspense fallback={<MapLoadingState heightClass="h-[320px]" />}>
                <LazyWaterMap
                  heightClass="h-[320px]"
                  interactive={false}
                  layers={{
                    publicSources: { available: false, visible: false, count: 0 },
                    monitoringStations: { available: false, visible: false, count: 0 },
                    laboratories: { available: false, visible: false, count: 0 },
                    boundaries: { available: false, visible: false, count: 0 },
                  }}
                />
              </Suspense>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Section 3: Our Data Sources */}
      <section className="border-t border-[#F7E5D2] bg-white py-12 sm:py-16">
        <Container>
          <SectionHeading
            title={t.home.dataSourcesTitle}
            subtitle={t.home.dataSourcesSubtitle}
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {t.home.dataSourcesList.map((src, idx) => (
              <Reveal key={src.abbr} delay={idx * 70}>
                <InfoCard
                  icon={Building2}
                  badge={src.abbr}
                  title={src.name}
                  description={src.note}
                  className="h-full"
                />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Section 4: Data Transparency */}
      <section className="border-t border-[#F7E5D2] bg-[#F7E5D2]/35 py-12 sm:py-16">
        <Container>
          <SectionHeading
            title={t.home.transparencyTitle}
            subtitle={t.home.transparencySubtitle}
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {t.home.transparencyItems.map((item, idx) => (
              <Reveal key={item.title} delay={idx * 70}>
                <InfoCard
                  icon={transparencyIcons[idx] || FileSearch}
                  title={item.title}
                  description={item.description}
                  className="h-full"
                />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Section 5: Call to Action */}
      <section className="border-t border-[#F7E5D2] bg-[#702900] py-12 text-white sm:py-14">
        <Container>
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="heading-section font-bold tracking-tight text-white">
                  {t.home.ctaTitle}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#F7E5D2] sm:text-base">
                  {t.home.ctaDescription}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <PrimaryButton
                  to="/sources"
                  className="bg-[#D95A00] text-white hover:bg-[#F5A000] hover:text-[#702900]"
                >
                  {t.home.ctaPrimary}
                </PrimaryButton>
                <SecondaryButton
                  to="/learn"
                  className="border-[#F7E5D2] bg-white text-[#702900] hover:bg-[#F7E5D2]"
                >
                  {t.home.ctaSecondary}
                </SecondaryButton>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
