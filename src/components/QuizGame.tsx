import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, CheckCircle2, XCircle, Flame, Lightbulb, AlertTriangle,
  Code2, ArrowRight, RotateCcw, Trophy, Sparkles, HelpCircle,
} from 'lucide-react';
import type { CoreVocabItem, QuizConfig, QuizSessionResult, QuestionType, VocabItem } from '../types/vocab';
import { ALL_VOCAB_MAP, CORE_VOCAB, EXTENDED_VOCAB } from '../data/chapters';
import { playCorrectSound, playLevelCompleteSound, playWrongSound } from '../utils/sound';

interface QuizGameProps {
  config: QuizConfig;
  soundEnabled: boolean;
  onRecordAnswer: (wordId: string, deck: 'core' | 'extended', isCorrect: boolean, isReviewMode: boolean, combo: number) => void;
  onFinishSession: (result: QuizSessionResult, bonusXp: number) => void;
  onOpenInSandbox: (word: CoreVocabItem) => void;
  onExit: () => void;
  onRetryMistakes: (wrongIds: string[]) => void;
  onRestart: () => void;
}

interface QuizQuestion {
  word: VocabItem;
  type: QuestionType;
  options: VocabItem[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestions(config: QuizConfig): QuizQuestion[] {
  const poolWords = config.wordIds
    .map((id) => ALL_VOCAB_MAP[id])
    .filter((w): w is VocabItem => Boolean(w));

  const picked = shuffle(poolWords).slice(0, Math.min(config.questionCount, poolWords.length));

  return picked.map((word, idx) => {
    let type: QuestionType;
    if (config.includeSpelling && idx % 3 === 2) {
      type = 'spell';
    } else {
      type = idx % 2 === 0 ? 'en2zh' : 'zh2en';
    }

    const distractSource = word.deck === 'core' ? CORE_VOCAB : EXTENDED_VOCAB;
    const candidates = distractSource.filter(
      (c) => c.id !== word.id && c.term.toLowerCase() !== word.term.toLowerCase() && c.meaning !== word.meaning,
    );
    const sameChapter =
      word.deck === 'core'
        ? candidates.filter((c) => c.deck === 'core' && c.chapter === word.chapter)
        : [];
    const preferPool = sameChapter.length >= 6 ? sameChapter : candidates;
    const distractors = shuffle(preferPool).slice(0, 3);
    const options = shuffle([word, ...distractors]);

    return { word, type, options };
  });
}

export function QuizGame({
  config,
  soundEnabled,
  onRecordAnswer,
  onFinishSession,
  onOpenInSandbox,
  onExit,
  onRetryMistakes,
  onRestart,
}: QuizGameProps) {
  const questions = useMemo(() => buildQuestions(config), [config]);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [spellInput, setSpellInput] = useState('');
  const [hintCount, setHintCount] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [shake, setShake] = useState(false);
  const startedAtRef = useRef<number>(Date.now());
  const sessionRecordedRef = useRef(false);

  const current = questions[index];

  useEffect(() => {
    setIndex(0);
    setSelectedId(null);
    setSpellInput('');
    setHintCount(0);
    setAnswered(false);
    setIsCorrect(false);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setWrongIds([]);
    setFinished(false);
    setEarnedXp(0);
    startedAtRef.current = Date.now();
    sessionRecordedRef.current = false;
  }, [questions]);

  const submitResult = (correct: boolean, choiceId: string | null) => {
    if (!current || answered) return;
    setSelectedId(choiceId);
    setAnswered(true);
    setIsCorrect(correct);

    const nextCombo = correct ? combo + 1 : 0;
    const gain = correct ? 10 + Math.min(nextCombo - 1, 5) * 2 : 2;
    setCombo(nextCombo);
    setMaxCombo((prev) => Math.max(prev, nextCombo));
    setEarnedXp((prev) => prev + gain);

    if (correct) {
      setCorrectCount((prev) => prev + 1);
      playCorrectSound(soundEnabled, nextCombo);
    } else {
      setWrongIds((prev) => (prev.includes(current.word.id) ? prev : [...prev, current.word.id]));
      setShake(true);
      window.setTimeout(() => setShake(false), 360);
      playWrongSound(soundEnabled);
    }

    onRecordAnswer(
      current.word.id,
      current.word.deck,
      correct,
      config.mode === 'mistake-quiz',
      correct ? nextCombo : 0,
    );
  };

  const handleSpellSubmit = () => {
    if (!current || answered) return;
    const clean = spellInput.trim().toLowerCase();
    const target = current.word.term.trim().toLowerCase();
    submitResult(clean === target, null);
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      if (!sessionRecordedRef.current) {
        sessionRecordedRef.current = true;
        const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
        const bonusXp = correctCount === questions.length && questions.length >= 3 ? 25 : 10;
        const result: QuizSessionResult = {
          id: `sess-${Date.now()}`,
          timestamp: new Date().toISOString(),
          mode: config.mode,
          deck: config.deck,
          scopeLabel: config.scopeLabel,
          totalQuestions: questions.length,
          correctCount,
          maxCombo,
          xpEarned: earnedXp + bonusXp,
          durationSec,
          wrongWordIds: wrongIds,
        };
        setEarnedXp((prev) => prev + bonusXp);
        onFinishSession(result, bonusXp);
        playLevelCompleteSound(soundEnabled);
      }
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelectedId(null);
      setSpellInput('');
      setHintCount(0);
      setAnswered(false);
      setIsCorrect(false);
    }
  };

  // Build spelling hint string
  const spellingHint = useMemo(() => {
    if (!current || current.type !== 'spell') return '';
    const chars = current.word.term.split('');
    return chars
      .map((ch, idx) => {
        if (ch === ' ' || ch === '-') return ch;
        if (idx === 0 || idx === chars.length - 1 || idx <= hintCount) return ch;
        return '_';
      })
      .join(' ');
  }, [current, hintCount]);

  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-[#D5E4D0] bg-white p-8 text-center">
        <p className="text-[#45614F]">当前词组暂无可出题词条。</p>
        <button
          onClick={onExit}
          className="btn-3d mt-4 rounded-2xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white cursor-pointer"
        >
          返回大厅
        </button>
      </div>
    );
  }

  // Results Screen
  if (finished) {
    const accuracy = Math.round((correctCount / questions.length) * 100);
    const wrongWords = wrongIds.map((id) => ALL_VOCAB_MAP[id]).filter((w): w is VocabItem => Boolean(w));
    return (
      <div className="mx-auto max-w-2xl space-y-5 animate-pop-in">
        <div className="rounded-3xl bg-white border border-[#D5E4D0] p-6 sm:p-8 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-600">
            <Trophy className="h-9 w-9" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#14261B]">
            {accuracy >= 90 ? '太强了！完美通关！' : accuracy >= 70 ? '表现很棒，继续保持！' : '完成挑战，错题已自动收好！'}
          </h2>
          <p className="mt-1 text-sm text-[#5A7564]">{config.scopeLabel}</p>

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-emerald-50 p-3">
              <p className="text-xs font-semibold text-emerald-800">正确率</p>
              <p className="text-2xl font-extrabold text-emerald-700">{accuracy}%</p>
            </div>
            <div className="rounded-2xl bg-teal-50 p-3">
              <p className="text-xs font-semibold text-teal-800">答对</p>
              <p className="text-2xl font-extrabold text-teal-700">
                {correctCount}/{questions.length}
              </p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-3">
              <p className="text-xs font-semibold text-amber-800">最高连击</p>
              <p className="text-2xl font-extrabold text-amber-600">{maxCombo}x</p>
            </div>
            <div className="rounded-2xl bg-orange-50 p-3">
              <p className="text-xs font-semibold text-orange-800">获得经验</p>
              <p className="text-2xl font-extrabold text-orange-600">+{earnedXp}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {wrongIds.length > 0 && (
              <button
                onClick={() => onRetryMistakes(wrongIds)}
                className="btn-3d inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-[0_3px_0_#c2410c] hover:bg-orange-400 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                重刷本局 {wrongIds.length} 道错题
              </button>
            )}
            <button
              onClick={onRestart}
              className="btn-3d inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-[0_3px_0_#047857] hover:bg-emerald-500 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              再来一局
            </button>
            <button
              onClick={onExit}
              className="btn-3d rounded-2xl border border-[#D5E4D0] bg-[#EEF5EA] px-5 py-3 text-sm font-bold text-[#2F4637] hover:bg-[#E1ECE0] cursor-pointer"
            >
              返回大厅
            </button>
          </div>
        </div>

        {wrongWords.length > 0 && (
          <div className="rounded-3xl border border-rose-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-extrabold text-rose-700 mb-3">
              本局错题清单（已自动加入错题本）
            </h3>
            <div className="divide-y divide-slate-100">
              {wrongWords.map((w) => (
                <div key={w.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900">{w.term}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{w.meaning}</p>
                  </div>
                  {w.deck === 'core' && (
                    <button
                      onClick={() => onOpenInSandbox(w)}
                      className="shrink-0 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                    >
                      去沙盒试写
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const progressPct = Math.round(((index + (answered ? 1 : 0)) / questions.length) * 100);
  const coreWord = current.word.deck === 'core' ? current.word : null;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Top bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={onExit}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 transition-colors cursor-pointer"
          aria-label="退出"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1">
            <span className="truncate max-w-[60%]">{config.scopeLabel}</span>
            <span>
              {index + 1} / {questions.length}
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[#DCE8D8] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
        {combo >= 2 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-700 animate-pop-in">
            <Flame className="h-3.5 w-3.5 text-orange-500" />
            {combo}x
          </span>
        )}
      </div>

      {/* Question Card */}
      <div
        className={`rounded-3xl border border-[#D5E4D0] bg-white p-5 sm:p-7 shadow-sm ${
          shake ? 'animate-shake border-rose-300' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            {current.type === 'en2zh'
              ? '看英文 → 选中文'
              : current.type === 'zh2en'
              ? '看中文 → 选英文'
              : '拼写挑战'}
          </span>
          {current.word.pos && (
            <span className="text-xs font-mono text-slate-400">{current.word.pos}</span>
          )}
        </div>

        {/* Prompt */}
        <div className="py-4 text-center">
          {current.type === 'en2zh' ? (
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 break-words">
              {current.word.term}
            </h2>
          ) : (
            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                {current.word.meaning}
              </h2>
              {coreWord?.detail && current.type === 'spell' && (
                <p className="text-xs text-slate-500 max-w-lg mx-auto">{coreWord.detail}</p>
              )}
            </div>
          )}
        </div>

        {/* Options or Spelling input */}
        {current.type !== 'spell' ? (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {current.options.map((opt, idx) => {
              const isRightOpt = opt.id === current.word.id;
              const isSelected = opt.id === selectedId;
              let cls =
                'border-[#D5E4D0] bg-[#F7FAF5] text-[#1D3326] hover:border-emerald-400 hover:bg-emerald-50/60 shadow-[0_2px_0_#d5e4d0]';
              if (answered) {
                if (isRightOpt) {
                  cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-[0_2px_0_#10b981]';
                } else if (isSelected) {
                  cls = 'border-rose-500 bg-rose-50 text-rose-900 shadow-[0_2px_0_#f43f5e]';
                } else {
                  cls = 'border-slate-100 bg-slate-50 text-slate-400 opacity-70';
                }
              }

              return (
                <button
                  key={opt.id}
                  disabled={answered}
                  onClick={() => submitResult(isRightOpt, opt.id)}
                  className={`btn-3d flex items-start gap-2.5 rounded-2xl border-2 px-4 py-3.5 text-left transition-all cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-extrabold text-slate-500 border border-slate-200">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-sm font-bold leading-snug break-words">
                    {current.type === 'en2zh' ? opt.meaning : opt.term}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl bg-[#F4F8F2] border border-[#D5E4D0] px-4 py-3 text-center font-mono text-lg tracking-widest text-emerald-800 font-bold">
              {spellingHint}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                disabled={answered}
                value={spellInput}
                onChange={(e) => setSpellInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !answered) handleSpellSubmit();
                }}
                placeholder="输入对应的英文术语…"
                className="flex-1 rounded-2xl border-2 border-[#D5E4D0] px-4 py-3 text-base font-mono font-semibold text-[#14261B] focus:border-emerald-600 focus:outline-none disabled:bg-[#F4F8F2]"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
              />
              {!answered && (
                <>
                  <button
                    type="button"
                    onClick={() => setHintCount((c) => c + 1)}
                    className="btn-3d inline-flex items-center gap-1 rounded-2xl border border-amber-200 bg-amber-50 px-3 text-xs font-bold text-amber-800 hover:bg-amber-100 cursor-pointer"
                    title="提示一个字母"
                  >
                    <HelpCircle className="h-4 w-4" />
                    提示
                  </button>
                  <button
                    type="button"
                    onClick={handleSpellSubmit}
                    className="btn-3d rounded-2xl bg-emerald-600 px-5 text-sm font-bold text-white shadow-[0_2px_0_#047857] hover:bg-emerald-500 cursor-pointer"
                  >
                    提交
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Instant Feedback & Knowledge Extension Panel */}
      {answered && (
        <div
          className={`rounded-3xl border-2 p-5 shadow-sm animate-pop-in space-y-3 ${
            isCorrect
              ? 'border-emerald-200 bg-emerald-50/70'
              : 'border-rose-200 bg-rose-50/70'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              {isCorrect ? (
                <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="h-6 w-6 text-rose-600 shrink-0" />
              )}
              <div>
                <p className={`text-base font-extrabold ${isCorrect ? 'text-emerald-800' : 'text-rose-800'}`}>
                  {isCorrect ? `回答正确！+${10 + Math.min(Math.max(combo - 1, 0), 5) * 2} XP` : '答错啦，已收入错题本！'}
                </p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {current.word.term} — {current.word.meaning}
                </p>
              </div>
            </div>
          </div>

          {coreWord ? (
            <div className="space-y-2.5 pt-1">
              {coreWord.detail && (
                <p className="text-sm leading-relaxed text-slate-700 bg-white/80 rounded-2xl p-3 border border-white">
                  {coreWord.detail}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-white/90 p-3 border border-emerald-100">
                  <p className="flex items-center gap-1 text-xs font-bold text-emerald-700 mb-1">
                    <Lightbulb className="h-3.5 w-3.5" />
                    知识点延伸
                  </p>
                  <p className="text-xs leading-relaxed text-slate-700">{coreWord.plainTip}</p>
                </div>
                <div className="rounded-2xl bg-white/90 p-3 border border-amber-100">
                  <p className="flex items-center gap-1 text-xs font-bold text-amber-700 mb-1">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    易错提醒
                  </p>
                  <p className="text-xs leading-relaxed text-slate-700">{coreWord.pitfall}</p>
                </div>
              </div>
            </div>
          ) : (
            current.word.deck === 'extended' && current.word.cleanedNote && (
              <p className="text-xs text-slate-600">提示：{current.word.cleanedNote}</p>
            )
          )}

          <div className="flex flex-wrap gap-2.5 pt-1">
            {coreWord && (
              <button
                onClick={() => onOpenInSandbox(coreWord)}
                className="btn-3d inline-flex items-center gap-1.5 rounded-2xl bg-[#132A1E] px-4 py-3 text-xs sm:text-sm font-bold text-lime-200 shadow-[0_3px_0_#0a1a12] hover:bg-[#1B3829] cursor-pointer"
              >
                <Code2 className="h-4 w-4" />
                去自由沙盒试写
              </button>
            )}
            <button
              onClick={handleNext}
              className={`btn-3d flex-1 inline-flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold text-white cursor-pointer ${
                isCorrect
                  ? 'bg-emerald-600 shadow-[0_3px_0_#047857] hover:bg-emerald-500'
                  : 'bg-rose-600 shadow-[0_3px_0_#be123c] hover:bg-rose-500'
              }`}
            >
              {index + 1 >= questions.length ? '查看本局成绩' : '下一题'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
