import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { fetchUser, fetchRepos } from '../services/githubService';
import {
  calculatePortfolioScore,
  calculateTechStack,
  analyzeExpertiseLevel,
  detectFakeProjects
} from '../services/scoringService';
import {
  generateCandidateInsights,
  generateInterviewQuestions
} from '../services/aiService';
import PortfolioScore from '../components/candidate/PortfolioScore';
import LanguageChart from '../components/charts/LanguageChart';
import RecruiterNotes from '../components/recruiter/RecruiterNotes';
import AIReport from '../components/recruiter/AIReport';
import {
  formatNumber, formatDate,
  getAccountAge, getScoreColor
} from '../utils/helpers';

export default function CandidateDashboard() {
  const { isDark } = useTheme();
  const { user: authUser } = useAuth();
  const location = useLocation();
  const { username: paramUser } = useParams();
  const [searchInput, setSearchInput] = useState(paramUser || '');
  const [candidate, setCandidate] = useState(null);
  const [repos, setRepos] = useState([]);
  const [score, setScore] = useState(null);
  const [techStack, setTechStack] = useState([]);
  const [level, setLevel] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aiInsights, setAiInsights] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [sortRepos, setSortRepos] = useState('stars');
  const [fakeCheck, setFakeCheck] = useState(null);

  const analyze = async (username) => {
    const u = (username || searchInput).trim();
    if (!u) return;

    if (!authUser) {
      navigate('/login', { state: { from: location } });
      return;
    }

    setLoading(true);
    setError('');
    setCandidate(null);
    setRepos([]);
    setScore(null);
    setAiInsights('');
    setFakeCheck(null);

    try {
      const [userData, repoData] = await Promise.all([
        fetchUser(u), fetchRepos(u)
      ]);

      const portfolioScore = calculatePortfolioScore(userData, repoData);
      const stack = calculateTechStack(repoData);
      const expertiseLevel = analyzeExpertiseLevel(repoData, userData);
      const fakeDetect = detectFakeProjects(repoData);

      setCandidate(userData);
      setRepos(repoData);
      setScore(portfolioScore);
      setTechStack(stack);
      setLevel(expertiseLevel);
      setFakeCheck(fakeDetect);
    } catch (e) {
      if (e.message === 'NOT_FOUND') setError('GitHub user not found.');
      else if (e.message === 'RATE_LIMIT') setError('Rate limit exceeded. Wait and retry.');
      else setError('Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleAIInsights = async () => {
    if (!candidate || !score) return;
    setAiLoading(true);
    const insights = await generateCandidateInsights(candidate, repos, score);
    setAiInsights(insights);
    setAiLoading(false);
  };

  const sortedRepos = [...repos].sort((a, b) => {
    if (sortRepos === 'stars') return b.stargazers_count - a.stargazers_count;
    if (sortRepos === 'forks') return b.forks_count - a.forks_count;
    if (sortRepos === 'updated') return new Date(b.updated_at) - new Date(a.updated_at);
    return 0;
  }).slice(0, 9);

  return (
    <div className={`min-h-screen w-full pt-24 pb-12 px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 ${isDark ? 'bg-dark-900' : 'bg-gray-50'}`}>
      <div className="w-full max-w-[1700px] mx-auto">

        {/* Title */}
        <div className="text-center mb-8">
          <h1 className={`text-3xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Candidate <span className="gradient-text">Profile Analysis</span>
          </h1>
          <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Deep analysis of any GitHub developer profile
          </p>
        </div>

        {/* Search */}
        <div className={`
          flex flex-col sm:flex-row gap-3 p-3 rounded-2xl border mb-8 w-full max-w-[1000px] mx-auto
          ${isDark ? 'bg-dark-800 border-white/5' : 'bg-white border-gray-100 shadow-sm'}
        `}>
          <input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && analyze()}
            placeholder="Enter GitHub username..."
            className={`
              flex-1 bg-transparent outline-none text-sm
              ${isDark ? 'text-white placeholder-gray-600' : 'text-gray-900'}
            `}
          />
          <button
            onClick={() => analyze()}
            disabled={loading}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-sm font-semibold rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : 'Analyze'}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center mb-6">
            {error}
          </div>
        )}

        {/* Results */}
        {candidate && score && (
          <div className="space-y-6 animate-fade-in-up">

            {/* Fake project warning */}
            {fakeCheck?.detected && (
              <div className="p-4 rounded-xl border border-yellow-500/30 bg-yellow-500/5 flex items-start gap-3">
                <span className="text-xl">⚠️</span>
                <div>
                  <p className="text-yellow-400 font-semibold text-sm">Potential Low-Quality Projects Detected</p>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    {fakeCheck.count} repos appear to be placeholder or demo projects.
                  </p>
                </div>
              </div>
            )}

            {/* Profile header */}
            <div className={`
              p-6 rounded-3xl border flex flex-col sm:flex-row gap-5
              ${isDark ? 'bg-dark-800 border-white/5' : 'bg-white border-gray-100 shadow-sm'}
            `}>
              <img
                src={candidate.avatar_url}
                alt={candidate.login}
                className="w-20 h-20 rounded-2xl shrink-0"
              />
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {candidate.name || candidate.login}
                  </h2>
                  <span className={`
                    px-2 py-0.5 rounded-full text-xs font-semibold border
                    ${level === 'Senior' ? 'text-purple-400 bg-purple-500/10 border-purple-500/30' :
                      level === 'Mid-Level' ? 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30' :
                      level === 'Junior' ? 'text-green-400 bg-green-500/10 border-green-500/30' :
                      'text-yellow-400 bg-yellow-500/10 border-yellow-500/30'
                    }
                  `}>
                    {level}
                  </span>
                  <span className={`text-2xl font-black ${getScoreColor(score.total)}`}>
                    {score.total}/100
                  </span>
                </div>
                <p className="text-cyan-400 text-sm mt-0.5">@{candidate.login}</p>
                {candidate.bio && (
                  <p className={`text-sm mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {candidate.bio}
                  </p>
                )}
                <div className="flex flex-wrap gap-4 mt-3">
                  {[
                    { label: 'Repos', val: formatNumber(candidate.public_repos) },
                    { label: 'Followers', val: formatNumber(candidate.followers) },
                    { label: 'Following', val: formatNumber(candidate.following) },
                    { label: 'Account Age', val: getAccountAge(candidate.created_at) },
                    { label: 'Joined', val: formatDate(candidate.created_at) },
                  ].map((s, i) => (
                    <div key={i}>
                      <p className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {s.val}
                      </p>
                      <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Score + Language chart */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.3fr_0.7fr]">
              <PortfolioScore score={score} level={level} />
              <LanguageChart data={techStack} />
            </div>

            {/* AI Insights */}
            <div className={`
              p-6 rounded-3xl border
              ${isDark ? 'bg-dark-800 border-white/5' : 'bg-white border-gray-100 shadow-sm'}
            `}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  🤖 AI Profile Insights
                </h3>
                <button
                  onClick={handleAIInsights}
                  disabled={aiLoading}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-xs font-semibold rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity"
                >
                  {aiLoading ? 'Analyzing...' : 'Generate Insights'}
                </button>
              </div>

              {aiInsights ? (
                <p className={`text-sm leading-relaxed whitespace-pre-wrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {aiInsights}
                </p>
              ) : (
                <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  Click "Generate Insights" to get AI-powered analysis of this profile.
                </p>
              )}
            </div>

            {/* AI Recruiter Report */}
            <AIReport candidate={{ user: candidate, repos, score }} />

            {/* Repos */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  📦 Repositories
                </h3>
                <select
                  value={sortRepos}
                  onChange={e => setSortRepos(e.target.value)}
                  className={`
                    px-3 py-1.5 rounded-xl border text-xs outline-none
                    ${isDark ? 'bg-dark-800 border-white/10 text-gray-300' : 'bg-white border-gray-200 text-gray-700'}
                  `}
                >
                  <option value="stars">By Stars</option>
                  <option value="forks">By Forks</option>
                  <option value="updated">By Updated</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {sortedRepos.map(repo => (
                  <a
                    key={repo.id}
                    href={repo.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className={`
                      p-4 rounded-2xl border card-hover block
                      ${isDark
                        ? 'bg-dark-800 border-white/5 hover:border-cyan-500/30'
                        : 'bg-white border-gray-100 shadow-sm hover:border-cyan-500/50'
                      }
                    `}
                  >
                    <p className={`font-semibold text-sm truncate ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>
                      {repo.name}
                    </p>
                    <p className={`text-xs mt-1 line-clamp-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      {repo.description || 'No description'}
                    </p>
                    <div className="flex items-center gap-3 mt-3 text-xs">
                      {repo.language && (
                        <span className={`${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          {repo.language}
                        </span>
                      )}
                      <span className={`${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        ⭐ {formatNumber(repo.stargazers_count)}
                      </span>
                      <span className={`${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        🍴 {formatNumber(repo.forks_count)}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Recruiter Notes */}
            <RecruiterNotes username={candidate.login} />
          </div>
        )}
      </div>
    </div>
  );
}
