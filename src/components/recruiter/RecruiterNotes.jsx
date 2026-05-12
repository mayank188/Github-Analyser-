import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useRecruiterStore } from '../../store/recruiterStore';

export default function RecruiterNotes({ username }) {
  const { isDark } = useTheme();
  const { notes, addNote, deleteNote } = useRecruiterStore();
  const [input, setInput] = useState('');

  const userNotes = notes[username] || [];

  const handleAdd = () => {
    if (!input.trim()) return;
    addNote(username, input.trim());
    setInput('');
  };

  return (
    <div className={`
      p-5 rounded-2xl border
      ${isDark ? 'bg-dark-800 border-white/5' : 'bg-white border-gray-100 shadow-sm'}
    `}>
      <h4 className={`font-bold text-sm mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
        📝 Recruiter Notes
      </h4>

      {/* Notes list */}
      <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
        {userNotes.length === 0 ? (
          <p className={`text-xs ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
            No notes yet. Add your first note below.
          </p>
        ) : (
          userNotes.map(note => (
            <div
              key={note.id}
              className={`
                flex items-start gap-2 p-2.5 rounded-xl
                ${isDark ? 'bg-dark-700' : 'bg-gray-50'}
              `}
            >
              <p className={`flex-1 text-xs ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                {note.text}
              </p>
              <button
                onClick={() => deleteNote(username, note.id)}
                className="text-gray-500 hover:text-red-400 transition-colors shrink-0 text-xs"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>

      {/* Add note */}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
          placeholder="Add a note..."
          className={`
            flex-1 px-3 py-2 rounded-xl border text-xs outline-none
            ${isDark
              ? 'bg-dark-700 border-white/10 text-white placeholder-gray-600'
              : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
            }
          `}
        />
        <button
          onClick={handleAdd}
          disabled={!input.trim()}
          className="px-3 py-2 bg-cyan-500 text-white text-xs font-semibold rounded-xl hover:bg-cyan-600 disabled:opacity-40 transition-colors"
        >
          Add
        </button>
      </div>
    </div>
  );
}
