import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import {
  generateRecruiterSummary,
  generateInterviewQuestions,
  generateSkillGapAnalysis
} from '../../services/aiService';

export default function AIReport({ candidate }) {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState('summary');
  const [reports, setReports] = useState({});
  const [loading, setLoading] = useState({});

  const tabs = [
    { id: 'summary', label: '📊 Summary' },
    { id: 'interview', label: '💬 Interview Q' },
    { id: 'gap', label: '📈 Skill Gap' },
  ];

  const generate = async (type) => {
    if (reports[type]) return;
    setLoading(prev => ({ ...prev, [type]: true }));

    try {
      let result;
      if (type === 'summary') {
        result = await generateRecruiterSummary(
          candidate.user, candidate.repos || [], candidate.score
        );
      } else if (type === 'interview') {
        result = await generateInterviewQuestions(candidate.repos || []);
      } else if (type === 'gap') {
        result = await generateSkillGapAnalysis(
          candidate.user, candidate.repos || [], 'Full-Stack Developer'
        );
      }
      setReports(prev => ({ ...prev, [type]: result }));
    } finally {
      setLoading(prev => ({ ...prev, [type]: false }));
    }
  };

  return (
    <div className={`
      p-5 rounded-2xl border
      ${isDark ? 'bg-dark-800 border-white/5' : 'bg-white border-gray-100 shadow-sm'}
    `}>
      <div className="flex items-center gap-2 mb-4">
        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
          AI
        </div>
        <h4 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
          AI Recruiter Report
        </h4>
      </div>

      {/* Tabs */}
      <div className={`flex gap-1 p-1 rounded-xl mb-4 ${isDark ? 'bg-dark-900' : 'bg-gray-100'}`}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); generate(tab.id); }}
            className={`
              flex-1 py-1.5 rounded-lg text-xs font-medium transition-all duration-200
              ${activeTab === tab.id
                ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white'
                : isDark ? 'text-gray-500 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'
              }
            `}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className={`
        p-4 rounded-xl min-h-32
        ${isDark ? 'bg-dark-700' : 'bg-gray-50'}
      `}>
        {loading[activeTab] ? (
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              AI is analyzing...
            </p>
          </div>
        ) : reports[activeTab] ? (
          <p className={`text-xs leading-relaxed whitespace-pre-wrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            {reports[activeTab]}
          </p>
        ) : (
          <div className="text-center py-4">
            <p className={`text-xs mb-3 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              Click a tab to generate AI analysis
            </p>
            <button
              onClick={() => generate(activeTab)}
              className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-xs font-semibold rounded-xl hover:opacity-90 transition-opacity"
            >
              Generate Report
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
