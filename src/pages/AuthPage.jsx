import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const tabStyles = 'text-sm font-semibold px-6 py-3 rounded-full transition-all duration-300';

const runAuthAction = async (action) => {
  try {
    await action();
  } catch (error) {
    if (!error?.code) throw error;
  }
};

export default function AuthPage() {
  const { isDark } = useTheme();
  const {
    user,
    authReady,
    authLoading,
    authError,
    notification,
    loginWithEmail,
    registerWithEmail,
    signInWithGoogle,
    resetPassword,
    clearError,
  } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();
  const requestedPath = location.state?.from?.pathname;
  const from = requestedPath && requestedPath !== '/' && requestedPath !== '/login'
    ? requestedPath
    : '/recruiter';

  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [view, setView] = useState('main');

  useEffect(() => {
    if (authReady && user) navigate(from, { replace: true });
  }, [authReady, user, from, navigate]);

  useEffect(() => {
    clearError();
  }, [mode, view, clearError]);

  const header = useMemo(() => {
    if (view === 'reset') return 'Reset your password';
    if (mode === 'signup') return 'Create your premium recruiter account';
    return 'Sign in to access advanced GitHub hiring insights';
  }, [mode, view]);

  const description = useMemo(() => {
    if (view === 'reset') return 'Enter your email and we’ll send a secure reset link instantly.';
    if (mode === 'signup') return 'Build your AI recruiting dashboard with secure access and premium tools.';
    return 'Use your email or continue with Google to unlock the full recruiter experience.';
  }, [mode, view]);

  const handleLogin = (event) => {
    event.preventDefault();
    return runAuthAction(() => loginWithEmail(email, password, remember));
  };

  const handleRegister = (event) => {
    event.preventDefault();
    if (password !== confirmPassword) return;
    return runAuthAction(() => registerWithEmail(email, password, remember));
  };

  const handleReset = (event) => {
    event.preventDefault();
    return runAuthAction(() => resetPassword(email));
  };

  const handleGoogle = () => runAuthAction(() => signInWithGoogle());

return (
    <div
      className={`w-full min-h-screen overflow-hidden ${isDark ? 'text-white' : 'text-slate-900'} ${isDark ? 'bg-[#050816]' : 'bg-slate-100'}`}
    >
      {/* Premium fullscreen ambience */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="pointer-events-none absolute -left-40 top-0 h-[520px] w-[720px] rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="pointer-events-none absolute right-[-120px] top-[-120px] h-[620px] w-[760px] rounded-full bg-violet-500/10 blur-3xl" />
        <div className="pointer-events-none absolute left-[10%] bottom-[-220px] h-[560px] w-[760px] rounded-full bg-fuchsia-500/8 blur-3xl" />

        <div className="pointer-events-none absolute left-1/2 top-10 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="pointer-events-none absolute right-16 top-32 h-56 w-56 rounded-full bg-violet-500/15 blur-3xl" />

        <div className="pointer-events-none absolute inset-0 opacity-[0.25] [background-image:radial-gradient(circle_at_1px_1px,rgba(0,217,255,0.35)_1px,transparent_0)] [background-size:28px_28px]" />

        <div className="pointer-events-none absolute -top-40 left-[-120px] h-[520px] w-[520px] rounded-full bg-cyan-400/10 blur-3xl animate-[blobFloat_8s_ease-in-out_infinite]" />
        <div className="pointer-events-none absolute -bottom-40 right-[-160px] h-[580px] w-[580px] rounded-full bg-fuchsia-400/10 blur-3xl animate-[blobFloat_10s_ease-in-out_infinite]" />
      </div>

      {/* Premium fullscreen 2-column layout */}
      <div className="relative w-full min-h-screen px-6 md:px-10 py-10 pt-16 md:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="mx-auto w-full max-w-[1600px] min-h-[calc(100vh-120px)]"
        >
          <style>{`
            @keyframes blobFloat { 0% { transform: translate3d(0,0,0) } 50% { transform: translate3d(0,18px,0) } 100% { transform: translate3d(0,0,0) } }
            @keyframes particleDrift { 0% { transform: translate3d(0,0,0); opacity:.35 } 50% { transform: translate3d(0,-16px,0); opacity:.55 } 100% { transform: translate3d(0,0,0); opacity:.35 } }
            @keyframes shimmerX { 0% { transform: translateX(-30%) } 100% { transform: translateX(30%) } }
          `}</style>

          <div className="grid grid-cols-12 gap-10 items-stretch">
            {/* LEFT premium hero */}
            <section className="col-span-12 lg:col-span-7">
              <div className="relative h-full rounded-[2.5rem] border border-white/5 bg-[#091025]/35 backdrop-blur-xl overflow-hidden">
                <div className="absolute inset-0 opacity-80">
                  <div className="absolute -left-16 top-10 h-72 w-72 rounded-full bg-cyan-400/12 blur-2xl" />
                  <div className="absolute right-[-90px] top-[-70px] h-80 w-80 rounded-full bg-violet-400/12 blur-2xl" />
                  <div className="absolute left-[-60px] bottom-[-110px] h-[420px] w-[420px] rounded-full bg-fuchsia-400/10 blur-2xl" />
                </div>

                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,217,255,0.16),transparent_52%),radial-gradient(ellipse_at_left,rgba(168,85,247,0.10),transparent_45%),radial-gradient(ellipse_at_right,rgba(236,72,153,0.08),transparent_55%)]" />

                {/* Subtle grid */}
                <div className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:linear-gradient(to_right,rgba(0,217,255,0.45)_1px,transparent_1px),linear-gradient(to_bottom,rgba(168,85,247,0.35)_1px,transparent_1px)] [background-size:54px_54px]" />

                {/* Ambient particles */}
                <div className="pointer-events-none absolute inset-0">
                  {[...Array(18)].map((_, idx) => {
                    const left = 6 + (idx * 9) % 88;
                    const top = 10 + (idx * 11) % 78;
                    const delay = (idx % 6) * 0.16;
                    const size = 2 + (idx % 5);
                    const opacity = 0.22 + (idx % 6) * 0.07;
                    return (
                      <div
                        key={idx}
                        className="absolute rounded-full bg-cyan-300/70 blur-[0.5px]"
                        style={{
                          left: `${left}%`,
                          top: `${top}%`,
                          width: `${size}px`,
                          height: `${size}px`,
                          opacity,
                          animation: `particleDrift ${5 + (idx % 6)}s ease-in-out ${delay}s infinite`,
                        }}
                      />
                    );
                  })}
                </div>

                <div className="relative h-full p-8 sm:p-10 lg:p-12 flex flex-col justify-between">
                  <div className="space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_18px_rgba(0,217,255,0.65)]" />
                      <p className="text-xs uppercase tracking-[0.28em] ${isDark ? 'text-cyan-200/90' : 'text-cyan-700/90'}">AI AUTHENTICATION</p>
                    </div>

                    <h1 className="text-[2.55rem] leading-[1.05] font-extrabold">
                      <span className={`block ${isDark ? 'text-white' : 'text-slate-900'}`}>Welcome to</span>
                      <span className="block gradient-text text-[2.95rem] sm:text-[3.3rem]">GitHub Recruiter AI</span>
                    </h1>

                    <p className={`max-w-xl text-sm sm:text-base leading-relaxed ${isDark ? 'text-gray-300/90' : 'text-slate-700'}`}>
                      Secure, explainable access to AI-powered hiring intelligence—built for speed, clarity, and premium recruiter workflows.
                    </p>

                    {/* Premium minimal feature stack */}
                    <div className="pt-2">
                      <p className="text-sm sm:text-base text-gray-300/90 leading-relaxed">
                        AI-powered hiring intelligence for modern recruiters and developers.
                      </p>

                      <div className="mt-6 flex flex-wrap gap-2">
                        {[
                          'AI Matching',
                          'Smart Analysis',
                          'GitHub Intelligence',
                          'Recruiter Insights',
                        ].map((label) => (
                          <div
                            key={label}
                            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-cyan-200/90 shadow-[0_0_24px_rgba(0,217,255,0.10)]"
                          >
                            {label}
                          </div>
                        ))}
                      </div>

                      <div className="mt-6 rounded-3xl border border-white/10 bg-gradient-to-r from-cyan-500/10 via-violet-500/10 to-fuchsia-500/10 p-5 shadow-[0_0_80px_rgba(0,217,255,0.06)]">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs uppercase tracking-[0.26em] text-cyan-200/80">Trusted by</p>
                            <p className="mt-1 text-2xl font-extrabold text-white">Modern Recruiters</p>
                            <p className="mt-2 text-sm text-gray-300/90">10K+ profiles analyzed with explainable signals.</p>
                          </div>
                          <div className="relative h-12 w-12 rounded-3xl bg-[#06112d]/60 border border-white/10 flex items-center justify-center shadow-[0_0_30px_rgba(0,217,255,0.10)]">
                            <div className="absolute inset-0 rounded-3xl bg-[radial-gradient(circle_at_35%_35%,rgba(0,217,255,0.35),transparent_60%)]" />
                            <span className="relative text-xl">⚡</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                    <div className="space-y-4">
                    <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-cyan-500/8 via-violet-500/8 to-fuchsia-500/8 p-5">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 h-10 w-10 rounded-2xl bg-[#06112d]/70 border border-white/10 flex items-center justify-center shadow-[0_0_28px_rgba(0,217,255,0.08)]">
                          <span className={`text-cyan-200 ${isDark ? '' : 'text-cyan-800'}`}>🔎</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}">Explainable Scoring</p>
                          <p className={`text-xs leading-relaxed ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
                            Transparent signals to help recruiters make faster, more confident decisions.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* RIGHT auth card (form stays intact) */}
            <section className="col-span-12 lg:col-span-5">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: 'easeOut', delay: 0.05 }}
                className={`relative h-full overflow-hidden rounded-[2.5rem] border border-cyan-500/15 p-6 shadow-[0_0_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-10 ${
                  isDark ? 'bg-[#091025]/80' : 'bg-white/80 shadow-sm'
                }`}
              >
                <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-cyan-400 via-purple-500 to-fuchsia-500 opacity-90" />
                <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,rgba(0,217,255,0.16),transparent_52%),radial-gradient(ellipse_at_right,rgba(168,85,247,0.12),transparent_45%),radial-gradient(ellipse_at_left,rgba(236,72,153,0.10),transparent_55%)]" />

                <div className="relative space-y-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm uppercase tracking-[0.3em] text-cyan-400/80">Auth Portal</p>
                      <h2 className="mt-2 text-xl font-semibold text-white">{header}</h2>
                    </div>

                    <div className="flex gap-2 rounded-full bg-white/5 p-1">
                      <button
                        type="button"
                        onClick={() => {
                          setMode('login');
                          setView('main');
                        }}
                        className={`${tabStyles} ${
                          mode === 'login'
                            ? 'bg-cyan-500/15 text-cyan-300 shadow-[0_0_20px_rgba(0,217,255,0.16)]'
                            : 'bg-white/5 text-gray-300 hover:bg-white/10'
                        }`}
                      >
                        Sign In
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('signup');
                          setView('main');
                        }}
                        className={`${tabStyles} ${
                          mode === 'signup'
                            ? 'bg-violet-500/15 text-violet-300 shadow-[0_0_20px_rgba(168,85,247,0.16)]'
                            : 'bg-white/5 text-gray-300 hover:bg-white/10'
                        }`}
                      >
                        Register
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-gray-300">{description}</p>

                  {notification && (
                    <div className="rounded-2xl border border-cyan-500/10 bg-cyan-500/10 p-3 text-sm text-cyan-200">
                      {notification}
                    </div>
                  )}

                  {authError && (
                    <div className="rounded-2xl border border-red-500/10 bg-red-500/10 p-3 text-sm text-red-300">
                      {authError}
                    </div>
                  )}

                  <form
                    className="space-y-4"
                    onSubmit={view === 'reset' ? handleReset : mode === 'signup' ? handleRegister : handleLogin}
                  >
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300">Email address</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="you@example.com"
                        required
                        className="w-full rounded-3xl border border-white/10 bg-[#071025]/90 px-4 py-3 text-white outline-none transition duration-200 focus:border-cyan-400/60"
                      />
                    </div>

                    {view !== 'reset' && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-sm font-medium text-gray-300">Password</label>
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="text-xs text-cyan-300 hover:text-white"
                          >
                            {showPassword ? 'Hide' : 'Show'}
                          </button>
                        </div>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          placeholder="Enter password"
                          required
                          className="w-full rounded-3xl border border-white/10 bg-[#071025]/90 px-4 py-3 text-white outline-none transition duration-200 focus:border-cyan-400/60"
                        />
                      </div>
                    )}

                    {mode === 'signup' && view === 'main' && (
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Confirm password</label>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(event) => setConfirmPassword(event.target.value)}
                          placeholder="Repeat password"
                          required
                          className="w-full rounded-3xl border border-white/10 bg-[#071025]/90 px-4 py-3 text-white outline-none transition duration-200 focus:border-violet-400/60"
                        />
                      </div>
                    )}

                    {view === 'main' && (
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <label className="flex items-center gap-2 text-sm text-gray-300">
                          <input
                            type="checkbox"
                            checked={remember}
                            onChange={(event) => setRemember(event.target.checked)}
                            className="h-4 w-4 rounded border-white/10 bg-[#071025]/90 text-cyan-400 focus:ring-cyan-400"
                          />
                          Remember me
                        </label>
                        <button
                          type="button"
                          onClick={() => setView('reset')}
                          className="text-sm text-cyan-300 hover:text-white"
                        >
                          Forgot password?
                        </button>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full rounded-3xl bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_30px_rgba(0,217,255,0.16)] transition duration-200 hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {authLoading
                        ? 'Processing...'
                        : view === 'reset'
                          ? 'Send reset link'
                          : mode === 'signup'
                            ? 'Create account'
                            : 'Sign in'}
                    </button>
                  </form>

                  {view === 'main' && (
                    <div className="space-y-4">
                      <div className="relative text-center text-xs text-gray-500">
                        <span className="bg-[#091025]/80 px-3">or continue with</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleGoogle}
                        disabled={authLoading}
                        className="flex w-full items-center justify-center gap-3 rounded-3xl border border-white/10 bg-[#06112d]/90 px-4 py-3 text-sm text-white transition duration-200 hover:bg-[#07203f] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <span className="text-lg">G</span>
                        {authLoading ? 'Opening Google sign-in…' : 'Continue with Google'}
                      </button>
                    </div>
                  )}

                  <div className="flex flex-col gap-3 text-center text-sm text-gray-400 sm:flex-row sm:justify-between">
                    {view === 'reset' ? (
                      <button
                        type="button"
                        onClick={() => setView('main')}
                        className="text-cyan-300 hover:text-white focus:outline-none"
                      >
                        Back to login
                      </button>
                    ) : (
                      <p>
                        {mode === 'login' ? 'New to the platform?' : 'Already registered?'}{' '}
                        <button
                          type="button"
                          onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                          className="font-semibold text-cyan-300 hover:text-white focus:outline-none"
                        >
                          {mode === 'login' ? 'Create an account' : 'Sign in'}
                        </button>
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

