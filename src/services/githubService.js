const BASE = 'https://api.github.com';
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

async function githubFetch(url, token = null) {
  const cached = cache.get(url);
  if (cached && Date.now() - cached.time < CACHE_DURATION) {
    return cached.data;
  }

  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(url, { headers });

  if (res.status === 403) throw new Error('RATE_LIMIT');
  if (res.status === 404) throw new Error('NOT_FOUND');
  if (!res.ok) throw new Error('FETCH_ERROR');

  const data = await res.json();
  cache.set(url, { data, time: Date.now() });
  return data;
}

export async function fetchUser(username) {
  return githubFetch(`${BASE}/users/${username}`);
}

export async function fetchRepos(username) {
  const repos = await githubFetch(
    `${BASE}/users/${username}/repos?per_page=100&sort=updated`
  );
  return repos;
}

export async function fetchRepoLanguages(owner, repo) {
  try {
    return await githubFetch(`${BASE}/repos/${owner}/${repo}/languages`);
  } catch {
    return {};
  }
}

export async function fetchRepoDetails(owner, repo) {
  try {
    return await githubFetch(`${BASE}/repos/${owner}/${repo}`);
  } catch {
    return null;
  }
}

export async function fetchCommits(owner, repo) {
  try {
    return await githubFetch(
      `${BASE}/repos/${owner}/${repo}/commits?per_page=10`
    );
  } catch {
    return [];
  }
}

export async function fetchEvents(username) {
  try {
    return await githubFetch(
      `${BASE}/users/${username}/events/public?per_page=100`
    );
  } catch {
    return [];
  }
}

export function clearCache() {
  cache.clear();
}
