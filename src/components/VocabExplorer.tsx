import { useMemo, useState } from 'react';
import { Search, Star, Code2, Globe, ChevronDown, X } from 'lucide-react';
import type { ChapterId, CoreVocabItem, DeckType, VocabItem } from '../types/vocab';
import { CHAPTERS, CHAPTER_MAP, CORE_VOCAB, EXTENDED_VOCAB } from '../data/chapters';

interface VocabExplorerProps {
  mastery: Record<string, number>;
  onOpenWord: (word: VocabItem) => void;
  onOpenInSandbox: (word: CoreVocabItem) => void;
}

const PAGE_SIZE = 48;

export function VocabExplorer({ mastery, onOpenWord, onOpenInSandbox }: VocabExplorerProps) {
  const [deck, setDeck] = useState<DeckType>('core');
  const [query, setQuery] = useState('');
  const [chapterFilter, setChapterFilter] = useState<ChapterId | 'all'>('all');
  const [diffFilter, setDiffFilter] = useState<number | 0>(0);
  const [masteryFilter, setMasteryFilter] = useState<'all' | 'mastered' | 'learning'>('all');
  const [limit, setLimit] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list: VocabItem[] = deck === 'core' ? CORE_VOCAB : EXTENDED_VOCAB;

    return list.filter((item) => {
      if (q) {
        const hitTerm = item.term.toLowerCase().includes(q);
        const hitMeaning = item.meaning.toLowerCase().includes(q);
        const hitDetail = item.deck === 'core' && item.detail.toLowerCase().includes(q);
        if (!hitTerm && !hitMeaning && !hitDetail) return false;
      }
      if (deck === 'core' && item.deck === 'core') {
        if (chapterFilter !== 'all' && item.chapter !== chapterFilter) return false;
        if (diffFilter !== 0 && item.difficulty !== diffFilter) return false;
      }
      const stars = mastery[item.id] ?? 0;
      if (masteryFilter === 'mastered' && stars < 2) return false;
      if (masteryFilter === 'learning' && stars >= 2) return false;
      return true;
    });
  }, [deck, query, chapterFilter, diffFilter, masteryFilter, mastery]);

  const visible = filtered.slice(0, limit);
  const hasMore = filtered.length > limit;

  return (
    <div className="space-y-4 animate-pop-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">词汇图谱与知识点速查</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            点击任意词条可查看【详解】、白话延伸知识点、关联词和可运行 Python 示例
          </p>
        </div>

        <div className="inline-flex rounded-2xl bg-[#E5EFE1] p-1 w-full sm:w-auto">
          <button
            onClick={() => {
              setDeck('core');
              setLimit(PAGE_SIZE);
            }}
            className={`flex-1 sm:flex-none rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              deck === 'core' ? 'bg-white text-emerald-700 shadow-sm' : 'text-[#45614F]'
            }`}
          >
            🐍 核心 384 词
          </button>
          <button
            onClick={() => {
              setDeck('extended');
              setLimit(PAGE_SIZE);
            }}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              deck === 'extended' ? 'bg-white text-teal-700 shadow-sm' : 'text-[#45614F]'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            拓展 1,257 词
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-[#D5E4D0] bg-white p-3.5 shadow-sm space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B8774]" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE_SIZE);
            }}
            placeholder={deck === 'core' ? '搜索英文术语、中文释义或详解关键词…' : '搜索拓展英语单词或中文释义…'}
            className="w-full rounded-xl border border-[#D5E4D0] bg-[#F7FAF5] pl-10 pr-9 py-2.5 text-base sm:text-sm text-[#14261B] focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="清空搜索"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {deck === 'core' && (
            <>
              <select
                value={chapterFilter}
                onChange={(e) => {
                  setChapterFilter(e.target.value as ChapterId | 'all');
                  setLimit(PAGE_SIZE);
                }}
                className="rounded-xl border border-[#D5E4D0] bg-white px-3 py-1.5 text-xs font-semibold text-[#2F4637] focus:border-emerald-600 focus:outline-none"
              >
                <option value="all">全部章节</option>
                {CHAPTERS.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.title}
                  </option>
                ))}
              </select>

              <select
                value={diffFilter}
                onChange={(e) => {
                  setDiffFilter(Number(e.target.value));
                  setLimit(PAGE_SIZE);
                }}
                className="rounded-xl border border-[#D5E4D0] bg-white px-3 py-1.5 text-xs font-semibold text-[#2F4637] focus:border-emerald-600 focus:outline-none"
              >
                <option value={0}>全部难度</option>
                <option value={1}>入门</option>
                <option value={2}>进阶</option>
                <option value={3}>高级</option>
              </select>
            </>
          )}

          <select
            value={masteryFilter}
            onChange={(e) => {
              setMasteryFilter(e.target.value as 'all' | 'mastered' | 'learning');
              setLimit(PAGE_SIZE);
            }}
            className="rounded-xl border border-[#D5E4D0] bg-white px-3 py-1.5 text-xs font-semibold text-[#2F4637] focus:border-emerald-600 focus:outline-none"
          >
            <option value="all">全部状态</option>
            <option value="mastered">已掌握（≥2星）</option>
            <option value="learning">待巩固（0–1星）</option>
          </select>

          <span className="ml-auto text-xs text-slate-500">
            匹配 <strong className="text-slate-800">{filtered.length}</strong> 条
          </span>
        </div>
      </div>

      {/* Results grid */}
      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          没有找到符合条件的词条，换个关键词试试吧。
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visible.map((item) => {
            const stars = mastery[item.id] ?? 0;
            const isCore = item.deck === 'core';
            const chapter = isCore ? CHAPTER_MAP[item.chapter] : null;
            return (
              <div
                key={item.id}
                onClick={() => onOpenWord(item)}
                className="group flex flex-col justify-between rounded-2xl border border-[#D5E4D0] bg-white p-4 shadow-sm hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base font-extrabold text-[#14261B] group-hover:text-emerald-700 transition-colors break-words">
                        {item.term}
                      </h3>
                      <p className="text-xs font-medium text-slate-600 mt-0.5 line-clamp-2">
                        {item.meaning}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5 pt-0.5">
                      {[0, 1, 2].map((i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < stars ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    {isCore && chapter ? (
                      <span className="truncate rounded-full bg-[#EEF5EA] px-2 py-0.5 text-[10px] font-semibold text-[#45614F]">
                        {chapter.title}
                      </span>
                    ) : !isCore ? (
                      <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-700">
                        #{item.rowNum}
                      </span>
                    ) : null}
                    {!isCore && item.coreRefId && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        含详解
                      </span>
                    )}
                    {!isCore && item.cleanedNote && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        已校对
                      </span>
                    )}
                  </div>

                  {isCore && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenInSandbox(item);
                      }}
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                    >
                      <Code2 className="h-3 w-3" />
                      试写
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {hasMore && (
        <div className="flex justify-center pt-2">
          <button
            onClick={() => setLimit((l) => l + PAGE_SIZE)}
            className="btn-3d inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm cursor-pointer"
          >
            <ChevronDown className="h-4 w-4" />
            加载更多（剩余 {filtered.length - limit} 条）
          </button>
        </div>
      )}
    </div>
  );
}
