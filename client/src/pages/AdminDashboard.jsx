import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  FileCheck2,
  Pencil,
  Plus,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { createJob, getJobs, toggleJobStatus, updateJob } from '../services/jobService';
import { getAdminAnalytics } from '../services/scanService';
import Loader from '../components/ui/Loader';
import ErrorBanner from '../components/ui/ErrorBanner';
import EmptyState from '../components/ui/EmptyState';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal & Form state for JobRole creation / editing
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [stats, jobRes] = await Promise.all([
        getAdminAnalytics(),
        getJobs({ page: 1, limit: 50, includeInactive: true }),
      ]);
      setAnalytics(stats);
      setJobs(jobRes.jobs);
    } catch (err) {
      setError(err.message || 'Failed to load placement officer analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const openCreateModal = () => {
    setEditingJobId(null);
    setTitle('');
    setCompany('');
    setDescription('');
    setRequiredSkills('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingJobId(job._id);
    setTitle(job.title);
    setCompany(job.company);
    setDescription(job.description);
    setRequiredSkills(job.requiredSkills.join(', '));
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editingJobId) {
        const updated = await updateJob(editingJobId, {
          title,
          company,
          description,
          requiredSkills,
        });
        setJobs((prev) => prev.map((j) => (j._id === editingJobId ? updated : j)));
      } else {
        const created = await createJob({
          title,
          company,
          description,
          requiredSkills,
        });
        setJobs((prev) => [created, ...prev]);
      }
      setEditingJobId(null);
      setTitle('');
      setCompany('');
      setDescription('');
      setRequiredSkills('');
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Could not save job role.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (jobId, currentIsActive) => {
    try {
      const updated = await toggleJobStatus(jobId, currentIsActive);
      setJobs((prev) => prev.map((j) => (j._id === jobId ? updated : j)));
    } catch (err) {
      setError(err.message || 'Unable to update job status.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Training &amp; Placement Officer Portal
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Publish active campus roles and monitor batch-wide heuristic skill readiness.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Publish Job Role
        </button>
      </div>

      <ErrorBanner message={error} onRetry={loadAdminData} />

      {loading ? (
        <Loader label="Loading batch readiness metrics..." />
      ) : (
        <>
          {/* Batch Readiness Summary Cards */}
          {analytics && (
            <section
              aria-label="Batch readiness summary"
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">Total Students</span>
                  <Users className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                </div>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {analytics.totalStudents}
                </p>
                <p className="mt-1 text-xs text-slate-500">Registered MCA/B.Tech cohort</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">Total Resume Scans</span>
                  <FileCheck2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                </div>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {analytics.totalScans}
                </p>
                <p className="mt-1 text-xs text-slate-500">Completed JD evaluations</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">
                    Batch Avg. Heuristic Score
                  </span>
                  <TrendingUp className="h-5 w-5 text-amber-600" aria-hidden="true" />
                </div>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {analytics.averageHeuristicScore}%
                </p>
                <p className="mt-1 text-xs text-slate-500">Across all active job roles</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">Active Job Roles</span>
                  <Briefcase className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                </div>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {jobs.filter((j) => j.isActive).length}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {jobs.length} total roles published
                </p>
              </div>
            </section>
          )}

          {/* Skill-Gap Breakdown + Published Job Roles */}
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Skill-Gap Breakdown Bars */}
            <section
              aria-labelledby="skill-gap-heading"
              className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm self-start"
            >
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                <h2 id="skill-gap-heading" className="text-lg font-bold text-slate-900">
                  Top Batch Skill Gaps
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Most frequently missing JD requirements across student scans
              </p>

              <div className="mt-5 space-y-4">
                {analytics?.topMissingSkills?.map((item) => (
                  <div key={item.skill}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-800">{item.skill}</span>
                      <span className="text-xs font-medium text-slate-500">
                        {item.count} scans ({item.percentage}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-rose-500 transition-all"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Manage Published Job Roles */}
            <section
              aria-labelledby="manage-jobs-heading"
              className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 id="manage-jobs-heading" className="text-lg font-bold text-slate-900">
                Published Job Roles
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Activate or deactivate roles visible on the student placement portal
              </p>

              <div className="mt-4">
                {jobs.length === 0 ? (
                  <EmptyState
                    title="No job roles published"
                    subtitle="Create your first campus job description so students can start scanning resumes."
                    actionLabel="Publish Job Role"
                    onAction={openCreateModal}
                  />
                ) : (
                  <div className="divide-y divide-slate-100">
                    {jobs.map((job) => (
                      <div
                        key={job._id}
                        className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900">{job.title}</h3>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                job.isActive
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {job.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-indigo-600">{job.company}</p>
                          <div className="mt-2 flex flex-wrap gap-1">
                            {job.requiredSkills.map((skill) => (
                              <span
                                key={skill}
                                className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-center">
                          <button
                            type="button"
                            onClick={() => openEditModal(job)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(job._id, job.isActive)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            {job.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}

      {/* Job Role Creation Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-job-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 id="create-job-modal-title" className="text-lg font-bold text-slate-900">
                {editingJobId ? 'Edit Campus Job Role' : 'Publish New Campus Job Role'}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <ErrorBanner message={formError} className="mt-4" />

            <form onSubmit={handleSaveJob} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="job-title"
                  className="block text-sm font-medium text-slate-700"
                >
                  Role Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="job-title"
                  type="text"
                  aria-required="true"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Associate Software Engineer"
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>

              <div>
                <label
                  htmlFor="job-company"
                  className="block text-sm font-medium text-slate-700"
                >
                  Company Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="job-company"
                  type="text"
                  aria-required="true"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Acme Cloud Corp"
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>

              <div>
                <label
                  htmlFor="job-skills"
                  className="block text-sm font-medium text-slate-700"
                >
                  Required Skills (comma-separated) <span className="text-red-500">*</span>
                </label>
                <input
                  id="job-skills"
                  type="text"
                  aria-required="true"
                  value={requiredSkills}
                  onChange={(e) => setRequiredSkills(e.target.value)}
                  placeholder="React, Node.js, MongoDB, Docker"
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>

              <div>
                <label
                  htmlFor="job-description"
                  className="block text-sm font-medium text-slate-700"
                >
                  Job Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="job-description"
                  rows={3}
                  aria-required="true"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Responsibilities, stack expectations, and eligibility criteria..."
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingJobId ? 'Save Changes' : 'Create Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
