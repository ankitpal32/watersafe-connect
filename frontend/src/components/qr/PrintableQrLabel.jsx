import { Printer } from 'lucide-react';
import { useState } from 'react';
import { translations } from '../../data/translations';
import { PrimaryButton } from '../ui/PrimaryButton';

export function PrintableQrLabel({ qrRecord, source, svgMarkup }) {
  const [labelLang, setLabelLang] = useState('bilingual');
  const [layoutMode, setLayoutMode] = useState('single');

  if (!qrRecord || !svgMarkup) return null;

  let domainText = qrRecord.canonicalUrl;
  try {
    const parsed = new URL(qrRecord.canonicalUrl);
    domainText = `${parsed.host}${parsed.pathname}`;
  } catch {
    // keep canonicalUrl string
  }

  const renderLabelCard = (keySuffix = '') => (
    <div
      key={keySuffix}
      className="break-inside-avoid rounded-lg border-2 border-[#702900] bg-white p-5 text-center shadow-xs"
    >
      <div className="border-b border-[#F7E5D2] pb-2.5">
        <p className="text-sm font-bold tracking-tight text-[#702900]">
          WaterSafe Connect
        </p>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#702900]">
          {labelLang !== 'bn' && translations.en.qrPublic.labelScanHeading}
          {labelLang === 'bilingual' && ' • '}
          {labelLang !== 'en' && translations.bn.qrPublic.labelScanHeading}
        </p>
      </div>

      {/* High-Contrast QR Code with generous quiet zone */}
      <div
        className="mx-auto my-4 inline-block rounded border border-[#F7E5D2] bg-white p-3"
        style={{ width: layoutMode === 'a4' ? '150px' : '210px' }}
        dangerouslySetInnerHTML={{ __html: svgMarkup }}
      />

      <div className="space-y-1">
        <p className="font-mono text-sm font-bold text-[#702900]">
          {qrRecord.sourceId}
        </p>
        {source?.sourceName && (
          <p className="text-xs font-medium text-[#702900]">
            {source.sourceName} ({source.district})
          </p>
        )}
        <p className="break-all font-mono text-[10px] text-[#702900]/80">
          {domainText}
        </p>
      </div>

      <div className="mt-3 border-t border-[#F7E5D2] pt-2.5 text-[10px] leading-snug text-[#702900]/80 space-y-1">
        {labelLang !== 'bn' && <p>{translations.en.qrPublic.labelDisclaimer}</p>}
        {labelLang !== 'en' && <p>{translations.bn.qrPublic.labelDisclaimer}</p>}
        <p className="font-mono text-[9px]">
          Ref: {qrRecord.qrId} • v{qrRecord.generationVersion} • Prototype Label
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#F7E5D2] bg-[#F7E5D2]/50 p-3 print:hidden">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="font-semibold text-[#702900]">
            Language:{' '}
            <select
              value={labelLang}
              onChange={(e) => setLabelLang(e.target.value)}
              className="ml-1 rounded border border-[#F7E5D2] bg-white px-2 py-1"
            >
              <option value="en">English</option>
              <option value="bn">বাংলা (Bengali)</option>
              <option value="bilingual">Bilingual (EN + বাংলা)</option>
            </select>
          </label>
          <label className="font-semibold text-[#702900]">
            Layout:{' '}
            <select
              value={layoutMode}
              onChange={(e) => setLayoutMode(e.target.value)}
              className="ml-1 rounded border border-[#F7E5D2] bg-white px-2 py-1"
            >
              <option value="single">Individual Label</option>
              <option value="a4">A4 Sheet (4-up)</option>
            </select>
          </label>
        </div>

        <PrimaryButton onClick={() => window.print()} className="px-3.5 py-1.5 text-xs">
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          Print Label
        </PrimaryButton>
      </div>

      <div
        className={
          layoutMode === 'a4'
            ? 'grid gap-4 sm:grid-cols-2'
            : 'mx-auto max-w-sm'
        }
      >
        {layoutMode === 'a4'
          ? [1, 2, 3, 4].map((n) => renderLabelCard(`a4-${n}`))
          : renderLabelCard('single')}
      </div>
    </div>
  );
}
