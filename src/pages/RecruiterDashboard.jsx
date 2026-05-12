import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useRecruiterStore } from '../store/recruiterStore';
import { fetchUser, fetchRepos } from '../services/githubService';
import {
  calculatePortfolioScore,
  calculateTechStack,
  analyzeExpertiseLevel
} from '../services/scoringService';
import { getLanguageColor } from '../utils/helpers';
import BulkUpload from '../components/recruiter/BulkUpload';
import CandidateCard from '../components/recruiter/CandidateCard';
import RankingTable from '../components/recruiter/RankingTable';


export default function RecruiterDashboard() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const { 
    candidates,
    addCandidate,
    updateCandidate,
    clearAll,
    compareCandidates,
    toggleCompare,
    clearCompare
  } = useRecruiterStore();

  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState({});
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('grid');





  const [statusFilter, setStatusFilter] = useState('All');

  const [filterLang, setFilterLang] = useState('All');

  const [searchSort, setSearchSort] = useState('score'); // score | experience
  const [skillsFilter, setSkillsFilter] = useState('All');


  const analyzeSingleCandidate = useCallback(async (username) => {
    const u = username.trim();
    if (!u) return;

    setLoading(prev => ({ ...prev, [u]: true }));
    setError('');

    try {
      const [user, repos] = await Promise.all([fetchUser(u), fetchRepos(u)]);
      const score = calculatePortfolioScore(user, repos);
      const techStack = calculateTechStack(repos);
      const level = analyzeExpertiseLevel(repos, user);
      const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);

      const candidateData = {
        username: u,
        user,
        repos,
        score,
        level,
        totalStars,
        languages: techStack.map(l => ({
          name: l.name,
          count: l.count,
          percentage: l.percentage,
          color: getLanguageColor(l.name),
        })),
        analyzedAt: new Date().toISOString(),
      };

      addCandidate(candidateData);
      updateCandidate(u, candidateData);
    } catch (e) {
      if (e.message === 'NOT_FOUND') {
        setError(`User "${u}" not found.`);
      } else if (e.message === 'RATE_LIMIT') {
        setError('GitHub rate limit hit. Please wait.');
      } else {
        setError('Failed to analyze candidate.');
      }
    } finally {
      setLoading(prev => ({ ...prev, [u]: false }));
    }
  }, [addCandidate, updateCandidate]);

  const handleBulkAnalyze = async (usernames) => {
    for (const username of usernames.slice(0, 10)) {
      await analyzeSingleCandidate(username);
      await new Promise(r => setTimeout(r, 500));
    }
  };

  const handleSearch = () => {
    if (searchInput.trim()) {
      analyzeSingleCandidate(searchInput.trim());
      setSearchInput('');
    }
  };

  const compareCount = compareCandidates.length;


  const allLanguages = ['All', ...new Set(

    candidates.flatMap(c => c.languages?.map(l => l.name) || [])
  )];

  const filteredCandidates = candidates
    .filter(c => statusFilter === 'All' || (c.status || 'queue') === statusFilter)
    .filter(c => filterLang === 'All' || c.languages?.some(l => l.name === filterLang))
    .filter(c => {
      if (skillsFilter === 'All') return true;
      return c.languages?.some(l => l.name === skillsFilter);
    })
    .sort((a, b) => {
      if (searchSort === 'experience') {
        // Candidate experience is not guaranteed in the current model.
        // Prefer a few common fields if present.
        const expA = a.experienceYears ?? a.experience ?? a.user?.experienceYears ?? 0;
        const expB = b.experienceYears ?? b.experience ?? b.user?.experienceYears ?? 0;
        return (expB || 0) - (expA || 0);
      }
      // score
      return (b.score?.total || 0) - (a.score?.total || 0);
    });



  const isAnyLoading = Object.values(loading).some(Boolean);


  return (
    <div className={`min-h-screen w-full pt-20 pb-12 px-6 md:px-10 lg:px-12 ${isDark ? 'bg-dark-900' : 'bg-gray-50'}`}>
      <div className="w-full max-w-full">

        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-8 flex-wrap">
          <div>
            <h1 className={`text-3xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Recruiter <span className="gradient-text">Dashboard</span>
            </h1>
            <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Analyze and rank GitHub candidates with AI
            </p>
          </div>
          {candidates.length > 0 && (
            <button
              onClick={clearAll}
              className="px-4 py-2 border border-red-500/30 text-red-400 text-sm rounded-xl hover:bg-red-500/10 transition-colors"
            >
              🗑️ Clear All
            </button>
          )}
        </div>

        {/* Stats overview (clickable) */}
        <div className="mb-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 w-full">
            {(() => { 
              const total = candidates.length;
              const inQueue = candidates.filter(c => (c.status || 'queue') === 'queue').length;
              const inScreening = candidates.filter(c => (c.status || 'queue') === 'screening').length;
              const inInterview = candidates.filter(c => (c.status || 'queue') === 'interview').length;
              const inSelected = candidates.filter(c => (c.status || 'queue') === 'selected').length;
              const inOffered = candidates.filter(c => (c.status || 'queue') === 'offered').length;
              const inRejected = candidates.filter(c => (c.status || 'queue') === 'rejected').length;

              const cards = [
                { icon: '👥', label: 'All', val: total, status: 'All' },
                { icon: '📥', label: 'Queue', val: inQueue, status: 'queue' },
                { icon: '🧠', label: 'Screening', val: inScreening, status: 'screening' },
                { icon: '🎯', label: 'Interview', val: inInterview, status: 'interview' },
                { icon: '✅', label: 'Selected', val: inSelected, status: 'selected' },
                { icon: '💰', label: 'Offered', val: inOffered, status: 'offered' },
                { icon: '⛔', label: 'Rejected', val: inRejected, status: 'rejected' },
              ];

              // Desktop: keep single-line by giving each card a fixed compact width.
              // Tablet: allow wrap.
              // Mobile: switch to grid-like density with clean wrapping.
              const cardBaseClasses =
                'h-[48px] sm:h-[46px] md:h-[44px] px-2.5 py-2 rounded-xl border transition-all duration-200 text-left ' +
                'flex items-center justify-between gap-2 overflow-hidden ' +
                'min-w-[104px] sm:min-w-[0] flex-[0_0_auto] sm:flex-1 md:flex-none md:w-auto';

              return cards.map((s) => (
                <button
                  key={s.status}
                  type="button"
                  onClick={() => setStatusFilter(s.status)}
                  className={
                    `
                    ${
                      // Make cards fill their grid cell equally and use available width.
                      'w-full h-[52px] px-3 py-2'
                    }
                    rounded-xl border transition-all duration-200 text-left
                    flex items-center justify-between gap-3 overflow-hidden
                    ` +
                    (statusFilter === s.status
                      ? (isDark
                        ? 'bg-cyan-500/15 border-cyan-500/50 shadow-[0_0_0_1px_rgba(34,211,238,0.10)]'
                        : 'bg-cyan-50 border-cyan-300')
                      : (isDark
                        ? 'bg-dark-800/40 border-white/5 hover:border-cyan-500/25 hover:bg-dark-800/60'
                        : 'bg-white/70 border-gray-100 shadow-sm hover:border-cyan-500/35 hover:bg-white'
                      ))
                  }
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <p className={`w-5 h-5 flex items-center justify-center text-[16px] leading-none ${isDark ? 'opacity-100' : 'opacity-100'}`}>{s.icon}</p>
                    <p className={`text-sm md:text-[15px] font-semibold ${isDark ? 'text-gray-400' : 'text-gray-700'} whitespace-nowrap`}>
                      {s.label}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className={`text-xl md:text-2xl font-bold leading-tight gradient-text`}>{s.val}</p>
                    <p className={`text-[10px] leading-tight ${isDark ? 'text-gray-500' : 'text-gray-400'} whitespace-nowrap`}>
                      total
                    </p>
                  </div>

                  {/* Neon glow highlight */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity ${statusFilter === s.status
                      ? 'opacity-100'
                      : 'group-hover:opacity-100'}
                    `}
                  />
                </button>
              ));
            })()}
          </div>

          {/* Mobile grid fallback (cleaner than flex wrapping) */}
          <div className="grid grid-cols-2 sm:hidden gap-3 mt-3">
            {(() => {
              const total = candidates.length;
              const inQueue = candidates.filter(c => (c.status || 'queue') === 'queue').length;
              const inScreening = candidates.filter(c => (c.status || 'queue') === 'screening').length;
              const inInterview = candidates.filter(c => (c.status || 'queue') === 'interview').length;
              const inSelected = candidates.filter(c => (c.status || 'queue') === 'selected').length;
              const inOffered = candidates.filter(c => (c.status || 'queue') === 'offered').length;
              const inRejected = candidates.filter(c => (c.status || 'queue') === 'rejected').length;
              const cards = [
                { icon: '👥', label: 'All', val: total, status: 'All' },
                { icon: '📥', label: 'Queue', val: inQueue, status: 'queue' },
                { icon: '🧠', label: 'Screening', val: inScreening, status: 'screening' },
                { icon: '🎯', label: 'Interview', val: inInterview, status: 'interview' },
                { icon: '✅', label: 'Selected', val: inSelected, status: 'selected' },
                { icon: '💰', label: 'Offered', val: inOffered, status: 'offered' },
                { icon: '⛔', label: 'Rejected', val: inRejected, status: 'rejected' },
              ];
              return cards.map((s) => (
                <button
                  key={s.status}
                  type="button"
                  onClick={() => setStatusFilter(s.status)}
                  className={
                    `h-[48px] px-2.5 py-2 rounded-xl border transition-all duration-200 text-left ` +
                    (statusFilter === s.status
                      ? (isDark
                        ? 'bg-cyan-500/15 border-cyan-500/50'
                        : 'bg-cyan-50 border-cyan-300')
                      : (isDark
                        ? 'bg-dark-800/40 border-white/5 hover:border-cyan-500/25 hover:bg-dark-800/60'
                        : 'bg-white/70 border-gray-100 shadow-sm hover:border-cyan-500/35 hover:bg-white'
                      ))
                  }
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <p className="text-[16px] leading-none">{s.icon}</p>
                    <p className={`text-[12px] font-semibold ${isDark ? 'text-gray-400' : 'text-gray-500'} whitespace-nowrap`}>
                      {s.label}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className={`text-[18px] font-black leading-tight gradient-text`}>{s.val}</p>
                    <p className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'} whitespace-nowrap`}>total</p>
                  </div>
                </button>
              ));
            })()}
          </div>
        </div>






        {/* Search */}

        <div className={`
          flex gap-3 p-3 rounded-2xl border mb-6
          ${isDark ? 'bg-dark-800 border-white/5' : 'bg-white border-gray-100 shadow-sm'}
        `}>
          <input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Enter GitHub username to analyze..."
            className={`
              flex-1 bg-transparent outline-none text-sm
              ${isDark ? 'text-white placeholder-gray-600' : 'text-gray-900 placeholder-gray-400'}
            `}
          />
          <button
            onClick={handleSearch}
            disabled={!searchInput.trim() || isAnyLoading}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-sm font-semibold rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {isAnyLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : 'Analyze'}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-6">
            {error}
          </div>
        )}

        {/* Bulk Upload */}
        <div className="mb-8">
          <BulkUpload onUsernamesParsed={handleBulkAnalyze} />
        </div>

        {/* Top-right Compare button */}
        <div className="flex justify-end mb-6">
          <button
            onClick={() => navigate('/compare')}
            disabled={compareCount < 2}
            className={
              `
                h-9 px-3 rounded-xl text-[13px] font-semibold
                bg-gradient-to-r from-cyan-500 to-purple-600 text-white
                hover:opacity-95 transition-opacity
                ${compareCount < 2
                  ? 'opacity-40 cursor-not-allowed'
                  : 'shadow-[0_0_16px_rgba(34,211,238,0.35)]'
                }
              `
            }
            title={compareCount < 2 ? 'Select at least 2 candidates to compare' : 'Compare selected candidates'}
          >
            Compare ({compareCount})
          </button>
        </div>







        {/* Candidates section */}
        {candidates.length > 0 && (
          <>
            {/* Toolbar */}
            <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
              <div className="flex gap-2">
                {[
                  { id: 'grid', label: '⊞ Grid' },
                  { id: 'table', label: '≡ Table' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      px-4 py-2 rounded-xl text-sm font-medium border transition-all duration-200
                      ${activeTab === tab.id
                        ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white border-transparent'
                        : isDark
                          ? 'border-white/10 text-gray-400 hover:text-white'
                          : 'border-gray-200 text-gray-600 hover:text-gray-900'
                      }
                    `}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <select
                value={filterLang}
                onChange={e => setFilterLang(e.target.value)}
                className={`
                  px-3 py-2 rounded-xl border text-sm outline-none
                  ${isDark ? 'bg-dark-800 border-white/10 text-gray-300' : 'bg-white border-gray-200 text-gray-700'}
                `}
              >
                {allLanguages.map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>

              <select
                value={skillsFilter}
                onChange={e => setSkillsFilter(e.target.value)}
                className={`
                  px-3 py-2 rounded-xl border text-sm outline-none
                  ${isDark ? 'bg-dark-800 border-white/10 text-gray-300' : 'bg-white border-gray-200 text-gray-700'}
                `}
                title="Filter by skill (uses analyzed languages)"
              >
                {allLanguages.map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>

              <select
                value={searchSort}
                onChange={e => setSearchSort(e.target.value)}
                className={`
                  px-3 py-2 rounded-xl border text-sm outline-none
                  ${isDark ? 'bg-dark-800 border-white/10 text-gray-300' : 'bg-white border-gray-200 text-gray-700'}
                `}
                title="Sort"
              >
                <option value="score">Sort: Score</option>
                <option value="experience">Sort: Experience (best-effort)</option>
              </select>
            </div>



            {activeTab === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:[grid-template-columns:repeat(auto-fit,minmax(380px,1fr))]">
                {filteredCandidates.map(c => (
                  <CandidateCard
                    key={c.username}
                    candidate={c}
                    onView={(u) => navigate(`/candidate/${u}`)}
                    onCompare={toggleCompare}
                    isSelected={compareCandidates.includes(c.username)}
                  />

                ))}
              </div>
            ) : (
              <RankingTable
                candidates={filteredCandidates}
                onView={(u) => navigate(`/candidate/${u}`)}
              />
            )}

          </>
        )}

        {/* Empty state */}
        {candidates.length === 0 && (
          <div className={`text-center py-20 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            <p className="text-5xl mb-4">👥</p>
            <p className="font-semibold">No candidates yet</p>
            <p className="text-sm mt-1">Search a username or upload a file to start analyzing</p>
          </div>
        )}
      </div>
    </div>
  );
}
