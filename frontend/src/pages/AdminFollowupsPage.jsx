import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { Container } from '../components/ui/Container';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { waterSafeApi } from '../services/waterSafeApi';
import { formatRecordDate } from '../utils/map/mapFormatting';

export function AdminFollowupsPage() {
  const { user, authLoading } = useAuth();
  const [items, setItems] = useState([]);

  useDocumentTitle('Follow-Up Records');

  useEffect(() => {
    if (user) {
      waterSafeApi
        .adminListFollowUps()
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
          <h1 className="mt-2 text-2xl font-bold text-[#702900]">Documented Follow-Ups</h1>
        </div>

        <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-3">
          {items.length === 0 ? (
            <p className="text-xs text-[#702900]/80">No follow-up records documented yet.</p>
          ) : (
            items.map((f) => (
              <div key={f.followUpId} className="rounded border border-[#F7E5D2] p-3 text-xs">
                <span className="font-mono font-bold text-[#702900]">{f.followUpId}</span> • Source: {f.sourceId} • Status: {f.actionStatus} • Updated: {formatRecordDate(f.lastUpdatedAt)}
                <p className="text-[#702900]/80 mt-0.5">{f.description}</p>
              </div>
            ))
          )}
        </div>
      </Container>
    </div>
  );
}
