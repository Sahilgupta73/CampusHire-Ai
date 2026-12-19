import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Award,
  Bot,
  CheckCircle2,
  MessageSquareCode,
  RotateCcw,
  Send,
  User,
} from 'lucide-react';
import { getAllActiveJobs } from '../services/jobService';
import { getInterviewQuestions, submitInterviewTurn } from '../services/scanService';
import Loader from '../components/ui/Loader';
import ErrorBanner from '../components/ui/ErrorBanner';

export default function MockInterviewPage() {
  const [searchParams] = useSearchParams();
  const initialJobId = searchParams.get('jobId') || '';

  const [roles, setRoles] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(initialJobId);
  const [questions, setQuestions] = useState([]);
  const [turns, setTurns] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');

  const [loadingSetup, setLoadingSetup] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadSession = useCallback(
    async (jobIdToLoad) => {
      setLoadingSetup(true);
      setError('');
      try {
        const activeRoles = roles.length > 0 ? roles : await getAllActiveJobs();
        if (roles.length === 0) setRoles(activeRoles);

        const targetId = jobIdToLoad || selectedJobId || activeRoles[0]?._id || '';
        setSelectedJobId(targetId);

        const qs = await getInterviewQuestions(targetId);
        setQuestions(qs);
        setTurns([]);
        setCurrentIndex(0);
        setAnswer('');
      } catch (err) {
        setError(err.message || 'Unable to start mock interview session.');
      } finally {
        setLoadingSetup(false);
      }
    },
    [roles, selectedJobId]
  );

  useEffect(() => {
    loadSession(initialJobId);
    // Run on mount or initialJobId change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialJobId]);

  const handleRoleChange = (e) => {
    const nextId = e.target.value;
    setSelectedJobId(nextId);
    loadSession(nextId);
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    setError('');
    if (!answer.trim()) {
      setError('Please type your answer before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const currentQuestion = questions[currentIndex];
      const evaluatedTurn = await submitInterviewTurn({
        jobRoleId: selectedJobId,
        questionIndex: currentIndex,
        question: currentQuestion,
        answer,
      });

      setTurns((prev) => [...prev, evaluatedTurn]);
      setAnswer('');
      setCurrentIndex((prev) => prev + 1);
    } catch (err) {
      setError(err.message || 'Failed to evaluate your answer.');
    } finally {
      setSubmitting(false);
    }
  };

  const totalQuestions = questions.length || 5;
  const isCompleted = !loadingSetup && turns.length >= totalQuestions && totalQuestions > 0;
  const overallScore =
    turns.length > 0
      ? (turns.reduce((sum, t) => sum + t.score, 0) / turns.length).toFixed(1)
      : '0.0';

  const selectedRole = roles.find((r) => r._id === selectedJobId);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header & Role Selector */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquareCode className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h1 className="text-xl font-bold text-slate-900">
              AI Technical Mock Interview
            </h1>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Practice 5 role-specific technical questions with instant rubric feedback
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <label htmlFor="interview-role-select" className="sr-only">
            Select target job role for mock interview
          </label>
          <select
            id="interview-role-select"
            value={selectedJobId}
            onChange={handleRoleChange}
            disabled={loadingSetup || submitting}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            {roles.map((role) => (
              <option key={role._id} value={role._id}>
                {role.title} ({role.company})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => loadSession(selectedJobId)}
            disabled={loadingSetup || submitting}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Restart
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      {!loadingSetup && (
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>
              {selectedRole ? `${selectedRole.title} — ${selectedRole.company}` : 'Interview Session'}
            </span>
            <span className="text-indigo-700">
              {isCompleted
                ? `Completed (${totalQuestions} of ${totalQuestions})`
                : `Question ${Math.min(currentIndex + 1, totalQuestions)} of ${totalQuestions}`}
            </span>
          </div>
          <div className="mt-2 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{
                width: `${Math.round((turns.length / totalQuestions) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      <ErrorBanner message={error} onRetry={() => loadSession(selectedJobId)} />

      {loadingSetup ? (
        <Loader label="Preparing role-tailored interview questions..." />
      ) : (
        <div className="space-y-5">
          {/* Completed Turns (Chat History + Simulated AI Feedback Cards) */}
          {turns.map((turn, idx) => (
            <div key={idx} className="space-y-3">
              {/* Interviewer Question Bubble */}
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="rounded-2xl rounded-tl-none border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                    Question {idx + 1} of {totalQuestions}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-900">{turn.question}</p>
                </div>
              </div>

              {/* Student Answer Bubble */}
              <div className="flex items-start justify-end gap-3">
                <div className="max-w-2xl rounded-2xl rounded-tr-none bg-indigo-600 p-4 text-sm text-white shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-200">
                    Your Answer
                  </p>
                  <p className="mt-1 whitespace-pre-wrap">{turn.answer}</p>
                </div>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                  <User className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>

              {/* Simulated AI Feedback Card */}
              <div className="ml-11 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    AI Evaluation Feedback
                  </span>
                  <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                    Score: {turn.score} / 10
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-emerald-950">{turn.feedback}</p>
              </div>
            </div>
          ))}

          {/* Active Question Input Card */}
          {!isCompleted && questions[currentIndex] && (
            <div className="rounded-2xl border-2 border-indigo-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white">
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                    Question {currentIndex + 1} of {totalQuestions}
                  </span>
                  <h2 className="mt-2 text-base font-semibold text-slate-900">
                    {questions[currentIndex]}
                  </h2>
                </div>
              </div>

              <form onSubmit={handleSubmitAnswer} className="space-y-3">
                <div>
                  <label
                    htmlFor="interview-answer-input"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Your Technical Response <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="interview-answer-input"
                    rows={4}
                    aria-required="true"
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    disabled={submitting}
                    placeholder="Explain the core architecture, trade-offs, and give a concrete implementation example..."
                    className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-50"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    Tip: Mention concrete patterns, schemas, or edge cases for higher rubric scores.
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {submitting ? 'Evaluating...' : 'Submit Answer'}
                  </button>
                </div>
              </form>

              {submitting && <Loader label="Generating AI rubric feedback..." size="sm" />}
            </div>
          )}

          {/* Session Completion Summary */}
          {isCompleted && (
            <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-6 text-center shadow-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-white">
                <Award className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-3 text-xl font-bold text-slate-900">
                Mock Interview Complete!
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Overall Readiness Score across {totalQuestions} questions:
              </p>
              <p className="mt-2 text-4xl font-extrabold text-indigo-600">
                {overallScore} <span className="text-lg font-semibold text-slate-500">/ 10</span>
              </p>
              <button
                type="button"
                onClick={() => loadSession(selectedJobId)}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Practice Again
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
