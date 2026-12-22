import { X, Code2, Lightbulb, AlertTriangle, Link2, BookOpen, Star, Sparkles } from 'lucide-react';
import type { CoreVocabItem, VocabItem } from '../types/vocab';
import { ALL_VOCAB_MAP, CHAPTER_MAP, CORE_BY_TERM_LOWER } from '../data/chapters';

interface WordDetailModalProps {
  word: VocabItem | null;
  masteryStars: number;
  onClose: () => void;
  onOpenWord: (word: VocabItem) => void;
  onOpenInSandbox: (word: CoreVocabItem) => void;
}

const DIFF_LABEL: Record<number, { label: string; cls: string }> = {
  1: { label: '入门', cls: 'bg-emerald-100 text-emerald-700' },
  2: { label: '进阶', cls: 'bg-amber-100 text-amber-700' },
  3: { label: '高级', cls: 'bg-rose-100 text-rose-700' },
};

export function WordDetailModal({
  word,
  masteryStars,
  onClose,
  onOpenWord,
  onOpenInSandbox,
}: WordDetailModalProps) {
  if (!word) return null;

  const isCore = word.deck === 'core';
  const coreItem = isCore ? word : undefined;
  const linkedCore = !isCore && word.coreRefId ? (ALL_VOCAB_MAP[word.coreRefId] as CoreVocabItem | undefined) : undefined;
  const chapter = coreItem ? CHAPTER_MAP[coreItem.chapter] : undefined;
  const diff = coreItem ? DIFF_LABEL[coreItem.difficulty] : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0D1F16]/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[#E3ECE0] bg-white/95 px-5 py-4 backdrop-blur-sm">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  isCore ? 'bg-emerald-100 text-emerald-800' : 'bg-teal-100 text-teal-800'
                }`}
              >
                {isCore ? '🐍 核心 Python 术语' : '🌐 拓展英语词'}
              </span>
              {chapter && (
                <span className="rounded-full bg-[#EEF5EA] px-2.5 py-0.5 text-xs font-medium text-[#45614F]">
                  {chapter.title}
                </span>
              )}
              {diff && (
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${diff.cls}`}>
                  {diff.label}
                </span>
              )}
              {!isCore && word.cleanedNote && (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
                  {word.cleanedNote}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="text-2xl font-extrabold tracking-tight text-[#14261B] break-words">
                {word.term}
              </h2>
              {word.pos && (
                <span className="text-sm font-mono font-medium text-slate-400">{word.pos}</span>
              )}
            </div>
            <div className="mt-1 flex items-center gap-1">
              {[0, 1, 2].map((idx) => (
                <Star
                  key={idx}
                  className={`h-4 w-4 ${
                    idx < masteryStars ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                  }`}
                />
              ))}
              <span className="ml-1 text-xs text-slate-500">
                掌握度 {masteryStars}/3
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="shrink-0 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
            aria-label="关闭"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5">
          {/* Meaning & detail */}
          <div className="rounded-2xl bg-[#F0F7EC] border border-[#D5E4D0] p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 mb-1">
              <BookOpen className="h-3.5 w-3.5" />
              中文释义
            </div>
            <p className="text-lg font-bold text-[#14261B]">{word.meaning}</p>
            {coreItem?.detail && (
              <p className="mt-2 text-sm leading-relaxed text-[#2F4637]">{coreItem.detail}</p>
            )}
          </div>

          {/* Core extensions */}
          {coreItem && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 mb-1.5">
                    <Lightbulb className="h-4 w-4" />
                    大白话延伸知识点
                  </div>
                  <p className="text-sm leading-relaxed text-[#2F4637]">{coreItem.plainTip}</p>
                </div>

                <div className="rounded-2xl bg-amber-50/80 border border-amber-200/80 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 mb-1.5">
                    <AlertTriangle className="h-4 w-4" />
                    新手易错提醒
                  </div>
                  <p className="text-sm leading-relaxed text-[#5C4118]">{coreItem.pitfall}</p>
                </div>
              </div>

              {/* Code example */}
              <div className="rounded-2xl overflow-hidden border border-[#1B3829] bg-[#132A1E]">
                <div className="flex items-center justify-between px-4 py-2.5 bg-[#1B3829] border-b border-[#274D39]">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-100">
                    <Code2 className="h-4 w-4 text-lime-300" />
                    可运行 Python 示例
                  </span>
                  <button
                    onClick={() => onOpenInSandbox(coreItem)}
                    className="btn-3d inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-bold text-white shadow-[0_2px_0_#c2410c] hover:bg-orange-400 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    带入自由沙盒试写
                  </button>
                </div>
                <pre className="overflow-x-auto p-4 text-xs sm:text-sm leading-relaxed text-emerald-100 font-mono">
                  <code>{coreItem.codeExample}</code>
                </pre>
              </div>

              {/* Related terms */}
              {coreItem.relatedTerms.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#5A7564] mb-2">
                    <Link2 className="h-3.5 w-3.5" />
                    关联词条（点击跳转）
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {coreItem.relatedTerms.map((rel) => {
                      const target = CORE_BY_TERM_LOWER[rel.toLowerCase()];
                      if (!target) return null;
                      return (
                        <button
                          key={rel}
                          onClick={() => onOpenWord(target)}
                          className="rounded-xl border border-[#D5E4D0] bg-[#F4F8F2] px-3 py-1.5 text-xs font-semibold text-[#2F4637] hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 transition-colors cursor-pointer"
                        >
                          {target.term}
                          <span className="ml-1.5 font-normal text-[#6B8774]">
                            {target.meaning.slice(0, 8)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Extended word link to core */}
          {!isCore && linkedCore && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-emerald-800">关联的核心 Python 专业术语</p>
                <p className="text-sm text-[#2F4637] mt-0.5">
                  「{linkedCore.term}」在核心词库里有详细解释和可运行代码示例！
                </p>
              </div>
              <button
                onClick={() => onOpenWord(linkedCore)}
                className="btn-3d shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-[0_2px_0_#047857] hover:bg-emerald-500 cursor-pointer"
              >
                查看专业词条 →
              </button>
            </div>
          )}

          {!isCore && !linkedCore && (
            <div className="rounded-2xl bg-[#F4F8F2] border border-[#D5E4D0] p-4 text-sm text-[#45614F]">
              这是拓展英语词包中的高频计算机/通用词汇。想练习编写 Python 代码，随时可以切换到「自由沙盒」标签页。
            </div>
          )}
        </div>

        {/* Sticky mobile-friendly footer */}
        <div className="sticky bottom-0 border-t border-[#E3ECE0] bg-white/95 px-5 py-3 backdrop-blur-sm flex gap-2.5">
          {coreItem && (
            <button
              onClick={() => onOpenInSandbox(coreItem)}
              className="btn-3d flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-orange-500 py-3 text-sm font-bold text-white shadow-[0_3px_0_#c2410c] hover:bg-orange-400 cursor-pointer"
            >
              <Code2 className="h-4 w-4" />
              去自由沙盒试写代码
            </button>
          )}
          <button
            onClick={onClose}
            className="btn-3d rounded-2xl border border-[#D5E4D0] bg-[#EEF5EA] px-5 py-3 text-sm font-bold text-[#2F4637] hover:bg-[#E1ECE0] cursor-pointer"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
