import { useMemo, useState } from 'react';
import { Flame, Layers, Trash2, Code2, CheckCircle2, Play } from 'lucide-react';
import type { CoreVocabItem, DeckType, FlashcardConfig, MistakeEntry, QuizConfig, VocabItem } from '../types/vocab';
import { ALL_VOCAB_MAP } from '../data/chapters';

interface MistakeBookProps {
  mistakes: Record<string, MistakeEntry>;
  onStartQuiz: (config: QuizConfig) => void;
  onStartFlashcard: (config: FlashcardConfig) => void;
  onRemoveMistake: (wordId: string) => void;
  onClearAll: () => void;
  onOpenWord: (word: VocabItem) => void;
  onOpenInSandbox: (word: CoreVocabItem) => void;
}

export function MistakeBook({
  mistakes,
  onStartQuiz,
  onStartFlashcard,
  onRemoveMistake,
  onClearAll,
  onOpenWord,
  onOpenInSandbox,
}: MistakeBookProps) {
  const [filterDeck, setFilterDeck] = useState<'all' | DeckType>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const entries = useMemo(() => {
    return Object.values(mistakes)
      .filter((e) => (filterDeck === 'all' ? true : e.deck === filterDeck))
      .map((e) => ({ entry: e, word: ALL_VOCAB_MAP[e.wordId] }))
      .filter((x): x is { entry: MistakeEntry; word: VocabItem } => Boolean(x.word))
      .sort((a, b) => b.entry.wrongCount - a.entry.wrongCount || b.entry.lastWrongAt.localeCompare(a.entry.lastWrongAt));
  }, [mistakes, filterDeck]);

  const totalCount = Object.keys(mistakes).length;

  return (
    <div className="space-y-5 animate-pop-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            📕 我的错题本
            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-extrabold text-rose-700">
              {totalCount} 词
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            答错或标记“不认识/模糊”的词会自动收录这里；复习时<strong>连续答对 2 次</strong>自动毕业！
          </p>
        </div>

        {entries.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() =>
                onStartQuiz({
                  mode: 'mistake-quiz',
                  deck: filterDeck === 'all' ? 'mixed' : filterDeck,
                  scopeLabel: '错题本专攻测验',
                  wordIds: entries.map((x) => x.word.id),
                  questionCount: Math.min(15, entries.length),
                  includeSpelling: false,
                })
              }
              className="btn-3d inline-flex items-center gap-1.5 rounded-2xl bg-orange-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_3px_0_#c2410c] hover:bg-orange-400 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              专攻错题测验
            </button>
            <button
              onClick={() =>
                onStartFlashcard({
                  mode: 'mistake-flashcard',
                  deck: filterDeck === 'all' ? 'mixed' : filterDeck,
                  scopeLabel: '错题本翻卡复习',
                  wordIds: entries.map((x) => x.word.id),
                })
              }
              className="btn-3d inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Layers className="h-4 w-4" />
              翻卡复习
            </button>
          </div>
        )}
      </div>

      {/* Filter bar */}
      {totalCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl bg-[#E5EFE1] p-1">
            {([
              ['all', '全部'],
              ['core', '核心 384'],
              ['extended', '拓展 1,257'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilterDeck(key)}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  filterDeck === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {confirmClear ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-600 font-semibold">确定清空全部？</span>
              <button
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-bold text-white cursor-pointer"
              >
                确定
              </button>
              <button
                onClick={() => setConfirmClear(false)}
                className="rounded-lg bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700 cursor-pointer"
              >
                取消
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmClear(true)}
              className="text-xs font-semibold text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
            >
              清空错题本
            </button>
          )}
        </div>
      )}

      {/* List */}
      {entries.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-emerald-200 bg-emerald-50/40 p-10 text-center space-y-2">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
          <h3 className="text-base font-extrabold text-slate-800">
            {totalCount === 0 ? '太棒了，错题本空空如也！' : '当前筛选分类下没有错题'}
          </h3>
          <p className="text-xs text-slate-500">
            去闯关大厅挑战新章节，答错的词会自动出现在这里方便反复巩固。
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map(({ entry, word }) => (
            <div
              key={word.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#D5E4D0] bg-white p-4 shadow-sm hover:border-orange-300 transition-colors"
            >
              <div
                className="min-w-0 flex-1 cursor-pointer"
                onClick={() => onOpenWord(word)}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-extrabold text-[#14261B] hover:text-emerald-700 transition-colors">
                    {word.term}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700">
                    <Flame className="h-3 w-3" />
                    错 {entry.wrongCount} 次
                  </span>
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                    毕业进度 {entry.correctStreak}/2
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{word.meaning}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {word.deck === 'core' && (
                  <button
                    onClick={() => onOpenInSandbox(word)}
                    className="btn-3d inline-flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    试写
                  </button>
                )}
                <button
                  onClick={() => onRemoveMistake(word.id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  title="移出错题本"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  移出
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
