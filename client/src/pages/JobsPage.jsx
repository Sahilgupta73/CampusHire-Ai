import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  FileSearch,
  MessageSquareCode,
  Search,
} from 'lucide-react';
import { getJobs } from '../services/jobService';
import Loader from '../components/ui/Loader';
import ErrorBanner from '../components/ui/ErrorBanner';
import EmptyState from '../components/ui/EmptyState';

export default function JobsPage() {
  const [jobsState, setJobsState] = useState({
    jobs: [],
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getJobs({ page, limit: 6, search, sortBy });
      setJobsState(data);
    } catch (err) {
      setError(err.message || 'Failed to load job roles.');
    } finally {
      setLoading(false);
    }
  }, [page, search, sortBy]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Briefcase className="h-6 w-6 text-indigo-600" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-slate-900">
              Active Campus Job Roles
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Browse open roles and run an AI skill-gap scan against any job description.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search job roles"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, company, skill..."
              className="w-full sm:w-64 rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>

          <select
            aria-label="Sort job roles"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Title (A-Z)</option>
            <option value="company">Company (A-Z)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Loader label="Loading active campus roles..." />
      ) : error ? (
        <ErrorBanner message={error} onRetry={loadJobs} />
      ) : jobsState.jobs.length === 0 ? (
        <EmptyState
          title="No active job roles found"
          subtitle="Try adjusting your search or ask your T&P officer to publish new campus roles."
          actionLabel={search ? 'Clear Search' : undefined}
          onAction={search ? () => setSearch('') : undefined}
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {jobsState.jobs.map((job) => (
              <article
                key={job._id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{job.title}</h2>
                  <p className="text-sm font-semibold text-indigo-600">{job.company}</p>
                  <p className="mt-2 text-sm text-slate-600 line-clamp-3">
                    {job.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {job.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                  <Link
                    to={`/resume-scanner?jobRoleId=${job._id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                    Scan Resume
                  </Link>
                  <Link
                    to={`/interview?jobId=${job._id}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <MessageSquareCode className="h-3.5 w-3.5" aria-hidden="true" />
                    Mock Interview
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {jobsState.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <p className="text-xs text-slate-500">
                Page {jobsState.page} of {jobsState.totalPages} ({jobsState.total} total)
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={jobsState.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={jobsState.page >= jobsState.totalPages}
                  onClick={() => setPage((p) => Math.min(jobsState.totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
