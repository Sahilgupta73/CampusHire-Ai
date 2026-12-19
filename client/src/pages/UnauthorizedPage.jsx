import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function UnauthorizedPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-lg items-center px-4 py-16 text-center">
      <div className="w-full rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-red-600">
          403 &mdash; Access Restricted
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          You don&apos;t have permission to view this page
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {user
            ? `You are currently signed in with the "${user.role}" role, which is not authorized for this route.`
            : 'Your account role does not permit access to this section.'}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
          {user && (
            <Link
              to={user.role === 'admin' ? '/admin' : '/student'}
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Go to My Dashboard
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
