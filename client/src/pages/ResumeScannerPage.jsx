import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  FileUp,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { getJobs } from '../services/jobService';
import { getMyScans, uploadResumeScan } from '../services/scanService';
import Loader from '../components/ui/Loader';
import ErrorBanner from '../components/ui/ErrorBanner';
import EmptyState from '../components/ui/EmptyState';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export default function ResumeScannerPage() {
  const [searchParams] = useSearchParams();
  const initialJobRoleId = searchParams.get('jobRoleId') || '';

  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState('');

  const [selectedJobRoleId, setSelectedJobRoleId] = useState(initialJobRoleId);
  const [file, setFile] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [latestResult, setLatestResult] = useState(null);

  const [scans, setScans] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState('');

  const loadJobs = useCallback(async () => {
    setJobsLoading(true);
    setJobsError('');
    try {
      const data = await getJobs({ page: 1, limit: 50, sortBy: 'newest' });
      const activeJobs = data.jobs || [];
      setJobs(activeJobs);
      if (activeJobs.length > 0) {
        setSelectedJobRoleId((prev) =>
          prev && activeJobs.some((j) => j._id === prev)
            ? prev
            : activeJobs[0]._id
        );
      }
    } catch (err) {
      setJobsError(err.message || 'Failed to load active job roles.');
    } finally {
      setJobsLoading(false);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError('');
    try {
      const history = await getMyScans();
      setScans(history);
    } catch (err) {
      setHistoryError(err.message || 'Failed to load your resume scan history.');
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
    loadHistory();
  }, [loadJobs, loadHistory]);

  const handleFileChange = (e) => {
    setScanError('');
    const picked = e.target.files?.[0] || null;
    if (!picked) {
      setFile(null);
      return;
    }

    if (
      picked.type !== 'application/pdf' &&
      !picked.name.toLowerCase().endsWith('.pdf')
    ) {
      setScanError('Only PDF files (application/pdf) are supported.');
      setFile(null);
      return;
    }

    if (picked.size > MAX_FILE_SIZE_BYTES) {
      setScanError('Resume file size exceeds the 5MB maximum limit.');
      setFile(null);
      return;
    }

    setFile(picked);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setScanError('');

    if (!selectedJobRoleId) {
      setScanError('Please select a target job role.');
      return;
    }
    if (!file) {
      setScanError('Please choose a PDF resume (max 5MB) to scan.');
      return;
    }

    setScanning(true);
    try {
      const newScan = await uploadResumeScan(file, selectedJobRoleId);
      setLatestResult(newScan);
      setScans((prev) => [newScan, ...prev]);
      setFile(null);
      const input = document.getElementById('resume-file-input');
      if (input) input.value = '';
    } catch (err) {
      setScanError(err.message || 'Failed to analyze resume.');
    } finally {
      setScanning(false);
    }
  };

  const renderScanMeta = (scan) => {
    const title = scan.jobRoleId?.title || scan.jobTitle || 'Target Role';
    const company = scan.jobRoleId?.company || scan.company || '';
    return { title, company };
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-indigo-600" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-slate-900">
            AI Resume-to-JD Skill-Gap Scanner
          </h1>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Upload your PDF resume (max 5MB) to evaluate alignment against a campus job role.
        </p>
      </div>

      {/* Explicit Disclaimer */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-amber-900"
      >
        <AlertTriangle
          className="h-4 w-4 text-amber-600 shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <span>
          <strong>Heuristic Notice:</strong> AI-generated heuristic assessment, not an official
          corporate ATS score.
        </span>
      </div>

      {/* Scanner Upload Form + Latest Result Card */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Upload Card */}
        <section
          aria-labelledby="upload-form-heading"
          className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 id="upload-form-heading" className="text-lg font-bold text-slate-900">
            Run New Skill-Gap Scan
          </h2>

          <ErrorBanner message={jobsError} onRetry={loadJobs} className="mt-4" />
          <ErrorBanner message={scanError} className="mt-4" />

          {jobsLoading ? (
            <Loader label="Loading active job roles..." className="mt-4" />
          ) : jobs.length === 0 ? (
            <EmptyState
              title="No active job roles available"
              subtitle="Ask your Training & Placement officer to publish an active job role first."
              className="mt-4"
            />
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="jobRole"
                  className="block text-sm font-medium text-slate-700"
                >
                  Target Job Role <span className="text-red-500">*</span>
                </label>
                <select
                  id="jobRole"
                  value={selectedJobRoleId}
                  onChange={(e) => setSelectedJobRoleId(e.target.value)}
                  aria-required="true"
                  disabled={scanning}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  {jobs.map((job) => (
                    <option key={job._id} value={job._id}>
                      {job.title} — {job.company}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="resume-file-input"
                  className="block text-sm font-medium text-slate-700"
                >
                  Resume PDF (&le; 5MB) <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center hover:border-indigo-400 transition-colors">
                  <FileUp className="mx-auto h-7 w-7 text-slate-400" aria-hidden="true" />
                  <input
                    id="resume-file-input"
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileChange}
                    disabled={scanning}
                    aria-required="true"
                    className="mt-3 block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                  />
                  {file && (
                    <p className="mt-2 text-xs font-medium text-emerald-700">
                      Ready: {file.name} ({Math.round(file.size / 1024)} KB)
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={scanning || !selectedJobRoleId}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
              >
                {scanning ? 'Scanning Resume...' : 'Analyze Resume Against JD'}
              </button>

              {scanning && (
                <Loader
                  label="Extracting PDF text & evaluating skill gaps..."
                  size="sm"
                />
              )}
            </form>
          )}
        </section>

        {/* Latest Result Card */}
        <section
          aria-labelledby="latest-result-heading"
          className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 id="latest-result-heading" className="text-lg font-bold text-slate-900">
            Latest Scan Result
          </h2>

          {!latestResult ? (
            <EmptyState
              icon={FileText}
              title="No scan run in this session yet"
              subtitle="Select a job role and upload your PDF resume on the left to inspect matched skills, gaps, and AI feedback."
              className="mt-4"
            />
          ) : (
            <div className="mt-4 space-y-4">
              {(() => {
                const { title, company } = renderScanMeta(latestResult);
                return (
                  <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{title}</h3>
                      {company && (
                        <p className="text-xs font-medium text-indigo-600">{company}</p>
                      )}
                    </div>
                    <span className="rounded-full bg-indigo-600 px-3.5 py-1 text-sm font-bold text-white">
                      {latestResult.heuristicScore}%
                    </span>
                  </div>
                );
              })()}

              {/* 0-100 Progress Bar */}
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                  <span>Heuristic JD Alignment</span>
                  <span>{latestResult.heuristicScore} / 100</span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      latestResult.heuristicScore >= 75
                        ? 'bg-emerald-600'
                        : latestResult.heuristicScore >= 50
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${latestResult.heuristicScore}%` }}
                  />
                </div>
              </div>

              {/* Matched Skills */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1.5">
                  Matched Skills ({latestResult.matchedSkills?.length || 0})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {latestResult.matchedSkills?.length ? (
                    latestResult.matchedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">None detected</span>
                  )}
                </div>
              </div>

              {/* Missing Skills */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-rose-700 mb-1.5">
                  Missing Skills ({latestResult.missingSkills?.length || 0})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {latestResult.missingSkills?.length ? (
                    latestResult.missingSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900"
                      >
                        <XCircle className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-emerald-700 font-medium">
                      All required skills covered!
                    </span>
                  )}
                </div>
              </div>

              {/* Feedback */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  AI Feedback
                </p>
                <p className="mt-1 text-sm text-slate-700">{latestResult.feedback}</p>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* My Scan History */}
      <section
        aria-labelledby="my-scan-history-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 id="my-scan-history-heading" className="text-lg font-bold text-slate-900">
              My Scan History
            </h2>
            <p className="text-xs text-slate-500">
              Ordered newest first across your saved evaluations
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {scans.length} {scans.length === 1 ? 'scan' : 'scans'}
          </span>
        </div>

        <div className="mt-4">
          {historyLoading ? (
            <Loader label="Loading your scan history..." />
          ) : historyError ? (
            <ErrorBanner message={historyError} onRetry={loadHistory} />
          ) : scans.length === 0 ? (
            <EmptyState
              title="No resume scans recorded yet"
              subtitle="Your past resume evaluations will appear here as soon as you run your first scan."
            />
          ) : (
            <div className="space-y-4">
              {scans.map((scan) => {
                const { title, company } = renderScanMeta(scan);
                return (
                  <article
                    key={scan._id}
                    className="rounded-xl border border-slate-200 p-4 hover:border-indigo-200 transition-colors"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {title}
                          {company ? ` — ${company}` : ''}
                        </h3>
                        {scan.createdAt && (
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {new Date(scan.createdAt).toLocaleString()}
                          </p>
                        )}
                      </div>

                      <span
                        className={`self-start sm:self-center rounded-full px-3 py-0.5 text-xs font-bold ${
                          scan.heuristicScore >= 75
                            ? 'bg-emerald-100 text-emerald-800'
                            : scan.heuristicScore >= 50
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {scan.heuristicScore}% Match
                      </span>
                    </div>

                    <p className="mt-2 text-xs sm:text-sm text-slate-600">{scan.feedback}</p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(scan.matchedSkills || []).map((skill) => (
                        <span
                          key={`m-${skill}`}
                          className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700"
                        >
                          &#10003; {skill}
                        </span>
                      ))}
                      {(scan.missingSkills || []).map((skill) => (
                        <span
                          key={`x-${skill}`}
                          className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-medium text-amber-800"
                        >
                          Missing: {skill}
                        </span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
