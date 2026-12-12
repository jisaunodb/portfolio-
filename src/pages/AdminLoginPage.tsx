import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, Database, Lock, ShieldCheck } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi, extractApiError } from '../services/api';
import type { SetupStatus } from '../types/portfolio';

export function AdminLoginPage() {
  const { admin, loading, login, bootstrap } = useAuth();
  const navigate = useNavigate();

  const [setupStatus, setSetupStatus] = useState<SetupStatus | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.documentElement.classList.add('dark');
    let active = true;
    authApi
      .getSetupStatus()
      .then((status) => {
        if (active) setSetupStatus(status);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!loading && admin) {
    return <Navigate to="/admin" replace />;
  }

  const isBootstrapMode = Boolean(setupStatus?.dbConnected && setupStatus?.canBootstrap);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    if (isBootstrapMode) {
      if (password.length < 8) {
        setError('Administrator password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isBootstrapMode) {
        await bootstrap(email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Authentication failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#07090F] bg-architectural-grid px-4 py-8 sm:px-6 sm:py-12 text-[#E6EAF2]">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Public Portfolio</span>
        </Link>

        <div className="mt-5 sm:mt-6 rounded-xl border border-white/[0.1] bg-[#0D111C] p-5 sm:p-8 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#3B82F6]/30 bg-[#3B82F6]/15 text-[#60A5FA]">
              {isBootstrapMode ? <ShieldCheck className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">
                {isBootstrapMode ? 'Claim Single Admin Access' : 'Administrator Sign In'}
              </h1>
              <p className="text-xs text-slate-400">
                {isBootstrapMode
                  ? 'One-time setup for your portfolio administrator account'
                  : 'Protected portfolio management console'}
              </p>
            </div>
          </div>

          {!checkingStatus && setupStatus && !setupStatus.dbConnected && (
            <div className="mt-5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
              <div className="flex items-center gap-2 font-semibold text-amber-300">
                <Database className="h-4 w-4 shrink-0" />
                <span>
                  {setupStatus.dbIssue === 'auth_failed'
                    ? 'MongoDB Authentication Failed'
                    : setupStatus.dbConfigured
                      ? 'MongoDB Connection Timed Out'
                      : 'MongoDB Connection Required'}
                </span>
              </div>
              <p className="mt-1.5">
                {setupStatus.dbIssue === 'auth_failed' ? (
                  <>
                    Your <code className="font-mono text-white">MONGODB_URI</code> secret in this
                    environment has an outdated username or password. Update{' '}
                    <code className="font-mono text-white">MONGODB_URI</code> in your Secrets panel
                    to match your active MongoDB Atlas credentials.
                  </>
                ) : setupStatus.dbConfigured ? (
                  <>
                    Unable to reach MongoDB Atlas. Ensure{' '}
                    <code className="font-mono text-white">0.0.0.0/0</code> is allowed in MongoDB
                    Atlas Network Access and verify <code className="font-mono text-white">MONGODB_URI</code>.
                  </>
                ) : (
                  <>
                    Configure <code className="font-mono text-white">MONGODB_URI</code> in your
                    environment secrets to enable administrator login and persistent storage.
                  </>
                )}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium text-slate-300">
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yourdomain.com"
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#07090F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium text-slate-300">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete={isBootstrapMode ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#07090F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            {isBootstrapMode && (
              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="block text-xs font-medium text-slate-300"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-confirm-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#07090F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || checkingStatus || !setupStatus?.dbConnected}
              className="w-full rounded-lg bg-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? 'Authenticating...'
                : isBootstrapMode
                  ? 'Initialize Admin Account'
                  : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
