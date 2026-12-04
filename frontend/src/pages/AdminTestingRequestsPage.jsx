import { ArrowLeft } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { Container } from '../components/ui/Container';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { waterSafeApi } from '../services/waterSafeApi';

export function AdminTestingRequestsPage() {
  const { user, authLoading } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useDocumentTitle('Testing Enquiries Management');

  const loadRequests = useCallback(async () => {
    try {
      const res = await waterSafeApi.adminListTestingRequests();
      setItems(res.data || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    if (user) loadRequests();
  }, [user, loadRequests]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const markPathwayShared = async (requestId) => {
    setError('');
    try {
      await waterSafeApi.adminUpdateTestingRequest(requestId, {
        requestStatus: 'official_testing_pathway_shared',
        publicSummary: 'Shared official JJM WQMIS testing pathway and laboratory directory details.',
      });
      setMessage(`Updated ${requestId}`);
      await loadRequests();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="py-8 sm:py-10">
      <Container className="space-y-6">
        <div>
          <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#702900]">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Admin Dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-[#702900]">Water-Testing Enquiries</h1>
        </div>

        {error && <div role="alert" className="rounded bg-[#F7E5D2] border border-[#D95A00] p-3 text-xs text-[#702900]">{error}</div>}
        {message && <div role="status" className="rounded bg-[#F7E5D2] border border-[#F5A000] p-3 text-xs text-[#702900]">{message}</div>}

        <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-3">
          {items.length === 0 ? (
            <p className="text-xs text-[#702900]/80">No testing enquiries submitted yet.</p>
          ) : (
            items.map((r) => (
              <div key={r.requestId} className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#F7E5D2] p-3 text-xs">
                <div>
                  <span className="font-mono font-bold text-[#702900]">{r.requestId}</span> • {r.district} • Status: {r.requestStatus}
                  <p className="text-[#702900]/80 mt-0.5">{r.informationRequested}</p>
                </div>
                {r.requestStatus === 'submitted' && (
                  <SecondaryButton onClick={() => markPathwayShared(r.requestId)} className="px-2.5 py-1 text-xs">
                    Mark Pathway Shared
                  </SecondaryButton>
                )}
              </div>
            ))
          )}
        </div>
      </Container>
    </div>
  );
}
