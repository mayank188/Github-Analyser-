import { useState, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { parseUsernamesFromText } from '../../utils/helpers';

export default function BulkUpload({ onUsernamesParsed }) {
  const { isDark } = useTheme();
  const [dragOver, setDragOver] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [parsed, setParsed] = useState([]);
  const fileRef = useRef();

  const handleFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const usernames = parseUsernamesFromText(text);
      setParsed(usernames);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleTextParse = () => {
    const usernames = parseUsernamesFromText(textInput);
    setParsed(usernames);
  };

  const handleAnalyze = () => {
    if (parsed.length > 0) {
      onUsernamesParsed(parsed);
      setParsed([]);
      setTextInput('');
    }
  };

  return (
    <div className={`
      p-6 rounded-3xl border
      ${isDark ? 'bg-dark-800 border-white/5' : 'bg-white border-gray-100 shadow-sm'}
    `}>
      <h3 className={`text-lg font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
        📁 Bulk Candidate Upload
      </h3>

      {/* File drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        className={`
          p-8 rounded-2xl border-2 border-dashed cursor-pointer text-center
          transition-all duration-200
          ${dragOver
            ? 'border-cyan-500 bg-cyan-500/10'
            : isDark
              ? 'border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/5'
              : 'border-gray-200 hover:border-cyan-500 hover:bg-cyan-50'
          }
        `}
      >
        <div className="text-3xl mb-3">📂</div>
        <p className={`font-semibold text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
          Drop file here or click to upload
        </p>
        <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          Supports TXT, CSV — one username per line
        </p>
        <input
          ref={fileRef}
          type="file"
          accept=".txt,.csv"
          className="hidden"
          onChange={e => e.target.files[0] && handleFile(e.target.files[0])}
        />
      </div>

      {/* OR text input */}
      <div className="my-4 flex items-center gap-3">
        <div className={`flex-1 h-px ${isDark ? 'bg-white/10' : 'bg-gray-200'}`} />
        <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>OR</span>
        <div className={`flex-1 h-px ${isDark ? 'bg-white/10' : 'bg-gray-200'}`} />
      </div>

      <textarea
        value={textInput}
        onChange={e => setTextInput(e.target.value)}
        placeholder="Paste usernames here, one per line:&#10;torvalds&#10;gaearon&#10;sindresorhus"
        rows={4}
        className={`
          w-full px-4 py-3 rounded-xl border text-sm outline-none resize-none
          font-mono
          ${isDark
            ? 'bg-dark-700 border-white/10 text-white placeholder-gray-600'
            : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
          }
        `}
      />

      <div className="flex gap-3 mt-3">
        <button
          onClick={handleTextParse}
          disabled={!textInput.trim()}
          className={`
            flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all
            ${isDark
              ? 'border-white/10 text-gray-300 hover:border-cyan-500/30 hover:text-cyan-400'
              : 'border-gray-200 text-gray-700 hover:border-cyan-500 hover:text-cyan-600'
            }
            disabled:opacity-40 disabled:cursor-not-allowed
          `}
        >
          Parse Usernames
        </button>
        <button
          onClick={handleAnalyze}
          disabled={parsed.length === 0}
          className="flex-1 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-sm font-semibold rounded-xl hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
        >
          Analyze {parsed.length > 0 ? `(${parsed.length})` : ''}
        </button>
      </div>

      {/* Parsed preview */}
      {parsed.length > 0 && (
        <div className={`
          mt-4 p-3 rounded-xl border
          ${isDark ? 'bg-dark-700 border-white/5' : 'bg-gray-50 border-gray-100'}
        `}>
          <p className={`text-xs font-semibold mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Found {parsed.length} usernames:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {parsed.map(u => (
              <span
                key={u}
                className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-full text-xs font-mono"
              >
                @{u}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
