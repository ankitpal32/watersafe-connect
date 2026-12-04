import { ArrowLeft, ExternalLink, FlaskConical, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { EmptyState } from '../components/common/EmptyState';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { waterSafeApi } from '../services/waterSafeApi';
import { formatRecordDate } from '../utils/map/mapFormatting';

export function LaboratoryDetailPage() {
  const { laboratoryId } = useParams();
  const [lab, setLab] = useState(null);
  const [loading, setLoading] = useState(true);

  useDocumentTitle(`Laboratory (${laboratoryId})`);

  useEffect(() => {
    let active = true;
    waterSafeApi
      .getLaboratory(laboratoryId)
      .then((res) => {
        if (active) setLab(res.data || null);
      })
      .catch(() => {
        if (active) setLab(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [laboratoryId]);

  return (
    <div className="py-10 sm:py-12">
      <Container className="space-y-6">
        <Link to="/laboratories" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#702900] hover:text-[#702900]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Laboratory Directory
        </Link>

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-[#F7E5D2] bg-white p-10 text-sm text-[#702900]/80">
            <Loader2 className="h-5 w-5 animate-spin text-[#702900]" aria-hidden="true" />
            Loading laboratory record…
          </div>
        ) : !lab ? (
          <EmptyState
            icon={FlaskConical}
            title="Verified laboratory not found"
            description="No verified laboratory record matches this identifier."
            action={<PrimaryButton to="/laboratories">Back to Directory</PrimaryButton>}
          />
        ) : (
          <div className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-4">
            <div>
              <span className="font-mono text-xs font-bold text-[#702900]">{lab.laboratoryId}</span>
              <h1 className="mt-1 text-2xl font-bold text-[#702900]">{lab.name}</h1>
              <p className="mt-1 text-sm text-[#702900]/80">{lab.address || `${lab.district}, ${lab.state || 'West Bengal'}`}</p>
            </div>

            <div className="grid gap-4 border-t border-[#F7E5D2] pt-4 text-xs sm:grid-cols-2">
              <div>
                <h2 className="font-semibold uppercase text-[#702900]/80">Accreditation &amp; Recognition</h2>
                <p className="mt-1 font-medium text-[#702900]">
                  {lab.accreditation?.recognitionType || 'unknown'} ({lab.accreditationBody || 'Not specified'})
                </p>
                {lab.accreditationNumber && <p className="font-mono text-[#702900]/80">Cert: {lab.accreditationNumber}</p>}
                {lab.accreditation?.validUntil && (
                  <p className="text-[#702900]/80">Valid until: {formatRecordDate(lab.accreditation.validUntil)}</p>
                )}
              </div>
              <div>
                <h2 className="font-semibold uppercase text-[#702900]/80">External Verification Reference</h2>
                <a
                  href="https://nabl-india.org/lab-accreditation/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 font-semibold text-[#702900] hover:underline"
                >
                  NABL Laboratory Directory <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
