import { useMemo, useState } from 'react';
import {
  Terminal, Type, Boxes, GitBranch, Cuboid, Sparkles, Wrench, Cpu,
  Flame, Trophy, Zap, Play, Layers, BookMarked, Shuffle, Keyboard, Globe,
} from 'lucide-react';
import type { DeckType, FlashcardConfig, ProgressState, QuizConfig } from '../types/vocab';
import { CHAPTERS, CORE_VOCAB, EXTENDED_VOCAB, getExtendedGroups } from '../data/chapters';
import { getLevelInfo } from '../store/useProgress';

interface HomeArenaProps {
  progress: ProgressState;
  onStartQuiz: (config: QuizConfig) => void;
  onStartFlashcard: (config: FlashcardConfig) => void;
  onGoMistakes: () => void;
}

const ICON_MAP: Record<string, typeof Terminal> = {
  Terminal, Type, Boxes, GitBranch, Cuboid, Sparkles, Wrench, Cpu,
};

const ACCENT_STYLES: Record<string, { badge: string; bar: string; iconBg: string; ring: string }> = {
  indigo: { badge: 'bg-emerald-100 text-emerald-800', bar: 'bg-emerald-600', iconBg: 'bg-emerald-50 text-emerald-700', ring: 'hover:border-emerald-400' },
  sky: { badge: 'bg-teal-100 text-teal-800', bar: 'bg-teal-600', iconBg: 'bg-teal-50 text-teal-700', ring: 'hover:border-teal-400' },
  emerald: { badge: 'bg-lime-100 text-lime-800', bar: 'bg-lime-600', iconBg: 'bg-lime-50 text-lime-700', ring: 'hover:border-lime-400' },
  amber: { badge: 'bg-amber-100 text-amber-800', bar: 'bg-amber-500', iconBg: 'bg-amber-50 text-amber-700', ring: 'hover:border-amber-400' },
  violet: { badge: 'bg-emerald-100 text-emerald-800', bar: 'bg-teal-500', iconBg: 'bg-emerald-50 text-teal-700', ring: 'hover:border-teal-400' },
  rose: { badge: 'bg-orange-100 text-orange-800', bar: 'bg-orange-500', iconBg: 'bg-orange-50 text-orange-700', ring: 'hover:border-orange-300' },
  teal: { badge: 'bg-teal-100 text-teal-800', bar: 'bg-teal-600', iconBg: 'bg-teal-50 text-teal-700', ring: 'hover:border-teal-400' },
  slate: { badge: 'bg-[#E7F0E3] text-[#2F4637]', bar: 'bg-[#3F6B50]', iconBg: 'bg-[#EEF5EA] text-[#2F4637]', ring: 'hover:border-[#8AB094]' },
};

export function HomeArena({
  progress,
  onStartQuiz,
  onStartFlashcard,
  onGoMistakes,
}: HomeArenaProps) {
  const [deck, setDeck] = useState<DeckType>('core');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [includeSpelling, setIncludeSpelling] = useState<boolean>(false);

  const levelInfo = useMemo(() => getLevelInfo(progress.xp), [progress.xp]);
  const mistakeCount = Object.keys(progress.mistakes).length;
  const extendedGroups = useMemo(() => getExtendedGroups(), []);

  const coreMastered = useMemo(
    () => CORE_VOCAB.filter((w) => (progress.mastery[w.id] ?? 0) >= 2).length,
    [progress.mastery],
  );
  const extMastered = useMemo(
    () => EXTENDED_VOCAB.filter((w) => (progress.mastery[w.id] ?? 0) >= 2).length,
    [progress.mastery],
  );

  const chapterStats = useMemo(() => {
    return CHAPTERS.map((ch) => {
      const words = CORE_VOCAB.filter((w) => w.chapter === ch.id);
      const mastered = words.filter((w) => (progress.mastery[w.id] ?? 0) >= 2).length;
      const pct = words.length ? Math.round((mastered / words.length) * 100) : 0;
      return { meta: ch, words, mastered, pct };
    });
  }, [progress.mastery]);

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Player Status Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700 p-5 sm:p-6 text-white shadow-lg shadow-emerald-200/70">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-3 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                <Trophy className="h-3.5 w-3.5 text-amber-200" />
                Lv.{levelInfo.level} · {levelInfo.title}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <Flame className="h-3.5 w-3.5 text-orange-300" />
                连续学习 {progress.streakDays} 天
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <Zap className="h-3.5 w-3.5 text-yellow-200" />
                {progress.xp} XP
              </span>
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                像打游戏一样，攻克 Python 术语！
              </h1>
              <p className="mt-1 text-sm text-emerald-50">
                核心 {CORE_VOCAB.length} 词已掌握 <strong className="text-white">{coreMastered}</strong> 个 · 拓展 {EXTENDED_VOCAB.length} 词已掌握 <strong className="text-white">{extMastered}</strong> 个
              </p>
            </div>

            {/* Level XP Bar */}
            <div className="max-w-md">
              <div className="flex justify-between text-xs text-emerald-50 mb-1">
                <span>升级进度</span>
                <span>{levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP ({levelInfo.percent}%)</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-200 to-lime-200 transition-all duration-500"
                  style={{ width: `${Math.max(4, levelInfo.percent)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick action buttons */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
            <button
              onClick={() =>
                onStartQuiz({
                  mode: 'quiz',
                  deck: deck,
                  scopeLabel: deck === 'core' ? '核心术语随机挑战' : '拓展词库随机挑战',
                  wordIds: (deck === 'core' ? CORE_VOCAB : EXTENDED_VOCAB).map((w) => w.id),
                  questionCount,
                  includeSpelling,
                })
              }
              className="btn-3d whitespace-nowrap flex-1 md:flex-none inline-flex items-center justify-center gap-2 rounded-2xl bg-orange-500 px-5 py-3 text-sm font-extrabold text-white shadow-[0_3px_0_#c2410c] hover:bg-orange-400 cursor-pointer"
            >
              <Shuffle className="h-4 w-4 shrink-0" />
              全库随机闯关
            </button>
            <button
              onClick={onGoMistakes}
              className="btn-3d whitespace-nowrap flex-1 md:flex-none inline-flex items-center justify-center gap-2 rounded-2xl bg-white/15 px-5 py-2.5 text-sm font-bold text-white border border-white/25 hover:bg-white/25 cursor-pointer"
            >
              <BookMarked className="h-4 w-4 shrink-0" />
              错题本
              {mistakeCount > 0 && (
                <span className="rounded-full bg-orange-500 px-2 py-0.5 text-xs font-extrabold text-white">
                  {mistakeCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Deck switcher & quiz settings bar */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl bg-[#E5EFE1] p-1 w-full sm:w-auto">
          <button
            onClick={() => setDeck('core')}
            className={`whitespace-nowrap flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              deck === 'core'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-[#45614F] hover:text-[#14261B]'
            }`}
          >
            <span>🐍</span>
            核心 384 词
          </button>
          <button
            onClick={() => setDeck('extended')}
            className={`whitespace-nowrap flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              deck === 'extended'
                ? 'bg-white text-teal-700 shadow-sm'
                : 'text-[#45614F] hover:text-[#14261B]'
            }`}
          >
            <Globe className="h-4 w-4 shrink-0" />
            拓展 1,257 词
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#4F6B59]">每局题量：</span>
          {[5, 10, 15].map((cnt) => (
            <button
              key={cnt}
              onClick={() => setQuestionCount(cnt)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                questionCount === cnt
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                  : 'border-[#D5E4D0] bg-white text-[#45614F] hover:bg-[#ECF3E9]'
              }`}
            >
              {cnt} 题
            </button>
          ))}
          <button
            onClick={() => setIncludeSpelling((v) => !v)}
            className={`ml-1 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
              includeSpelling
                ? 'border-orange-500 bg-orange-50 text-orange-700'
                : 'border-[#D5E4D0] bg-white text-[#45614F] hover:bg-[#ECF3E9]'
            }`}
          >
            <Keyboard className="h-3.5 w-3.5" />
            含拼写挑战：{includeSpelling ? '开' : '关'}
          </button>
        </div>
      </section>

      {/* Core 8 chapters grid */}
      {deck === 'core' ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {chapterStats.map(({ meta, words, mastered, pct }, idx) => {
            const Icon = ICON_MAP[meta.icon] || Terminal;
            const style = ACCENT_STYLES[meta.accent] || ACCENT_STYLES.indigo;
            return (
              <div
                key={meta.id}
                className={`group flex flex-col justify-between rounded-3xl border border-[#D5E4D0] bg-white p-5 shadow-sm transition-all hover:shadow-md ${style.ring}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${style.iconBg}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${style.badge}`}>
                      第 {idx + 1} 章 · {words.length} 词
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#14261B]">{meta.title}</h3>
                  <p className="text-[11px] font-medium text-[#6B8774] uppercase tracking-wide">
                    {meta.subtitle}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#45614F]">{meta.description}</p>
                </div>

                <div className="mt-4 space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#5A7564]">已掌握</span>
                      <span className="font-bold text-[#2F4637]">
                        {mastered}/{words.length} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EAF2E7] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        onStartQuiz({
                          mode: 'quiz',
                          deck: 'core',
                          scopeLabel: `第${idx + 1}章 · ${meta.title}`,
                          wordIds: words.map((w) => w.id),
                          questionCount: Math.min(questionCount, words.length),
                          includeSpelling,
                        })
                      }
                      className="btn-3d flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-[0_2px_0_#047857] hover:bg-emerald-500 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      闯关
                    </button>
                    <button
                      onClick={() =>
                        onStartFlashcard({
                          mode: 'flashcard',
                          deck: 'core',
                          scopeLabel: `第${idx + 1}章 · ${meta.title}`,
                          wordIds: words.map((w) => w.id),
                        })
                      }
                      className="btn-3d inline-flex items-center justify-center gap-1 rounded-xl border border-[#D5E4D0] bg-[#F4F8F2] px-3 py-2.5 text-xs font-bold text-[#2F4637] hover:bg-[#E7F0E3] cursor-pointer"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      翻卡
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      ) : (
        /* Extended vocab 50-word packs */
        <section className="space-y-3">
          <div className="rounded-2xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-xs sm:text-sm text-teal-900">
            ✨ 已自动清洗修复原表损坏行（第 846 行 <code>0 → false</code>、第 861–870 行错位释义）及 30+ 个编程语境机翻词（如 <code>ide</code>、<code>BIOS</code>、<code>console</code>、<code>python</code> 等）。每包 50 词，轻松刷！
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {extendedGroups.map((group) => {
              const mastered = group.items.filter((w) => (progress.mastery[w.id] ?? 0) >= 2).length;
              const pct = group.items.length ? Math.round((mastered / group.items.length) * 100) : 0;
              return (
                <div
                  key={group.index}
                  className="rounded-2xl border border-[#D5E4D0] bg-white p-4 shadow-sm hover:border-teal-400 transition-all"
                >
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-extrabold text-[#14261B]">{group.title}</h3>
                    <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-700">
                      {group.rangeLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5A7564] truncate mb-3">
                    {group.items.slice(0, 5).map((x) => x.term).join(' · ')}…
                  </p>
                  <div className="flex justify-between text-[11px] text-[#5A7564] mb-1">
                    <span>掌握进度</span>
                    <span className="font-bold text-[#2F4637]">{mastered}/{group.items.length}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#EAF2E7] overflow-hidden mb-3">
                    <div className="h-full rounded-full bg-teal-600 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        onStartQuiz({
                          mode: 'quiz',
                          deck: 'extended',
                          scopeLabel: `${group.title} (${group.rangeLabel})`,
                          wordIds: group.items.map((w) => w.id),
                          questionCount: Math.min(questionCount, group.items.length),
                          includeSpelling,
                        })
                      }
                      className="btn-3d flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-teal-600 py-2 text-xs font-bold text-white shadow-[0_2px_0_#0f766e] hover:bg-teal-500 cursor-pointer"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      闯关
                    </button>
                    <button
                      onClick={() =>
                        onStartFlashcard({
                          mode: 'flashcard',
                          deck: 'extended',
                          scopeLabel: `${group.title} (${group.rangeLabel})`,
                          wordIds: group.items.map((w) => w.id),
                        })
                      }
                      className="btn-3d inline-flex items-center justify-center gap-1 rounded-xl border border-[#D5E4D0] bg-[#F4F8F2] px-3 py-2 text-xs font-bold text-[#2F4637] hover:bg-[#E7F0E3] cursor-pointer"
                    >
                      <Layers className="h-3 w-3" />
                      翻卡
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
