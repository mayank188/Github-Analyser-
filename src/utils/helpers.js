export const formatNumber = (n) => {
  if (!n && n !== 0) return '0';
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return String(n);
};

export const formatDate = (d) => {
  if (!d) return 'N/A';
  return new Date(d).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
};

export const getAccountAge = (createdAt) => {
  if (!createdAt) return 'N/A';
  const years = ((Date.now() - new Date(createdAt)) / (1000 * 60 * 60 * 24 * 365)).toFixed(1);
  return `${years}y`;
};

export const getLanguageColor = (lang) => {
  const colors = {
    JavaScript: '#f7df1e', TypeScript: '#3178c6',
    Python: '#3776ab', Java: '#b07219',
    'C++': '#f34b7d', C: '#555',
    Go: '#00add8', Rust: '#dea584',
    HTML: '#e34c26', CSS: '#563d7c',
    Ruby: '#701516', PHP: '#4F5D95',
    Swift: '#fa7343', Kotlin: '#A97BFF',
    Dart: '#00B4AB', Shell: '#89e051',
    Vue: '#41b883', React: '#61dafb',
  };
  return colors[lang] || '#8b949e';
};

export const getScoreColor = (score) => {
  if (score >= 80) return 'text-green-400';
  if (score >= 65) return 'text-cyan-400';
  if (score >= 50) return 'text-yellow-400';
  return 'text-red-400';
};

export const getScoreBg = (score) => {
  if (score >= 80) return 'bg-green-500';
  if (score >= 65) return 'bg-cyan-500';
  if (score >= 50) return 'bg-yellow-500';
  return 'bg-red-500';
};

export const getLevelColor = (level) => {
  const colors = {
    Senior: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
    'Mid-Level': 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
    Junior: 'text-green-400 bg-green-500/10 border-green-500/30',
    Beginner: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
  };
  return colors[level] || 'text-gray-400';
};

export const parseUsernamesFromText = (text) => {
  return text
    .split(/[\n,;\s]+/)
    .map(u => u.trim().replace('@', '').replace('https://github.com/', ''))
    .filter(u => u.length > 0 && /^[a-zA-Z0-9-]+$/.test(u));
};

export const downloadCSV = (data, filename) => {
  const csv = [
    Object.keys(data[0]).join(','),
    ...data.map(row => Object.values(row).join(','))
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
};
