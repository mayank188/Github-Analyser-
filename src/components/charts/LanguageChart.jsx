import {
  PieChart, Pie, Cell, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import { getLanguageColor } from '../../utils/helpers';

export default function LanguageChart({ data, title = 'Language Distribution' }) {
  const { isDark } = useTheme();

  if (!data?.length) return null;

  return (
    <div className={`
      p-5 rounded-2xl border min-h-[320px]
      ${isDark ? 'bg-dark-800 border-white/5' : 'bg-white border-gray-100 shadow-sm'}
    `}>
      <h4 className={`font-bold text-sm mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
        🌐 {title}
      </h4>

      <div style={{ width: '100%', height: 320 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="name"
              cx="50%" cy="50%"
              innerRadius={55} outerRadius={85}
              paddingAngle={3}
            >
              {data.map((entry, idx) => (
                <Cell
                  key={idx}
                  fill={getLanguageColor(entry.name)}
                  stroke="transparent"
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: isDark ? '#252d4a' : '#fff',
                border: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid #eee',
                borderRadius: 12,
                fontSize: 12,
              }}
              formatter={(val, name) => [`${val} repos`, name]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-2">
        {data.slice(0, 6).map(l => (
          <span
            key={l.name}
            className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
            style={{
              background: `${getLanguageColor(l.name)}15`,
              color: getLanguageColor(l.name),
              border: `1px solid ${getLanguageColor(l.name)}30`,
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: getLanguageColor(l.name) }} />
            {l.name} {l.percentage}%
          </span>
        ))}
      </div>
    </div>
  );
}
