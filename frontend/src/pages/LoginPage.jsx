import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';

const DEMO_USERS = [
  { label: 'Super Admin', email: 'superadmin@rbac.local' },
  { label: 'Admin', email: 'admin@rbac.local' },
  { label: 'Manager', email: 'manager@rbac.local' },
  { label: 'Editor', email: 'editor@rbac.local' },
  { label: 'Viewer', email: 'viewer@rbac.local' },
];
const DEMO_PASSWORD = 'Password123!';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to sign in. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    setError('');
  };

  return (
    <div
      className="relative min-h-screen bg-cover bg-center"
      style={{ backgroundImage: "url('/images/auth-architecture.svg')" }}
    >
      <div className="absolute inset-0 bg-[#1E0B36]/20" aria-hidden="true" />
      <div className="relative z-10 grid min-h-screen lg:grid-cols-2">
      <section
        className="relative hidden min-h-[360px] border-r-4 border-[#9F1239] bg-cover bg-center text-white lg:flex lg:items-center lg:px-12 xl:px-20"
      >
        <div className="absolute inset-0 bg-[#1E0B36]/48" aria-hidden="true" />
        <div className="relative max-w-xl">
          <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-xl bg-[#B91C1C]">
            <Shield className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-200">Secure access control</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight">Identity-first security, built around least privilege.</h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-violet-100">
            Monitor roles, permissions, and denied access events in one policy enforcement console.
          </p>
          <div className="mt-8 space-y-3 text-sm text-white/90">
            <p className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-[#B91C1C]" /> Grant only the access each role requires</p>
            <p className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-[#B91C1C]" /> Apply policy changes immediately</p>
            <p className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-[#B91C1C]" /> Keep a traceable record of denied actions</p>
          </div>
        </div>
      </section>
      <section className="flex min-h-screen items-center justify-center bg-[#FAF5FF]/82 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3">
          <BrandLogo size={44} />
        </div>

        <div className="rounded-xl border border-[#E9D5FF] bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold text-[#0F172A]">Welcome back</h1>
          <p className="mt-1 text-sm text-[#64748B]">Use your account or a demo identity below.</p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#0F172A]">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none transition-colors duration-200 ease-in-out focus:border-[#5B21B6] focus:ring-2 focus:ring-[#EDE9FE]"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#0F172A]">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none transition-colors duration-200 ease-in-out focus:border-[#5B21B6] focus:ring-2 focus:ring-[#EDE9FE]"
                placeholder="Enter your password"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-[#FECACA] bg-[#FEE2E2] px-3 py-2 text-sm text-[#991B1B]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#5B21B6] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 ease-in-out hover:bg-[#4C1D95] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#64748B]">Quick-fill demo accounts</p>
            <div className="flex flex-wrap gap-2">
              {DEMO_USERS.map((u) => (
                <button
                  key={u.email}
                  type="button"
                  onClick={() => fillDemo(u.email)}
                  className="rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-3 py-1.5 text-xs font-medium text-[#4C1D95] transition-colors duration-200 ease-in-out hover:bg-[#EDE9FE]"
                  title={u.email}
                >
                  {u.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#64748B]">Demo password: <span className="font-mono text-[#475569]">{DEMO_PASSWORD}</span></p>
          </div>

          <p className="mt-6 text-center text-sm text-[#64748B]">
            New here?{' '}
            <Link to="/register" className="font-semibold text-[#5B21B6] transition-colors duration-200 ease-in-out hover:text-[#4C1D95]">
              Create an account
            </Link>
          </p>
        </div>
      </div>
      </section>
    </div>
    </div>
  );
}
