import { ShieldAlert, ShieldCheck, Target, Users } from 'lucide-react';
import { Disclaimer } from '../components/common/Disclaimer';
import { Container } from '../components/ui/Container';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

export function AboutPage() {
  const { t } = useLanguage();

  useDocumentTitle(t.nav.about);

  return (
    <div className="py-10 sm:py-12">
      <Container className="space-y-8">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-bold tracking-tight text-[#702900] sm:text-3xl">
            {t.aboutPage.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#702900]/80 sm:text-base">
            {t.aboutPage.subtitle}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5 text-[#702900]">
              <Target className="h-5 w-5 text-[#D95A00]" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-[#702900]">
                {t.aboutPage.missionTitle}
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#702900]">
              {t.aboutPage.missionText}
            </p>
          </section>

          <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5 text-[#702900]">
              <ShieldCheck className="h-5 w-5 text-[#D95A00]" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-[#702900]">
                {t.aboutPage.commitmentTitle}
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#702900]">
              {t.aboutPage.commitmentText}
            </p>
          </section>

          <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5 text-[#702900]">
              <ShieldAlert className="h-5 w-5 text-[#702900]" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-[#702900]">
                {t.aboutPage.limitationsTitle}
              </h2>
            </div>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#702900]">
              {t.aboutPage.limitationsList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5 text-[#702900]">
              <Users className="h-5 w-5 text-[#D95A00]" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-[#702900]">
                {t.aboutPage.usersTitle}
              </h2>
            </div>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#702900]">
              {t.aboutPage.usersList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>

        <Disclaimer
          title={t.home.noticeTitle}
          text={t.home.noticeText}
          variant="info"
        />
      </Container>
    </div>
  );
}
