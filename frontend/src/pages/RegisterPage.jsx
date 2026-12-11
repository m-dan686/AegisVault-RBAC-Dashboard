import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, UserPlus, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await register(email.trim(), password);
      navigate('/');
    } catch (err) {
      const data = err?.response?.data;
      setError(data?.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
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
          <h1 className="mt-3 text-4xl font-bold leading-tight">Start with the least privilege needed.</h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-violet-100">
            New accounts begin with Viewer access. Administrators can grant additional permissions as responsibilities change.
          </p>
          <div className="mt-8 space-y-3 text-sm text-white/90">
            <p className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-[#B91C1C]" /> Restrict access by role</p>
            <p className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-[#B91C1C]" /> Keep sensitive actions controlled</p>
            <p className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-[#B91C1C]" /> Review security events centrally</p>
          </div>
        </div>
      </section>
      <section className="flex min-h-screen items-center justify-center bg-[#FAF5FF]/82 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3">
          <BrandLogo size={44} />
        </div>

        <div className="rounded-xl border border-[#E9D5FF] bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold text-[#0F172A]">Create account</h1>
          <p className="mt-1 text-sm text-[#64748B]">Register to access the dashboard.</p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#F3E8FF] px-3 py-2 text-sm font-semibold text-[#4C1D95]">
            <Info className="h-4 w-4" />
            Default Role: Viewer
          </div>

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
                minLength={8}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none transition-colors duration-200 ease-in-out focus:border-[#5B21B6] focus:ring-2 focus:ring-[#EDE9FE]"
                placeholder="At least 8 characters"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#0F172A]">Confirm password</label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none transition-colors duration-200 ease-in-out focus:border-[#5B21B6] focus:ring-2 focus:ring-[#EDE9FE]"
                placeholder="Re-enter password"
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
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#64748B]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#5B21B6] transition-colors duration-200 ease-in-out hover:text-[#4C1D95]">
              Sign in
            </Link>
          </p>
        </div>
      </div>
      </section>
    </div>
    </div>
  );
}
