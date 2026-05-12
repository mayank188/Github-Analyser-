import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useRecruiterStore = create(
  persist(
    (set, get) => ({
      // Candidates
      candidates: [],
      shortlisted: [],
      notes: {},
      pipeline: {
        screening: [],
        interview: [],
        offered: [],
        rejected: [],
      },

      // Add candidate
      addCandidate: (candidate) =>
        set(state => ({
          candidates: state.candidates.some(c => c.username === candidate.username)
            ? state.candidates
            : [...state.candidates, candidate],
        })),

      // Remove candidate
      removeCandidate: (username) =>
        set(state => ({
          candidates: state.candidates.filter(c => c.username !== username),
        })),

      // Update candidate data
      updateCandidate: (username, data) =>
        set(state => ({
          candidates: state.candidates.map(c =>
            c.username === username ? { ...c, ...data } : c
          ),
        })),

      // Shortlist toggle
      toggleShortlist: (username) =>
        set(state => ({
          shortlisted: state.shortlisted.includes(username)
            ? state.shortlisted.filter(u => u !== username)
            : [...state.shortlisted, username],
        })),

      // Notes
      addNote: (username, note) =>
        set(state => ({
          notes: {
            ...state.notes,
            [username]: [
              ...(state.notes[username] || []),
              { id: Date.now(), text: note, createdAt: new Date().toISOString() },
            ],
          },
        })),

      deleteNote: (username, noteId) =>
        set(state => ({
          notes: {
            ...state.notes,
            [username]: (state.notes[username] || []).filter(n => n.id !== noteId),
          },
        })),

      // Pipeline
      moveToPipeline: (username, stage) =>
        set(state => {
          const pipeline = { ...state.pipeline };
          Object.keys(pipeline).forEach(s => {
            pipeline[s] = pipeline[s].filter(u => u !== username);
          });
          pipeline[stage] = [...pipeline[stage], username];

          // Persist stage inside centralized candidate object
          return {
            pipeline,
            candidates: state.candidates.map(c =>
              c.username === username ? { ...c, status: stage } : c
            ),
          };
        }),

      // Compare (max 4)
      compareCandidates: [],

      addToCompare: (username) =>
        set(state => {
          const exists = state.compareCandidates.includes(username);
          if (exists) return state;
          if (state.compareCandidates.length >= 4) return state;
          return { compareCandidates: [...state.compareCandidates, username] };
        }),

      removeFromCompare: (username) =>
        set(state => ({
          compareCandidates: state.compareCandidates.filter(u => u !== username),
        })),

      clearCompare: () => set({ compareCandidates: [] }),

      toggleCompare: (username) =>
        set(state => {
          const exists = state.compareCandidates.includes(username);
          if (exists) {
            return {
              compareCandidates: state.compareCandidates.filter(u => u !== username),
            };
          }
          if (state.compareCandidates.length >= 4) return state;
          return { compareCandidates: [...state.compareCandidates, username] };
        }),

      // Clear all
      clearAll: () =>
        set({
          candidates: [],
          shortlisted: [],
          notes: {},
          pipeline: { screening: [], interview: [], offered: [], rejected: [] },
          compareCandidates: [],
        }),
    }),
    { name: 'recruiter-storage' }
  )
);

