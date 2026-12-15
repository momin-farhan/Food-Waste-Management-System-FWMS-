import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { useAuth } from '../context/authState';
import { getErrorMessage, loginAdmin, PUBLIC_SITE_URL, setupAdmin } from '../services/api';

export default function Login() {
  const { mode, handleLoginSuccess, retryConnection } = useAuth();
  const isSetup = mode === 'setup';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError('');
    try {
      const account = isSetup ? await setupAdmin(body) : await loginAdmin(body);
      toast.success(isSetup ? 'Administrator account created.' : 'Signed in successfully.');
      handleLoginSuccess(account);
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="admin-card grid w-full max-w-4xl overflow-hidden md:grid-cols-12">
        <section className="flex flex-col justify-between gap-8 bg-[#123D34] p-8 text-white md:col-span-5 md:p-10">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DEF68D] text-[#123D34]">
              <Sprout className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-extrabold tracking-tight">NourishBridge</p>
              <p className="text-xs text-[#CBE0D7]">Operations Portal</p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#DEF68D]">
              Isolated Admin Access
            </p>
            <h1 className="text-3xl font-extrabold leading-tight">
              Coordinate pickups &amp; verified deliveries.
            </h1>
            <p className="text-sm leading-relaxed text-[#D8E7E0]">
              This independent portal manages donors, NGOs, volunteers, and donation workflows on
              port 5174.
            </p>
          </div>

          <a
            href={PUBLIC_SITE_URL}
            className="inline-flex min-h-[40px] items-center gap-2 text-xs font-bold text-[#DEF68D] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Public Website (5173)</span>
          </a>
        </section>

        <section className="flex flex-col justify-center p-7 sm:p-10 md:col-span-7">
          {mode === 'checking' && (
            <div role="status" className="flex items-center gap-3 py-10 text-sm admin-muted">
              <Loader2 className="h-5 w-5 animate-spin text-[#12674E]" aria-hidden="true" />
              <span>Verifying administrator session...</span>
            </div>
          )}

          {mode === 'offline' && (
            <div className="space-y-4 py-6">
              <h2 className="text-2xl font-extrabold">Backend Unavailable</h2>
              <p className="text-sm admin-muted">
                Could not connect to the Express API on port 5000. Ensure the backend server and
                MySQL are running, then retry.
              </p>
              <button
                type="button"
                onClick={retryConnection}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#12674E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#123D34]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry Connection</span>
              </button>
            </div>
          )}

          {(mode === 'login' || mode === 'setup') && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#12674E]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{isSetup ? 'First-Time Setup' : 'Administrator Sign In'}</span>
                </p>
                <h2 className="text-2xl font-extrabold">
                  {isSetup ? 'Create Administrator Account' : 'Welcome Back'}
                </h2>
              </div>

              {isSetup && (
                <>
                  <p className="rounded-xl admin-surface-alt p-3 text-xs admin-muted">
                    Open <strong>FWMS-setup-code.txt</strong> in your Windows user folder to get the
                    current setup code.
                  </p>
                  <div>
                    <label htmlFor="setup-code" className="mb-1 block text-sm font-semibold">
                      Setup Code *
                    </label>
                    <input
                      id="setup-code"
                      name="setupCode"
                      type="text"
                      required
                      autoComplete="one-time-code"
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="setup-name" className="mb-1 block text-sm font-semibold">
                      Display Name *
                    </label>
                    <input
                      id="setup-name"
                      name="name"
                      type="text"
                      required
                      maxLength={60}
                      autoComplete="name"
                      className="admin-input"
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="admin-email" className="mb-1 block text-sm font-semibold">
                  Email Address *
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  required
                  maxLength={190}
                  autoComplete="username"
                  className="admin-input"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="mb-1 block text-sm font-semibold">
                  Password *
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={12}
                    maxLength={128}
                    autoComplete={isSetup ? 'new-password' : 'current-password'}
                    className="admin-input pr-11"
                  />
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 admin-muted hover:bg-black/5"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {isSetup && (
                  <p className="mt-1 text-xs admin-muted">Minimum 12 characters required.</p>
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl bg-red-500/15 p-3 text-sm text-[#EF4444]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#12674E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#123D34] disabled:opacity-60"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>
                  {busy
                    ? 'Authenticating...'
                    : isSetup
                      ? 'Create Admin Account'
                      : 'Sign In to Dashboard'}
                </span>
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
