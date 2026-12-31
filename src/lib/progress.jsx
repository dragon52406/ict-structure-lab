import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const KEYS = {
  lessons: 'ict-lab-progress-v1',
  checklist: 'ict-lab-checklist-v1',
  quiz: 'ict-lab-quiz-v1',
};

function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage may be unavailable (private mode / quota) — state still works for the session
  }
}

const ProgressContext = createContext(null);

export function ProgressProvider({ children }) {
  const [completed, setCompleted] = useState(() => {
    const stored = readJSON(KEYS.lessons, []);
    return Array.isArray(stored) ? stored : [];
  });
  const [checklist, setChecklist] = useState(() => {
    const stored = readJSON(KEYS.checklist, {});
    return stored && typeof stored === 'object' ? stored : {};
  });
  const [quizHistory, setQuizHistory] = useState(() => {
    const stored = readJSON(KEYS.quiz, []);
    return Array.isArray(stored) ? stored : [];
  });

  useEffect(() => writeJSON(KEYS.lessons, completed), [completed]);
  useEffect(() => writeJSON(KEYS.checklist, checklist), [checklist]);
  useEffect(() => writeJSON(KEYS.quiz, quizHistory), [quizHistory]);

  const value = useMemo(() => {
    const completedSet = new Set(completed);
    return {
      completed,
      completedSet,
      completedCount: completed.length,
      isCompleted: (id) => completedSet.has(id),
      markLesson: (id, done = true) =>
        setCompleted((prev) => {
          if (done) return prev.includes(id) ? prev : [...prev, id];
          return prev.filter((x) => x !== id);
        }),
      toggleLesson: (id) =>
        setCompleted((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
      resetProgress: () => {
        setCompleted([]);
        setChecklist({});
        setQuizHistory([]);
      },
      resetLessons: () => setCompleted([]),
      checklist,
      setChecklistItem: (id, checked) => setChecklist((prev) => ({ ...prev, [id]: checked })),
      resetChecklist: () => setChecklist({}),
      quizHistory,
      addQuizAttempt: (attempt) =>
        setQuizHistory((prev) => [{ ...attempt, takenAt: new Date().toISOString() }, ...prev].slice(0, 12)),
    };
  }, [completed, checklist, quizHistory]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
