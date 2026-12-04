import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const DEMO_ADMIN_EMAIL = 'demo-admin@watersafe.local';
const DEMO_ADMIN_PASSWORD = 'DemoAdmin!2026';
const SHOW_DEMO_LOGIN = !import.meta.env.PROD || import.meta.env.VITE_ENABLE_DEMO_LOGIN === 'true';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useDocumentTitle('Staff & Verifier Login');

  const performLogin = async (targetEmail, targetPassword) => {
    setError('');
    setSubmitting(true);
    try {
      await login(targetEmail.trim(), targetPassword);
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  const handleDemoLogin = async () => {
    setEmail(DEMO_ADMIN_EMAIL);
    setPassword(DEMO_ADMIN_PASSWORD);
    await performLogin(DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD);
  };

  return (
    <div className="py-12 sm:py-16">
      <Container>
        <div className="mx-auto max-w-md rounded-[12px] border border-[#F7E5D2] bg-white p-6 shadow-xs sm:p-8">
          <h1 className="text-xl font-bold text-[#702900]">
            Authorized Staff &amp; Verifier Sign In
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#702900]/80">
            Session-based authentication for WaterSafe Connect administrators, verifiers, and laboratory operators.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-[8px] border border-[#D95A00] bg-[#F7E5D2] px-3.5 py-2.5 text-xs font-medium text-[#702900]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-[#702900]">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-[10px] border border-[#F7E5D2] px-3 py-2 text-sm text-[#702900] focus:border-[#D95A00] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-[#702900]">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-[10px] border border-[#F7E5D2] px-3 py-2 text-sm text-[#702900] focus:border-[#D95A00] focus:outline-none"
              />
            </div>

            <PrimaryButton type="submit" disabled={submitting} className="w-full">
              {submitting ? 'Signing in…' : 'Sign In'}
            </PrimaryButton>
          </form>

          {SHOW_DEMO_LOGIN && (
          <div className="mt-6 rounded-[10px] border border-[#F5A000] bg-[#F7E5D2]/60 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#702900]">
              <Sparkles className="h-4 w-4 shrink-0 text-[#D95A00]" aria-hidden="true" />
              <span>Prototype / Local Demo Login</span>
            </div>
            <p className="text-xs leading-relaxed text-[#702900]/85">
              Auto-fill the local demo administrator credentials (<span className="font-mono font-semibold">{DEMO_ADMIN_EMAIL}</span>) and sign in directly to explore the admin &amp; pilot dashboards.
            </p>
            <SecondaryButton
              type="button"
              disabled={submitting}
              onClick={handleDemoLogin}
              className="w-full"
            >
              {submitting ? 'Signing in…' : 'Auto-Fill & Sign In (Demo Admin)'}
            </SecondaryButton>
          </div>
          )}
        </div>
      </Container>
    </div>
  );
}
