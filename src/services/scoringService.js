// Complete scoring engine for candidate evaluation

export function calculatePortfolioScore(user, repos) {
  const scores = {
    activity: calculateActivityScore(repos),
    projects: calculateProjectScore(repos),
    consistency: calculateConsistencyScore(repos),
    diversity: calculateDiversityScore(repos),
    community: calculateCommunityScore(user, repos),
    documentation: calculateDocumentationScore(repos),
  };

  const weights = {
    activity: 0.2,
    projects: 0.3,
    consistency: 0.15,
    diversity: 0.15,
    community: 0.1,
    documentation: 0.1,
  };

  const total = Object.entries(scores).reduce((sum, [key, val]) => {
    return sum + val * weights[key];
  }, 0);

  return {
    total: Math.round(total),
    breakdown: scores,
    grade: getGrade(total),
    label: getLabel(total),
  };
}

function calculateActivityScore(repos) {
  if (!repos.length) return 0;
  const recentRepos = repos.filter(r => {
    const daysSince =
      (Date.now() - new Date(r.updated_at).getTime()) /
      (1000 * 60 * 60 * 24);
    return daysSince < 90;
  });
  const score = Math.min(100, (recentRepos.length / repos.length) * 100 + 20);
  return Math.round(score);
}

function calculateProjectScore(repos) {
  if (!repos.length) return 0;
  let score = 0;

  const nonForks = repos.filter(r => !r.fork);
  score += Math.min(40, nonForks.length * 4);

  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  score += Math.min(30, totalStars * 2);

  const withDesc = repos.filter(r => r.description).length;
  score += Math.min(20, (withDesc / repos.length) * 20);

  const withTopics = repos.filter(r => r.topics && r.topics.length > 0).length;
  score += Math.min(10, (withTopics / repos.length) * 10);

  return Math.min(100, Math.round(score));
}

function calculateConsistencyScore(repos) {
  if (!repos.length) return 0;
  const months = new Set();
  repos.forEach(r => {
    const m = new Date(r.created_at).toISOString().slice(0, 7);
    months.add(m);
  });
  const score = Math.min(100, months.size * 8);
  return Math.round(score);
}

function calculateDiversityScore(repos) {
  if (!repos.length) return 0;
  const languages = new Set(repos.map(r => r.language).filter(Boolean));
  const score = Math.min(100, languages.size * 14);
  return Math.round(score);
}

function calculateCommunityScore(user, repos) {
  let score = 0;
  score += Math.min(30, user.followers * 0.5);
  const totalForks = repos.reduce((s, r) => s + r.forks_count, 0);
  score += Math.min(40, totalForks * 4);
  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  score += Math.min(30, totalStars);
  return Math.min(100, Math.round(score));
}

function calculateDocumentationScore(repos) {
  if (!repos.length) return 0;
  const withDesc = repos.filter(r => r.description).length;
  const score = (withDesc / repos.length) * 100;
  return Math.round(score);
}

function getGrade(score) {
  if (score >= 85) return 'A+';
  if (score >= 75) return 'A';
  if (score >= 65) return 'B+';
  if (score >= 55) return 'B';
  if (score >= 45) return 'C';
  return 'D';
}

function getLabel(score) {
  if (score >= 85) return 'Exceptional';
  if (score >= 75) return 'Strong';
  if (score >= 65) return 'Good';
  if (score >= 55) return 'Average';
  if (score >= 45) return 'Below Average';
  return 'Needs Improvement';
}

export function calculateTechStack(repos) {
  const langCount = {};
  const langBytes = {};

  repos.forEach(r => {
    if (r.language) {
      langCount[r.language] = (langCount[r.language] || 0) + 1;
    }
  });

  const total = Object.values(langCount).reduce((s, v) => s + v, 0);

  return Object.entries(langCount)
    .map(([lang, count]) => ({
      name: lang,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count);
}

export function detectCommitSpam(repos) {
  // Heuristic: repos with many forks and very low stars
  const suspiciousRepos = repos.filter(
    r => r.forks_count > 50 && r.stargazers_count < 2
  );
  return suspiciousRepos.length > 3;
}

export function detectFakeProjects(repos) {
  // Repos with no description, no commits recently,
  // generic names
  const genericNames = ['test', 'demo', 'hello-world', 'practice', 'tutorial'];
  const fakeRepos = repos.filter(r => {
    const isGeneric = genericNames.some(n =>
      r.name.toLowerCase().includes(n)
    );
    const noDesc = !r.description;
    const noStars = r.stargazers_count === 0;
    return isGeneric && noDesc && noStars;
  });
  return {
    detected: fakeRepos.length > repos.length * 0.5,
    count: fakeRepos.length,
    repos: fakeRepos.map(r => r.name),
  };
}

export function analyzeExpertiseLevel(repos, user) {
  const score = calculatePortfolioScore(user, repos);
  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  const languages = new Set(repos.map(r => r.language).filter(Boolean)).size;

  if (
    score.total >= 80 &&
    totalStars > 100 &&
    languages >= 4 &&
    user.public_repos >= 20
  ) {
    return 'Senior';
  }
  if (
    score.total >= 60 &&
    totalStars > 20 &&
    languages >= 2 &&
    user.public_repos >= 10
  ) {
    return 'Mid-Level';
  }
  if (user.public_repos >= 5) {
    return 'Junior';
  }
  return 'Beginner';
}
