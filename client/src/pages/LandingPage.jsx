import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileSearch,
  MessageSquareCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user, loginAsDemoRole } = useAuth();
  const navigate = useNavigate();

  const [health, setHealth] = useState({
    status: 'checking', // 'checking' | 'online' | 'offline'
    timestamp: null,
  });

  const checkHealth = useCallback(async () => {
    setHealth({ status: 'checking', timestamp: null });
    try {
      const { data } = await api.get('/health', { timeout: 2500 });
      setHealth({
        status: data?.status === 'ok' ? 'online' : 'offline',
        timestamp: data?.timestamp || new Date().toISOString(),
      });
    } catch {
      setHealth({
        status: 'offline',
        timestamp: null,
      });
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  const handleQuickDemo = (role) => {
    loginAsDemoRole(role);
    navigate(role === 'admin' ? '/admin' : '/student');
  };

  return (
    <div className="bg-gradient-to-b from-indigo-50/70 via-white to-slate-50">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-20">
        <div className="flex flex-col items-center text-center">
          {/* Live Backend /api/health Status Badge */}
          <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium shadow-sm">
            <Activity
              className={`h-3.5 w-3.5 ${
                health.status === 'online'
                  ? 'text-emerald-600'
                  : health.status === 'checking'
                  ? 'text-amber-500 animate-pulse'
                  : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <span className="text-slate-600">API Health (`/api/health`):</span>
            {health.status === 'online' && (
              <span
                title={health.timestamp ? `Last checked: ${health.timestamp}` : undefined}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Online
              </span>
            )}
            {health.status === 'checking' && (
              <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                Checking...
              </span>
            )}
            {health.status === 'offline' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                Offline (Day 2 Mock Mode)
              </span>
            )}
            <button
              type="button"
              onClick={checkHealth}
              aria-label="Recheck backend health status"
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Built for MCA &amp; B.Tech Campus Placements
          </div>

          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Bridge Your Resume Gaps &amp; Ace Technical Mock Interviews
          </h1>

          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            <strong className="font-semibold text-slate-800">CampusHire AI</strong> helps
            students evaluate their resumes against active campus job descriptions, practice
            role-specific technical interviews, and empowers Training &amp; Placement cells with
            batch-wide readiness insights.
          </p>

          {/* Primary CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {user ? (
              <Link
                to={user.role === 'admin' ? '/admin' : '/student'}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
              >
                Go to {user.role === 'admin' ? 'Admin Portal' : 'Student Dashboard'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('student')}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                >
                  Try Student Demo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('admin')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                >
                  <ShieldCheck className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                  Try Admin (T&amp;P) Demo
                </button>
                <Link
                  to="/login"
                  className="inline-flex items-center rounded-xl px-4 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Key Features Grid */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <FileSearch className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Heuristic Resume-to-JD Analyzer
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Upload a PDF resume against any campus job role to inspect matched skills, missing
              competencies, and actionable project improvement tips.
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-500">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                PDF upload validation (&le; 5MB)
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Skill-gap breakdown &amp; scan history
              </li>
            </ul>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <MessageSquareCode className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Role-Based AI Mock Interviews
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Practice structured 5-question technical interviews tailored to each target job
              description with turn-by-turn scoring and targeted feedback.
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-500">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Interactive 1-of-5 progression
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Instant rubric score &amp; summary
              </li>
            </ul>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md sm:col-span-2 lg:col-span-1">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <BarChart3 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              T&amp;P Cell Readiness Analytics
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Placement officers can publish active job roles, monitor average batch heuristic
              readiness, and pinpoint top missing skills for targeted workshops.
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-500">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Role-based access control (RBAC)
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Batch-level skill gap visualization
              </li>
            </ul>
          </article>
        </div>
      </section>
    </div>
  );
}
