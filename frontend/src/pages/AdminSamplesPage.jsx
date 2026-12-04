import { ArrowLeft, Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { waterSafeApi } from '../services/waterSafeApi';
import { formatRecordDate } from '../utils/map/mapFormatting';

export function AdminSamplesPage() {
  const { user, authLoading } = useAuth();
  const [samples, setSamples] = useState([]);
  const [selectedSample, setSelectedSample] = useState(null);
  const [events, setEvents] = useState([]);
  const [searchId, setSearchId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    sourceId: '',
    collectionDateTime: '',
    samplingOrganisation: '',
    laboratoryId: '',
    requestedParameters: 'ARSENIC, IRON',
  });

  useDocumentTitle('Sample Management');

  const loadSamples = useCallback(async () => {
    try {
      const res = await waterSafeApi.adminListSamples(
        searchId ? { sampleId: searchId } : {}
      );
      setSamples(res.data || []);
    } catch (err) {
      setError(err.message);
    }
  }, [searchId]);

  useEffect(() => {
    if (user) loadSamples();
  }, [user, loadSamples]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await waterSafeApi.adminCreateSample({
        ...form,
        requestedParameters: form.requestedParameters
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setMessage(`Registered sample ${res.data.sampleId}`);
      setForm({
        sourceId: '',
        collectionDateTime: '',
        samplingOrganisation: '',
        laboratoryId: '',
        requestedParameters: 'ARSENIC, IRON',
      });
      await loadSamples();
    } catch (err) {
      setError(err.message);
    }
  };

  const openSampleDetail = async (sampleId) => {
    try {
      const res = await waterSafeApi.adminGetSample(sampleId);
      setSelectedSample(res.data);
      setEvents(res.events || []);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="py-8 sm:py-10">
      <Container className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#702900]">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Admin Dashboard
            </Link>
            <h1 className="mt-2 text-2xl font-bold text-[#702900]">Sample Registration &amp; Traceability</h1>
          </div>
        </div>

        {error && <div role="alert" className="rounded bg-[#F7E5D2] border border-[#D95A00] p-3 text-xs text-[#702900]">{error}</div>}
        {message && <div role="status" className="rounded bg-[#F7E5D2] border border-[#F5A000] p-3 text-xs text-[#702900]">{message}</div>}

        <form onSubmit={handleRegister} className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-semibold text-[#702900]">Register New Water Sample</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              required
              placeholder="Verified WaterSource ID"
              value={form.sourceId}
              onChange={(e) => setForm({ ...form, sourceId: e.target.value })}
              className="rounded border border-[#F7E5D2] px-3 py-2 text-xs"
            />
            <input
              required
              type="date"
              aria-label="Collection date"
              value={form.collectionDateTime}
              onChange={(e) => setForm({ ...form, collectionDateTime: e.target.value })}
              className="rounded border border-[#F7E5D2] px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Sampling Organisation"
              value={form.samplingOrganisation}
              onChange={(e) => setForm({ ...form, samplingOrganisation: e.target.value })}
              className="rounded border border-[#F7E5D2] px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Target Laboratory ID"
              value={form.laboratoryId}
              onChange={(e) => setForm({ ...form, laboratoryId: e.target.value })}
              className="rounded border border-[#F7E5D2] px-3 py-2 text-xs"
            />
            <input
              placeholder="Parameters (comma-separated)"
              value={form.requestedParameters}
              onChange={(e) => setForm({ ...form, requestedParameters: e.target.value })}
              className="rounded border border-[#F7E5D2] px-3 py-2 text-xs sm:col-span-2"
            />
          </div>
          <PrimaryButton type="submit" className="text-xs">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Register Sample
          </PrimaryButton>
        </form>

        <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-[#702900]">Registered Samples ({samples.length})</h2>
            <input
              placeholder="Search Sample ID…"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="rounded border border-[#F7E5D2] px-3 py-1.5 text-xs"
            />
          </div>
          {samples.length === 0 ? (
            <p className="text-xs text-[#702900]/80">No samples registered yet.</p>
          ) : (
            samples.map((s) => (
              <div key={s.sampleId} className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#F7E5D2] p-3 text-xs">
                <div>
                  <span className="font-mono font-bold text-[#702900]">{s.sampleId}</span> • Source: {s.sourceId} • Lab: {s.laboratoryId} • Status: <span className="font-semibold">{s.status}</span>
                </div>
                <SecondaryButton onClick={() => openSampleDetail(s.sampleId)} className="px-2.5 py-1 text-xs">
                  View Traceability
                </SecondaryButton>
              </div>
            ))
          )}
        </div>

        {selectedSample && (
          <div className="rounded-lg border border-[#D95A00]/40 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-[#702900]">
              Traceability Events for <span className="font-mono">{selectedSample.sampleId}</span>
            </h3>
            <ul className="space-y-2 text-xs">
              {events.map((ev) => (
                <li key={ev.eventId} className="rounded bg-[#F7E5D2]/50 p-2.5 border border-[#F7E5D2]">
                  <span className="font-semibold text-[#702900]">{ev.eventType}</span> • {formatRecordDate(ev.eventTimestamp)} • {ev.organisation}
                  {ev.notes && <p className="text-[#702900]/80 mt-0.5">{ev.notes}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </div>
  );
}
