import { useEffect, useRef, useState } from 'react';
import {
  Play, RotateCcw, Trash2, Loader2, CheckCircle2, AlertCircle,
  Lightbulb, AlertTriangle, ChevronDown, ChevronUp, Terminal, ArrowLeft, Sparkles,
} from 'lucide-react';
import type { CoreVocabItem } from '../types/vocab';
import {
  ensurePyodideLoaded,
  runPythonCode,
  subscribePyodideStatus,
  type PyodideRunResult,
  type PyodideStatus,
} from '../utils/pyodideRunner';

interface PythonSandboxProps {
  contextWord: CoreVocabItem | null;
  onClearContext: () => void;
  onBackToCaller?: () => void;
  showBackToCaller?: boolean;
}

const TEMPLATES: { id: string; label: string; code: string }[] = [
  {
    id: 'hello',
    label: '变量与 f-string',
    code: `# 欢迎来到 Python 自由小沙盒！点击「运行代码」即可看到真实输出\nname = "小明"\nwords_learned = 12\nprint(f"你好，{name}！你今天已经刷了 {words_learned} 个 Python 术语 🎉")\nprint("试试把上面数字改掉再运行一次吧！")`,
  },
  {
    id: 'slice',
    label: '列表与切片',
    code: `nums = [10, 20, 30, 40, 50, 60]\nprint("前三个:", nums[:3])\nprint("后两个:", nums[-2:])\nprint("隔一个取:", nums[::2])\nprint("倒序反转:", nums[::-1])`,
  },
  {
    id: 'dict',
    label: '字典与逆向查找',
    code: `scores = {"小红": 95, "小明": 88, "小刚": 95}\nfor name, score in scores.items():\n    print(f"{name}: {score}分")\n\n# 逆向查找：哪些人考了 95 分？\nwinners = [k for k, v in scores.items() if v == 95]\nprint("95分同学:", winners)`,
  },
  {
    id: 'loop',
    label: '条件与循环',
    code: `for n in range(1, 10):\n    if n % 2 == 0:\n        print(f"{n} 是偶数")\n    else:\n        print(f"{n} 是奇数")`,
  },
  {
    id: 'closure',
    label: '函数与闭包',
    code: `def make_adder(step):\n    def add(x):\n        return x + step\n    return add\n\nadd_10 = make_adder(10)\nprint("5 + 10 =", add_10(5))\nprint("42 + 10 =", add_10(42))`,
  },
  {
    id: 'oop',
    label: '面向对象类',
    code: `class Pet:\n    def __init__(self, name, sound):\n        self.name = name\n        self.sound = sound\n    def speak(self):\n        return f"{self.name}: {self.sound}!"\n\ncat = Pet("橘猫", "喵呜")\ndog = Pet("旺财", "汪汪")\nprint(cat.speak())\nprint(dog.speak())`,
  },
  {
    id: 'comp',
    label: '列表推导式',
    code: `squares = [x ** 2 for x in range(1, 11) if x % 2 == 0]\nprint("1~10 的偶数平方:", squares)`,
  },
  {
    id: 'try',
    label: '异常捕获 try/except',
    code: `for text in ["100", "不是数字", "25"]:\n    try:\n        print(f"'{text}' -> {int(text) * 2}")\n    except ValueError:\n        print(f"提示：'{text}' 无法转换成整数！")`,
  },
];

const QUICK_KEYS = [
  { label: '⇥ 4格', insert: '    ', cursorOffset: 0 },
  { label: '()', insert: '()', cursorOffset: -1 },
  { label: '[]', insert: '[]', cursorOffset: -1 },
  { label: '{}', insert: '{}', cursorOffset: -1 },
  { label: '""', insert: '""', cursorOffset: -1 },
  { label: ':', insert: ':' , cursorOffset: 0 },
  { label: '=', insert: ' = ', cursorOffset: 0 },
  { label: 'print()', insert: 'print()', cursorOffset: -1 },
  { label: 'def', insert: 'def name():\n    ', cursorOffset: 0 },
  { label: 'for', insert: 'for i in range():\n    ', cursorOffset: 0 },
];

export function PythonSandbox({
  contextWord,
  onClearContext,
  onBackToCaller,
  showBackToCaller,
}: PythonSandboxProps) {
  const [code, setCode] = useState<string>(contextWord?.codeExample || TEMPLATES[0].code);
  const [initialCode, setInitialCode] = useState<string>(contextWord?.codeExample || TEMPLATES[0].code);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('hello');
  const [engineStatus, setEngineStatus] = useState<PyodideStatus>('idle');
  const [engineMsg, setEngineMsg] = useState<string>('');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PyodideRunResult | null>(null);
  const [refExpanded, setRefExpanded] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const unsub = subscribePyodideStatus((st, msg) => {
      setEngineStatus(st);
      if (msg) setEngineMsg(msg);
    });
    // Start warming up Pyodide in the background when user enters Sandbox
    ensurePyodideLoaded().catch(() => {
      // Status already updated via subscriber
    });
    return unsub;
  }, []);

  // Load new code when jumping in from a vocab card
  useEffect(() => {
    if (contextWord) {
      setCode(contextWord.codeExample);
      setInitialCode(contextWord.codeExample);
      setRefExpanded(true);
      setResult(null);
    }
  }, [contextWord]);

  const handleRun = async () => {
    if (running) return;
    setRunning(true);
    try {
      const res = await runPythonCode(code);
      setResult(res);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '运行失败，请检查网络连接';
      setResult({
        ok: false,
        stdout: '',
        stderr: msg,
        errorHint: '浏览器 Python 引擎暂时未能加载成功，请检查网络或点击重试。',
        durationMs: 0,
      });
    } finally {
      setRunning(false);
    }
  };

  const insertAtCursor = (snippet: string, cursorOffset: number) => {
    const el = textareaRef.current;
    if (!el) {
      setCode((prev) => prev + snippet);
      return;
    }
    const start = el.selectionStart ?? code.length;
    const end = el.selectionEnd ?? code.length;
    const next = code.slice(0, start) + snippet + code.slice(end);
    setCode(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length + cursorOffset;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRun();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      insertAtCursor('    ', 0);
    }
  };

  const handleTemplateChange = (id: string) => {
    setSelectedTemplate(id);
    const tpl = TEMPLATES.find((t) => t.id === id);
    if (tpl) {
      setCode(tpl.code);
      setInitialCode(tpl.code);
      onClearContext();
      setResult(null);
    }
  };

  return (
    <div className="space-y-4 animate-pop-in">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          {showBackToCaller && onBackToCaller && (
            <button
              onClick={onBackToCaller}
              className="btn-3d inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              返回刷题
            </button>
          )}
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              🐍 Python 自由小沙盒
            </h1>
            <p className="text-xs text-slate-500">
              浏览器内真实运行 Python 3（Pyodide），随便改、随便试，零服务器费用
            </p>
          </div>
        </div>

        {/* Engine status pill */}
        <div
          className={`inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full px-3 py-1 text-xs font-semibold border ${
            engineStatus === 'ready'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : engineStatus === 'error'
              ? 'bg-rose-50 text-rose-700 border-rose-200'
              : 'bg-amber-50 text-amber-700 border-amber-200'
          }`}
        >
          {engineStatus === 'ready' ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : engineStatus === 'error' ? (
            <AlertCircle className="h-3.5 w-3.5" />
          ) : (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          )}
          <span>
            {engineStatus === 'ready'
              ? 'Python 3 引擎就绪'
              : engineStatus === 'error'
              ? '引擎加载失败'
              : '正在准备 Python 引擎…'}
          </span>
        </div>
      </div>

      {engineStatus === 'loading' && engineMsg && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-800">
          {engineMsg}
        </div>
      )}

      {/* Optional Reference Card when opened from a vocab item */}
      {contextWord && (
        <div className="rounded-2xl border border-[#C6DBC0] bg-white overflow-hidden shadow-sm">
          <div className="flex items-center justify-between px-4 py-3 bg-[#EFF6EC]">
            <button
              onClick={() => setRefExpanded((v) => !v)}
              className="flex items-center gap-2 text-left min-w-0 cursor-pointer flex-1"
            >
              <Sparkles className="h-4 w-4 text-emerald-700 shrink-0" />
              <span className="text-sm font-extrabold text-[#14261B] truncate">
                当前练习词：{contextWord.term} — {contextWord.meaning}
              </span>
              {refExpanded ? (
                <ChevronUp className="h-4 w-4 text-emerald-700 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-emerald-700 shrink-0" />
              )}
            </button>
            <button
              onClick={onClearContext}
              className="ml-2 text-xs font-semibold text-[#5A7564] hover:text-[#14261B] cursor-pointer"
            >
              收起卡片
            </button>
          </div>
          {refExpanded && (
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[#DCE8D8]">
              <div className="space-y-1">
                <p className="flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <Lightbulb className="h-3.5 w-3.5" />
                  大白话知识点
                </p>
                <p className="text-xs leading-relaxed text-slate-700">{contextWord.plainTip}</p>
              </div>
              <div className="space-y-1">
                <p className="flex items-center gap-1 text-xs font-bold text-amber-700">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  易错提醒
                </p>
                <p className="text-xs leading-relaxed text-slate-700">{contextWord.pitfall}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main split workspace: Editor + Output Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Code Editor */}
        <div className="flex flex-col rounded-3xl overflow-hidden border border-[#1B3829] bg-[#132A1E] shadow-lg">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[#1B3829] border-b border-[#274D39]">
            <select
              value={contextWord ? '' : selectedTemplate}
              onChange={(e) => handleTemplateChange(e.target.value)}
              className="rounded-lg bg-[#234533] border border-[#325E46] px-2.5 py-1.5 text-xs font-semibold text-emerald-50 focus:outline-none focus:border-lime-300"
            >
              {contextWord && <option value="">当前：{contextWord.term}</option>}
              {TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  模板：{tpl.label}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  setCode(initialCode);
                  setResult(null);
                }}
                className="rounded-lg p-1.5 text-emerald-200/80 hover:bg-[#274D39] hover:text-white transition-colors cursor-pointer"
                title="重置代码"
                aria-label="重置代码"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  setCode('');
                  setResult(null);
                }}
                className="rounded-lg p-1.5 text-emerald-200/80 hover:bg-[#274D39] hover:text-rose-300 transition-colors cursor-pointer"
                title="清空编辑器"
                aria-label="清空编辑器"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                onClick={handleRun}
                disabled={running}
                className="btn-3d inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-1.5 text-xs font-extrabold text-white shadow-[0_2px_0_#c2410c] hover:bg-orange-400 disabled:opacity-60 cursor-pointer"
              >
                {running ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" />
                )}
                {running ? '运行中…' : '运行代码'}
              </button>
            </div>
          </div>

          {/* Mobile-friendly quick symbol bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar px-3 py-2 bg-[#163123] border-b border-[#244634]">
            {QUICK_KEYS.map((k) => (
              <button
                key={k.label}
                type="button"
                onClick={() => insertAtCursor(k.insert, k.cursorOffset)}
                className="shrink-0 rounded-lg bg-[#234533] border border-[#325E46] px-2.5 py-1 font-mono text-xs font-bold text-emerald-100 hover:bg-[#2E5842] active:scale-95 transition-all cursor-pointer"
              >
                {k.label}
              </button>
            ))}
          </div>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={handleEditorKeyDown}
            spellCheck={false}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            placeholder="# 在这里自由输入 Python 代码…"
            className="min-h-[260px] lg:min-h-[380px] flex-1 w-full resize-y bg-[#132A1E] p-4 font-mono text-base sm:text-sm leading-relaxed text-emerald-100 placeholder:text-emerald-200/35 focus:outline-none"
          />

          <div className="px-4 py-2 bg-[#0D1F16] border-t border-[#1F3F2E] flex items-center justify-between text-[11px] text-emerald-200/60">
            <span>PC 快捷键：Ctrl/Cmd + Enter 运行 · Tab 缩进</span>
            <span>{code.split('\n').length} 行</span>
          </div>
        </div>

        {/* Right: Output Terminal */}
        <div className="flex flex-col rounded-3xl overflow-hidden border border-[#1B3829] bg-[#0D1F16] shadow-lg min-h-[220px] lg:min-h-[380px]">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#163123] border-b border-[#244634]">
            <span className="flex items-center gap-2 text-xs font-bold text-emerald-100">
              <Terminal className="h-4 w-4 text-lime-300" />
              运行输出控制台
            </span>
            {result && (
              <span className={`text-[11px] font-mono ${result.ok ? 'text-lime-300' : 'text-rose-300'}`}>
                {result.ok ? '✓ 完成' : '✗ 报错'} · {result.durationMs} ms
              </span>
            )}
          </div>

          <div className="flex-1 overflow-auto p-4 font-mono text-xs sm:text-sm leading-relaxed space-y-3">
            {!result && !running && (
              <p className="text-emerald-200/45">
                点击右上角「运行代码」，结果会实时显示在这里…
              </p>
            )}

            {running && (
              <p className="flex items-center gap-2 text-amber-300">
                <Loader2 className="h-4 w-4 animate-spin" />
                正在浏览器中执行 Python 代码…
              </p>
            )}

            {result && result.stdout && (
              <pre className="whitespace-pre-wrap break-words text-emerald-200">{result.stdout}</pre>
            )}

            {result && result.ok && !result.stdout && (
              <p className="text-slate-400">（代码已成功运行，但没有产生 print 输出）</p>
            )}

            {result && !result.ok && result.stderr && (
              <div className="space-y-3">
                <pre className="whitespace-pre-wrap break-words rounded-xl bg-rose-950/60 border border-rose-800/70 p-3 text-rose-200 text-xs">
                  {result.stderr}
                </pre>
                {result.errorHint && (
                  <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 p-3 font-sans text-xs leading-relaxed text-amber-100">
                    <p className="font-bold text-amber-300 mb-1">💡 新手中文排错提示：</p>
                    <p>{result.errorHint}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
