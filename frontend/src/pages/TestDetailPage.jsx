import { ArrowLeft, Download, FileWarning, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Disclaimer } from '../components/common/Disclaimer';
import { EmptyState } from '../components/common/EmptyState';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { waterSafeApi } from '../services/waterSafeApi';
import { formatRecordDate } from '../utils/map/mapFormatting';

export function TestDetailPage() {
  const { testId } = useParams();
  const [test, setTest] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useDocumentTitle(`Test Record (${testId})`);

  useEffect(() => {
    let active = true;
    Promise.all([
      waterSafeApi.getTest(testId),
      waterSafeApi.getTestReport(testId).catch(() => ({ data: null })),
    ])
      .then(([tRes, rRes]) => {
        if (active) {
          setTest(tRes.data || null);
          setReport(rRes.data || null);
        }
      })
      .catch(() => {
        if (active) setTest(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [testId]);

  return (
    <div className="py-10 sm:py-12">
      <Container className="space-y-6">
        <Link to="/sources" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D95A00] hover:text-[#702900]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Explore Sources
        </Link>

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-[#F7E5D2] bg-white p-10 text-sm text-[#702900]/80">
            <Loader2 className="h-5 w-5 animate-spin text-[#D95A00]" aria-hidden="true" />
            Loading test record…
          </div>
        ) : !test ? (
          <EmptyState
            icon={FileWarning}
            title="Verified test record not found"
            description="No verified laboratory test record matches this identifier."
            action={<PrimaryButton to="/sources">Browse Sources</PrimaryButton>}
          />
        ) : (
          <div className="space-y-6">
            <div className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-xl font-bold text-[#702900]">
                  Test Record: <span className="font-mono text-[#D95A00]">{test.testId}</span>
                </h1>
                {report && (
                  <a
                    href={waterSafeApi.getReportDownloadUrl(report.reportId)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#D95A00] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#702900]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download Verified PDF Report
                  </a>
                )}
              </div>
              <div className="grid gap-3 text-xs sm:grid-cols-4">
                <div><span className="font-semibold text-[#702900]/80">Source ID:</span> <span className="font-mono">{test.sourceId}</span></div>
                <div><span className="font-semibold text-[#702900]/80">Sampled:</span> {formatRecordDate(test.collectionDate)}</div>
                <div><span className="font-semibold text-[#702900]/80">Laboratory:</span> {test.laboratoryId}</div>
                <div><span className="font-semibold text-[#702900]/80">Status:</span> {test.verificationStatus}</div>
              </div>
            </div>

            <div className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-3">
              <h2 className="text-base font-bold text-[#702900]">Parameter-Wise Results</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#F7E5D2] text-[#702900]/80">
                    <tr>
                      <th className="py-2 pr-4">Parameter</th>
                      <th className="py-2 pr-4">Measured Value</th>
                      <th className="py-2 pr-4">Unit</th>
                      <th className="py-2 pr-4">Standard Reference</th>
                      <th className="py-2">Comparison</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F7E5D2]">
                    {test.measurements.map((m) => (
                      <tr key={m.parameter}>
                        <td className="py-2.5 pr-4 font-semibold text-[#702900]">{m.parameter}</td>
                        <td className="py-2.5 pr-4 font-mono">{m.originalValue}</td>
                        <td className="py-2.5 pr-4">{m.originalUnit}</td>
                        <td className="py-2.5 pr-4 text-[#702900]/80">{m.referenceStandard || 'BIS IS 10500:2012'}</td>
                        <td className="py-2.5 font-medium">{m.interpretationStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <Disclaimer
          title="Sample-Specific Record"
          text="Water quality was assessed in the submitted sample on the recorded collection date. This record does not establish current water quality."
          variant="warning"
        />
      </Container>
    </div>
  );
}
