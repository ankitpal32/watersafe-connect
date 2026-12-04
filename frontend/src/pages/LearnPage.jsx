import { Beaker } from 'lucide-react';
import { Disclaimer } from '../components/common/Disclaimer';
import { Container } from '../components/ui/Container';
import { WATER_PARAMETERS } from '../data/parameters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

export function LearnPage() {
  const { language, t } = useLanguage();

  useDocumentTitle(t.nav.learn);

  return (
    <div className="py-10 sm:py-12">
      <Container className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#702900] sm:text-3xl">
            {t.learnPage.title}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#702900]/80 sm:text-base">
            {t.learnPage.subtitle}
          </p>
        </div>

        <Disclaimer
          title={t.learnPage.sensoryWarningTitle}
          text={t.learnPage.sensoryWarningText}
          variant="warning"
        />

        <div className="grid gap-6 md:grid-cols-2">
          {WATER_PARAMETERS.map((param) => {
            const permissible =
              typeof param.permissibleLimit === 'string'
                ? param.permissibleLimit
                : param.permissibleLimit[language] || param.permissibleLimit.en;

            return (
              <article
                key={param.code}
                className="flex flex-col justify-between rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-bold text-[#702900]">
                      {param.name[language] || param.name.en}
                    </h2>
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F7E5D2]/50 text-[#D95A00] border border-[#F7E5D2]">
                      <Beaker className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#702900]">
                    {param.summary[language] || param.summary.en}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-md border border-[#F7E5D2] bg-[#F7E5D2]/50 p-3.5 text-xs">
                    <div>
                      <span className="block font-semibold text-[#702900]/80">
                        {t.learnPage.acceptableLabel}
                      </span>
                      <span className="mt-1 block font-mono text-sm font-semibold text-[#702900]">
                        {param.acceptableLimit}
                      </span>
                    </div>
                    <div>
                      <span className="block font-semibold text-[#702900]/80">
                        {t.learnPage.permissibleLabel}
                      </span>
                      <span className="mt-1 block font-mono text-sm font-semibold text-[#702900]">
                        {permissible}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 border-t border-[#F7E5D2] pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#702900]/80">
                    {t.learnPage.healthNoteLabel}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#702900]/80">
                    {param.healthNote[language] || param.healthNote.en}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </div>
  );
}
