export type ChapterId =
  | 'basics'
  | 'types'
  | 'containers'
  | 'control-func'
  | 'oop'
  | 'iter-func'
  | 'modules-errors'
  | 'advanced';

export type DeckType = 'core' | 'extended';

export type QuestionType = 'en2zh' | 'zh2en' | 'spell';

export type Difficulty = 1 | 2 | 3;

export interface CoreVocabItem {
  id: string;
  deck: 'core';
  term: string;
  pos: string;
  meaning: string;
  detail: string;
  chapter: ChapterId;
  difficulty: Difficulty;
  plainTip: string;
  pitfall: string;
  codeExample: string;
  relatedTerms: string[];
}

export interface ExtendedVocabItem {
  id: string;
  deck: 'extended';
  rowNum: number;
  term: string;
  pos: string;
  meaning: string;
  cleanedNote?: string;
  coreRefId?: string;
}

export type VocabItem = CoreVocabItem | ExtendedVocabItem;

export interface ChapterMeta {
  id: ChapterId;
  title: string;
  subtitle: string;
  icon: string;
  description: string;
  accent: string; // Tailwind color token key
}

export interface MistakeEntry {
  wordId: string;
  deck: DeckType;
  wrongCount: number;
  correctStreak: number; // consecutive right answers in review (2 = graduate)
  lastWrongAt: string; // ISO string
}

export interface QuizSessionResult {
  id: string;
  timestamp: string; // ISO string
  mode: 'quiz' | 'flashcard' | 'mistake-quiz' | 'mistake-flashcard';
  deck: DeckType | 'mixed';
  scopeLabel: string;
  totalQuestions: number;
  correctCount: number;
  maxCombo: number;
  xpEarned: number;
  durationSec: number;
  wrongWordIds: string[];
}

export interface QuizConfig {
  mode: 'quiz' | 'mistake-quiz';
  deck: DeckType | 'mixed';
  scopeLabel: string;
  wordIds: string[];
  questionCount: number;
  includeSpelling: boolean;
}

export interface FlashcardConfig {
  mode: 'flashcard' | 'mistake-flashcard';
  deck: DeckType | 'mixed';
  scopeLabel: string;
  wordIds: string[];
}

export interface ProgressState {
  xp: number;
  streakDays: number;
  lastStudyDate: string; // YYYY-MM-DD
  bestCombo: number;
  soundEnabled: boolean;
  mastery: Record<string, number>; // wordId -> 0..3 stars
  mistakes: Record<string, MistakeEntry>;
  history: QuizSessionResult[];
  totalAnswered: number;
  totalCorrect: number;
}
