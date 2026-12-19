import api from './api';

/**
 * Fetch paginated, searchable, sortable active job roles from Express API.
 */
export async function getJobs({
  page = 1,
  limit = 10,
  search = '',
  sortBy = 'newest',
} = {}) {
  const { data } = await api.get('/jobs', {
    params: { page, limit, search, sortBy },
  });
  return data;
}

/**
 * Fetch all active job roles for selector dropdowns.
 */
export async function getAllActiveJobs() {
  const { data } = await api.get('/jobs', {
    params: { page: 1, limit: 50, sortBy: 'newest' },
  });
  return data.jobs || [];
}

/**
 * Create a new job role (Admin only on backend).
 */
export async function createJob({ title, company, description, requiredSkills }) {
  const normalizedSkills = Array.isArray(requiredSkills)
    ? requiredSkills.map((s) => s.trim()).filter(Boolean)
    : String(requiredSkills || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  const { data } = await api.post('/jobs', {
    title: title?.trim(),
    company: company?.trim(),
    description: description?.trim(),
    requiredSkills: normalizedSkills,
  });

  return data.job;
}

/**
 * Update an existing job role (Admin only on backend).
 */
export async function updateJob(jobId, { title, company, description, requiredSkills }) {
  const normalizedSkills = Array.isArray(requiredSkills)
    ? requiredSkills.map((s) => s.trim()).filter(Boolean)
    : String(requiredSkills || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  const { data } = await api.patch(`/jobs/${jobId}`, {
    title: title?.trim(),
    company: company?.trim(),
    description: description?.trim(),
    requiredSkills: normalizedSkills,
  });

  return data.job;
}

/**
 * Toggle job active/inactive status (Admin only on backend).
 */
export async function toggleJobStatus(jobId, currentIsActive = true) {
  if (currentIsActive) {
    const { data } = await api.delete(`/jobs/${jobId}`);
    return data.job;
  }
  const { data } = await api.patch(`/jobs/${jobId}`, { isActive: true });
  return data.job;
}
