import { useMemo, useRef, useState } from 'react';
import {
  Clock, Download, Upload, RotateCcw, Trophy, Target, Flame, BookOpen, ChevronDown, ChevronUp,
} from 'lucide-react';
import type { ProgressState, VocabItem } from '../types/vocab';
import { ALL_VOCAB_MAP, CHAPTERS, CORE_VOCAB } from '../data/chapters';

interface StudyHistoryProps {
  progress: ProgressState;
  onExport: () => void;
  onImport: (raw: string) => { ok: boolean; message: string };
  onReset: () => void;
  onOpenWord: (word: VocabItem) => void;
}

const MODE_LABEL: Record<string, string> = {
  quiz: '🎮 闯关测验',
  flashcard: '🃏 闪电翻卡',
  'mistake-quiz': '🔥 错题专攻',
  'mistake-flashcard': '📕 错题翻卡',
};

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function StudyHistory({
  progress,
  onExport,
  onImport,
  onReset,
  onOpenWord,
}: StudyHistoryProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const avgAcc = progress.totalAnswered > 0
    ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
    : 0;
  const coreMastered = useMemo(
    () => CORE_VOCAB.filter((w) => (progress.mastery[w.id] ?? 0) >= 2).length,
    [progress.mastery],
  );
  const corePct = Math.round((coreMastered / CORE_VOCAB.length) * 100);

  const chapterProgress = useMemo(
    () =>
      CHAPTERS.map((ch) => {
        const list = CORE_VOCAB.filter((w) => w.chapter === ch.id);
        const done = list.filter((w) => (progress.mastery[w.id] ?? 0) >= 2).length;
        return { ch, done, total: list.length, pct: list.length ? Math.round((done / list.length) * 100) : 0 };
      }),
    [progress.mastery],
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = onImport(String(reader.result ?? ''));
      setImportMsg({ ok: res.ok, text: res.message });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Header & Backup controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">学习记录与进度档案</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            数据自动保存在当前浏览器本地；换手机或电脑时可导出 JSON 存档一键迁移。
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={onExport}
            className="btn-3d inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            导出存档
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="btn-3d inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            导入存档
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleFileChange} className="hidden" />
          {confirmReset ? (
            <div className="inline-flex items-center gap-1.5">
              <button
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white cursor-pointer"
              >
                确认清空
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="rounded-xl bg-slate-200 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                取消
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmReset(true)}
              className="btn-3d inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-500 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              重置
            </button>
          )}
        </div>
      </div>

      {importMsg && (
        <div
          className={`rounded-2xl px-4 py-2.5 text-xs font-semibold ${
            importMsg.ok
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          {importMsg.text}
        </div>
      )}

      {/* Overview KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-[#D5E4D0] bg-white p-4 shadow-sm">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#5A7564]">
            <BookOpen className="h-4 w-4 text-emerald-600" />
            累计答题
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#14261B]">{progress.totalAnswered}</p>
        </div>
        <div className="rounded-2xl border border-[#D5E4D0] bg-white p-4 shadow-sm">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#5A7564]">
            <Target className="h-4 w-4 text-teal-600" />
            平均正确率
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-teal-700">{avgAcc}%</p>
        </div>
        <div className="rounded-2xl border border-[#D5E4D0] bg-white p-4 shadow-sm">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#5A7564]">
            <Trophy className="h-4 w-4 text-amber-500" />
            核心掌握率
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-700">
            {corePct}% <span className="text-xs font-semibold text-[#6B8774]">({coreMastered}/384)</span>
          </p>
        </div>
        <div className="rounded-2xl border border-[#D5E4D0] bg-white p-4 shadow-sm">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#5A7564]">
            <Flame className="h-4 w-4 text-orange-500" />
            历史最高连击
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-orange-600">{progress.bestCombo}x</p>
        </div>
      </div>

      {/* Chapter mastery bars */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-extrabold text-slate-900 mb-4">8 大核心章节掌握进度</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
          {chapterProgress.map(({ ch, done, total, pct }) => (
            <div key={ch.id}>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold text-slate-700">{ch.title}</span>
                <span className="text-slate-500">
                  {done}/{total} ({pct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#EAF2E7] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-lime-500 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* History timeline */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-extrabold text-[#14261B] mb-3 flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-emerald-600" />
          最近学习记录（共 {progress.history.length} 局）
        </h2>

        {progress.history.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            还没有完成任何一局练习，去「闯关大厅」开始第一局吧！
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {progress.history.map((sess) => {
              const acc = sess.totalQuestions > 0 ? Math.round((sess.correctCount / sess.totalQuestions) * 100) : 0;
              const isOpen = expandedId === sess.id;
              const wrongWords = sess.wrongWordIds.map((id) => ALL_VOCAB_MAP[id]).filter((w): w is VocabItem => Boolean(w));
              return (
                <div key={sess.id} className="py-3">
                  <div
                    className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 cursor-pointer"
                    onClick={() => setExpandedId(isOpen ? null : sess.id)}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                          {MODE_LABEL[sess.mode] || sess.mode}
                        </span>
                        <span className="text-sm font-bold text-[#14261B] truncate">
                          {sess.scopeLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        {formatTime(sess.timestamp)} · 用时 {sess.durationSec} 秒 · 最高连击 {sess.maxCombo}x
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className={`text-sm font-extrabold ${acc >= 80 ? 'text-emerald-600' : acc >= 60 ? 'text-amber-600' : 'text-rose-600'}`}>
                          {acc}% ({sess.correctCount}/{sess.totalQuestions})
                        </p>
                        <p className="text-[11px] font-bold text-orange-600">+{sess.xpEarned} XP</p>
                      </div>
                      {wrongWords.length > 0 && (
                        isOpen ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />
                      )}
                    </div>
                  </div>

                  {isOpen && wrongWords.length > 0 && (
                    <div className="mt-2.5 rounded-2xl bg-rose-50/70 border border-rose-100 p-3">
                      <p className="text-[11px] font-bold text-rose-700 mb-2">当次错题（点击查看知识点）：</p>
                      <div className="flex flex-wrap gap-1.5">
                        {wrongWords.map((w) => (
                          <button
                            key={w.id}
                            onClick={() => onOpenWord(w)}
                            className="rounded-lg bg-white border border-rose-200 px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-rose-100 cursor-pointer"
                          >
                            {w.term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
