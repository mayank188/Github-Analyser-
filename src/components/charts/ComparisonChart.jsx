import {
  RadarChart, Radar, PolarGrid,
  PolarAngleAxis, ResponsiveContainer, Tooltip
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';

export default function ComparisonChart({ candidates }) {
  const { isDark } = useTheme();

  if (!candidates?.length) return null;

  const metrics = ['Activity', 'Projects', 'Consistency', 'Diversity', 'Community', 'Documentation'];

  const data = metrics.map(metric => {
    const key = metric.toLowerCase();
    const point = { metric };
    candidates.forEach(c => {
      point[c.username] = c.score?.breakdown?.[key] || 0;
    });
    return point;
  });

  const colors = ['#00d9ff', '#a855f7', '#ec4899', '#22c55e'];

  return (
    <div className={`
      p-5 rounded-2xl border
      ${isDark ? 'bg-dark-800 border-white/5' : 'bg-white border-gray-100 shadow-sm'}
    `}>
      <h4 className={`font-bold text-sm mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
        ⚡ Skill Radar Comparison
      </h4>

      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <RadarChart data={data}>
            <PolarGrid stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'} />
            <PolarAngleAxis
              dataKey="metric"
              tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 11 }}
            />
            {candidates.map((c, i) => (
              <Radar
                key={c.username}
                name={c.username}
                dataKey={c.username}
                stroke={colors[i % colors.length]}
                fill={colors[i % colors.length]}
                fillOpacity={0.1}
                strokeWidth={2}
              />
            ))}
            <Tooltip
              contentStyle={{
                background: isDark ? '#252d4a' : '#fff',
                border: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid #eee',
                borderRadius: 12,
                fontSize: 12,
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 justify-center mt-2">
        {candidates.map((c, i) => (
          <div key={c.username} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ background: colors[i % colors.length] }} />
            <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              @{c.username}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
