import type { ChapterMeta, ChapterId, CoreVocabItem, ExtendedVocabItem, VocabItem } from '../types/vocab';
import coreVocabRaw from './coreVocab.json';
import extendedVocabRaw from './extendedVocab.json';

export const CORE_VOCAB = coreVocabRaw as CoreVocabItem[];
export const EXTENDED_VOCAB = extendedVocabRaw as ExtendedVocabItem[];

export const ALL_VOCAB_MAP: Record<string, VocabItem> = {};
for (const item of CORE_VOCAB) {
  ALL_VOCAB_MAP[item.id] = item;
}
for (const item of EXTENDED_VOCAB) {
  ALL_VOCAB_MAP[item.id] = item;
}

export const CORE_BY_TERM_LOWER: Record<string, CoreVocabItem> = {};
for (const item of CORE_VOCAB) {
  const key = item.term.toLowerCase();
  if (!CORE_BY_TERM_LOWER[key]) {
    CORE_BY_TERM_LOWER[key] = item;
  }
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'basics',
    title: '基础语法与运算',
    subtitle: 'Syntax & Operators',
    icon: 'Terminal',
    description: '变量、赋值、算术/逻辑运算符、注释与 Pythonic 风格。',
    accent: 'indigo',
  },
  {
    id: 'types',
    title: '数据类型与字符串',
    subtitle: 'Types & Strings',
    icon: 'Type',
    description: '整型、浮点、布尔真假值、f-string、Unicode 与类型转换。',
    accent: 'sky',
  },
  {
    id: 'containers',
    title: '容器与数据结构',
    subtitle: 'Lists, Dicts & Slices',
    icon: 'Boxes',
    description: '列表、元组、字典、切片、推导式、哈希表与深浅复制。',
    accent: 'emerald',
  },
  {
    id: 'control-func',
    title: '流程控制与函数',
    subtitle: 'Flow & Functions',
    icon: 'GitBranch',
    description: '条件分支、循环、递归、形参实参、作用域与闭包。',
    accent: 'amber',
  },
  {
    id: 'oop',
    title: '面向对象编程',
    subtitle: 'Classes & OOP',
    icon: 'Cuboid',
    description: '类与实例、self、继承、MRO、鸭子类型、多态与魔术方法。',
    accent: 'violet',
  },
  {
    id: 'iter-func',
    title: '迭代、生成与函数式',
    subtitle: 'Iterators & Functional',
    icon: 'Sparkles',
    description: '可迭代对象、生成器、lambda、高阶函数、装饰器与纯函数。',
    accent: 'rose',
  },
  {
    id: 'modules-errors',
    title: '模块、异常与工程',
    subtitle: 'Modules & Debugging',
    icon: 'Wrench',
    description: 'import 导入、异常与断言、调试、正则、KISS/DRY 与虚拟环境。',
    accent: 'teal',
  },
  {
    id: 'advanced',
    title: '进阶机制与底层',
    subtitle: 'Internals & Async',
    icon: 'Cpu',
    description: '协程异步、上下文管理器、GIL、垃圾回收、元类、字节码与反射。',
    accent: 'slate',
  },
];

export const CHAPTER_MAP: Record<ChapterId, ChapterMeta> = CHAPTERS.reduce(
  (acc, ch) => {
    acc[ch.id] = ch;
    return acc;
  },
  {} as Record<ChapterId, ChapterMeta>,
);

export const EXTENDED_GROUP_SIZE = 50;

export interface ExtendedGroup {
  index: number;
  title: string;
  rangeLabel: string;
  items: ExtendedVocabItem[];
}

export function getExtendedGroups(): ExtendedGroup[] {
  const groups: ExtendedGroup[] = [];
  for (let i = 0; i < EXTENDED_VOCAB.length; i += EXTENDED_GROUP_SIZE) {
    const slice = EXTENDED_VOCAB.slice(i, i + EXTENDED_GROUP_SIZE);
    const groupIdx = Math.floor(i / EXTENDED_GROUP_SIZE) + 1;
    groups.push({
      index: groupIdx,
      title: `拓展词包 ${groupIdx}`,
      rangeLabel: `第 ${i + 1}–${i + slice.length} 词`,
      items: slice,
    });
  }
  return groups;
}
