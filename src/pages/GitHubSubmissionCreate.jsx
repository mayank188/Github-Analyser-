import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { createSubmissionForm } from '../services/submissionsService';

function Qr({ value, size = 96 }) {
  const grid = 11;
  const seed = (value || '').length;
  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'grid',
        gridTemplateColumns: `repeat(${grid}, 1fr)`,
        gridTemplateRows: `repeat(${grid}, 1fr)`,
        gap: 1,
        padding: 6,
        background: 'transparent',
        borderRadius: 12,
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      {Array.from({ length: grid * grid }).map((_, i) => {
        const r = Math.floor(i / grid);
        const c = i % grid;
        const v = (r * 31 + c * 17 + seed) % 7;
        const on = v === 0 || (r === c && v === 3);
        return (
          <div key={i} style={{ background: on ? '#0ea5e9' : 'transparent', borderRadius: 1 }} />
        );
      })}
    </div>
  );
}

export default function GitHubSubmissionCreate() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [autoCloseAfterDeadline, setAutoCloseAfterDeadline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [created, setCreated] = useState(null);

  const [toast, setToast] = useState(null);
  const showToast = (t) => {
    setToast(t);
    setTimeout(() => setToast(null), 2500);
  };

  const onGenerate = async () => {
    console.log('[GitHubSubmissionCreate] Form submitted');

    setError('');
    setCreated(null);

    const t = title.trim();
    if (!t) {
      setError('Title is required.');
      return;
    }
    if (!user) {
      setError('Please sign in.');
      return;
    }

    setLoading(true);
    try {
      console.log('[GitHubSubmissionCreate] Firestore write started (delegated to service)');
      const res = await createSubmissionForm({
        title: t,
        companyName: companyName.trim() || null,
        description: description.trim() || null,
        deadline: deadline ? new Date(deadline).toISOString() : null,
        autoCloseAfterDeadline,
        recruiterId: user.uid || null,
      });

      console.log('[GitHubSubmissionCreate] Returned response', res);

      if (!res?.success || !res?.id || !res?.link) {
        throw new Error('Failed to generate submission link.');
      }

      console.log('[GitHubSubmissionCreate] Generated document ID', res.id);
      console.log('[GitHubSubmissionCreate] Generated public URL', res.link);

      setCreated(res);
      showToast({ type: 'success', message: 'Public link generated.' });
    } catch (e) {
      console.error('[GitHubSubmissionCreate] Caught error', e);
      setError(e?.message || 'Failed to create submission link.');
      showToast({ type: 'error', message: e?.message || 'Link generation failed.' });
    } finally {
      setLoading(false);
    }
  };

  const publicUrl = created?.link || '';

  return (
    <div className={`min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 ${isDark ? 'bg-dark-900' : 'bg-gray-50'}`}>
      {toast && (
        <div
          className={`fixed top-24 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-xl text-sm border shadow-sm ${isDark ? 'bg-dark-800 border-white/10' : 'bg-white border-gray-100'}`}
        >
          <div className={toast.type === 'success' ? 'text-cyan-400' : 'text-red-400'}>
            {toast.type === 'success' ? '✓ ' : '✕ '} {toast.message}
          </div>
        </div>
      )}
      <div className="w-full max-w-3xl mx-auto">
        <div className="mb-8">
          <p className={`text-xs font-semibold uppercase tracking-[0.25em] ${isDark ? 'text-cyan-300/80' : 'text-cyan-600/80'}`}>
            Recruiter Tools
          </p>
          <h1 className={`mt-2 text-3xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>
            GitHub Submission Links
          </h1>
          <p className={`mt-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Create a unique public link. Candidates submit only their GitHub username.
          </p>
        </div>

        <div className={`rounded-[2rem] border p-6 sm:p-8 ${isDark ? 'bg-dark-800 border-white/10' : 'bg-white border-gray-100 shadow-sm'}`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={`text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>
                Title
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Frontend Developer Internship 2026"
                className={`mt-2 w-full px-4 py-3 rounded-xl outline-none border text-sm transition
                  ${isDark ? 'bg-dark-900/40 border-white/10 text-white placeholder-gray-600 focus:border-cyan-500/40' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-cyan-500/50'}`}
              />
            </div>

            <div>
              <label className={`text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>
                Company Name (optional)
              </label>
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company / Team"
                className={`mt-2 w-full px-4 py-3 rounded-xl outline-none border text-sm transition
                  ${isDark ? 'bg-dark-900/40 border-white/10 text-white placeholder-gray-600 focus:border-cyan-500/40' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-cyan-500/50'}`}
              />
            </div>

            <div>
              <label className={`text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>
                Deadline (optional)
              </label>
              <input
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className={`mt-2 w-full px-4 py-3 rounded-xl outline-none border text-sm transition
                  ${isDark ? 'bg-dark-900/40 border-white/10 text-white placeholder-gray-600 focus:border-cyan-500/40' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-cyan-500/50'}`}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={`text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>
                Description (optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short role description"
                rows={4}
                className={`mt-2 w-full px-4 py-3 rounded-xl outline-none border text-sm transition
                  ${isDark ? 'bg-dark-900/40 border-white/10 text-white placeholder-gray-600 focus:border-cyan-500/40' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-cyan-500/50'}`}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={autoCloseAfterDeadline}
                  onChange={(e) => setAutoCloseAfterDeadline(e.target.checked)}
                  className="w-4 h-4 accent-cyan-500"
                />
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Auto close after deadline (placeholder)
                </span>
              </label>
            </div>
          </div>

          {error && (
            <div className={`mt-5 p-3 rounded-xl border text-sm ${isDark ? 'bg-red-500/10 border-red-500/20 text-red-300' : 'bg-red-50 border-red-200 text-red-700'}`}>
              {error}
            </div>
          )}

          <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <button
              onClick={onGenerate}
              disabled={loading}
              className={`px-6 py-3 rounded-xl text-sm font-semibold text-white transition
                bg-gradient-to-r from-cyan-500 to-purple-600 hover:opacity-95 disabled:opacity-50`}
            >
              {loading ? 'Generating…' : 'Generate Link'}
            </button>

            <button
              onClick={() => navigate('/recruiter')}
              className={`px-6 py-3 rounded-xl text-sm font-semibold border transition
                ${isDark ? 'border-white/10 bg-black/10 text-gray-200 hover:border-cyan-500/30' : 'border-gray-200 bg-white text-gray-700 hover:border-cyan-400/50'}`}
            >
              Back to Dashboard
            </button>
          </div>

          {created?.id && (
            <div className={`mt-6 p-4 rounded-2xl border ${isDark ? 'bg-dark-900 border-white/10' : 'bg-gray-50 border-gray-100'}`}>
              <p className={`text-xs font-semibold uppercase tracking-[0.25em] ${isDark ? 'text-cyan-300/80' : 'text-cyan-600/80'}`}>
                Your Public Link
              </p>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-center">
                <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                  <input
                    readOnly
                    value={publicUrl}
                    className={`flex-1 px-4 py-3 rounded-xl outline-none border text-sm
                      ${isDark ? 'bg-dark-800 border-white/10 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        console.log('[GitHubSubmissionCreate] Copy Link', publicUrl);
                        navigator.clipboard?.writeText(publicUrl);
                      }}
                      className={`px-4 py-3 rounded-xl text-sm font-semibold text-white transition
                        bg-gradient-to-r from-cyan-500 to-purple-600 hover:opacity-95`}
                    >
                      Copy Link
                    </button>

                    <button
                      onClick={() => {
                        console.log('[GitHubSubmissionCreate] Open Link', publicUrl);
                        window.open(publicUrl, '_blank', 'noopener,noreferrer');
                      }}
                      className={`px-4 py-3 rounded-xl text-sm font-semibold border transition
                        ${isDark ? 'border-white/10 bg-black/10 text-gray-200 hover:border-cyan-500/30' : 'border-gray-200 bg-white text-gray-700 hover:border-cyan-400/50'}`}
                    >
                      Open Link
                    </button>
                  </div>
                </div>

                <div className="flex justify-start sm:justify-end">
                  <div className="flex flex-col items-start sm:items-end gap-2">
                    <p className={`text-xs ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>QR</p>
                    <Qr value={publicUrl} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

