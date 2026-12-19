import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  FileUp,
  MessageSquareCode,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAllActiveJobs, getJobs } from '../services/jobService';
import { analyzeResume, getStudentScans } from '../services/scanService';
import Loader from '../components/ui/Loader';
import ErrorBanner from '../components/ui/ErrorBanner';
import EmptyState from '../components/ui/EmptyState';

export default function StudentDashboard() {
  const { user } = useAuth();

  // Job Roles table state (paginated, searchable, sortable)
  const [jobsState, setJobsState] = useState({
    jobs: [],
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState('');

  // All active roles for analyzer dropdown
  const [roleOptions, setRoleOptions] = useState([]);

  // Resume Scan history & Analyzer state
  const [scans, setScans] = useState([]);
  const [scansLoading, setScansLoading] = useState(true);
  const [scansError, setScansError] = useState('');

  const [selectedJobId, setSelectedJobId] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState('');
  const [latestResult, setLatestResult] = useState(null);

  const loadJobs = useCallback(async () => {
    setJobsLoading(true);
    setJobsError('');
    try {
      const res = await getJobs({ page, limit: 4, search, sortBy });
      setJobsState(res);
    } catch (err) {
      setJobsError(err.message || 'Failed to load active job roles.');
    } finally {
      setJobsLoading(false);
    }
  }, [page, search, sortBy]);

  const loadScansAndOptions = useCallback(async () => {
    setScansLoading(true);
    setScansError('');
    try {
      const [scanHistory, activeRoles] = await Promise.all([
        getStudentScans(),
        getAllActiveJobs(),
      ]);
      setScans(scanHistory);
      setRoleOptions(activeRoles);
      if (activeRoles.length > 0) {
        setSelectedJobId((prev) => prev || activeRoles[0]._id);
      }
    } catch (err) {
      setScansError(err.message || 'Failed to load resume scan history.');
    } finally {
      setScansLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    loadScansAndOptions();
  }, [loadScansAndOptions]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  const handleFileChange = (e) => {
    setAnalyzeError('');
    const file = e.target.files?.[0] || null;
    if (!file) {
      setResumeFile(null);
      return;
    }
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setAnalyzeError('Invalid file format. Please upload a PDF (.pdf) resume.');
      setResumeFile(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAnalyzeError('File exceeds the 5MB size limit.');
      setResumeFile(null);
      return;
    }
    setResumeFile(file);
  };

  const handleAnalyzeSubmit = async (e) => {
    e.preventDefault();
    setAnalyzeError('');
    setAnalyzing(true);

    try {
      const jobRole = roleOptions.find((r) => r._id === selectedJobId);
      const result = await analyzeResume({
        jobRoleId: selectedJobId,
        file: resumeFile,
        jobRole,
      });
      setLatestResult(result);
      setScans((prev) => [result, ...prev]);
      setResumeFile(null);
      const fileInput = document.getElementById('resume-pdf-upload');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      setAnalyzeError(err.message || 'Could not analyze resume.');
    } finally {
      setAnalyzing(false);
    }
  };

  const avgScore =
    scans.length > 0
      ? Math.round(
          scans.reduce((sum, s) => sum + s.heuristicScore, 0) / scans.length
        )
      : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user?.name || 'Student'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Explore campus job roles, evaluate resume skill gaps, and launch mock interviews.
          </p>
        </div>
        <Link
          to="/interview"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
        >
          <MessageSquareCode className="h-4 w-4" aria-hidden="true" />
          Start Mock Interview
        </Link>
      </div>

      {/* Overview Metric Cards */}
      <section aria-label="Readiness overview" className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Resume Scans</span>
            <FileText className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{scans.length}</p>
          <p className="mt-1 text-xs text-slate-500">Across targeted campus roles</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Avg. Heuristic Score</span>
            <Award className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{avgScore}%</p>
          <p className="mt-1 text-xs text-slate-500">
            {avgScore >= 75 ? 'Strong placement readiness' : 'Keep closing skill gaps'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Active Campus Roles</span>
            <Briefcase className="h-5 w-5 text-amber-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{roleOptions.length}</p>
          <p className="mt-1 text-xs text-slate-500">Open for placement prep</p>
        </div>
      </section>

      {/* Main Two-Column Grid: Analyzer + Job Roles */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Resume-to-JD Heuristic Analyzer */}
        <section
          aria-labelledby="analyzer-heading"
          className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm self-start"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 id="analyzer-heading" className="text-lg font-bold text-slate-900">
              Resume-to-JD Heuristic Analyzer
            </h2>
          </div>

          {/* Explicit Disclaimer */}
          <div
            role="note"
            className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
          >
            <AlertTriangle
              className="h-4 w-4 text-amber-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              <strong>Disclaimer:</strong> AI-generated heuristic assessment, not an official
              corporate ATS score.
            </span>
          </div>

          <ErrorBanner message={analyzeError} className="mt-4" />

          <form onSubmit={handleAnalyzeSubmit} className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="target-job-role"
                className="block text-sm font-medium text-slate-700"
              >
                Target Job Role <span className="text-red-500">*</span>
              </label>
              <select
                id="target-job-role"
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                aria-required="true"
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              >
                {roleOptions.length === 0 ? (
                  <option value="">No active job roles available yet</option>
                ) : (
                  roleOptions.map((role) => (
                    <option key={role._id} value={role._id}>
                      {role.title} — {role.company}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="resume-pdf-upload"
                className="block text-sm font-medium text-slate-700"
              >
                Upload Resume (PDF, max 5MB) <span className="text-red-500">*</span>
              </label>
              <div className="mt-1 flex items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 hover:border-indigo-400 transition-colors">
                <div className="text-center">
                  <FileUp className="mx-auto h-7 w-7 text-slate-400" aria-hidden="true" />
                  <input
                    id="resume-pdf-upload"
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handleFileChange}
                    aria-required="true"
                    className="mt-2 block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                  />
                  {resumeFile && (
                    <p className="mt-2 text-xs font-medium text-emerald-700">
                      Selected: {resumeFile.name} ({Math.round(resumeFile.size / 1024)} KB)
                    </p>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={analyzing || !selectedJobId}
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
            >
              {analyzing ? 'Analyzing Resume...' : 'Run Heuristic Skill-Gap Scan'}
            </button>
          </form>

          {analyzing && <Loader label="Extracting skills & evaluating JD alignment..." />}

          {latestResult && !analyzing && (
            <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                    Latest Scan Result
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    {latestResult.jobRoleId?.title || latestResult.jobTitle || 'Target Role'}
                  </p>
                </div>
                <span className="rounded-full bg-indigo-600 px-3 py-1 text-sm font-bold text-white">
                  {latestResult.heuristicScore}%
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all"
                  style={{ width: `${latestResult.heuristicScore}%` }}
                />
              </div>

              <p className="text-xs text-slate-700">{latestResult.feedback}</p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {latestResult.matchedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800"
                  >
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    {skill}
                  </span>
                ))}
                {latestResult.missingSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-medium text-rose-800"
                  >
                    <XCircle className="h-3 w-3" aria-hidden="true" />
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right: Paginated, Searchable, Sortable Active Job Roles */}
        <section
          aria-labelledby="jobs-heading"
          className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="jobs-heading" className="text-lg font-bold text-slate-900">
                Active Campus Job Roles
              </h2>
              <p className="text-xs text-slate-500">
                Showing {jobsState.jobs.length} of {jobsState.total} active roles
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
                  aria-label="Search job roles by title, company, or skill"
                  value={search}
                  onChange={handleSearchChange}
                  placeholder="Search roles or skills..."
                  className="w-full sm:w-52 rounded-lg border border-slate-300 pl-8 pr-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>

              <select
                aria-label="Sort job roles"
                value={sortBy}
                onChange={handleSortChange}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="title">Title (A-Z)</option>
                <option value="company">Company (A-Z)</option>
              </select>
            </div>
          </div>

          <div className="mt-5">
            {jobsLoading ? (
              <Loader label="Loading active job roles..." variant="skeleton" />
            ) : jobsError ? (
              <ErrorBanner message={jobsError} onRetry={loadJobs} />
            ) : jobsState.jobs.length === 0 ? (
              <EmptyState
                title="No matching job roles"
                subtitle="Try clearing your search filter or check back when T&P publishes new roles."
                actionLabel={search ? 'Clear Search' : undefined}
                onAction={search ? () => setSearch('') : undefined}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th scope="col" className="px-4 py-3">
                        Role &amp; Company
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Required Skills
                      </th>
                      <th scope="col" className="px-4 py-3 text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {jobsState.jobs.map((job) => (
                      <tr key={job._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5 align-top">
                          <p className="font-semibold text-slate-900">{job.title}</p>
                          <p className="text-xs font-medium text-indigo-600">{job.company}</p>
                          <p className="mt-1 text-xs text-slate-500 line-clamp-2 max-w-xs">
                            {job.description}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <div className="flex flex-wrap gap-1 max-w-[220px]">
                            {job.requiredSkills.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                          <div className="flex flex-col sm:flex-row justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedJobId(job._id)}
                              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                selectedJobId === job._id
                                  ? 'bg-indigo-600 text-white'
                                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {selectedJobId === job._id ? 'Selected' : 'Select Scan'}
                            </button>
                            <Link
                              to={`/interview?jobId=${job._id}`}
                              className="inline-flex items-center justify-center rounded-md bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              Mock Interview
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          {!jobsLoading && !jobsError && jobsState.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-500">
                Page {jobsState.page} of {jobsState.totalPages}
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
        </section>
      </div>

      {/* Personal ResumeScan History */}
      <section
        aria-labelledby="scan-history-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 id="scan-history-heading" className="text-lg font-bold text-slate-900">
          Your Resume Scan History
        </h2>
        <p className="text-xs text-slate-500">
          Track how your heuristic readiness evolves across applications
        </p>

        <div className="mt-4">
          {scansLoading ? (
            <Loader label="Loading your scan history..." />
          ) : scansError ? (
            <ErrorBanner message={scansError} onRetry={loadScansAndOptions} />
          ) : scans.length === 0 ? (
            <EmptyState
              title="No resume scans yet"
              subtitle="Upload your PDF resume in the Heuristic Analyzer above to get instant skill-gap feedback."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {scans.map((scan) => (
                <article
                  key={scan._id}
                  className="rounded-xl border border-slate-200 p-4 hover:border-indigo-200 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {scan.jobRoleId?.title || scan.jobTitle || 'Target Role'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {scan.jobRoleId?.company || scan.company || 'Campus Role'}
                        {scan.fileName ? ` • ${scan.fileName}` : scan.createdAt ? ` • ${new Date(scan.createdAt).toLocaleDateString()}` : ''}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        scan.heuristicScore >= 75
                          ? 'bg-emerald-100 text-emerald-800'
                          : scan.heuristicScore >= 60
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {scan.heuristicScore}% Match
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs text-slate-600">{scan.feedback}</p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {scan.matchedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                      >
                        &#10003; {skill}
                      </span>
                    ))}
                    {scan.missingSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[11px] font-medium text-rose-700"
                      >
                        Missing: {skill}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
