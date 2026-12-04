import { ShieldCheck } from 'lucide-react';
import { Container } from '../components/ui/Container';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

export function CommunityGuidelinesPage() {
  const { t } = useLanguage();
  useDocumentTitle('Community Guidelines & Privacy');

  return (
    <div className="py-10 sm:py-12">
      <Container className="space-y-6">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-bold text-[#702900] sm:text-3xl">
            {t.community.guidelinesTitle}
          </h1>
          <p className="mt-2 text-sm text-[#702900]/80">
            How community observations, moderation, privacy, and official testing pathways work on WaterSafe Connect.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-2">
            <h2 className="text-base font-bold text-[#702900]">What Can Be Reported</h2>
            <ul className="list-disc pl-5 text-xs leading-relaxed text-[#702900] space-y-1.5">
              <li>Non-functional public handpumps, damaged platforms, or inaccessible public water points.</li>
              <li>Incorrect or outdated WaterSafe source metadata or report links.</li>
              <li>Sensory observations (unusual colour, odour, or taste) flagged for laboratory investigation.</li>
            </ul>
          </section>

          <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-2">
            <h2 className="text-base font-bold text-[#702900]">What Observations Cannot Establish</h2>
            <ul className="list-disc pl-5 text-xs leading-relaxed text-[#702900] space-y-1.5">
              <li>Community observations are never laboratory results and cannot detect Arsenic, Fluoride, or bacteria.</li>
              <li>A WaterSafe submission is not an official government grievance or PHED/JJM complaint.</li>
              <li>An external referral is not an official government acknowledgement.</li>
            </ul>
          </section>

          <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-2 md:col-span-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#D95A00]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#702900]">Privacy &amp; Data Minimisation</h2>
            </div>
            <p className="text-xs leading-relaxed text-[#702900]">
              WaterSafe Connect does not collect Aadhaar numbers, dates of birth, medical history, automatic browser GPS, or public photographs in community reports. Contact email is optional and never displayed publicly.
            </p>
          </section>
        </div>
      </Container>
    </div>
  );
}
