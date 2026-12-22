import fs from 'node:fs';
import path from 'node:path';
import XLSX from 'xlsx';
import {
  HANDCRAFTED_MAP,
  classifyChapter,
  inferDifficulty,
  buildFallbackEnrichment,
} from './core-enrichment.mjs';

const ROOT = process.cwd();
const SRC_XLS = path.join(ROOT, 'data', 'python-vocab-source.xls');
const OUT_DIR = path.join(ROOT, 'src', 'data');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Known bad/mistranslated rows in the extended English vocab (rows 385–1641)
const EXTENDED_TERM_FIXES = {
  // Row 846 had Excel coerce "false" into numeric 0
  '846': {
    term: 'false',
    pos: 'adj.',
    meaning: '假的；错误的（Python 布尔假值 False）',
  },
  // Rows 861–870 had shifted definitions copied from 851–860
  '861': { term: 'initial', pos: 'adj.', meaning: '初始的，最初的（编程中常指初始值、初始化）' },
  '862': { term: 'www', pos: 'abbr.', meaning: '万维网（World Wide Web）' },
  '863': { term: 'corrupt', pos: 'v./adj.', meaning: '损坏，破坏（常指文件或数据损坏）' },
  '864': { term: 'increase', pos: 'v.', meaning: '增加，递增（常指计数器或数值增大）' },
  '865': { term: 'host', pos: 'n.', meaning: '主机，服务器（网络通信中的宿主设备）' },
  '866': { term: 'local', pos: 'adj.', meaning: '本地的，局部的（如局部变量、本地环境）' },
  '867': { term: 'sample', pos: 'n./v.', meaning: '样本，示例；抽样（常指测试样本或代码示例）' },
  '868': { term: 'pending', pos: 'adj.', meaning: '待处理的，挂起的（常指异步任务或队列等待状态）' },
  '869': { term: 'divide', pos: 'v.', meaning: '除，划分（算术除法或拆分模块）' },
  '870': { term: 'boot', pos: 'v./n.', meaning: '启动，引导（系统开机引导过程）' },
};

// Programming-context mistranslation fixes
const EXTENDED_WORD_OVERRIDES = {
  bios: { pos: 'abbr.', meaning: '基本输入输出系统（Basic Input/Output System）' },
  ide: { pos: 'abbr.', meaning: '集成开发环境（Integrated Development Environment，如 VS Code、PyCharm）' },
  python: { pos: 'n.', meaning: 'Python 编程语言（原意：蟒蛇）' },
  hex: { pos: 'abbr.', meaning: '十六进制（hexadecimal 的简称，如 0xFF）' },
  console: { pos: 'n.', meaning: '控制台，终端（输入输出命令行界面）' },
  ram: { pos: 'abbr.', meaning: '随机存取存储器，内存（Random Access Memory）' },
  pass: { pos: 'v./kw.', meaning: '通过；传递；Python 中表示“空占位语句” pass' },
  pop: { pos: 'v.', meaning: '弹出（Python 中 list.pop() 移除并返回列表元素）' },
  push: { pos: 'v.', meaning: '压入，推送（入栈或向 Git 仓库推送代码）' },
  break: { pos: 'v./kw.', meaning: '中断，跳出（Python 中用于提前结束循环）' },
  indent: { pos: 'v./n.', meaning: '缩进（Python 依赖缩进划分代码块）' },
  paste: { pos: 'v.', meaning: '粘贴（剪贴板内容粘贴到编辑器）' },
  flush: { pos: 'v.', meaning: '刷新缓冲区（立即将缓存数据写入输出流）' },
  carousel: { pos: 'n.', meaning: '轮播图组件（常见前端 UI 交互控件）' },
  skeleton: { pos: 'n.', meaning: '骨架屏，代码框架（项目的最小结构模板）' },
  auto: { pos: 'adj.', meaning: '自动的（automation 的常见前缀/简称）' },
  patch: { pos: 'n./v.', meaning: '补丁；打补丁（修复 bug 或小版本更新）' },
  checkout: { pos: 'v./n.', meaning: '检出（Git 切换分支或恢复文件）；结账' },
  temp: { pos: 'adj./n.', meaning: '临时的；临时文件/变量（temporary 的简称）' },
  scratch: { pos: 'n./v.', meaning: '草稿，从零开始（from scratch）' },
  ai: { pos: 'abbr.', meaning: '人工智能（Artificial Intelligence）' },
  breakpoint: { pos: 'n.', meaning: '断点（调试程序时暂停执行的位置）' },
  heap: { pos: 'n.', meaning: '堆（内存堆区或优先队列数据结构）' },
  flag: { pos: 'n.', meaning: '标志位，标记（布尔状态变量或命令行选项）' },
  socket: { pos: 'n.', meaning: '套接字（网络通信的端点接口）' },
  dump: { pos: 'v./n.', meaning: '转储，导出（如 json.dumps 将对象转为文本）' },
  pipe: { pos: 'n./v.', meaning: '管道（把前一个程序的输出传给下一个程序）' },
  cad: { pos: 'abbr.', meaning: '计算机辅助设计（Computer-Aided Design）' },
  studio: { pos: 'n.', meaning: '开发工作室/集成环境（如 Visual Studio）' },
  var: { pos: 'abbr.', meaning: '变量（variable 的简称）' },
  null: { pos: 'adj./n.', meaning: '空值（表示没有值，Python 中对应 None）' },
  listing: { pos: 'n.', meaning: '程序清单，代码列表' },
  append: { pos: 'v.', meaning: '追加（list.append() 在列表末尾添加元素）' },
  return: { pos: 'v./kw.', meaning: '返回（函数结束并返回结果值）' },
  string: { pos: 'n.', meaning: '字符串（文本数据类型）' },
  float: { pos: 'n.', meaning: '浮点数（带小数点的数值）' },
  char: { pos: 'n.', meaning: '字符（character 的简称）' },
};

function splitCoreMeaning(rawB) {
  let text = String(rawB ?? '').trim();
  let meaningPart = text;
  let detail = '';

  const markerIdx = text.indexOf('【详解】');
  if (markerIdx !== -1) {
    meaningPart = text.slice(0, markerIdx).trim();
    detail = text.slice(markerIdx + '【详解】'.length).trim();
  }

  let pos = '';
  let meaning = meaningPart;
  const posMatch = meaningPart.match(/^([a-zA-Z]+(?:\s*\/\s*[a-zA-Z]+)*\.)\s*(.+)$/);
  if (posMatch) {
    pos = posMatch[1].trim();
    meaning = posMatch[2].trim();
  }
  return { pos, meaning, detail };
}

function splitExtendedMeaning(rawB) {
  const text = String(rawB ?? '').trim();
  const posMatch = text.match(/^([a-zA-Z\s./&]+?\.)\s*(.+)$/);
  if (posMatch && posMatch[1].length <= 14) {
    return { pos: posMatch[1].trim(), meaning: posMatch[2].trim() };
  }
  return { pos: '', meaning: text };
}

const wb = XLSX.readFile(SRC_XLS);
const sheetName = wb.SheetNames[0];
const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: '' });

console.log(`读取 Sheet: ${sheetName}，总行数: ${rows.length}`);

// Build Core 384 terms (rows 1..384 => indices 0..383)
const coreRaw = [];
for (let i = 0; i < Math.min(384, rows.length); i++) {
  const row = rows[i];
  const term = String(row[0] ?? '').trim();
  const { pos, meaning, detail } = splitCoreMeaning(row[1]);
  if (!term) continue;
  coreRaw.push({
    id: `core-${i + 1}`,
    rowNum: i + 1,
    term,
    pos,
    meaning,
    detail,
  });
}

// Build lookup of all core terms (lowercase -> term)
const coreTermByLower = new Map();
const coreIdByLower = new Map();
for (const item of coreRaw) {
  const lk = item.term.toLowerCase();
  if (!coreTermByLower.has(lk)) {
    coreTermByLower.set(lk, item.term);
    coreIdByLower.set(lk, item.id);
  }
}

// Enrich core vocab
const coreItems = coreRaw.map((item) => {
  const lower = item.term.toLowerCase();
  const hand = HANDCRAFTED_MAP[item.term] || HANDCRAFTED_MAP[lower];
  const chapter = hand?.chapter || classifyChapter(item.term, item.meaning, item.detail);
  const difficulty = hand?.difficulty || inferDifficulty(chapter, item.term);
  const fallback = buildFallbackEnrichment(item.term, item.meaning, item.detail, chapter);

  return {
    id: item.id,
    deck: 'core',
    term: item.term,
    pos: item.pos,
    meaning: item.meaning,
    detail: item.detail,
    chapter,
    difficulty,
    plainTip: hand?.plainTip || fallback.plainTip,
    pitfall: hand?.pitfall || fallback.pitfall,
    codeExample: hand?.codeExample || fallback.codeExample,
    relatedTerms: hand?.relatedTerms ? [...hand.relatedTerms] : [],
  };
});

// Group by chapter so we can populate valid relatedTerms for every item
const byChapter = new Map();
for (const item of coreItems) {
  if (!byChapter.has(item.chapter)) byChapter.set(item.chapter, []);
  byChapter.get(item.chapter).push(item);
}

for (const item of coreItems) {
  const selfLower = item.term.toLowerCase();
  const valid = [];
  const seen = new Set([selfLower]);

  // Keep valid handcrafted related terms
  for (const rel of item.relatedTerms) {
    const lk = String(rel).toLowerCase();
    if (coreTermByLower.has(lk) && !seen.has(lk)) {
      valid.push(coreTermByLower.get(lk));
      seen.add(lk);
    }
  }

  // Fill up to 3-4 related terms from same chapter
  if (valid.length < 3) {
    const siblings = byChapter.get(item.chapter) || [];
    const startIdx = Math.max(0, siblings.findIndex((s) => s.id === item.id));
    for (let offset = 1; offset < siblings.length && valid.length < 4; offset++) {
      const cand = siblings[(startIdx + offset) % siblings.length];
      const lk = cand.term.toLowerCase();
      if (!seen.has(lk)) {
        valid.push(cand.term);
        seen.add(lk);
      }
    }
  }
  item.relatedTerms = valid.slice(0, 4);
}

// Build Extended English vocab (rows 385..1641 => indices 384..end)
const extendedItems = [];
for (let i = 384; i < rows.length; i++) {
  const rowNum = i + 1;
  const row = rows[i];
  const rawTerm = row[0];
  const rawB = row[1];
  let term = String(rawTerm ?? '').trim();
  let { pos, meaning } = splitExtendedMeaning(rawB);
  let cleanedNote = '';

  const rowFix = EXTENDED_TERM_FIXES[String(rowNum)];
  if (rowFix) {
    term = rowFix.term;
    pos = rowFix.pos;
    meaning = rowFix.meaning;
    cleanedNote = '已修复原表损坏/错位释义';
  } else {
    const override = EXTENDED_WORD_OVERRIDES[term.toLowerCase()];
    if (override) {
      pos = override.pos;
      meaning = override.meaning;
      cleanedNote = '已修正为编程语境释义';
    }
  }

  if (!term) continue;
  const coreRefId = coreIdByLower.get(term.toLowerCase()) || undefined;

  extendedItems.push({
    id: `ext-${rowNum}`,
    deck: 'extended',
    rowNum,
    term,
    pos,
    meaning,
    ...(cleanedNote ? { cleanedNote } : {}),
    ...(coreRefId ? { coreRefId } : {}),
  });
}

// Write JSON files
const corePath = path.join(OUT_DIR, 'coreVocab.json');
const extPath = path.join(OUT_DIR, 'extendedVocab.json');
fs.writeFileSync(corePath, JSON.stringify(coreItems, null, 2), 'utf8');
fs.writeFileSync(extPath, JSON.stringify(extendedItems, null, 2), 'utf8');

// Summary report
console.log(`\n核心词库输出: ${coreItems.length} 条 -> ${corePath}`);
for (const [ch, list] of byChapter.entries()) {
  console.log(`  - ${ch}: ${list.length} 词`);
}
console.log(`拓展词库输出: ${extendedItems.length} 条 -> ${extPath}`);
const coreMatched = extendedItems.filter((x) => x.coreRefId).length;
const cleanedCount = extendedItems.filter((x) => x.cleanedNote).length;
console.log(`  - 其中与核心词库关联: ${coreMatched} 条，已清洗修复: ${cleanedCount} 条`);
