import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchUser, fetchRepos } from '../services/githubService';
import {
  getSubmissionById,
  submitGitHubUsername,
} from '../services/submissionsService';
import { useTheme } from '../context/ThemeContext';

export default function GitHubSubmissionPublic() {
  const { isDark } = useTheme();
  const { formId } = useParams();

  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [existingHint, setExistingHint] = useState('');

  useEffect(() => {
    let alive = true;

    // Defer UI state updates to the microtask queue to avoid setting state
    // directly in the effect body (react-hooks/set-state-in-effect).
    queueMicrotask(() => {
      if (!alive) return;
      setLoading(true);
      setError('');
      setSuccess('');
      setExistingHint('');
    });

    getSubmissionById(formId)
      .then((f) => {
        if (!alive) return;
        setForm(f);
      })
      .catch(() => {
        if (!alive) return;
        setError('Submission form not found.');
        setSuccess('');
        setExistingHint('');
        setForm(null);
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [formId]);

  const deadlineText = useMemo(() => {
    const raw = form?.deadline;
    if (!raw) return null;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleString();
  }, [form?.deadline]);

  const onSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');
    setExistingHint('');

    const u = username.trim();
    if (!u) {
      setError('GitHub username is required.');
      return;
    }

    setSubmitting(true);
    try {
      // Validate GitHub user exists (lightweight)
      await fetchUser(u);
      // Also hit repos endpoint so that later analysis has confidence (optional)
      await fetchRepos(u);

      const res = await submitGitHubUsername({ formId, githubUsername: u });
      setSuccess(res?.message || 'Submitted successfully.');
      if (res?.duplicate) setExistingHint('This username was already submitted for this form.');
      setUsername('');
    } catch (err) {
      if (err?.code === 'DUPLICATE') {
        setExistingHint('Already submitted.');
        setSuccess('Submission updated.');
        setUsername('');
      } else if (err?.message === 'NOT_FOUND') {
        setError('GitHub user not found.');
      } else if (err?.message === 'RATE_LIMIT') {
        setError('GitHub rate limit hit. Please try again in a moment.');
      } else {
        setError(err?.message || 'Failed to submit.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center px-4 ${isDark ? 'bg-dark-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl border border-cyan-500/30 border-t-cyan-500 animate-spin mx-auto" />
          <p className={`mt-4 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Loading submission…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`min-h-screen flex items-center justify-center px-4 ${isDark ? 'bg-dark-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
        <div className={`max-w-md w-full rounded-3xl border p-6 ${isDark ? 'bg-dark-800 border-white/10' : 'bg-white border-gray-100 shadow-sm'}`}>
          <h1 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Submission unavailable</h1>
          <p className={`mt-2 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen px-4 py-10 flex items-center justify-center ${isDark ? 'bg-dark-900' : 'bg-gray-50'}`}>
      <div className={`w-full max-w-xl rounded-[2rem] border p-6 sm:p-8 ${isDark ? 'bg-dark-800/70 border-white/10' : 'bg-white border-gray-100 shadow-sm'}`}>
        <div className="mb-6">
          <p className={`text-xs font-semibold uppercase tracking-[0.25em] ${isDark ? 'text-cyan-300/80' : 'text-cyan-600/80'}`}>
            Candidate Submission
          </p>
          <h1 className={`mt-2 text-2xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>{form?.title || 'Untitled'}</h1>
          {form?.companyName && (
            <p className={`mt-2 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{form.companyName}</p>
          )}
          {form?.description && (
            <p className={`mt-3 text-sm leading-relaxed whitespace-pre-wrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {form.description}
            </p>
          )}
          {deadlineText && (
            <p className={`mt-3 text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Deadline: {deadlineText}
            </p>
          )}
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className={`text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>
              GitHub Username
            </label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. johndoe"
              className={`mt-2 w-full px-4 py-3 rounded-xl outline-none border text-sm transition
                ${isDark ? 'bg-dark-900/40 border-white/10 text-white placeholder-gray-600 focus:border-cyan-500/40' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-cyan-500/50'}`}
              autoComplete="off"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={submitting}
              className={`flex-1 px-4 py-3 rounded-xl text-sm font-semibold text-white transition
                bg-gradient-to-r from-cyan-500 to-purple-600 hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {submitting ? 'Submitting…' : 'Submit'}
            </button>
          </div>

          {error && (
            <div className={`p-3 rounded-xl border text-sm ${isDark ? 'bg-red-500/10 border-red-500/20 text-red-300' : 'bg-red-50 border-red-200 text-red-700'}`}>
              {error}
            </div>
          )}
          {existingHint && (
            <div className={`p-3 rounded-xl border text-sm ${isDark ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-200' : 'bg-yellow-50 border-yellow-200 text-yellow-800'}`}>
              {existingHint}
            </div>
          )}
          {success && (
            <div className={`p-3 rounded-xl border text-sm ${isDark ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-200' : 'bg-cyan-50 border-cyan-200 text-cyan-800'}`}>
              {success}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

