import React, { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Lock, Mail, KeyRound, AlertCircle, ArrowLeft, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SeoHead } from '../components/common/SeoHead';
import { PageTransition } from '../components/common/MotionPrimitives';

export const AdminLoginPage: React.FC = () => {
  const { user, isAdmin, loading, firebaseReady, authError, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter both your admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Sign-in failed. Please verify your credentials.';
      if (
        msg.includes('auth/invalid-credential') ||
        msg.includes('auth/wrong-password') ||
        msg.includes('auth/user-not-found')
      ) {
        setError('Invalid email or password.');
      } else if (msg.includes('auth/operation-not-allowed')) {
        setError(
          'Email/Password sign-in is disabled in Firebase Authentication. Enable it in Firebase Console → Authentication → Sign-in method.'
        );
      } else if (msg.includes('auth/network-request-failed')) {
        setError(
          'Network error contacting Firebase Authentication. Check your internet connection.'
        );
      } else if (msg.includes('auth/api-key-not-valid')) {
        setError(
          'Firebase Authentication rejected the API key (auth/api-key-not-valid). Verify VITE_FIREBASE_API_KEY matches Firebase Console → Project settings → Web app and that Identity Toolkit API is enabled/unrestricted in Google Cloud Console, then restart the dev server.'
        );
      } else if (msg.includes('auth/unauthorized-domain')) {
        setError(
          'This domain is not authorized in Firebase Authentication → Settings → Authorized domains.'
        );
      } else if (msg.includes('auth/too-many-requests')) {
        setError(
          'Too many failed attempts. Please wait a moment before trying again.'
        );
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = error || authError;

  return (
    <PageTransition>
      <SeoHead
        title="Admin Sign In"
        description="Restricted portfolio administration portal."
        noIndex
      />

      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-brand-500 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Portfolio
          </Link>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-600/15 text-brand-500 flex items-center justify-center border border-brand-500/20">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                  Admin Dashboard
                </h1>
                <p className="text-xs text-slate-500">
                  Authorized administrator access only
                </p>
              </div>
            </div>

            {!firebaseReady && (
              <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs space-y-2">
                <div className="flex items-center gap-2 font-semibold">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  Firebase Configuration Required
                </div>
                <p className="leading-relaxed">
                  Add your Firebase Web SDK variables (
                  <code className="font-mono">VITE_FIREBASE_API_KEY</code>,{' '}
                  <code className="font-mono">VITE_FIREBASE_PROJECT_ID</code>,
                  etc.) to <code className="font-mono">.env.local</code> or Vercel
                  Environment Variables to enable authentication, Firestore
                  projects, and visitor analytics.
                </p>
              </div>
            )}

            {displayError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{displayError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={!firebaseReady || submitting}
                    placeholder="admin@example.com"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500 disabled:opacity-50"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={!firebaseReady || submitting}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500 disabled:opacity-50"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!firebaseReady || submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
