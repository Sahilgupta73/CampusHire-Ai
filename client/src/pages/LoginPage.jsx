import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ErrorBanner from '../components/ui/ErrorBanner';
import GoogleAuthButton from '../components/ui/GoogleAuthButton';

const OAUTH_ERROR_MESSAGES = {
  google_not_configured:
    'Google OAuth is not configured on the server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in server/.env.',
  google_cancelled: 'Google sign-in was cancelled.',
  google_state_mismatch: 'Security verification failed during Google sign-in. Please try again.',
  google_unverified_email: 'Your Google account email is not verified.',
  google_failed: 'Google sign-in failed. Please try again.',
};

export default function LoginPage() {
  const { loginWithCredentials, loginAsDemoRole, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const oauthErr = searchParams.get('error');
    if (oauthErr && OAUTH_ERROR_MESSAGES[oauthErr]) {
      setSubmitError(OAUTH_ERROR_MESSAGES[oauthErr]);
    }
  }, [searchParams]);

  const fromPath = location.state?.from?.pathname;

  const validate = () => {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    try {
      const loggedIn = await loginWithCredentials({ email, password });
      const target =
        fromPath || (loggedIn.role === 'admin' ? '/admin' : '/student');
      navigate(target, { replace: true });
    } catch (err) {
      setSubmitError(err.message || 'Unable to sign in.');
    }
  };

  const handleDemoLogin = (role) => {
    loginAsDemoRole(role);
    const target = fromPath || (role === 'admin' ? '/admin' : '/student');
    navigate(target, { replace: true });
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <LogIn className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">
            Sign in to CampusHire AI
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Access your placement dashboard or T&amp;P officer portal
          </p>
        </div>

        <div className="mt-6">
          <GoogleAuthButton label="Continue with Google" />
        </div>

        {/* Day 2 Quick Demo Buttons */}
        <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-800 mb-2.5">
            Instant Day 2 Demo Access
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin('student')}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              Demo Login as Student
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('admin')}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-300 bg-white px-3 py-2 text-xs font-semibold text-indigo-700 shadow-sm hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Demo Login as Admin
            </button>
          </div>
        </div>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-slate-400">Or sign in with email</span>
          </div>
        </div>

        <ErrorBanner message={submitError} className="mb-4" />

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-slate-700"
            >
              College Email <span className="text-red-500">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              aria-required="true"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@campus.edu"
              className={`mt-1 block w-full rounded-lg border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 ${
                fieldErrors.email
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
              }`}
            />
            {fieldErrors.email && (
              <p id="login-email-error" className="mt-1 text-xs text-red-600">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-slate-700"
            >
              Password <span className="text-red-500">*</span>
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              aria-required="true"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={`mt-1 block w-full rounded-lg border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 ${
                fieldErrors.password
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
              }`}
            />
            {fieldErrors.password && (
              <p id="login-password-error" className="mt-1 text-xs text-red-600">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          New to CampusHire AI?{' '}
          <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-500">
            Create student account
          </Link>
        </p>
      </div>
    </div>
  );
}
