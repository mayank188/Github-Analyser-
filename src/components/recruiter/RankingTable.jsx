import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useRecruiterStore } from '../../store/recruiterStore';
import {
  formatNumber,
  getScoreColor,
  getLevelColor,
  downloadCSV
} from '../../utils/helpers';

export default function RankingTable({ candidates, onView }) {
  const { isDark } = useTheme();
  const { toggleShortlist, shortlisted } = useRecruiterStore();

  const statusToBadgeClass = (status) => {
    const s = (status || 'queue').toLowerCase();
    if (s === 'queue') return isDark ? 'bg-blue-500/10 border-blue-500/30 text-blue-300' : 'bg-blue-50 border-blue-200 text-blue-600';
    if (s === 'screening') return isDark ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300' : 'bg-cyan-50 border-cyan-200 text-cyan-700';
    if (s === 'interview') return isDark ? 'bg-purple-500/10 border-purple-500/30 text-purple-300' : 'bg-purple-50 border-purple-200 text-purple-700';
    if (s === 'selected') return isDark ? 'bg-green-500/10 border-green-500/30 text-green-300' : 'bg-green-50 border-green-200 text-green-700';
    if (s === 'offered') return isDark ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300' : 'bg-yellow-50 border-yellow-200 text-yellow-800';
    if (s === 'rejected') return isDark ? 'bg-red-500/10 border-red-500/30 text-red-300' : 'bg-red-50 border-red-200 text-red-700';
    return isDark ? 'bg-blue-500/10 border-blue-500/30 text-blue-300' : 'bg-blue-50 border-blue-200 text-blue-600';
  };

  const [sortBy, setSortBy] = useState('score');
  const [filterLevel, setFilterLevel] = useState('All');

  const sorted = [...candidates]
    .filter(c => filterLevel === 'All' || c.level === filterLevel)
    .sort((a, b) => {
      if (sortBy === 'score') return (b.score?.total || 0) - (a.score?.total || 0);
      if (sortBy === 'stars') return (b.totalStars || 0) - (a.totalStars || 0);
      if (sortBy === 'repos') return (b.user?.public_repos || 0) - (a.user?.public_repos || 0);
      if (sortBy === 'followers') return (b.user?.followers || 0) - (a.user?.followers || 0);
      return 0;
    });

  const handleExport = () => {
    const data = sorted.map((c, i) => ({
      Rank: i + 1,
      Username: c.username,
      Name: c.user?.name || '',
      Score: c.score?.total || 0,
      Level: c.level || '',
      Status: c.status || 'queue',
      Repos: c.user?.public_repos || 0,
      Stars: c.totalStars || 0,
      Followers: c.user?.followers || 0,
      Languages: c.languages?.map(l => l.name).join('|') || '',
    }));
    downloadCSV(data, 'github-recruiter-ranking.csv');
  };

  return (
    <div className={`
      rounded-3xl border overflow-hidden
      ${isDark ? 'bg-dark-800 border-white/5' : 'bg-white border-gray-100 shadow-sm'}
    `}>
      {/* Header */}
      <div className={`
        px-6 py-4 flex items-center justify-between gap-3 flex-wrap
        border-b ${isDark ? 'border-white/5' : 'border-gray-100'}
      `}>
        <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          🏆 Candidate Rankings
        </h3>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={filterLevel}
            onChange={e => setFilterLevel(e.target.value)}
            className={`
              px-3 py-1.5 rounded-xl border text-xs outline-none
              ${isDark ? 'bg-dark-700 border-white/10 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-700'}
            `}
          >
            {['All', 'Senior', 'Mid-Level', 'Junior', 'Beginner'].map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className={`
              px-3 py-1.5 rounded-xl border text-xs outline-none
              ${isDark ? 'bg-dark-700 border-white/10 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-700'}
            `}
          >
            <option value="score">Sort: Score</option>
            <option value="stars">Sort: Stars</option>
            <option value="repos">Sort: Repos</option>
            <option value="followers">Sort: Followers</option>
          </select>

          <button
            onClick={handleExport}
            className="px-3 py-1.5 rounded-xl border border-cyan-500/30 text-cyan-400 text-xs font-medium hover:bg-cyan-500/10 transition-colors"
          >
            📊 Export CSV
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className={`text-xs ${isDark ? 'text-gray-500 bg-dark-900/50' : 'text-gray-400 bg-gray-50'}`}>
              {['#', 'Candidate', 'Score', 'Level', 'Status', 'Repos', 'Stars', 'Followers', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-white/5">
            {sorted.map((c, i) => {
              const score = c.score?.total || 0;
              const isShort = shortlisted.includes(c.username);

              return (
                <tr
                  key={c.username}
                  className={`
                    transition-colors duration-200
                    ${isDark ? 'hover:bg-white/2' : 'hover:bg-gray-50'}
                  `}
                >
                  {/* Rank */}
                  <td className="px-4 py-3">
                    <span className={`
                      w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black
                      ${i === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                        i === 1 ? 'bg-gray-400/20 text-gray-400' :
                        i === 2 ? 'bg-orange-500/20 text-orange-400' :
                        isDark ? 'bg-dark-700 text-gray-500' : 'bg-gray-100 text-gray-400'
                      }
                    `}>
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                    </span>
                  </td>

                  {/* Candidate */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <img
                        src={c.user?.avatar_url}
                        alt={c.username}
                        className="w-8 h-8 rounded-lg"
                      />
                      <div>
                        <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {c.user?.name || c.username}
                        </p>
                        <p className="text-xs text-cyan-400">@{c.username}</p>
                      </div>
                    </div>
                  </td>

                  {/* Score */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-lg font-black ${getScoreColor(score)}`}>
                        {score}
                      </span>
                      <div className={`w-16 h-1.5 rounded-full ${isDark ? 'bg-dark-700' : 'bg-gray-100'}`}>
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-purple-600"
                          style={{ width: `${score}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Level */}
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${getLevelColor(c.level)}`}>
                      {c.level || 'N/A'}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <span
                      className={`
                        px-2 py-0.5 rounded-full text-xs font-semibold border
                        ${statusToBadgeClass(c.status || 'queue')}
                      `}
                    >
                      {(c.status || 'queue')
                        .replace(/(^\w|\s\w)/g, m => m.toUpperCase())}
                    </span>
                  </td>

                  {/* Stats */}
                  <td className="px-4 py-3">
                    <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {formatNumber(c.user?.public_repos || 0)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {formatNumber(c.totalStars || 0)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {formatNumber(c.user?.followers || 0)}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onView(c.username)}
                        className="px-3 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-lg text-xs font-medium hover:bg-cyan-500/20 transition-colors"
                      >
                        View
                      </button>
                      <button
                        onClick={() => toggleShortlist(c.username)}
                        className={`
                          p-1 rounded-lg text-xs border transition-colors
                          ${isShort
                            ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'
                            : isDark
                              ? 'border-white/10 text-gray-500 hover:text-yellow-400'
                              : 'border-gray-200 text-gray-400 hover:text-yellow-500'
                          }
                        `}
                      >
                        {isShort ? '⭐' : '☆'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {sorted.length === 0 && (
          <div className={`text-center py-12 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            <p className="text-3xl mb-2">🔍</p>
            <p className="text-sm">No candidates found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
