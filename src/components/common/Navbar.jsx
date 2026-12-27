import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const { user, signOutUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { to: '/', label: 'Home' },
    { to: '/candidate', label: 'Candidate' },
    { to: '/recruiter', label: 'Recruiter' },
    { to: '/recruiter/submissions/create', label: 'GitHub Submission' },
    { to: '/compare', label: 'Compare' },
  ];

  const profileLabel = user?.displayName || user?.email?.split('@')[0] || 'User';

  return (
    <nav className={
      `fixed top-0 left-0 right-0 z-50 px-4 py-3 sm:px-6 lg:px-8 flex items-center justify-between gap-3
      ${isDark ? 'bg-dark-900/90 border-b border-white/5' : 'bg-white/90 border-b border-gray-100'} backdrop-blur-xl shadow-black/10`
    }>
      <Link to="/" className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center text-white font-black text-sm">
          GR
        </div>
        <div>
          <p className={`font-bold text-sm leading-none ${isDark ? 'text-white' : 'text-gray-900'}`}>
            GitHub Recruiter
          </p>
          <p className="text-xs text-cyan-400">AI-Powered Platform</p>
        </div>
      </Link>

      <div className="hidden md:flex items-center gap-1">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={
              `px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
              ${location.pathname === link.to
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                : isDark
                  ? 'text-gray-400 hover:text-white hover:bg-white/5'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }
            `}
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-3 relative">
        <button
          onClick={toggleTheme}
          className={
            `w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all duration-200
            ${isDark ? 'bg-dark-800 text-yellow-400 hover:bg-dark-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`
          }
          aria-label="Toggle theme"
        >
          {isDark ? '☀️' : '🌙'}
        </button>

        {user ? (
          <div className="relative">
            <button
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#060d22]/90 px-3 py-2 text-sm text-white shadow-[0_0_20px_rgba(0,217,255,0.12)] transition hover:border-cyan-500/40"
            >
              <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-cyan-500/20 text-sm text-cyan-200">
                {user.photoURL ? <img src={user.photoURL} alt="avatar" className="h-full w-full object-cover" /> : profileLabel.charAt(0).toUpperCase()}
              </span>
              <span className="hidden sm:inline">{profileLabel}</span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-[110%] z-50 w-56 rounded-3xl border border-white/10 bg-[#08102a]/95 p-3 shadow-[0_30px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl">
                <div className="space-y-2">
                  <div className="rounded-2xl bg-white/5 p-3 text-xs text-gray-400">
                    Signed in as <span className="font-semibold text-white">{profileLabel}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('/recruiter');
                    }}
                    className="w-full rounded-2xl px-3 py-2 text-left text-sm text-gray-200 hover:bg-white/5"
                  >
                    Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('/compare');
                    }}
                    className="w-full rounded-2xl px-3 py-2 text-left text-sm text-gray-200 hover:bg-white/5"
                  >
                    Compare
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setMenuOpen(false);
                      await signOutUser();
                      navigate('/');
                    }}
                    className="w-full rounded-2xl px-3 py-2 text-left text-sm text-red-300 hover:bg-red-500/10"
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => navigate('/login', { state: { from: location } })}
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
}