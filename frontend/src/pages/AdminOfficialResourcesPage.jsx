import { ArrowLeft, ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { Container } from '../components/ui/Container';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { waterSafeApi } from '../services/waterSafeApi';
import { formatRecordDate } from '../utils/map/mapFormatting';

export function AdminOfficialResourcesPage() {
  const { user, authLoading } = useAuth();
  const [items, setItems] = useState([]);

  useDocumentTitle('Official Resources Directory');

  useEffect(() => {
    if (user) {
      waterSafeApi
        .adminListOfficialResources()
        .then((res) => setItems(res.data || []))
        .catch(() => setItems([]));
    }
  }, [user]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="py-8 sm:py-10">
      <Container className="space-y-6">
        <div>
          <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#702900]">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Admin Dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-[#702900]">Verified Official Resources</h1>
        </div>

        <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-3">
          {items.length === 0 ? (
            <p className="text-xs text-[#702900]/80">No official resources found.</p>
          ) : (
            items.map((r) => (
              <div key={r.resourceId} className="rounded border border-[#F7E5D2] p-4 text-xs space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#702900]">{r.resourceName}</span>
                  <span className="rounded bg-[#F7E5D2] px-2 py-0.5 font-semibold text-[#702900] border border-[#F5A000]">
                    {r.verificationStatus}
                  </span>
                </div>
                <p className="text-[#702900]/80">{r.organisation} • Checked: {formatRecordDate(r.lastCheckedAt)}</p>
                <p className="text-[#702900]">{r.purpose}</p>
                <a
                  href={r.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#702900] hover:underline pt-1"
                >
                  {r.officialUrl} <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            ))
          )}
        </div>
      </Container>
    </div>
  );
}
