import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Code2, RotateCw, Check, HelpCircle, X, Trophy, Lightbulb } from 'lucide-react';
import type { CoreVocabItem, FlashcardConfig, QuizSessionResult, VocabItem } from '../types/vocab';
import { ALL_VOCAB_MAP, CHAPTER_MAP } from '../data/chapters';
import { playCorrectSound, playFlipSound, playLevelCompleteSound, playWrongSound } from '../utils/sound';

interface FlashcardModeProps {
  config: FlashcardConfig;
  soundEnabled: boolean;
  onRate: (wordId: string, deck: 'core' | 'extended', rating: 'unknown' | 'fuzzy' | 'known') => void;
  onFinishSession: (result: QuizSessionResult, bonusXp: number) => void;
  onOpenInSandbox: (word: CoreVocabItem) => void;
  onExit: () => void;
}

export function FlashcardMode({
  config,
  soundEnabled,
  onRate,
  onFinishSession,
  onOpenInSandbox,
  onExit,
}: FlashcardModeProps) {
  const words = useMemo(
    () =>
      config.wordIds
        .map((id) => ALL_VOCAB_MAP[id])
        .filter((w): w is VocabItem => Boolean(w)),
    [config.wordIds],
  );

  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const startRef = useRef(Date.now());
  const recordedRef = useRef(false);

  const current = words[idx];

  const handleFlip = () => {
    setFlipped((f) => !f);
    playFlipSound(soundEnabled);
  };

  const handleRate = (rating: 'unknown' | 'fuzzy' | 'known') => {
    if (!current) return;
    onRate(current.id, current.deck, rating);
    const nextKnown = rating === 'known' ? knownCount + 1 : knownCount;
    const nextWrong = rating === 'known' ? wrongIds : [...new Set([...wrongIds, current.id])];
    setKnownCount(nextKnown);
    setWrongIds(nextWrong);

    if (rating === 'known') playCorrectSound(soundEnabled, 1);
    else playWrongSound(soundEnabled);

    if (idx + 1 >= words.length) {
      if (!recordedRef.current) {
        recordedRef.current = true;
        const durationSec = Math.max(1, Math.round((Date.now() - startRef.current) / 1000));
        const xp = nextKnown * 6 + (words.length - nextKnown) * 2 + 10;
        onFinishSession(
          {
            id: `fc-${Date.now()}`,
            timestamp: new Date().toISOString(),
            mode: config.mode,
            deck: config.deck,
            scopeLabel: config.scopeLabel,
            totalQuestions: words.length,
            correctCount: nextKnown,
            maxCombo: nextKnown,
            xpEarned: xp,
            durationSec,
            wrongWordIds: nextWrong,
          },
          10,
        );
        playLevelCompleteSound(soundEnabled);
      }
      setDone(true);
    } else {
      setFlipped(false);
      setIdx((i) => i + 1);
    }
  };

  // Keyboard shortcuts: Space to flip, 1/2/3 to rate
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleFlip();
      } else if (flipped) {
        if (e.key === '1') handleRate('unknown');
        else if (e.key === '2') handleRate('fuzzy');
        else if (e.key === '3') handleRate('known');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (words.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-[#D5E4D0] bg-white p-8 text-center">
        <p className="text-[#45614F]">暂无卡片可供复习。</p>
        <button onClick={onExit} className="btn-3d mt-4 rounded-2xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white cursor-pointer">
          返回大厅
        </button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm animate-pop-in">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-600">
          <Trophy className="h-9 w-9" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900">翻卡复习完成！</h2>
        <p className="mt-1 text-sm text-slate-500">{config.scopeLabel}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-emerald-50 p-3">
            <p className="text-xs font-semibold text-emerald-700">已掌握</p>
            <p className="text-2xl font-extrabold text-emerald-700">{knownCount}</p>
          </div>
          <div className="rounded-2xl bg-amber-50 p-3">
            <p className="text-xs font-semibold text-amber-700">待巩固（已入错题本）</p>
            <p className="text-2xl font-extrabold text-amber-600">{wrongIds.length}</p>
          </div>
        </div>
        <button
          onClick={onExit}
          className="btn-3d mt-6 w-full rounded-2xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-[0_3px_0_#047857] hover:bg-emerald-500 cursor-pointer"
        >
          返回大厅
        </button>
      </div>
    );
  }

  const coreWord = current.deck === 'core' ? current : null;
  const chapter = coreWord ? CHAPTER_MAP[coreWord.chapter] : null;
  const pct = Math.round(((idx + 1) / words.length) * 100);

  return (
    <div className="mx-auto max-w-xl space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onExit}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-200/70 transition-colors cursor-pointer"
          aria-label="退出翻卡"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1">
            <span className="truncate">{config.scopeLabel}</span>
            <span>{idx + 1} / {words.length}</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#DCE8D8] overflow-hidden">
            <div className="h-full rounded-full bg-emerald-600 transition-all duration-300" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {/* 3D Flip Card */}
      <div className="perspective-1000">
        <div
          onClick={handleFlip}
          className={`relative min-h-[320px] sm:min-h-[360px] w-full preserve-3d cursor-pointer ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front */}
          <div className="absolute inset-0 backface-hidden flex flex-col items-center justify-center rounded-3xl border-2 border-[#D5E4D0] bg-white p-6 text-center shadow-md hover:border-emerald-400 transition-colors">
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                {chapter ? chapter.title : '拓展英语词'}
              </span>
              {current.pos && (
                <span className="rounded-full bg-[#EEF5EA] px-2.5 py-1 text-xs font-mono text-[#45614F]">
                  {current.pos}
                </span>
              )}
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#14261B] break-words">
              {current.term}
            </h2>
            <p className="mt-8 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B8774]">
              <RotateCw className="h-3.5 w-3.5" />
              点击卡片（或按空格）翻看释义
            </p>
          </div>

          {/* Back */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 flex flex-col justify-between rounded-3xl border-2 border-emerald-300 bg-gradient-to-b from-white to-[#F0F7EC] p-6 shadow-md overflow-y-auto">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-emerald-800">{current.term}</span>
                <span className="text-xs font-mono text-[#5A7564]">{current.pos}</span>
              </div>
              <p className="text-xl font-extrabold text-[#14261B]">{current.meaning}</p>
              {coreWord?.detail && (
                <p className="text-sm leading-relaxed text-[#2F4637]">{coreWord.detail}</p>
              )}
              {coreWord?.plainTip && (
                <div className="rounded-2xl bg-amber-50/80 border border-amber-200/70 p-3">
                  <p className="flex items-center gap-1 text-xs font-bold text-amber-800 mb-0.5">
                    <Lightbulb className="h-3.5 w-3.5" />
                    知识点延伸
                  </p>
                  <p className="text-xs leading-relaxed text-[#4E3A17]">{coreWord.plainTip}</p>
                </div>
              )}
            </div>

            {coreWord && (
              <div className="mt-4 pt-3 border-t border-[#D5E4D0] flex justify-end">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenInSandbox(coreWord);
                  }}
                  className="btn-3d inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-bold text-white shadow-[0_2px_0_#c2410c] cursor-pointer"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  带入自由沙盒试写
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action buttons */}
      {flipped ? (
        <div className="grid grid-cols-3 gap-2.5 animate-pop-in">
          <button
            onClick={() => handleRate('unknown')}
            className="btn-3d flex flex-col items-center gap-1 rounded-2xl border-2 border-rose-200 bg-rose-50 py-3.5 text-rose-700 shadow-[0_3px_0_#fecdd3] hover:bg-rose-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
            <span className="text-xs sm:text-sm font-extrabold">不认识 (1)</span>
            <span className="text-[10px] text-rose-500">记入错题本</span>
          </button>
          <button
            onClick={() => handleRate('fuzzy')}
            className="btn-3d flex flex-col items-center gap-1 rounded-2xl border-2 border-amber-200 bg-amber-50 py-3.5 text-amber-700 shadow-[0_3px_0_#fde68a] hover:bg-amber-100 cursor-pointer"
          >
            <HelpCircle className="h-5 w-5" />
            <span className="text-xs sm:text-sm font-extrabold">有点模糊 (2)</span>
            <span className="text-[10px] text-amber-600">再练一遍</span>
          </button>
          <button
            onClick={() => handleRate('known')}
            className="btn-3d flex flex-col items-center gap-1 rounded-2xl border-2 border-emerald-300 bg-emerald-50 py-3.5 text-emerald-700 shadow-[0_3px_0_#6ee7b7] hover:bg-emerald-100 cursor-pointer"
          >
            <Check className="h-5 w-5" />
            <span className="text-xs sm:text-sm font-extrabold">已掌握 (3)</span>
            <span className="text-[10px] text-emerald-600">+6 XP</span>
          </button>
        </div>
      ) : (
        <button
          onClick={handleFlip}
          className="btn-3d w-full rounded-2xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-[0_3px_0_#047857] hover:bg-emerald-500 cursor-pointer"
        >
          翻开看答案
        </button>
      )}
    </div>
  );
}
