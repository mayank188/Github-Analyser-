const OPENAI_KEY = import.meta.env.VITE_OPENAI_API_KEY;

async function askAI(prompt) {
  if (!OPENAI_KEY) {
    return generateMockAIResponse(prompt);
  }

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!res.ok) throw new Error('AI API failed');
    const data = await res.json();
    return data.choices[0].message.content;
  } catch {
    return generateMockAIResponse(prompt);
  }
}

// Mock AI when no key (for free usage)
function generateMockAIResponse(prompt) {
  if (prompt.includes('strengths')) {
    return `Based on the GitHub profile analysis:

**Strengths:**
• Consistent coding activity with regular commits
• Good variety of projects showing learning mindset
• Strong foundation in primary programming languages
• Evidence of real-world project deployment

**Areas for Improvement:**
• Could benefit from more open-source contributions
• README documentation could be more detailed
• Consider adding more collaborative projects

**Overall Assessment:**
This developer shows solid fundamentals and growth potential. Recommended for junior to mid-level positions.`;
  }

  if (prompt.includes('interview')) {
    return `**Recommended Interview Questions:**

1. Walk me through your most complex project and the technical decisions you made.
2. How do you approach debugging in your preferred language?
3. Describe your experience with version control and team collaboration.
4. What's the most challenging bug you've fixed and how did you solve it?
5. How do you stay updated with new technologies in your field?`;
  }

  if (prompt.includes('recruiter')) {
    return `**Recruiter Summary:**

This candidate demonstrates consistent development activity and a growing technical portfolio. Their repository collection shows breadth across multiple technologies with evidence of practical application.

**Hiring Recommendation:** Consider for technical screening
**Best Role Fit:** Junior to Mid-level Software Developer
**Risk Level:** Low — profile appears authentic with genuine progression`;
  }

  return 'AI analysis complete. Profile shows positive technical indicators.';
}

export async function generateCandidateInsights(user, repos, score) {
  const prompt = `Analyze this GitHub developer profile and provide insights:
- Username: ${user.login}
- Name: ${user.name || 'Not provided'}
- Bio: ${user.bio || 'Not provided'}
- Public Repos: ${user.public_repos}
- Followers: ${user.followers}
- Portfolio Score: ${score.total}/100 (${score.label})
- Top Languages: ${repos.slice(0, 5).map(r => r.language).filter(Boolean).join(', ')}
- Total Stars: ${repos.reduce((s, r) => s + r.stargazers_count, 0)}

Provide: strengths, weaknesses, career level, and top 3 improvement suggestions. Be specific and professional.`;

  return askAI(prompt);
}

export async function generateRecruiterSummary(user, repos, score) {
  const prompt = `You are a technical recruiter AI assistant. Generate a professional recruiter summary for:
- Developer: ${user.login} (${user.name || 'Unknown'})
- Portfolio Score: ${score.total}/100
- Repos: ${user.public_repos}
- Stars Earned: ${repos.reduce((s, r) => s + r.stargazers_count, 0)}
- Languages: ${[...new Set(repos.map(r => r.language).filter(Boolean))].slice(0, 5).join(', ')}
- Account Age: ${Math.round((Date.now() - new Date(user.created_at)) / (1000 * 60 * 60 * 24 * 365))} years

Write a recruiter summary paragraph, hiring recommendation (Yes/No/Maybe), best role fit, and interview priority (High/Medium/Low).`;

  return askAI(prompt);
}

export async function generateInterviewQuestions(repos) {
  const topRepo = repos.sort((a, b) => b.stargazers_count - a.stargazers_count)[0];
  const languages = [...new Set(repos.map(r => r.language).filter(Boolean))].slice(0, 3);

  const prompt = `Generate 5 specific technical interview questions for a developer with:
- Main languages: ${languages.join(', ')}
- Notable project: ${topRepo?.name} - ${topRepo?.description || 'No description'}
- Stack focus based on their profile

Make questions specific, practical, and interview-ready. Include one system design question.`;

  return askAI(prompt);
}

export async function generateSkillGapAnalysis(user, repos, targetRole) {
  const prompt = `Analyze skill gaps for this developer targeting a ${targetRole} role:
- Current Languages: ${[...new Set(repos.map(r => r.language).filter(Boolean))].join(', ')}
- Repo Count: ${user.public_repos}
- Stars: ${repos.reduce((s, r) => s + r.stargazers_count, 0)}

List: missing skills, recommended learning path, estimated time to reach ${targetRole} level. Be specific.`;

  return askAI(prompt);
}
