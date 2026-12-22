import { useState } from 'react';
import {
  Gamepad2, BookOpen, Code2, BookMarked, Clock, Volume2, VolumeX, Flame,
} from 'lucide-react';
import type { CoreVocabItem, FlashcardConfig, QuizConfig, VocabItem } from './types/vocab';
import { useProgress, getLevelInfo } from './store/useProgress';
import { HomeArena } from './components/HomeArena';
import { VocabExplorer } from './components/VocabExplorer';
import { PythonSandbox } from './components/PythonSandbox';
import { MistakeBook } from './components/MistakeBook';
import { StudyHistory } from './components/StudyHistory';
import { QuizGame } from './components/QuizGame';
import { FlashcardMode } from './components/FlashcardMode';
import { WordDetailModal } from './components/WordDetailModal';

type TabKey = 'home' | 'vocab' | 'sandbox' | 'mistakes' | 'history';

const NAV_ITEMS: { key: TabKey; label: string; icon: typeof Gamepad2 }[] = [
  { key: 'home', label: '闯关', icon: Gamepad2 },
  { key: 'vocab', label: '词典', icon: BookOpen },
  { key: 'sandbox', label: '沙盒', icon: Code2 },
  { key: 'mistakes', label: '错题', icon: BookMarked },
  { key: 'history', label: '记录', icon: Clock },
];

export default function App() {
  const {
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
  } = useProgress();

  const [tab, setTab] = useState<TabKey>('home');
  const [activeQuiz, setActiveQuiz] = useState<QuizConfig | null>(null);
  const [activeFlashcard, setActiveFlashcard] = useState<FlashcardConfig | null>(null);
  const [sandboxWord, setSandboxWord] = useState<CoreVocabItem | null>(null);
  const [sandboxOverlay, setSandboxOverlay] = useState(false); // true when opened mid-quiz/flashcard
  const [detailWord, setDetailWord] = useState<VocabItem | null>(null);

  const mistakeCount = Object.keys(progress.mistakes).length;
  const levelInfo = getLevelInfo(progress.xp);

  const openInSandbox = (word: CoreVocabItem) => {
    setDetailWord(null);
    setSandboxWord(word);
    if (activeQuiz || activeFlashcard) {
      // Keep active session intact behind a clean return button
      setSandboxOverlay(true);
    } else {
      setSandboxOverlay(false);
      setTab('sandbox');
    }
  };

  const handleNavClick = (key: TabKey) => {
    setSandboxOverlay(false);
    setActiveQuiz(null);
    setActiveFlashcard(null);
    setTab(key);
  };

  const startQuiz = (cfg: QuizConfig) => {
    setSandboxOverlay(false);
    setActiveFlashcard(null);
    setActiveQuiz(cfg);
  };

  const startFlashcard = (cfg: FlashcardConfig) => {
    setSandboxOverlay(false);
    setActiveQuiz(null);
    setActiveFlashcard(cfg);
  };

  const renderMainContent = () => {
    if (sandboxOverlay) {
      return (
        <PythonSandbox
          contextWord={sandboxWord}
          onClearContext={() => setSandboxWord(null)}
          showBackToCaller
          onBackToCaller={() => setSandboxOverlay(false)}
        />
      );
    }
    if (activeQuiz) {
      return (
        <QuizGame
          config={activeQuiz}
          soundEnabled={progress.soundEnabled}
          onRecordAnswer={recordAnswer}
          onFinishSession={addSessionResult}
          onOpenInSandbox={openInSandbox}
          onExit={() => setActiveQuiz(null)}
          onRestart={() => setActiveQuiz({ ...activeQuiz })}
          onRetryMistakes={(wrongIds) =>
            setActiveQuiz({
              mode: 'mistake-quiz',
              deck: activeQuiz.deck,
              scopeLabel: `${activeQuiz.scopeLabel} · 错题重刷`,
              wordIds: wrongIds,
              questionCount: wrongIds.length,
              includeSpelling: false,
            })
          }
        />
      );
    }
    if (activeFlashcard) {
      return (
        <FlashcardMode
          config={activeFlashcard}
          soundEnabled={progress.soundEnabled}
          onRate={recordFlashcard}
          onFinishSession={addSessionResult}
          onOpenInSandbox={openInSandbox}
          onExit={() => setActiveFlashcard(null)}
        />
      );
    }

    switch (tab) {
      case 'home':
        return (
          <HomeArena
            progress={progress}
            onStartQuiz={startQuiz}
            onStartFlashcard={startFlashcard}
            onGoMistakes={() => setTab('mistakes')}
          />
        );
      case 'vocab':
        return (
          <VocabExplorer
            mastery={progress.mastery}
            onOpenWord={setDetailWord}
            onOpenInSandbox={openInSandbox}
          />
        );
      case 'sandbox':
        return (
          <PythonSandbox
            contextWord={sandboxWord}
            onClearContext={() => setSandboxWord(null)}
          />
        );
      case 'mistakes':
        return (
          <MistakeBook
            mistakes={progress.mistakes}
            onStartQuiz={startQuiz}
            onStartFlashcard={startFlashcard}
            onRemoveMistake={removeMistake}
            onClearAll={clearAllMistakes}
            onOpenWord={setDetailWord}
            onOpenInSandbox={openInSandbox}
          />
        );
      case 'history':
        return (
          <StudyHistory
            progress={progress}
            onExport={exportProgressJson}
            onImport={importProgressJson}
            onReset={resetProgress}
            onOpenWord={setDetailWord}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8F2] text-[#14261B]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#D5E4D0] bg-[#FAFDF8]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          {/* Logo */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-lime-500 text-lg text-white shadow-sm">
              🐍
            </span>
            <div className="text-left leading-tight">
              <p className="text-sm font-extrabold tracking-tight text-[#14261B]">PyVocab</p>
              <p className="text-[10px] font-semibold text-[#4F6B59]">词汇闯关 + 沙盒</p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 rounded-2xl bg-[#E7F0E3] p-1">
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
              const isActive = !activeQuiz && !activeFlashcard && !sandboxOverlay && tab === key;
              return (
                <button
                  key={key}
                  onClick={() => handleNavClick(key)}
                  className={`relative inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-[#45614F] hover:text-[#14261B]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                  {key === 'mistakes' && mistakeCount > 0 && (
                    <span className="ml-0.5 rounded-full bg-orange-500 px-1.5 py-0.2 text-[10px] font-extrabold text-white">
                      {mistakeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right status & sound toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-100/90 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-800">
              Lv.{levelInfo.level}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 border border-orange-200 px-2.5 py-1 text-xs font-bold text-orange-700">
              <Flame className="h-3.5 w-3.5" />
              {progress.streakDays}
            </span>
            <button
              onClick={toggleSound}
              className="rounded-xl border border-[#D5E4D0] bg-white p-2 text-[#45614F] hover:bg-[#ECF3E9] cursor-pointer"
              title={progress.soundEnabled ? '关闭音效' : '开启音效'}
              aria-label={progress.soundEnabled ? '关闭音效' : '开启音效'}
            >
              {progress.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main content area */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-24 md:pb-10">
        {renderMainContent()}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[#D5E4D0] bg-[#FAFDF8]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 h-16">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const isActive = !activeQuiz && !activeFlashcard && !sandboxOverlay && tab === key;
            return (
              <button
                key={key}
                onClick={() => handleNavClick(key)}
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors cursor-pointer ${
                  isActive ? 'text-emerald-700' : 'text-[#5A7564]'
                }`}
              >
                <div className={`relative rounded-xl px-3 py-1 ${isActive ? 'bg-emerald-100/80' : ''}`}>
                  <Icon className="h-5 w-5" />
                  {key === 'mistakes' && mistakeCount > 0 && (
                    <span className="absolute -top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[9px] font-extrabold text-white">
                      {mistakeCount > 99 ? '99+' : mistakeCount}
                    </span>
                  )}
                </div>
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Word detail modal */}
      <WordDetailModal
        word={detailWord}
        masteryStars={detailWord ? (progress.mastery[detailWord.id] ?? 0) : 0}
        onClose={() => setDetailWord(null)}
        onOpenWord={setDetailWord}
        onOpenInSandbox={openInSandbox}
      />
    </div>
  );
}
