import api from './api';
import {
  MOCK_ADMIN_ANALYTICS,
  MOCK_INTERVIEW_BANK,
} from './mockData';

const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Upload a PDF resume and jobRoleId as FormData to POST /api/scans.
 */
export async function uploadResumeScan(file, jobRoleId) {
  if (!jobRoleId) {
    throw new Error('Please select a target job role before running an analysis.');
  }
  if (!file) {
    throw new Error('Please attach a PDF resume file (max 5MB).');
  }
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('Only PDF files (.pdf) are supported for resume scanning.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Resume file size exceeds the 5MB maximum limit.');
  }

  const formData = new FormData();
  formData.append('resume', file);
  formData.append('jobRoleId', jobRoleId);

  const { data } = await api.post('/scans', formData);

  return data.scan || data;
}

/**
 * Fetch the authenticated user's resume scan history from GET /api/scans/my.
 */
export async function getMyScans() {
  const { data } = await api.get('/scans/my');
  return data.scans || [];
}

/**
 * Backwards-compatible wrapper used by StudentDashboard.
 */
export async function getStudentScans() {
  return getMyScans();
}

/**
 * Backwards-compatible wrapper used by StudentDashboard.
 */
export async function analyzeResume({ jobRoleId, file }) {
  return uploadResumeScan(file, jobRoleId);
}

/**
 * Fetch batch-level readiness analytics for Placement Officers (Admin).
 * (Day 5 will wire this to GET /api/admin/analytics.)
 */
export async function getAdminAnalytics() {
  await delay();
  return { ...MOCK_ADMIN_ANALYTICS };
}

/**
 * Fetch 5 structured mock interview questions for a given JobRole.
 * (Day 5 will wire this to POST /api/interviews/start.)
 */
export async function getInterviewQuestions(jobRoleId) {
  await delay();
  return MOCK_INTERVIEW_BANK[jobRoleId] || MOCK_INTERVIEW_BANK.default;
}

/**
 * Submit a mock interview answer and receive simulated AI feedback & score (0-10).
 */
export async function submitInterviewTurn({ question, answer }) {
  await delay(450);

  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount < 5) {
    throw new Error('Please write at least 5 words so the evaluator can assess your reasoning.');
  }

  const hasExample = /example|project|built|implemented|schema|index|cookie|api|async/i.test(
    answer
  );
  const baseScore = Math.min(9, 5 + Math.floor(wordCount / 15) + (hasExample ? 1 : 0));

  const feedback =
    baseScore >= 8
      ? 'Clear, structured technical explanation with concrete implementation detail. Mention edge-case handling or failure modes to push for a 10/10.'
      : 'Good core concept coverage. Strengthen your answer by walking through a concrete architecture example, trade-offs, and how you verify correctness.';

  return {
    question,
    answer: answer.trim(),
    score: baseScore,
    feedback,
  };
}
