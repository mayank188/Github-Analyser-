import { useTheme } from '../../context/ThemeContext';
import { getScoreColor, getScoreBg } from '../../utils/helpers';

export default function PortfolioScore({ score, level }) {
  const { isDark } = useTheme();

  const categories = [
    { label: 'Activity', key: 'activity', icon: '⚡' },
    { label: 'Projects', key: 'projects', icon: '📦' },
    { label: 'Consistency', key: 'consistency', icon: '📅' },
    { label: 'Diversity', key: 'diversity', icon: '🌐' },
    { label: 'Community', key: 'community', icon: '👥' },
    { label: 'Documentation', key: 'documentation', icon: '📝' },
  ];

  return (
    <div className={`
      p-6 rounded-3xl border animate-fade-in-up min-h-[320px]
      ${isDark ? 'bg-dark-800 border-white/5' : 'bg-white border-gray-100 shadow-sm'}
    `}>
      <div className="flex items-center justify-between mb-6">
        <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Portfolio Score
        </h3>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
          level === 'Senior' ? 'text-purple-400 bg-purple-500/10 border-purple-500/30' :
          level === 'Mid-Level' ? 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30' :
          level === 'Junior' ? 'text-green-400 bg-green-500/10 border-green-500/30' :
          'text-yellow-400 bg-yellow-500/10 border-yellow-500/30'
        }`}>
          {level}
        </span>
      </div>

      {/* Main score circle */}
      <div className="flex items-center gap-6 mb-6">
        <div className="relative w-24 h-24 shrink-0">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
            <circle
              cx="50" cy="50" r="40" fill="none"
              stroke="url(#scoreGrad)" strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 40}`}
              strokeDashoffset={`${2 * Math.PI * 40 * (1 - score.total / 100)}`}
              style={{ transition: 'stroke-dashoffset 1s ease' }}
            />
            <defs>
              <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00d9ff" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-2xl font-black ${getScoreColor(score.total)}`}>
              {score.total}
            </span>
            <span className="text-xs text-gray-500">{score.grade}</span>
          </div>
        </div>

        <div>
          <p className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {score.label}
          </p>
          <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Based on 6 key metrics
          </p>
        </div>
      </div>

      {/* Breakdown */}
      <div className="space-y-3">
        {categories.map(cat => {
          const val = score.breakdown[cat.key] || 0;
          return (
            <div key={cat.key}>
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {cat.icon} {cat.label}
                </span>
                <span className={`text-xs font-bold ${getScoreColor(val)}`}>
                  {val}/100
                </span>
              </div>
              <div className={`h-1.5 rounded-full ${isDark ? 'bg-dark-700' : 'bg-gray-100'} overflow-hidden`}>
                <div
                  className={`h-full rounded-full progress-bar ${getScoreBg(val)}`}
                  style={{ width: `${val}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
