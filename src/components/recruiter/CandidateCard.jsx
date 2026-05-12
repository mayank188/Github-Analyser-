import { useTheme } from '../../context/ThemeContext';
import { useRecruiterStore } from '../../store/recruiterStore';
import {
  formatNumber, formatDate,
  getScoreColor, getLevelColor
} from '../../utils/helpers';

export default function CandidateCard({ candidate, onView, onCompare, isSelected }) {
  const { isDark } = useTheme();
  const { toggleShortlist, shortlisted, moveToPipeline } = useRecruiterStore();
  const isShortlisted = shortlisted.includes(candidate.username);

  const score = candidate.score?.total || 0;

  return (
    <div className={`
      p-5 rounded-2xl border card-hover transition-all duration-200
      ${isSelected
        ? 'border-cyan-500/50 bg-cyan-500/5'
        : isDark
          ? 'bg-dark-800 border-white/5 hover:border-cyan-500/20'
          : 'bg-white border-gray-100 shadow-sm hover:border-cyan-500/30'
      }
    `}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={candidate.user?.avatar_url}
              alt={candidate.username}
              className="w-12 h-12 rounded-xl"
            />
            <div className={`
              absolute -bottom-1 -right-1 w-4 h-4 rounded-full
              border-2 ${isDark ? 'border-dark-800' : 'border-white'}
              ${score >= 70 ? 'bg-green-400' : score >= 50 ? 'bg-yellow-400' : 'bg-red-400'}
            `} />
          </div>
          <div>
            <p className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {candidate.user?.name || candidate.username}
            </p>
            <p className="text-cyan-400 text-xs">@{candidate.username}</p>
          </div>
        </div>

        {/* Score badge */}
        <div className="text-right shrink-0">
          <p className={`text-2xl font-black ${getScoreColor(score)}`}>
            {score}
          </p>
          <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            Score
          </p>
        </div>
      </div>

      {/* Level badge */}
      {candidate.level && (
        <div className="mt-3">
          <span className={`
            px-2 py-0.5 rounded-full text-xs font-semibold border
            ${getLevelColor(candidate.level)}
          `}>
            {candidate.level}
          </span>
        </div>
      )}

      {/* Stats row */}
      <div className={`
        grid grid-cols-3 gap-2 mt-3 p-2 rounded-xl
        ${isDark ? 'bg-dark-700' : 'bg-gray-50'}
      `}>
        {[
          { label: 'Repos', val: formatNumber(candidate.user?.public_repos || 0) },
          { label: 'Stars', val: formatNumber(candidate.totalStars || 0) },
          { label: 'Followers', val: formatNumber(candidate.user?.followers || 0) },
        ].map((s, i) => (
          <div key={i} className="text-center">
            <p className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {s.val}
            </p>
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              {s.label}
            </p>
          </div>
        ))}
      </div>

      {/* Languages */}
      {candidate.languages?.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {candidate.languages.slice(0, 4).map(lang => (
            <span
              key={lang.name}
              className="px-2 py-0.5 rounded-full text-xs font-medium"
              style={{
                background: `${lang.color || '#8b949e'}20`,
                color: lang.color || '#8b949e',
                border: `1px solid ${lang.color || '#8b949e'}40`
              }}
            >
              {lang.name}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 mt-4">
        <button
          onClick={() => onView(candidate.username)}
          className="flex-1 h-8 bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-[11px] font-semibold rounded-lg hover:opacity-90 transition-opacity"
        >
          View
        </button>
        <button
          onClick={() => toggleShortlist(candidate.username)}
          className={`
            w-9 h-8 flex items-center justify-center rounded-lg text-sm border transition-all duration-200

            ${isShortlisted
              ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
              : isDark
                ? 'border-white/10 text-gray-400 hover:border-yellow-500/30 hover:text-yellow-400'
                : 'border-gray-200 text-gray-400 hover:border-yellow-500 hover:text-yellow-500'
            }
          `}
          title={isShortlisted ? 'Remove from shortlist' : 'Add to shortlist'}
        >
          {isShortlisted ? '⭐' : '☆'}
        </button>
        <button
          onClick={() => onCompare(candidate.username)}
          className={`
            flex-1 h-8 rounded-lg text-[11px] font-semibold border transition-all duration-200 relative overflow-hidden
            ${isSelected
              ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300'
              : isDark
                ? 'border-white/10 text-gray-400 hover:border-cyan-500/30 hover:text-cyan-300'
                : 'border-gray-200 text-gray-400 hover:border-cyan-500 hover:text-cyan-500'
            }
          `}
          title={isSelected ? 'Added to compare' : 'Add to compare'}
        >

          {isSelected ? (
            <>
              <span className="relative z-10 inline-flex items-center justify-center gap-2">
                <span className="w-5 h-5 rounded-md flex items-center justify-center bg-cyan-500/20 border border-cyan-500/30">✓</span>
                Added
              </span>
              <span className="absolute inset-0 bg-gradient-to-r from-cyan-500/30 to-purple-600/30 opacity-60 blur-md" />
            </>
          ) : (
            <span className="relative z-10 inline-flex items-center justify-center gap-2">
              <span className="w-5 h-5 rounded-md flex items-center justify-center border border-white/10">＋</span>
              Compare
            </span>
          )}

        </button>

      </div>

      {/* Pipeline */}
      <div className="mt-3">
        <div className="flex items-center justify-between gap-3 mb-2">
          <span
            className={`
              px-2.5 py-1 rounded-full text-xs font-semibold border
              ${(() => {
                const s = (candidate.status || 'queue').toLowerCase();
                if (s === 'queue') return `${isDark ? 'bg-blue-500/10 border-blue-500/30 text-blue-300' : 'bg-blue-50 border-blue-200 text-blue-600'}`;
                if (s === 'screening') return `${isDark ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300' : 'bg-cyan-50 border-cyan-200 text-cyan-700'}`;
                if (s === 'interview') return `${isDark ? 'bg-purple-500/10 border-purple-500/30 text-purple-300' : 'bg-purple-50 border-purple-200 text-purple-700'}`;
                if (s === 'selected') return `${isDark ? 'bg-green-500/10 border-green-500/30 text-green-300' : 'bg-green-50 border-green-200 text-green-700'}`;
                if (s === 'offered') return `${isDark ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300' : 'bg-yellow-50 border-yellow-200 text-yellow-800'}`;
                if (s === 'rejected') return `${isDark ? 'bg-red-500/10 border-red-500/30 text-red-300' : 'bg-red-50 border-red-200 text-red-700'}`;
                return `${isDark ? 'bg-blue-500/10 border-blue-500/30 text-blue-300' : 'bg-blue-50 border-blue-200 text-blue-600'}`;
              })()}
            `}
          >
            {(candidate.status || 'queue')
              .replace(/(^\w|\s\w)/g, m => m.toUpperCase())}
          </span>

          <span className={`text-[11px] ${isDark ? 'text-gray-500' : 'text-gray-500'} whitespace-nowrap`}>
            Stage
          </span>
        </div>

        <select
          onChange={e => moveToPipeline(candidate.username, e.target.value)}
          className={`
            w-full px-3 py-1.5 rounded-xl text-xs border outline-none
            ${isDark
              ? 'bg-dark-700 border-white/10 text-gray-400 hover:border-cyan-500/30 focus:border-cyan-500/30'
              : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-cyan-500/30 focus:border-cyan-500/30'
            }
            transition-colors
          `}
          value={(candidate.status || 'queue').toLowerCase()}
        >
          <option value="queue">Queue</option>
          <option value="screening">Screening</option>
          <option value="interview">Interview</option>
          <option value="selected">Selected</option>
          <option value="offered">Offered</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
    </div>
  );
}
