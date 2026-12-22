// Browser-side Python 3 execution engine powered by Pyodide (WebAssembly)

export type PyodideStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface PyodideRunResult {
  stdout: string;
  stderr: string;
  errorHint: string | null;
  durationMs: number;
  ok: boolean;
}

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (key: string, value: unknown) => void;
    delete: (key: string) => void;
  };
}

declare global {
  interface Window {
    loadPyodide?: (options?: { indexURL?: string }) => Promise<PyodideInstance>;
  }
}

const PYODIDE_SOURCES = [
  {
    script: 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js',
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/',
  },
  {
    script: 'https://fastly.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js',
    indexURL: 'https://fastly.jsdelivr.net/pyodide/v0.27.5/full/',
  },
  {
    script: 'https://unpkg.com/pyodide@0.27.5/pyodide.js',
    indexURL: 'https://unpkg.com/pyodide@0.27.5/',
  },
];

let pyodideSingleton: PyodideInstance | null = null;
let loadingPromise: Promise<PyodideInstance> | null = null;
let currentStatus: PyodideStatus = 'idle';
const listeners = new Set<(status: PyodideStatus, message?: string) => void>();

function notify(status: PyodideStatus, message?: string) {
  currentStatus = status;
  listeners.forEach((fn) => fn(status, message));
}

export function subscribePyodideStatus(fn: (status: PyodideStatus, message?: string) => void) {
  listeners.add(fn);
  fn(currentStatus);
  return () => {
    listeners.delete(fn);
  };
}

function loadScriptTag(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (window.loadPyodide) resolve();
      else {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error(`加载失败: ${src}`)), { once: true });
      }
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => {
      reject(new Error(`加载超时: ${src}`));
    }, 15000);
    script.onload = () => {
      window.clearTimeout(timer);
      resolve();
    };
    script.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error(`网络错误: ${src}`));
    };
    document.head.appendChild(script);
  });
}

export async function ensurePyodideLoaded(): Promise<PyodideInstance> {
  if (pyodideSingleton) return pyodideSingleton;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    notify('loading', '正在下载 Python 3 浏览器运行引擎（首次约 5–15 秒，之后自动缓存）…');
    let lastError: unknown = null;

    for (const src of PYODIDE_SOURCES) {
      try {
        await loadScriptTag(src.script);
        if (!window.loadPyodide) {
          throw new Error('loadPyodide 未在全局挂载');
        }
        notify('loading', '正在初始化 Python 解释器…');
        const instance = await window.loadPyodide({ indexURL: src.indexURL });
        pyodideSingleton = instance;
        notify('ready', 'Python 3 引擎就绪');
        return instance;
      } catch (err) {
        lastError = err;
        // try next CDN mirror
      }
    }

    loadingPromise = null;
    notify('error', '无法加载浏览器 Python 引擎（请检查网络连接或稍后重试）');
    throw lastError instanceof Error ? lastError : new Error('Pyodide 加载失败');
  })();

  return loadingPromise;
}

export function explainPythonError(stderr: string): string | null {
  if (!stderr) return null;
  if (stderr.includes('IndentationError')) {
    return '缩进错误：请检查冒号 `:` 下方的代码是否统一使用了 4 个空格缩进，不要混用 Tab 和空格。';
  }
  if (stderr.includes('SyntaxError')) {
    return '语法错误：常见原因包括漏写了冒号 `:`、括号/引号没成对闭合、或误用了中文全角符号（如 `：` `，` `“”`）。';
  }
  if (stderr.includes('NameError')) {
    const m = stderr.match(/name '([^']+)' is not defined/);
    return m
      ? `名称未定义：Python 不认识 \`${m[1]}\`。请检查变量/函数名是否拼错、大小写是否一致，或是不是还没给它赋值。`
      : '名称未定义：使用了尚未声明的变量或函数名，请检查拼写和大小写。';
  }
  if (stderr.includes('TypeError')) {
    return '类型错误：把不兼容的类型放在一起运算了（例如 `"年龄:" + 18`），可以先用 `str()` / `int()` 转换，或改用 f-string。';
  }
  if (stderr.includes('ValueError')) {
    return '数值错误：类型是对的，但内容不合法（例如 `int("abc")`），请检查传入的数据内容。';
  }
  if (stderr.includes('IndexError')) {
    return '索引越界：访问的下标超过了序列范围。记住 Python 索引从 0 开始，长度为 n 的列表最大下标是 n-1。';
  }
  if (stderr.includes('KeyError')) {
    return '键不存在：字典里没有这个键！可以用 `d.get("键", 默认值)` 安全读取。';
  }
  if (stderr.includes('ZeroDivisionError')) {
    return '除零错误：分母不能为 0，除法运算前可以先用 `if b != 0:` 判断一下。';
  }
  if (stderr.includes('AttributeError')) {
    return '属性错误：这个对象没有你调用的属性或方法（例如对列表用字符串的方法），可以先 `print(type(obj))` 确认类型。';
  }
  if (stderr.includes('RecursionError')) {
    return '递归层数超限：函数可能没有“基本情形”（退出条件），导致自己无限调用自己。';
  }
  if (stderr.includes('ModuleNotFoundError')) {
    return '模块未找到：浏览器轻量沙盒仅内置常用标准库，不支持需要本地系统的第三方包。';
  }
  return '程序运行出错：小技巧——从最后一行开始看错误类型和具体提示，再往上找你自己写的行号。';
}

const RUNNER_WRAPPER = `
import io, sys, traceback

def __pyvocab_exec(user_code, prompt_fn):
    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    old_stdout, old_stderr = sys.stdout, sys.stderr
    sys.stdout = stdout_buf
    sys.stderr = stderr_buf
    def safe_input(prompt=""):
        val = prompt_fn(str(prompt))
        return "" if val is None else str(val)
    ns = {"__name__": "__main__", "input": safe_input}
    ok = True
    try:
        compiled = compile(user_code, "<sandbox.py>", "exec")
        exec(compiled, ns)
    except Exception:
        ok = False
        tb_lines = traceback.format_exc().splitlines()
        # Keep traceback clean and readable for learners
        filtered = []
        skip_wrapper = False
        for line in tb_lines:
            if 'File "<exec>"' in line or "__pyvocab_exec" in line:
                skip_wrapper = True
                continue
            if skip_wrapper and line.startswith("    "):
                skip_wrapper = False
                continue
            skip_wrapper = False
            filtered.append(line)
        stderr_buf.write("\\n".join(filtered))
    finally:
        sys.stdout = old_stdout
        sys.stderr = old_stderr
    return {"ok": ok, "stdout": stdout_buf.getvalue(), "stderr": stderr_buf.getvalue()}
`;

export async function runPythonCode(code: string): Promise<PyodideRunResult> {
  const py = await ensurePyodideLoaded();
  const start = performance.now();

  const promptBridge = (msg: string) => window.prompt(msg || '请输入内容 (input):') ?? '';
  py.globals.set('__pyvocab_user_code', code);
  py.globals.set('__pyvocab_prompt', promptBridge);

  try {
    await py.runPythonAsync(RUNNER_WRAPPER);
    const proxy = (await py.runPythonAsync('__pyvocab_exec(__pyvocab_user_code, __pyvocab_prompt)')) as {
      toJs?: (opts?: { dict_converter?: typeof Object.fromEntries }) => Record<string, unknown>;
      destroy?: () => void;
    };
    const res = proxy?.toJs ? proxy.toJs({ dict_converter: Object.fromEntries }) : (proxy as unknown as Record<string, unknown>);
    proxy?.destroy?.();

    const ok = Boolean(res.ok);
    const stdout = String(res.stdout ?? '');
    const stderr = String(res.stderr ?? '');
    const durationMs = Math.round(performance.now() - start);
    return {
      ok,
      stdout,
      stderr,
      errorHint: ok ? null : explainPythonError(stderr),
      durationMs,
    };
  } finally {
    try {
      py.globals.delete('__pyvocab_user_code');
      py.globals.delete('__pyvocab_prompt');
    } catch {
      // ignore cleanup error
    }
  }
}
