import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function Landing() {
  const { isDark } = useTheme();

  const features = [
    { icon: '🤖', title: 'AI-Powered Analysis', desc: 'GPT-powered insights for every GitHub profile' },
    { icon: '📊', title: 'Smart Ranking', desc: 'Auto-rank candidates by skills and experience' },
    { icon: '⚖️', title: 'Bulk Compare', desc: 'Compare multiple developers side-by-side' },
    { icon: '📁', title: 'Bulk Upload', desc: 'Upload CSV/TXT with hundreds of usernames' },
    { icon: '🎯', title: 'Shortlisting', desc: 'AI-driven candidate shortlisting system' },
    { icon: '💬', title: 'Interview Questions', desc: 'Auto-generate technical interview questions' },
  ];

  return (
    <div className={`min-h-screen w-full ${isDark ? 'animated-bg' : 'bg-gray-50'}`}>
      <div className="max-w-6xl mx-auto px-6 pt-32 pb-20">

        {/* Hero */}
        <div className="text-center animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-500/20 bg-cyan-500/5 text-cyan-400 text-xs font-medium mb-8">
            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
            AI-Powered GitHub Intelligence Platform
          </div>

          <h1 className={`text-5xl sm:text-7xl font-black mb-6 leading-none ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Hire Better<br />
            <span className="gradient-text">Developers</span><br />
            Faster
          </h1>

          <p className={`text-xl max-w-2xl mx-auto mb-10 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Analyze, rank, and shortlist GitHub candidates automatically using AI. Stop manually checking profiles — let the platform do it for you.
          </p>

          <div className="flex items-center gap-4 justify-center flex-wrap">
            <Link
              to="/recruiter"
              className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold rounded-2xl hover:opacity-90 hover:scale-105 transition-all duration-200 text-sm"
            >
              🚀 Start Recruiting
            </Link>
            <Link
              to="/candidate"
              className={`
                px-8 py-4 font-bold rounded-2xl border text-sm transition-all duration-200
                ${isDark
                  ? 'border-white/10 text-white hover:border-cyan-500/50 hover:bg-cyan-500/5'
                  : 'border-gray-200 text-gray-900 hover:border-cyan-500 hover:bg-cyan-50'
                }
              `}
            >
              👤 Analyze My Profile
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-24">
          {features.map((f, i) => (
            <div
              key={i}
              className={`
                p-6 rounded-2xl border card-hover
                ${isDark ? 'bg-dark-800/80 border-white/5' : 'bg-white border-gray-100 shadow-sm'}
              `}
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className={`font-bold text-sm mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {f.title}
              </h3>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Stats bar */}
        <div className={`
          grid grid-cols-3 gap-4 mt-16 p-6 rounded-3xl border
          ${isDark ? 'bg-dark-800/80 border-white/5' : 'bg-white border-gray-100 shadow-sm'}
        `}>
          {[
            { label: 'Candidates Analyzed', value: '50K+' },
            { label: 'Companies Using', value: '200+' },
            { label: 'Time Saved per Hire', value: '10hrs' },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <p className="text-3xl font-black gradient-text">{s.value}</p>
              <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
