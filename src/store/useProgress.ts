import { useCallback, useEffect, useState } from 'react';
import type { DeckType, ProgressState, QuizSessionResult } from '../types/vocab';

const STORAGE_KEY = 'pyvocab_game_progress_v1';

function todayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function yesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultProgress(): ProgressState {
  return {
    xp: 0,
    streakDays: 0,
    lastStudyDate: '',
    bestCombo: 0,
    soundEnabled: true,
    mastery: {},
    mistakes: {},
    history: [],
    totalAnswered: 0,
    totalCorrect: 0,
  };
}

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  percent: number;
} {
  // Progressive leveling: 100 XP per level initially, scaling gently
  let level = 1;
  let remaining = Math.max(0, xp);
  let needed = 100;
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 100 + (level - 1) * 35;
  }

  let title = 'Python 萌新';
  if (level >= 12) title = 'Pythonic 大师';
  else if (level >= 9) title = '底层探索者';
  else if (level >= 6) title = '代码侠客';
  else if (level >= 4) title = '逻辑猎手';
  else if (level >= 2) title = '语法学徒';

  return {
    level,
    title,
    currentLevelXp: remaining,
    nextLevelXp: needed,
    percent: Math.min(100, Math.round((remaining / needed) * 100)),
  };
}

function loadFromStorage(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      ...createDefaultProgress(),
      ...parsed,
      mastery: parsed.mastery && typeof parsed.mastery === 'object' ? parsed.mastery : {},
      mistakes: parsed.mistakes && typeof parsed.mistakes === 'object' ? parsed.mistakes : {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return createDefaultProgress();
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(() => loadFromStorage());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const touchStreak = (prev: ProgressState): Pick<ProgressState, 'streakDays' | 'lastStudyDate'> => {
    const today = todayStr();
    if (prev.lastStudyDate === today) {
      return { streakDays: Math.max(1, prev.streakDays), lastStudyDate: today };
    }
    if (prev.lastStudyDate === yesterdayStr()) {
      return { streakDays: prev.streakDays + 1, lastStudyDate: today };
    }
    return { streakDays: 1, lastStudyDate: today };
  };

  const recordAnswer = useCallback(
    (wordId: string, deck: DeckType, isCorrect: boolean, isReviewMode = false, combo = 1) => {
      setProgress((prev) => {
        const nextMastery = { ...prev.mastery };
        const nextMistakes = { ...prev.mistakes };
        const curStars = nextMastery[wordId] ?? 0;
        let xpGain = 0;

        if (isCorrect) {
          nextMastery[wordId] = Math.min(3, curStars + 1);
          xpGain = 10 + Math.min(combo - 1, 5) * 2;
          if (nextMistakes[wordId]) {
            const newStreak = nextMistakes[wordId].correctStreak + 1;
            if (isReviewMode ? newStreak >= 2 : newStreak >= 2) {
              delete nextMistakes[wordId];
            } else {
              nextMistakes[wordId] = {
                ...nextMistakes[wordId],
                correctStreak: newStreak,
              };
            }
          }
        } else {
          nextMastery[wordId] = Math.max(0, curStars - 1);
          xpGain = 2; // participation XP for learning from mistakes
          const prevEntry = nextMistakes[wordId];
          nextMistakes[wordId] = {
            wordId,
            deck,
            wrongCount: (prevEntry?.wrongCount ?? 0) + 1,
            correctStreak: 0,
            lastWrongAt: new Date().toISOString(),
          };
        }

        const streakInfo = touchStreak(prev);
        return {
          ...prev,
          ...streakInfo,
          xp: prev.xp + xpGain,
          bestCombo: Math.max(prev.bestCombo, isCorrect ? combo : 0),
          mastery: nextMastery,
          mistakes: nextMistakes,
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
        };
      });
    },
    [],
  );

  const recordFlashcard = useCallback(
    (wordId: string, deck: DeckType, rating: 'unknown' | 'fuzzy' | 'known') => {
      setProgress((prev) => {
        const nextMastery = { ...prev.mastery };
        const nextMistakes = { ...prev.mistakes };
        const curStars = nextMastery[wordId] ?? 0;
        let xpGain = 0;

        if (rating === 'known') {
          nextMastery[wordId] = Math.max(curStars, Math.min(3, curStars + 1));
          xpGain = 6;
          if (nextMistakes[wordId]) {
            const newStreak = nextMistakes[wordId].correctStreak + 1;
            if (newStreak >= 2) {
              delete nextMistakes[wordId];
            } else {
              nextMistakes[wordId] = { ...nextMistakes[wordId], correctStreak: newStreak };
            }
          }
        } else if (rating === 'fuzzy') {
          xpGain = 3;
          if (!nextMistakes[wordId]) {
            nextMistakes[wordId] = {
              wordId,
              deck,
              wrongCount: 1,
              correctStreak: 0,
              lastWrongAt: new Date().toISOString(),
            };
          } else {
            nextMistakes[wordId] = {
              ...nextMistakes[wordId],
              correctStreak: 0,
              lastWrongAt: new Date().toISOString(),
            };
          }
        } else {
          nextMastery[wordId] = 0;
          xpGain = 2;
          const prevEntry = nextMistakes[wordId];
          nextMistakes[wordId] = {
            wordId,
            deck,
            wrongCount: (prevEntry?.wrongCount ?? 0) + 1,
            correctStreak: 0,
            lastWrongAt: new Date().toISOString(),
          };
        }

        const streakInfo = touchStreak(prev);
        return {
          ...prev,
          ...streakInfo,
          xp: prev.xp + xpGain,
          mastery: nextMastery,
          mistakes: nextMistakes,
        };
      });
    },
    [],
  );

  const addSessionResult = useCallback((result: QuizSessionResult, bonusXp = 0) => {
    setProgress((prev) => {
      const streakInfo = touchStreak(prev);
      return {
        ...prev,
        ...streakInfo,
        xp: prev.xp + bonusXp,
        bestCombo: Math.max(prev.bestCombo, result.maxCombo),
        history: [result, ...prev.history].slice(0, 100),
      };
    });
  }, []);

  const removeMistake = useCallback((wordId: string) => {
    setProgress((prev) => {
      if (!prev.mistakes[wordId]) return prev;
      const nextMistakes = { ...prev.mistakes };
      delete nextMistakes[wordId];
      return { ...prev, mistakes: nextMistakes };
    });
  }, []);

  const clearAllMistakes = useCallback(() => {
    setProgress((prev) => ({ ...prev, mistakes: {} }));
  }, []);

  const toggleSound = useCallback(() => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const exportProgressJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pyvocab-backup-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [progress]);

  const importProgressJson = useCallback((raw: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(raw) as Partial<ProgressState>;
      if (typeof parsed !== 'object' || parsed === null || typeof parsed.xp !== 'number') {
        return { ok: false, message: '存档文件格式不正确，请确认是本应用导出的 JSON。' };
      }
      setProgress({
        ...createDefaultProgress(),
        ...parsed,
        mastery: parsed.mastery && typeof parsed.mastery === 'object' ? parsed.mastery : {},
        mistakes: parsed.mistakes && typeof parsed.mistakes === 'object' ? parsed.mistakes : {},
        history: Array.isArray(parsed.history) ? parsed.history : [],
      });
      return { ok: true, message: '存档导入成功！进度和错题本已恢复。' };
    } catch {
      return { ok: false, message: '无法解析 JSON 文件，请检查文件内容。' };
    }
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(createDefaultProgress());
  }, []);

  return {
    progress,
    recordAnswer,
    recordFlashcard,
    addSessionResult,
    removeMistake,
    clearAllMistakes,
    toggleSound,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  };
}
