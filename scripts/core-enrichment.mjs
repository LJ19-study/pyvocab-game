// Core Python 384-term enrichment: 8 chapters, difficulty, plainTip, pitfall, runnable codeExample, relatedTerms

export const CHAPTER_IDS = [
  'basics',
  'types',
  'containers',
  'control-func',
  'oop',
  'iter-func',
  'modules-errors',
  'advanced',
];

/** @type {Record<string, { chapter?: string; difficulty?: 1|2|3; plainTip?: string; pitfall?: string; codeExample?: string; relatedTerms?: string[] }>} */
export const HANDCRAFTED_MAP = {
  // === 1. basics: 基础语法与运算 ===
  'variable': {
    chapter: 'basics', difficulty: 1,
    plainTip: '把变量想成一个贴了名字的标签，贴在某个值（数字、文字等）上；以后用名字就能找到这个值。',
    pitfall: '变量名不能以数字开头，不能包含空格或横杠，也不能用 if/for/class 等关键字。',
    codeExample: `name = "小明"\nage = 18\nprint(f"{name}今年{age}岁")\nage = age + 1\nprint("明年：", age)`,
    relatedTerms: ['assignment', 'reassignment', 'local variable', 'global variable'],
  },
  'assignment': {
    chapter: 'basics', difficulty: 1,
    plainTip: 'Python 里 `=` 不是数学上的“相等”，而是“把右边算好的值贴上左边的标签”。判断相等要用 `==`。',
    pitfall: '在 if 条件里误写成 `=` 会直接报 SyntaxError，相等判断务必用 `==`。',
    codeExample: `score = 90\nbonus = 5\ntotal = score + bonus\nprint("总分：", total)\nprint("是否等于95：", total == 95)`,
    relatedTerms: ['equals operator', 'reassignment', 'augmented assignment', 'variable'],
  },
  'equals operator': {
    chapter: 'basics', difficulty: 1,
    plainTip: '单个 `=` 是赋值，把右边的值交给左边的变量名；注意和比较运算符 `==` 区分开。',
    pitfall: '写 `10 = x` 会报错，变量名必须放在 `=` 左边。',
    codeExample: `n = 2\nprint("n =", n)\nprint("n == 2:", n == 2)\nprint("n == 3:", n == 3)`,
    relatedTerms: ['assignment', 'relational operator', 'variable'],
  },
  'reassignment': {
    chapter: 'basics', difficulty: 1,
    plainTip: '给已经存在的变量再赋一次值，标签会撕下来贴到新值上，旧值如果没有别的引用就会被回收。',
    pitfall: '两个变量指向同一个可变列表时，重新赋值一个不会影响另一个，但原地修改会影响两个！',
    codeExample: `x = 10\nprint("之前：", x)\nx = "现在是文字"\nprint("之后：", x)`,
    relatedTerms: ['assignment', 'update', 'variable', 'aliasing'],
  },
  'augmented assignment': {
    chapter: 'basics', difficulty: 1,
    plainTip: '`+=`、`-=`、`*=` 是“先算再存回去”的简写，写起来更干净，比如 `count += 1`。',
    pitfall: '使用 `x += 1` 前，`x` 必须已经定义过，否则会报 NameError。',
    codeExample: `count = 0\ncount += 1\ncount += 4\nprint("count =", count)\ncount *= 3\nprint("count * 3 =", count)`,
    relatedTerms: ['increment', 'decrement', 'update', 'assignment'],
  },
  'increment': {
    chapter: 'basics', difficulty: 1,
    plainTip: 'Python 没有 `i++` 语法，想让数字加 1 请统一写 `i += 1`。',
    pitfall: '从 C/JS 转过来的同学最容易误写 `i++`，Python 会直接报错。',
    codeExample: `step = 0\nfor _ in range(3):\n    step += 1\n    print("第", step, "步")`,
    relatedTerms: ['decrement', 'augmented assignment', 'counter', 'update'],
  },
  'decrement': {
    chapter: 'basics', difficulty: 1,
    plainTip: '递减常用于倒计时或 while 循环里逐步逼近终止条件。',
    pitfall: '倒计时循环如果忘了写递减语句，很容易变成无限循环。',
    codeExample: `hp = 3\nwhile hp > 0:\n    print("剩余血量：", hp)\n    hp -= 1\nprint("战斗结束")`,
    relatedTerms: ['increment', 'augmented assignment', 'while loop'],
  },
  'floor division': {
    chapter: 'basics', difficulty: 1,
    plainTip: '`//` 是地板除法：不管结果正负，一律“向下”取最接近的整数。',
    pitfall: '负数尤其要注意：`-7 // 2` 结果是 `-4`（向下取整），不是 `-3`！',
    codeExample: `print("7 // 2 =", 7 // 2)\nprint("7 / 2 =", 7 / 2)\nprint("-7 // 2 =", -7 // 2)\nprint("10 // 3 =", 10 // 3)`,
    relatedTerms: ['float division', 'integer division', 'modulus operator'],
  },
  'float division': {
    chapter: 'basics', difficulty: 1,
    plainTip: 'Python 3 里单个斜杠 `/` 永远返回浮点数（float），哪怕正好除尽，如 `4 / 2` 得到 `2.0`。',
    pitfall: '做列表索引时不能直接用 `len(a) / 2`，必须用 `//` 得到整数。',
    codeExample: `print("4 / 2 =", 4 / 2, type(4 / 2))\nprint("5 / 2 =", 5 / 2)\nprint("1 + 2.0 =", 1 + 2.0)`,
    relatedTerms: ['floor division', 'integer division', 'float'],
  },
  'integer division': {
    chapter: 'basics', difficulty: 1,
    plainTip: '想求整数商（比如把秒数换算成“几分几秒”），用 `//` 搭配求余 `%`，或者直接用内置 `divmod()`。',
    pitfall: '`divmod(135, 60)` 一次就能同时拿到商和余数，比分开写更地道。',
    codeExample: `total_sec = 135\nminutes, seconds = divmod(total_sec, 60)\nprint(f"{total_sec}秒 = {minutes}分{seconds}秒")`,
    relatedTerms: ['floor division', 'modulus operator', 'float division'],
  },
  'modulus operator': {
    chapter: 'basics', difficulty: 1,
    plainTip: '`%` 求余数最常见的用途：判断奇偶数（`n % 2 == 0`）、每隔 N 次触发一次、做循环下标。',
    pitfall: '别把求余 `%` 和旧式字符串格式化 `%` 搞混，现代 Python 格式化推荐用 f-string。',
    codeExample: `for n in range(1, 7):\n    kind = "偶数" if n % 2 == 0 else "奇数"\n    print(f"{n} 是 {kind} (余数 {n % 2})")`,
    relatedTerms: ['floor division', 'integer division', 'operator'],
  },
  'mathematical operator': {
    chapter: 'basics', difficulty: 1,
    plainTip: 'Python 常用算术运算符：`+ - * / // % **`，其中 `**` 是乘方（幂运算）。',
    pitfall: '数学里的乘方不能写 `^`！在 Python 里 `^` 是按位异或，`2 ** 3` 才是 8。',
    codeExample: `print("加:", 3 + 2, "减:", 3 - 2, "乘:", 3 * 2)\nprint("除:", 5 / 2, "整除:", 5 // 2, "余:", 5 % 2)\nprint("幂:", 2 ** 10)`,
    relatedTerms: ['operator', 'order of operations', 'operand'],
  },
  'order of operations': {
    chapter: 'basics', difficulty: 1,
    plainTip: '记住优先级口诀：括号 `()` > 乘方 `**` > 乘除 `*/ // %` > 加减 `+-` > 比较 > `not` > `and` > `or`。',
    pitfall: '不确定优先级时，多加一对圆括号既安全又方便别人读代码。',
    codeExample: `print("2 + 3 * 4 =", 2 + 3 * 4)\nprint("(2 + 3) * 4 =", (2 + 3) * 4)\nprint("2 ** 3 * 2 =", 2 ** 3 * 2)`,
    relatedTerms: ['mathematical operator', 'expression', 'operator'],
  },
  'relational operator': {
    chapter: 'basics', difficulty: 1,
    plainTip: '比较运算符结果一定是布尔值 True 或 False。Python 还支持超好用的链式比较，比如 `0 <= x <= 100`。',
    pitfall: '`==` 比的是“值是否相等”，`is` 比的是“是不是同一个对象”，日常比数值请用 `==`。',
    codeExample: `score = 85\nprint("及格:", score >= 60)\nprint("良好区间:", 80 <= score < 90)\nprint("满分:", score == 100)`,
    relatedTerms: ['logical operator', 'boolean expression', 'Boolean'],
  },
  'logical operator': {
    chapter: 'basics', difficulty: 1,
    plainTip: '三个逻辑运算符 `and`（且）、`or`（或）、`not`（非）都支持“短路求值”：前半段就能定胜负时，后半段不执行。',
    pitfall: '别写成 `&&`、`||`、`!`，Python 直接用英文单词 `and`、`or`、`not`。',
    codeExample: `age = 20\nhas_ticket = True\nprint("可入场:", age >= 18 and has_ticket)\nprint("优惠或免票:", age < 6 or age >= 65)\nprint("取反:", not False)`,
    relatedTerms: ['relational operator', 'boolean expression', 'truthy', 'falsy'],
  },
  'expression': {
    chapter: 'basics', difficulty: 1,
    plainTip: '能算出一个“值”的代码片段就是表达式，比如 `1 + 2`、`len("abc")`、`x > 0`。',
    pitfall: '赋值语句 `x = 1` 不是表达式，不能放在 print() 里当普通值用（除非用海象运算符 `:=`）。',
    codeExample: `a, b = 3, 4\nhyp = (a ** 2 + b ** 2) ** 0.5\nprint("表达式结果：", hyp)`,
    relatedTerms: ['statement', 'evaluate', 'operand', 'operator'],
  },
  'statement': {
    chapter: 'basics', difficulty: 1,
    plainTip: '语句是一条“命令”，告诉 Python 去做一件事（如赋值、print、if、for、return），它本身不一定产出值。',
    pitfall: 'Python 靠换行和缩进划分语句块，不需要在每行末尾加分号 `;`。',
    codeExample: `msg = "这是一条赋值语句"\nif len(msg) > 0:\n    print(msg)`,
    relatedTerms: ['compound statement', 'expression', 'syntax'],
  },
  'comment': {
    chapter: 'basics', difficulty: 1,
    plainTip: '单行注释用 `#` 开头，解释器会完全忽略它。好注释应该解释“为什么这么写”，而不是重复“代码写了啥”。',
    pitfall: '字符串里的 `#`（如 `"#python"`）不是注释，只是普通字符。',
    codeExample: `# 计算折扣后的价格（会员打 8 折）\nprice = 100\nfinal_price = price * 0.8  # 行尾注释\nprint(final_price)`,
    relatedTerms: ['docstring', 'readable', 'syntax'],
  },
  'docstring': {
    chapter: 'basics', difficulty: 1,
    plainTip: '放在函数/类/模块第一行的三引号字符串叫文档字符串，`help(函数名)` 会自动显示它。',
    pitfall: '如果第一行之前写了别的语句，它就只是普通字符串，不会成为 `__doc__`。',
    codeExample: `def greet(name):\n    """向指定用户打招呼。"""\n    return f"你好，{name}！"\n\nprint(greet("小美"))\nprint("文档:", greet.__doc__)`,
    relatedTerms: ['triple-quoted string', 'comment', 'function definition'],
  },
  'print statement': {
    chapter: 'basics', difficulty: 1,
    plainTip: '在 Python 3 中 `print()` 是内置函数（不是旧版语句），必须加括号！还支持 `sep=` 和 `end=` 参数。',
    pitfall: 'Python 2 的写法 `print "hi"` 在 Python 3 会直接报 SyntaxError。',
    codeExample: `print("苹果", "香蕉", "橙子", sep=" | ")\nprint("第一行", end=" -> ")\nprint("接在同一行")`,
    relatedTerms: ['output', 'built-in function', 'f-string'],
  },
  'snake case': {
    chapter: 'basics', difficulty: 1,
    plainTip: 'Python 官方规范（PEP 8）推荐：变量名和函数名用小写加下划线（`user_name`），这就是蛇底式。',
    pitfall: '类名通常用大驼峰（`UserProfile`），常量通常用全大写（`MAX_RETRY`）。',
    codeExample: `student_name = "阿强"\nmax_score = 100\ndef calc_average(a, b):\n    return (a + b) / 2\nprint(student_name, calc_average(80, max_score))`,
    relatedTerms: ['camel case', 'pep', 'pythonic', 'variable'],
  },
  'camel case': {
    chapter: 'basics', difficulty: 1,
    plainTip: '单词首字母大写连在一起，如 `UserAccount`。在 Python 里主要用于类名（PEP 8）。',
    pitfall: '普通变量和函数尽量别用驼峰式，用蛇底式更符合 Python 社区习惯。',
    codeExample: `class StudentCard:\n    def __init__(self, full_name):\n        self.full_name = full_name\nprint(StudentCard("林小红").full_name)`,
    relatedTerms: ['snake case', 'class', 'pep'],
  },
  'keyword': {
    chapter: 'basics', difficulty: 1,
    plainTip: '关键字是 Python 语法“保留字”（如 `if`、`for`、`def`、`True`、`None`），不能拿来当变量名。',
    pitfall: '注意 `print`、`list`、`str` 不是关键字而是内置名，虽然能被覆盖但千万别拿来当变量名！',
    codeExample: `import keyword\nprint("关键字总数:", len(keyword.kwlist))\nprint("前10个:", keyword.kwlist[:10])\nprint("is 'def' keyword?", keyword.iskeyword("def"))`,
    relatedTerms: ['syntax', 'built-in function', 'token'],
  },
  'syntax': {
    chapter: 'basics', difficulty: 1,
    plainTip: '语法就是 Python 规定的“句子格式”，比如冒号 `:`、缩进、成对括号。格式对了代码才能被解析。',
    pitfall: '中文输入法打出的全角冒号 `：` 或引号 `“”` 是新手最高频的语法错误来源！',
    codeExample: `for i in range(3):\n    print("缩进和冒号都很重要:", i)`,
    relatedTerms: ['syntax error', 'parse', 'semantics', 'token'],
  },
  'semantics': {
    chapter: 'basics', difficulty: 1,
    plainTip: '语法决定“句子写得通不通”，语义决定“句子到底啥意思、算出来对不对”。',
    pitfall: '代码能运行不报错，不代表语义是对的（比如想算平均值却忘了加括号）。',
    codeExample: `a, b = 10, 20\nwrong_avg = a + b / 2\nright_avg = (a + b) / 2\nprint("错:", wrong_avg, "对:", right_avg)`,
    relatedTerms: ['semantic error', 'syntax', 'order of operations'],
  },
  'execute': {
    chapter: 'basics', difficulty: 1,
    plainTip: 'execute 和 run 一个意思：让 Python 解释器真的把代码一句一句跑起来。',
    pitfall: '只定义函数 `def foo():` 不会执行函数体，必须调用 `foo()` 才会真正执行。',
    codeExample: `def say_hi():\n    print("函数被执行啦！")\nprint("准备调用...")\nsay_hi()`,
    relatedTerms: ['interpreter', 'flow of execution', 'function call'],
  },
  'evaluate': {
    chapter: 'basics', difficulty: 1,
    plainTip: '求值就是把一个表达式“算到最后”，得到一个具体结果值。',
    pitfall: '调试复杂表达式时，可以把里面每一步拆出来 print 看看求值结果。',
    codeExample: `x = 5\nresult = (x * 2 + 3) ** 2\nprint("逐步求值结果：", result)`,
    relatedTerms: ['expression', 'eager', 'lazy'],
  },
  'pythonic': {
    chapter: 'basics', difficulty: 2,
    plainTip: '地道、简洁、可读性强的 Python 写法就叫 Pythonic，比如直接写 `for x in items:` 而不是用下标硬循环。',
    pitfall: '简洁不等于晦涩，如果一行嵌套三层推导式看不懂了，拆成多行反而更 Pythonic。',
    codeExample: `nums = [1, 2, 3, 4, 5]\nevens = [n for n in nums if n % 2 == 0]\nprint("Pythonic 筛选:", evens)\na, b = 1, 2\na, b = b, a\nprint("一行交换:", a, b)`,
    relatedTerms: ['idiom', 'pep', 'list comprehension', 'kiss'],
  },
  'idiom': {
    chapter: 'basics', difficulty: 2,
    plainTip: '惯用句法就是社区里大家都认可的“地道写法”，例如用 `with open(...)` 管理文件、用 `enumerate()` 同时拿下标和元素。',
    pitfall: '学会常见 idiom 会让你的代码看起来瞬间像老手。',
    codeExample: `fruits = ["苹果", "芒果", "葡萄"]\nfor idx, fruit in enumerate(fruits, start=1):\n    print(f"{idx}. {fruit}")`,
    relatedTerms: ['pythonic', 'pep', 'context manager'],
  },
  'REPL': {
    chapter: 'basics', difficulty: 1,
    plainTip: 'Read-Eval-Print Loop：你敲一行，它算一行，立刻给你打印结果，最适合拿来验证小想法。',
    pitfall: 'REPL 里不用写 `print()` 就能看表达式结果，但写进 `.py` 脚本文件里就必须用 `print()`。',
    codeExample: `for expr in ["2 + 3", "'Py' * 3", "len([1, 2, 3])"]:\n    print(f">>> {expr}\\n{eval(expr)}")`,
    relatedTerms: ['interactive mode', 'script mode', 'interpreter', 'prompt'],
  },

  // === 2. types: 数据类型与字符串 ===
  'data type': {
    chapter: 'types', difficulty: 1,
    plainTip: '数据类型决定了“这个值是什么，能对它做什么操作”。数字能做加减，文字能拼接和切片。',
    pitfall: 'Python 中 `"123" + 1` 会报 TypeError，不同类型通常要先用 `int()` 或 `str()` 转换。',
    codeExample: `for val in [42, 3.14, "hello", True, None, [1, 2]]:\n    print(f"{val!r:10} -> {type(val).__name__}")`,
    relatedTerms: ['type', 'integer', 'float', 'string', 'Boolean'],
  },
  'integer': {
    chapter: 'types', difficulty: 1,
    plainTip: 'Python 的整数 `int` 没有固定上限，只要内存够大，算 `2 ** 1000` 也不会溢出！',
    pitfall: '大整数可以在代码里加下划线提高可读性，如 `1_000_000`。',
    codeExample: `big = 1_000_000\nprint(big, type(big))\nprint("2的100次方:", 2 ** 100)`,
    relatedTerms: ['float', 'overflow', 'casting', 'data type'],
  },
  'float': {
    chapter: 'types', difficulty: 1,
    plainTip: '小数类型。记住计算机用二进制存小数，所以 `0.1 + 0.2` 会出现 `0.30000000000000004` 这样的微小误差。',
    pitfall: '判断两个浮点数是否相等时别直接用 `==`，推荐用 `math.isclose()` 或算钱时用 `decimal.Decimal`。',
    codeExample: `import math\nprint("0.1 + 0.2 =", 0.1 + 0.2)\nprint("直接相等?", 0.1 + 0.2 == 0.3)\nprint("isclose?", math.isclose(0.1 + 0.2, 0.3))`,
    relatedTerms: ['floating point', 'integer', 'float division'],
  },
  'floating point': {
    chapter: 'types', difficulty: 1,
    plainTip: '浮点数用科学记数法思想存小数，覆盖范围极大但存在极小精度误差。',
    pitfall: '金融金额计算最好转成分（整数）或者用 `Decimal` 类。',
    codeExample: `from decimal import Decimal\nprint("float:", 0.1 + 0.2)\nprint("Decimal:", Decimal("0.1") + Decimal("0.2"))`,
    relatedTerms: ['float', 'integer', 'conversion'],
  },
  'Boolean': {
    chapter: 'types', difficulty: 1,
    plainTip: '布尔类型只有两个值：`True` 和 `False`（注意首字母必须大写！），是条件判断和循环的开关。',
    pitfall: 'Python 里 `bool` 其实是 `int` 的子类，`True == 1`、`False == 0` 都成立。',
    codeExample: `is_sunny = True\nprint(type(is_sunny))\nprint("True + True =", True + True)\nprint("bool(0) =", bool(0), "bool('hi') =", bool("hi"))`,
    relatedTerms: ['truthy', 'falsy', 'boolean expression', 'logical operator'],
  },
  'truthy': {
    chapter: 'types', difficulty: 1,
    plainTip: '在 `if` 判断里，非零数字、非空字符串、非空列表/字典都会被当成“真值”（truthy）。',
    pitfall: '所以判断列表非空直接写 `if items:` 就好，比 `if len(items) > 0:` 更地道。',
    codeExample: `items = ["A", "B"]\nif items:\n    print("列表非空（truthy）:", items)\nprint("bool(' '):", bool(" "))  # 含空格也是真值！`,
    relatedTerms: ['falsy', 'Boolean', 'conditional statement'],
  },
  'falsy': {
    chapter: 'types', difficulty: 1,
    plainTip: '记住这几个常见“假值”：`False`、`None`、`0`、`0.0`、`""`、`[]`、`()`、`{}`、`set()`，其余大多是真值。',
    pitfall: '注意字符串 `"0"` 和 `"False"` 都非空，它们是 **真值**，不是假值！',
    codeExample: `for x in [False, None, 0, "", [], {}]:\n    print(f"{x!r:6} -> bool={bool(x)}")\nprint("'False' 的真值:", bool("False"))`,
    relatedTerms: ['truthy', 'Boolean', 'none'],
  },
  'string': {
    chapter: 'types', difficulty: 1,
    plainTip: '字符串（str）用来表示文本，单引号、双引号都可以，但不能改里面单个字符（不可变）。',
    pitfall: '对字符串调用 `.upper()` 或 `.replace()` 不会改原变量，必须接住返回值。',
    codeExample: `s = "hello python"\nprint(s.title())\nprint("原字符串没变:", s)\nprint("切片前5个:", s[:5])`,
    relatedTerms: ['f-string', 'immutable', 'slice', 'empty string'],
  },
  'f-string': {
    chapter: 'types', difficulty: 1,
    plainTip: '现代 Python 最爽的字符串格式化方式：在引号前加 `f`，花括号 `{}` 里直接写变量或表达式！',
    pitfall: '别忘了最前面的字母 `f`，否则 `{name}` 会被当成普通字符原样打印出来。',
    codeExample: `name = "小王"\nscore = 92.456\nprint(f"{name}得分: {score:.1f}分，评级: {'优秀' if score >= 90 else '良好'}")\nprint(f"调试神器: {score=}")`,
    relatedTerms: ['format string', 'format operator', 'string'],
  },
  'triple-quoted string': {
    chapter: 'types', difficulty: 1,
    plainTip: '三引号 `"""..."""` 可以直接跨越多行写文字，常用来做多行文案或函数文档字符串（docstring）。',
    pitfall: '如果写在缩进代码块里，行首空格也会被算进字符串内容，可用 `textwrap.dedent` 清理。',
    codeExample: `poem = """床前明月光，\n疑是地上霜。\n举头望明月，\n低头思故乡。"""\nprint(poem)`,
    relatedTerms: ['docstring', 'string', 'empty string'],
  },
  'empty string': {
    chapter: 'types', difficulty: 1,
    plainTip: '长度为 0 的字符串 `""`，在 `if` 里会被当成假值（falsy），常用于拼接的初始值。',
    pitfall: '`" "`（含一个空格）不是空字符串，它的长度是 1！',
    codeExample: `empty = ""\nspace = " "\nprint("空串长度:", len(empty), "真值:", bool(empty))\nprint("空格长度:", len(space), "真值:", bool(space))`,
    relatedTerms: ['string', 'falsy', 'concatenate'],
  },
  'concatenate': {
    chapter: 'types', difficulty: 1,
    plainTip: '用 `+` 可以把两个字符串或两个列表首尾拼在一起。大量字符串拼接推荐用 `"".join(list)` 更快。',
    pitfall: '不能直接写 `"年龄:" + 18`，必须先转成字符串 `"年龄:" + str(18)` 或用 f-string。',
    codeExample: `print("Py" + "thon")\nwords = ["我", "爱", "编程"]\nprint("-".join(words))`,
    relatedTerms: ['string', 'f-string', 'list'],
  },
  'casting': {
    chapter: 'types', difficulty: 1,
    plainTip: '显式类型转换：用 `int()`、`float()`、`str()`、`list()`、`bool()` 把值变成你想要的类型。',
    pitfall: '`int("3.14")` 会报错！带小数点的字符串要先 `float("3.14")` 再 `int()`。',
    codeExample: `raw = "42"\nnum = int(raw)\nprint(num + 8)\nprint(int(float("3.9")))  # 截断小数变成 3`,
    relatedTerms: ['conversion', 'coercion', 'data type'],
  },
  'none': {
    chapter: 'types', difficulty: 1,
    plainTip: '`None` 表示“空、没有值”，函数不写 `return` 默认就返回它。',
    pitfall: '判断是不是 None 请用 `x is None` 或 `x is not None`，不要用 `x == None`。',
    codeExample: `def no_return():\n    x = 1 + 1\nres = no_return()\nprint("返回值:", res)\nprint("is None:", res is None)`,
    relatedTerms: ['void function', 'return value', 'falsy', 'identical'],
  },
  'type': {
    chapter: 'types', difficulty: 1,
    plainTip: '调试时不确定某个变量是什么类型，直接 `print(type(x))` 一眼看穿！',
    pitfall: '写类型判断时推荐用 `isinstance(x, int)`，它能正确识别子类。',
    codeExample: `print(type(123))\nprint(type("abc"))\nprint("isinstance(True, int):", isinstance(True, int))`,
    relatedTerms: ['data type', 'introspection', 'class object'],
  },
  'unicode': {
    chapter: 'types', difficulty: 2,
    plainTip: 'Unicode 给全世界几乎所有文字和表情符号都分配了唯一编号，所以 Python 3 天生支持中文和 emoji。',
    pitfall: '文字写进文件或发到网络前要编码（UTF-8）成字节 bytes，读回来再解码成 str。',
    codeExample: `text = "你好 Python 🐍"\nprint("字符数:", len(text))\nencoded = text.encode("utf-8")\nprint("UTF-8字节数:", len(encoded))\nprint("解码回来:", encoded.decode("utf-8"))`,
    relatedTerms: ['unicode code point', 'encode', 'byte string', 'text encoding'],
  },
  'immutable': {
    chapter: 'types', difficulty: 2,
    plainTip: '不可变对象创建后内容就不能原地修改，如 `int`、`str`、`tuple`；好处是可以安全当字典的键。',
    pitfall: '写 `s = "abc"; s[0] = "A"` 会报 TypeError，必须重新构造新字符串。',
    codeExample: `t = (1, 2, 3)\ns = "hello"\nprint("id before:", id(s))\ns = s + "!"\nprint("id after :", id(s), "(新建了对象)")`,
    relatedTerms: ['mutable', 'tuple', 'string', 'hashable'],
  },
  'mutable': {
    chapter: 'types', difficulty: 2,
    plainTip: '可变对象能在原地增删改（`id()` 不变），常见的有 `list`、`dict`、`set`。',
    pitfall: '永远不要把 `[]` 或 `{}` 写在函数默认参数里！它会被所有调用共享。',
    codeExample: `nums = [1, 2]\nprint("修改前 id:", id(nums))\nnums.append(3)\nprint("修改后 id:", id(nums), nums)`,
    relatedTerms: ['immutable', 'aliasing', 'shallow copy', 'deep copy'],
  },
  'dynamic typing': {
    chapter: 'types', difficulty: 2,
    plainTip: '动态类型指变量不用提前声明类型，同一个名字可以先存数字、再存字符串，运行时才检查操作是否合法。',
    pitfall: '写得快但也容易传错类型，大项目建议配合 `type hint` 类型提示一起用。',
    codeExample: `box = 100\nprint(box, type(box).__name__)\nbox = "装了文字"\nprint(box, type(box).__name__)`,
    relatedTerms: ['static typing', 'duck-typing', 'type hint'],
  },
  'complex number': {
    chapter: 'types', difficulty: 2,
    plainTip: 'Python 原生支持数学复数，虚数单位用 `j` 表示（不是数学里的 `i`）。',
    pitfall: '单独写虚数必须带上系数 `1j`，不能只写 `j`。',
    codeExample: `z = 3 + 4j\nprint("实部:", z.real, "虚部:", z.imag)\nprint("模长:", abs(z))`,
    relatedTerms: ['integer', 'float', 'data type'],
  },
  'byte string': {
    chapter: 'types', difficulty: 2,
    plainTip: '前缀带 `b` 的是字节序列 `bytes`（每个元素是 0–255 的整数），用于网络传输和二进制文件。',
    pitfall: '`bytes` 和 `str` 不能直接相加，必须先 `.encode()` 或 `.decode()` 统一。',
    codeExample: `b = b"ABC"\nprint(b, "第一个字节:", b[0])\nprint("转字符串:", b.decode("ascii"))`,
    relatedTerms: ['encode', 'unicode', 'binary file', 'binary sequence'],
  },

  // === 3. containers: 容器与数据结构 ===
  'list': {
    chapter: 'containers', difficulty: 1,
    plainTip: '列表是 Python 最常用的“万能袋子”：有序、可重复、可增删改，用方括号 `[]` 创建。',
    pitfall: '`lst.sort()` 原地修改返回 `None`，想要新列表请用 `sorted(lst)`。',
    codeExample: `fruits = ["苹果", "香蕉", "橙子"]\nfruits.append("芒果")\nfruits.remove("香蕉")\nprint("列表:", fruits)\nprint("长度:", len(fruits))`,
    relatedTerms: ['tuple', 'slice', 'list comprehension', 'nested list'],
  },
  'tuple': {
    chapter: 'containers', difficulty: 1,
    plainTip: '元组像“上了锁的列表”，用圆括号 `()` 表示，创建后不能修改，常用来存坐标或函数多返回值。',
    pitfall: '单元素元组**必须加逗号**：`(42,)` 才是元组，`(42)` 只是普通整数！',
    codeExample: `point = (10, 20)\nx, y = point\nprint(f"x={x}, y={y}")\nprint("单元素元组:", type((42,)), "普通整数:", type((42)))`,
    relatedTerms: ['list', 'immutable', 'tuple unpacking', 'named tuple'],
  },
  'dictionary': {
    chapter: 'containers', difficulty: 1,
    plainTip: '字典用 `{键: 值}` 存放一一对应的关系，按“键”查找速度极快（底层是哈希表）。',
    pitfall: '直接用 `d["不存在的键"]` 会报 KeyError，更安全的写法是 `d.get("键", 默认值)`。',
    codeExample: `student = {"name": "小李", "score": 95}\nstudent["grade"] = "A"\nprint("姓名:", student["name"])\nprint("电话:", student.get("phone", "未填写"))`,
    relatedTerms: ['key', 'key-value pair', 'lookup', 'hash table'],
  },
  'slice': {
    chapter: 'containers', difficulty: 1,
    plainTip: '切片语法 `seq[起始:结束:步长]`，遵循“**左闭右开**”：包含起始，不包含结束。`[::-1]` 一键反转！',
    pitfall: '切片越界不会报错，会安全地切到末尾；普通索引越界才会报 IndexError。',
    codeExample: `nums = [0, 1, 2, 3, 4, 5]\nprint("前3个:", nums[:3])\nprint("隔一个取:", nums[::2])\nprint("反转:", nums[::-1])`,
    relatedTerms: ['index', 'sequence', 'list', 'string'],
  },
  'index': {
    chapter: 'containers', difficulty: 1,
    plainTip: 'Python 索引从 `0` 开始数！负数索引 `-1` 表示倒数第一个元素，超级方便。',
    pitfall: '长度为 3 的列表，合法正索引只有 0、1、2，访问 `[3]` 会报 IndexError。',
    codeExample: `colors = ["红", "绿", "蓝"]\nprint("第一个:", colors[0])\nprint("最后一个:", colors[-1])\nprint("倒数第二个:", colors[-2])`,
    relatedTerms: ['slice', 'sequence', 'list'],
  },
  'list comprehension': {
    chapter: 'containers', difficulty: 2,
    plainTip: '把“循环 + if 筛选 + append”浓缩成一行优雅的 `[表达式 for 变量 in 序列 if 条件]`。',
    pitfall: '如果逻辑太复杂（超过两层循环），拆成普通 for 循环反而更清晰。',
    codeExample: `squares = [x ** 2 for x in range(1, 8) if x % 2 == 1]\nprint("奇数平方:", squares)`,
    relatedTerms: ['generator expression', 'list', 'filter', 'map'],
  },
  'nested list': {
    chapter: 'containers', difficulty: 1,
    plainTip: '列表里还能再装列表，就像表格或棋盘，用 `matrix[行][列]` 取值。',
    pitfall: '千万别用 `[[0]*3]*3` 创建二维数组！那样三行其实指向同一个列表，改一行全变了。',
    codeExample: `matrix = [[1, 2, 3], [4, 5, 6]]\nprint("第2行第3列:", matrix[1][2])\n# 正确创建 3x3 全零表格:\ngrid = [[0] * 3 for _ in range(3)]\ngrid[0][1] = 9\nprint("grid:", grid)`,
    relatedTerms: ['list', 'aliasing', 'shallow copy'],
  },
  'tuple unpacking': {
    chapter: 'containers', difficulty: 2,
    plainTip: '拆包可以把元组/列表里的元素一次性分给多个变量，还能用 `*rest` 收集剩下的元素。',
    pitfall: '左边变量个数必须和右边元素个数匹配（除非使用了 `*` 接收）。',
    codeExample: `first, *middle, last = [10, 20, 30, 40, 50]\nprint("首:", first, "中:", middle, "尾:", last)`,
    relatedTerms: ['unpack', 'parallel assignment', 'tuple assignment', 'tuple'],
  },
  'parallel assignment': {
    chapter: 'containers', difficulty: 1,
    plainTip: '并行赋值可以一行给多个变量赋值，最经典的应用是 `a, b = b, a` 不借用临时变量直接交换！',
    pitfall: '等号右边会全部先算完，再按顺序赋给左边。',
    codeExample: `a, b = 10, 20\na, b = b, a\nprint(f"交换后: a={a}, b={b}")`,
    relatedTerms: ['tuple unpacking', 'tuple assignment', 'unpack'],
  },
  'reverse lookup': {
    chapter: 'containers', difficulty: 2,
    plainTip: '字典天生只能按“键找值”，想按“值找键”就需要遍历 `items()` 把匹配的键找出来。',
    pitfall: '同一个值可能对应多个键，所以返回列表往往比只返回第一个键更严谨。',
    codeExample: `scores = {"小明": 95, "小红": 88, "小刚": 95}\ntarget = 95\nwinners = [k for k, v in scores.items() if v == target]\nprint(f"考了{target}分的是:", winners)`,
    relatedTerms: ['lookup', 'dictionary', 'key-value pair'],
  },
  'aliasing': {
    chapter: 'containers', difficulty: 2,
    plainTip: '当 `b = a` 时，两个变量其实指向内存里的同一个对象（起了两个别名）。对列表原地修改时两者都会变。',
    pitfall: '想复制一份互不影响的新列表，请用 `a.copy()` 或 `a[:]`。',
    codeExample: `a = [1, 2, 3]\nb = a          # 别名，同一份数据\nc = a.copy()   # 浅复制，新列表\nb.append(99)\nprint("a:", a, "b:", b, "c:", c)`,
    relatedTerms: ['shallow copy', 'deep copy', 'reference', 'identical'],
  },
  'shallow copy': {
    chapter: 'containers', difficulty: 2,
    plainTip: '浅复制只复制最外层容器，里面嵌套的子列表还是共享同一个引用。',
    pitfall: '如果列表里还套着列表，浅复制后改内层元素，原列表一样会跟着变！',
    codeExample: `import copy\norig = [[1, 2], [3, 4]]\nshallow = copy.copy(orig)\nshallow[0].append(99)\nprint("orig也被改了:", orig)`,
    relatedTerms: ['deep copy', 'aliasing', 'mutable'],
  },
  'deep copy': {
    chapter: 'containers', difficulty: 2,
    plainTip: '深复制会把容器和里面所有嵌套的子对象全都完整复制一份，彻底互不干扰。',
    pitfall: '对象特别庞大时深复制开销较高，按需使用即可。',
    codeExample: `import copy\norig = [[1, 2], [3, 4]]\ndeep = copy.deepcopy(orig)\ndeep[0].append(99)\nprint("orig完好无损:", orig)\nprint("deep独立修改:", deep)`,
    relatedTerms: ['shallow copy', 'aliasing', 'nested list'],
  },
  'hash table': {
    chapter: 'containers', difficulty: 2,
    plainTip: '字典和集合（set）底层都是哈希表，无论装了 10 条还是 100 万条数据，查某个键几乎都是瞬间完成（O(1)）。',
    pitfall: '只有“可哈希”（不可变）的对象才能当字典的键，所以列表不能当键，元组可以。',
    codeExample: `d = {(1, 2): "坐标A"}\nprint("元组可作键:", d[(1, 2)])\nprint("hash('py') =", hash("py"))`,
    relatedTerms: ['hash', 'hashable', 'hash function', 'dictionary'],
  },
  'hashable': {
    chapter: 'containers', difficulty: 2,
    plainTip: '生命周期内哈希值不变的对象才可哈希（`str`、`int`、`tuple`），`list`、`dict`、`set` 不可哈希。',
    pitfall: '往字典键里塞列表会直接报 `TypeError: unhashable type: list`。',
    codeExample: `for obj in ["hi", 42, (1, 2), [1, 2]]:\n    try:\n        print(obj, "-> hash:", hash(obj))\n    except TypeError as e:\n        print(obj, "-> 不可哈希:", e)`,
    relatedTerms: ['hash table', 'immutable', 'dictionary'],
  },
  'named tuple': {
    chapter: 'containers', difficulty: 2,
    plainTip: '具名元组既像元组一样省内存、不可变，又能像对象一样用 `p.x` 按名字访问字段，可读性翻倍！',
    pitfall: '需要从标准库 `collections` 导入 `namedtuple`（或用 `typing.NamedTuple`）。',
    codeExample: `from collections import namedtuple\nPoint = namedtuple("Point", ["x", "y"])\np = Point(3, 4)\nprint(p, "x =", p.x, "下标取y =", p[1])`,
    relatedTerms: ['tuple', 'immutable', 'attribute'],
  },
  'dictionary view': {
    chapter: 'containers', difficulty: 2,
    plainTip: '`d.keys()`、`d.values()`、`d.items()` 返回的不是死板的列表，而是动态视图：字典一改，视图立刻同步反映。',
    pitfall: '遍历字典视图的过程中不要增删字典的键，否则会报 `RuntimeError`。',
    codeExample: `d = {"a": 1, "b": 2}\nkeys = d.keys()\nprint("修改前:", list(keys))\nd["c"] = 3\nprint("修改后自动同步:", list(keys))`,
    relatedTerms: ['view', 'dictionary', 'key-value pair'],
  },
  'stack': {
    chapter: 'containers', difficulty: 2,
    plainTip: '堆栈是“后进先出”（LIFO），像叠盘子一样。用 Python 列表的 `append()` 和 `pop()` 就能轻松实现。',
    pitfall: '别用 `pop(0)`，那是队列且慢；`pop()` 弹栈顶才是 O(1)。',
    codeExample: `stack = []\nstack.append("第一页")\nstack.append("第二页")\nstack.append("第三页")\nprint("后退返回:", stack.pop())\nprint("当前页面栈:", stack)`,
    relatedTerms: ['list', 'frame', 'stack diagram', 'data structure'],
  },
  'zip object': {
    chapter: 'containers', difficulty: 2,
    plainTip: '`zip()` 把多个列表像拉链一样一一配对，非常适合同时遍历姓名列表和成绩列表。',
    pitfall: '`zip()` 是惰性迭代器，只能遍历一次；而且遇到长度不一时会以最短的那个为准。',
    codeExample: `names = ["小红", "小明", "小刚"]\nscores = [90, 85, 98]\nfor n, s in zip(names, scores):\n    print(f"{n}: {s}分")\nprint("转字典:", dict(zip(names, scores)))`,
    relatedTerms: ['iterator', 'lazy', 'dictionary', 'tuple'],
  },

  // === 4. control-func: 流程控制与函数 ===
  'conditional statement': {
    chapter: 'control-func', difficulty: 1,
    plainTip: '`if / elif / else` 让程序学会“看情况办事”，注意每条条件末尾都要加冒号 `:` 并保持缩进一致。',
    pitfall: '多个并列条件用 `elif` 时，只会执行**第一个**满足条件的分支。',
    codeExample: `temp = 26\nif temp >= 30:\n    print("开空调")\nelif temp >= 20:\n    print("开窗通风")\nelse:\n    print("添件外套")`,
    relatedTerms: ['chained conditional', 'nested conditional', 'condition', 'branch'],
  },
  'conditional expression': {
    chapter: 'control-func', difficulty: 1,
    plainTip: 'Python 的“三元表达式”：`真值结果 if 条件 else 假值结果`，适合简单的二选一赋值。',
    pitfall: '不要把好几个三元表达式套在一起，超过一层就改回普通 `if/else`。',
    codeExample: `score = 72\nstatus = "及格" if score >= 60 else "补考"\nprint(score, "->", status)`,
    relatedTerms: ['conditional statement', 'expression', 'boolean expression'],
  },
  'for loops': {
    chapter: 'control-func', difficulty: 1,
    plainTip: '`for x in 序列:` 依次取出容器里的每个元素，想循环指定次数就搭配 `range(n)`。',
    pitfall: '不要在遍历列表的同时用 `remove()` 删除它的元素，容易跳过项。',
    codeExample: `total = 0\nfor i in range(1, 6):\n    total += i\n    print(f"加上{i} -> {total}")`,
    relatedTerms: ['while loop', 'iteration', 'traversal', 'accumulator'],
  },
  'while loop': {
    chapter: 'control-func', difficulty: 1,
    plainTip: '只要条件一直为 True，`while` 就会不断重复，适合“不知道要循环多少次，直到达成条件”的场景。',
    pitfall: '循环体里必须有能改变条件的语句，不然就停不下来了！',
    codeExample: `n = 1\nwhile n < 20:\n    print(n, end=" ")\n    n *= 2\nprint("\\n结束")`,
    relatedTerms: ['for loops', 'infinite loop', 'condition', 'loop'],
  },
  'infinite loop': {
    chapter: 'control-func', difficulty: 1,
    plainTip: '没有出口的循环会永远跑下去。写 `while True:` 时一定要配好 `break` 退出条件。',
    pitfall: '如果在终端不小心写出死循环，可以按 `Ctrl + C` 强制打断。',
    codeExample: `# 安全演示：while True 必须配合 break 出口\nattempts = 0\nwhile True:\n    attempts += 1\n    if attempts >= 3:\n        print("达到3次，安全 break 退出！")\n        break`,
    relatedTerms: ['while loop', 'loop', 'condition'],
  },
  'accumulator': {
    chapter: 'control-func', difficulty: 1,
    plainTip: '累加器模式：循环前先设 `total = 0`，循环里不断 `total += x`。简单求可直接用内置 `sum()`。',
    pitfall: '累加器变量必须定义在循环外面，写在里面每次都会被清零！',
    codeExample: `nums = [12, 25, 33, 10]\ntotal = 0\nfor n in nums:\n    total += n\nprint("累加结果:", total, "内置sum:", sum(nums))`,
    relatedTerms: ['counter', 'for loops', 'initialize', 'reduce'],
  },
  'counter': {
    chapter: 'control-func', difficulty: 1,
    plainTip: '用来数“出现了几次”的变量；如果统计很多词的频次，标准库 `collections.Counter` 更省心。',
    pitfall: '同样要把计数器初始化在循环外。',
    codeExample: `from collections import Counter\nwords = ["py", "js", "py", "go", "py"]\nprint("统计:", Counter(words))`,
    relatedTerms: ['accumulator', 'increment', 'for loops'],
  },
  'function': {
    chapter: 'control-func', difficulty: 1,
    plainTip: '函数就像一台贴了标签的小机器：喂给它参数，它按步骤干活，再用 `return` 吐出结果。',
    pitfall: '想把结果留给后续代码使用，必须用 `return`，光用 `print()` 函数返回的是 `None`。',
    codeExample: `def add(a, b):\n    return a + b\n\nresult = add(15, 27)\nprint("15 + 27 =", result)`,
    relatedTerms: ['function definition', 'function call', 'parameter', 'return value'],
  },
  'parameter': {
    chapter: 'control-func', difficulty: 1,
    plainTip: '形参是定义函数时括号里写的“占位变量名”（如 `def greet(name):`），实参是调用时真正传进去的值。',
    pitfall: '如果函数设置了默认参数，带默认值的形参必须放在不带默认值的形参后面。',
    codeExample: `def greet(name, greeting="你好"):  # name, greeting 是形参\n    return f"{greeting}, {name}!"\nprint(greet("小陈"))             # "小陈" 是实参\nprint(greet("小陈", "早上好"))`,
    relatedTerms: ['argument', 'optional argument', 'default', 'keyword argument'],
  },
  'argument': {
    chapter: 'control-func', difficulty: 1,
    plainTip: '实参是调用函数时真正递过去的值。可以按位置传，也可以用 `参数名=值` 按关键字传。',
    pitfall: '按关键字传参时，关键字实参必须放在位置实参的后面。',
    codeExample: `def power(base, exp):\n    return base ** exp\nprint("位置传参:", power(2, 5))\nprint("关键字传参:", power(exp=5, base=2))`,
    relatedTerms: ['parameter', 'positional argument', 'keyword argument'],
  },
  'local variable': {
    chapter: 'control-func', difficulty: 1,
    plainTip: '函数内部创建的变量是“局部变量”，只在这次函数运行期间存在，外面看不到，避免名字打架。',
    pitfall: '如果在函数里给一个和外部同名的变量赋值，Python 默认认为你在创建局部变量。',
    codeExample: `def demo():\n    secret = "只在函数内可见"\n    print("内部:", secret)\ndemo()\ntry:\n    print(secret)\nexcept NameError:\n    print("外部访问不到局部变量 secret")`,
    relatedTerms: ['global variable', 'namespace', 'nested scope', 'frame'],
  },
  'global variable': {
    chapter: 'control-func', difficulty: 1,
    plainTip: '函数外面定义的变量是全局变量：函数里可以直接“读”，但想“改”必须先写 `global 变量名`。',
    pitfall: '少在函数里随便改全局变量，数据流会变得很难排查；尽量用参数传入 + return 返回。',
    codeExample: `count = 0\ndef bump():\n    global count\n    count += 1\nbump()\nbump()\nprint("全局变量 count =", count)`,
    relatedTerms: ['local variable', 'global statement', 'namespace'],
  },
  'recursion': {
    chapter: 'control-func', difficulty: 2,
    plainTip: '函数自己调用自己叫递归。写好递归只有两步：① 确定“基本情形”什么时候停；② 每次规模缩小一点。',
    pitfall: 'Python 默认递归深度上限约 1000 层，能用循环写的简单问题通常循环更省内存。',
    codeExample: `def factorial(n):\n    if n <= 1:  # 基本情形\n        return 1\n    return n * factorial(n - 1)\nprint("5! =", factorial(5))`,
    relatedTerms: ['base case', 'infinite recursion', 'stack', 'frame'],
  },
  'base case': {
    chapter: 'control-func', difficulty: 2,
    plainTip: '基本情形是递归函数的“刹车片”——满足这个最简单条件时直接返回答案，不再继续调用自己。',
    pitfall: '漏写基本情形或条件永远达不到，就会触发 RecursionError。',
    codeExample: `def countdown(n):\n    if n == 0:  # 基本情形：停下来\n        print("发射！")\n        return\n    print(n)\n    countdown(n - 1)\ncountdown(3)`,
    relatedTerms: ['recursion', 'infinite recursion'],
  },
  'infinite recursion': {
    chapter: 'control-func', difficulty: 2,
    plainTip: '没有基本情形（或者永远走不到基本情形）的递归会一直往调用栈里塞帧，最后炸出 `RecursionError`。',
    pitfall: '写递归先写 `if` 退出条件，再写递归调用，能少踩 90% 的坑。',
    codeExample: `def broken(n):\n    return broken(n + 1)\ntry:\n    broken(0)\nexcept RecursionError:\n    print("安全捕获：无限递归触发了 RecursionError！")`,
    relatedTerms: ['recursion', 'base case', 'exception'],
  },
  'closure': {
    chapter: 'control-func', difficulty: 2,
    plainTip: '闭包 = 内层函数 + 它记住的外层变量。即使外层函数已经运行结束，内层函数依然能用当时的数据。',
    pitfall: '修改外层不可变变量时要用 `nonlocal` 声明，否则会被当成新的局部变量。',
    codeExample: `def make_multiplier(k):\n    def multiply(x):\n        return x * k  # 记住了外层的 k\n    return multiply\ndouble = make_multiplier(2)\ntriple = make_multiplier(3)\nprint("2倍:", double(7), "3倍:", triple(7))`,
    relatedTerms: ['nested scope', 'embedded function', 'decorator', 'first-class function'],
  },
  'var-positional': {
    chapter: 'control-func', difficulty: 2,
    plainTip: '`*args` 把多出来的任意数量位置参数打包成一个**元组**，让你写出参数数量不固定的函数。',
    pitfall: '星号 `*` 才是关键，`args` 只是约定俗成的名字。',
    codeExample: `def total_sum(*args):\n    print("收到元组:", args)\n    return sum(args)\nprint("总和:", total_sum(1, 2, 3, 4))`,
    relatedTerms: ['var-keyword', 'parameter', 'tuple unpacking'],
  },
  'var-keyword': {
    chapter: 'control-func', difficulty: 2,
    plainTip: '`**kwargs` 把多出来的任意数量关键字参数打包成一个**字典**。',
    pitfall: '如果同时出现，顺序必须是：普通参数 -> `*args` -> 仅限关键字参数 -> `**kwargs`。',
    codeExample: `def show_profile(**kwargs):\n    for k, v in kwargs.items():\n        print(f"  {k}: {v}")\nshow_profile(name="小美", level=5, role="法师")`,
    relatedTerms: ['var-positional', 'keyword argument', 'dictionary'],
  },
  'positional-only': {
    chapter: 'control-func', difficulty: 3,
    plainTip: '函数参数列表里 `/` **左边**的参数只能按位置传，不能写 `参数名=值` 传。',
    pitfall: '这是 Python 3.8+ 引入的特性，适合以后想自由改参数名而不破坏调用方的库函数。',
    codeExample: `def greet(name, /):\n    return f"Hi, {name}"\nprint(greet("Alice"))\ntry:\n    greet(name="Alice")\nexcept TypeError as e:\n    print("拦截关键字传参:", e)`,
    relatedTerms: ['keyword-only', 'positional-or-keyword', 'parameter'],
  },
  'keyword-only': {
    chapter: 'control-func', difficulty: 2,
    plainTip: '函数参数列表里 `*` **右边**的参数必须写 `参数名=值` 传，让调用意图一目了然。',
    pitfall: '布尔开关参数做成仅限关键字参数，代码可读性会大幅提升。',
    codeExample: `def format_name(first, last, *, upper=False):\n    s = f"{first} {last}"\n    return s.upper() if upper else s\nprint(format_name("Lin", "Mei", upper=True))`,
    relatedTerms: ['positional-only', 'keyword argument', 'parameter'],
  },
  'return statement': {
    chapter: 'control-func', difficulty: 1,
    plainTip: '`return` 一方面把结果交给调用者，另一方面会**立刻结束**函数——它后面的代码不会再执行。',
    pitfall: '返回多个值（`return a, b`）其实是在返回一个元组，外面可直接拆包接收。',
    codeExample: `def min_max(nums):\n    return min(nums), max(nums)\nlo, hi = min_max([9, 2, 7, 4])\nprint(f"最小:{lo}, 最大:{hi}")`,
    relatedTerms: ['return value', 'dead code', 'fruitful function', 'void function'],
  },
  'dead code': {
    chapter: 'control-func', difficulty: 1,
    plainTip: '永远不会被执行到的代码（比如写在 `return` 或 `break` 后面），通常是逻辑写错了的信号。',
    pitfall: '检查缩进，有时不小心把后续语句缩进了 `if` 分支里，导致部分代码永远走不到。',
    codeExample: `def calc(x):\n    return x * 2\n    print("我是死代码，永远不会打印")\nprint("结果:", calc(5))`,
    relatedTerms: ['return statement', 'code smell', 'flow of execution'],
  },
  'memo': {
    chapter: 'control-func', difficulty: 2,
    plainTip: '备忘录（缓存）就是把算过的结果存字典里，下次遇到同样输入直接查表，性能能从几小时变成 0.001 秒！',
    pitfall: 'Python 标准库自带 `@lru_cache`，一行代码就能给纯函数加上自动备忘。',
    codeExample: `from functools import lru_cache\n@lru_cache\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\nprint("fib(35) =", fib(35))`,
    relatedTerms: ['recursion', 'dictionary', 'decorator'],
  },

  // === 5. oop: 面向对象编程 ===
  'class': {
    chapter: 'oop', difficulty: 1,
    plainTip: '类（class）就像一份“设计图纸”，描述对象应该有哪些属性（数据）和哪些方法（行为）。',
    pitfall: '定义类本身不会造出具体对象，必须调用 `类名()` 实例化才行。',
    codeExample: `class Dog:\n    def __init__(self, name):\n        self.name = name\n    def bark(self):\n        return f"{self.name}: 汪汪！"\n\nd = Dog("旺财")\nprint(d.bark())`,
    relatedTerms: ['instance', 'object', 'self', 'initializer'],
  },
  'instance': {
    chapter: 'oop', difficulty: 1,
    plainTip: '按照“类”这张图纸实际造出来的每一个具体东西，就是实例。一张图纸能造很多个互相独立的实例。',
    pitfall: '修改 `a.name` 不会影响另一个实例 `b.name`（前提是它存的是实例属性）。',
    codeExample: `class Cat:\n    def __init__(self, name):\n        self.name = name\nc1 = Cat("橘猫")\nc2 = Cat("布偶")\nprint(c1.name, c2.name, "同一个?", c1 is c2)`,
    relatedTerms: ['class', 'instantiate', 'instance attribute', 'object'],
  },
  'self': {
    chapter: 'oop', difficulty: 1,
    plainTip: '`self` 代表“当前正在干活的那个实例对象”。调用 `dog.bark()` 时，Python 会自动把 `dog` 传给 `self`。',
    pitfall: '在类的方法定义里忘了写第一个参数 `self`，调用时会报参数个数不对的 TypeError。',
    codeExample: `class Counter:\n    def __init__(self):\n        self.value = 0\n    def hit(self):\n        self.value += 1\nc = Counter()\nc.hit(); c.hit()\nprint("计数:", c.value)`,
    relatedTerms: ['method', 'instance', 'bound method', 'class'],
  },
  'initializer': {
    chapter: 'oop', difficulty: 1,
    plainTip: '`__init__` 会在每次创建新实例时自动运行，专门用来给对象“填初始资料”。',
    pitfall: '`__init__` 前后各是**两条**下划线！而且它不能 `return` 其他值（只能默认返回 None）。',
    codeExample: `class Book:\n    def __init__(self, title, pages=100):\n        self.title = title\n        self.pages = pages\nb = Book("Python 入门", 240)\nprint(f"《{b.title}》共 {b.pages} 页")`,
    relatedTerms: ['dunder', 'constructor', 'self', 'class'],
  },
  'inheritance': {
    chapter: 'oop', difficulty: 2,
    plainTip: '继承让“子类”直接复用“父类”的属性和方法，只需要写自己新增或不同的地方。用 `super()` 调用父类逻辑。',
    pitfall: '不要为了省几行代码强行继承；只有符合“是一个（is-a）”关系时才适合用继承。',
    codeExample: `class Animal:\n    def speak(self):\n        return "发出声音"\nclass Duck(Animal):\n    def speak(self):\n        return "嘎嘎！"\nprint(Animal().speak(), "->", Duck().speak())`,
    relatedTerms: ['subclass', 'parent class', 'method resolution order', 'polymorphic'],
  },
  'method resolution order': {
    chapter: 'oop', difficulty: 3,
    plainTip: '多重继承时，Python 按“C3 线性化算法”算出查找方法的先后路线，叫 MRO，用 `类名.__mro__` 随时查看。',
    pitfall: '遇到复杂菱形继承时，用 `super()` 会严格按 MRO 链条只调用一次共同父类。',
    codeExample: `class A: pass\nclass B(A): pass\nclass C(A): pass\nclass D(B, C): pass\nprint([cls.__name__ for cls in D.__mro__])`,
    relatedTerms: ['inheritance', 'mixin class', 'subclass'],
  },
  'dunder': {
    chapter: 'oop', difficulty: 2,
    plainTip: '双下划线（double underscore）的简称：比如 `__init__` 读作 dunder init，是 Python 留的特殊魔法钩子。',
    pitfall: '别随便自己发明 `__foo__` 名字，那是官方保留给未来版本的命名空间。',
    codeExample: `class Bag:\n    def __init__(self, items):\n        self.items = items\n    def __len__(self):\n        return len(self.items)\nprint("袋子物品数:", len(Bag(["钥匙", "水杯"])))`,
    relatedTerms: ['magic method', 'special method', 'operator overloading'],
  },
  'magic method': {
    chapter: 'oop', difficulty: 2,
    plainTip: '实现了魔术方法，你的自定义类就能像内置类型一样用 `len()`、`+`、`print()`、`in`！',
    pitfall: '魔术方法通常由 Python 隐式触发，平时不要手动写 `obj.__len__()`，直接写 `len(obj)`。',
    codeExample: `class Vector:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n    def __add__(self, other):\n        return Vector(self.x + other.x, self.y + other.y)\n    def __repr__(self):\n        return f"Vector({self.x}, {self.y})"\nprint(Vector(1, 2) + Vector(3, 4))`,
    relatedTerms: ['dunder', 'special method', 'operator overloading'],
  },
  'duck-typing': {
    chapter: 'oop', difficulty: 2,
    plainTip: '“走起来像鸭子、叫起来像鸭子，那它就是鸭子。”Python 不看你继承了谁，只看你有没有它要调用的方法！',
    pitfall: '代码灵活度超高，但最好配合清晰的报错或类型协议（Protocol）防止传错对象。',
    codeExample: `class Cat:\n    def speak(self): return "喵~"\nclass Robot:\n    def speak(self): return "哔啵！"\ndef make_sound(thing):\n    return thing.speak()\nfor obj in [Cat(), Robot()]:\n    print(make_sound(obj))`,
    relatedTerms: ['polymorphic', 'dynamic typing', 'ABC'],
  },
  'polymorphic': {
    chapter: 'oop', difficulty: 2,
    plainTip: '同一个函数或操作，传进不同类型的数据都能正常干活，比如 `len()` 既能测字符串也能测列表和字典。',
    pitfall: '编写多态函数时，尽量保证所有传入类型都遵循一致的接口约定。',
    codeExample: `for item in ["abc", [1, 2, 3, 4], {"k": "v"}]:\n    print(f"{type(item).__name__:4} 长度 = {len(item)}")`,
    relatedTerms: ['duck-typing', 'generic function', 'inheritance'],
  },
  'descriptor': {
    chapter: 'oop', difficulty: 3,
    plainTip: '描述器是 `@property`、`classmethod` 甚至普通方法背后的幕后英雄，只要实现 `__get__`/`__set__`/`__delete__` 就能拦截属性读写。',
    pitfall: '初学阶段不需要手写描述器，平时先用 `@property` 就能覆盖 90% 的场景。',
    codeExample: `class Positive:\n    def __set_name__(self, owner, name):\n        self.name = "_" + name\n    def __get__(self, obj, objtype=None):\n        return getattr(obj, self.name)\n    def __set__(self, obj, value):\n        if value < 0: raise ValueError("不能为负数")\n        setattr(obj, self.name, value)\nclass Item:\n    price = Positive()\nit = Item()\nit.price = 50\nprint("合法价格:", it.price)`,
    relatedTerms: ['overriding descriptor', 'nonoverriding descriptor', 'managed attribute', 'managed class'],
  },
  'ABC': {
    chapter: 'oop', difficulty: 3,
    plainTip: '抽象基类（Abstract Base Class）像一份“合同模板”：不能直接实例化，只要求子类必须实现指定方法。',
    pitfall: '子类如果漏实现 `@abstractmethod` 方法，实例化时会立刻报错提醒。',
    codeExample: `from abc import ABC, abstractmethod\nclass Shape(ABC):\n    @abstractmethod\n    def area(self): ...\nclass Square(Shape):\n    def __init__(self, s): self.s = s\n    def area(self): return self.s ** 2\nprint("正方形面积:", Square(5).area())`,
    relatedTerms: ['inheritance', 'mixin class', 'interface'],
  },
  'class variable': {
    chapter: 'oop', difficulty: 2,
    plainTip: '定义在类里、方法外的变量，所有实例共享同一份（比如统计“一共造了多少只小猫”）。',
    pitfall: '写 `self.count += 1` 会在实例上新建同名属性遮盖类变量，要改类变量请写 `类名.count += 1`。',
    codeExample: `class Player:\n    total = 0\n    def __init__(self, name):\n        self.name = name\n        Player.total += 1\nPlayer("A"); Player("B")\nprint("总玩家数:", Player.total)`,
    relatedTerms: ['class attribute', 'instance attribute', 'class'],
  },
  'name mangling': {
    chapter: 'oop', difficulty: 3,
    plainTip: '在类属性名前加双下划线 `__secret`，Python 会悄悄把它改名成 `_类名__secret`，防止子类不小心重名覆盖。',
    pitfall: '这只是防误触机制，不是绝对的加密锁；普通“内部约定私有”通常只用单下划线 `_var`。',
    codeExample: `class Vault:\n    def __init__(self):\n        self.__code = 1234\nv = Vault()\nprint("改写后的名字:", v._Vault__code)`,
    relatedTerms: ['data encapsulation', 'attribute', 'class'],
  },
  'attribute': {
    chapter: 'oop', difficulty: 1,
    plainTip: '对象后面跟个点取出来的东西（`obj.xxx`）就是属性；数据叫数据属性，函数叫方法。',
    pitfall: '访问不存在的属性会报 `AttributeError`，可用 `getattr(obj, "xxx", 默认值)` 安全读取。',
    codeExample: `class User:\n    role = "学员"\nu = User()\nu.name = "阿木"\nprint(u.name, u.role, getattr(u, "vip", False))`,
    relatedTerms: ['instance attribute', 'class attribute', 'dot notation', 'method'],
  },

  // === 6. iter-func: 迭代、生成与函数式 ===
  'iterable': {
    chapter: 'iter-func', difficulty: 2,
    plainTip: '凡是能放进 `for x in ...` 循环里一个个取元素的东西（列表、字符串、字典、range）都是可迭代对象。',
    pitfall: '可迭代对象可以重复循环很多次，但调用 `iter()` 得到的“迭代器”只能从头走到尾走一次。',
    codeExample: `for obj in [[1, 2], "hi", {"a": 1}, range(3)]:\n    print(type(obj).__name__, "可迭代:", hasattr(obj, "__iter__"))`,
    relatedTerms: ['iterator', 'generator', 'iteration', 'for loops'],
  },
  'iterator': {
    chapter: 'iter-func', difficulty: 2,
    plainTip: '迭代器像一台“每次只吐一个元素”的出票机，用 `next()` 往前走一步，吐光了就抛 `StopIteration`。',
    pitfall: '迭代器是一次性的！遍历完一次再遍历就是空的。',
    codeExample: `it = iter(["A", "B", "C"])\nprint(next(it))\nprint(next(it))\nprint("剩下:", list(it))\nprint("再取:", list(it))`,
    relatedTerms: ['iterable', 'generator', 'lazy'],
  },
  'generator': {
    chapter: 'iter-func', difficulty: 2,
    plainTip: '生成器是“用多少、算多少”的超级省内存迭代器，处理百万行大文件也不容易把内存撑爆。',
    pitfall: '用圆括号 `(x for x in ...)` 生成的是生成器，不是元组！',
    codeExample: `gen = (x * x for x in range(1, 5))\nprint("类型:", type(gen))\nprint("第一次:", next(gen))\nprint("剩余:", list(gen))`,
    relatedTerms: ['generator function', 'generator expression', 'lazy', 'iterator'],
  },
  'generator function': {
    chapter: 'iter-func', difficulty: 2,
    plainTip: '函数体里只要出现了 `yield`，它就是生成器函数！每次 `yield` 会暂停交出一个值，下次从暂停处继续。',
    pitfall: '直接调用 `gen_func()` 不会马上跑里面的代码，而是先返回一个生成器对象。',
    codeExample: `def count_up(limit):\n    for i in range(1, limit + 1):\n        yield i * 10\nfor v in count_up(4):\n    print("yielded:", v)`,
    relatedTerms: ['generator', 'generator iterator', 'lazy'],
  },
  'lambda': {
    chapter: 'iter-func', difficulty: 2,
    plainTip: '一行搞定的“匿名小函数”：`lambda 参数: 表达式`，最常传给 `sorted()` 的 `key=` 参数用。',
    pitfall: '别把 lambda 赋值给变量（如 `f = lambda x: ...`），需要起名就老老实实用 `def`。',
    codeExample: `words = ["banana", "pie", "apple", "kiwi"]\nprint("按长度排:", sorted(words, key=lambda w: len(w)))`,
    relatedTerms: ['key function', 'higher-order function', 'first-class function'],
  },
  'decorator': {
    chapter: 'iter-func', difficulty: 3,
    plainTip: '装饰器就是给函数“穿外套”的魔法：不改原函数代码，用 `@装饰器名` 就能自动加上计时、日志、权限检查等功能。',
    pitfall: '写正式装饰器时建议加上 `@functools.wraps(fn)`，以免原函数的名字和文档字符串被覆盖。',
    codeExample: `from functools import wraps\ndef log_call(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        print(f"调用 {fn.__name__}{args}")\n        return fn(*args, **kwargs)\n    return wrapper\n\n@log_call\ndef square(n):\n    return n * n\nprint("结果:", square(6))`,
    relatedTerms: ['closure', 'higher-order function', 'first-class function'],
  },
  'higher-order function': {
    chapter: 'iter-func', difficulty: 2,
    plainTip: '能把“别的函数当参数收进来”，或者“返回一个新函数”的函数，就是高阶函数（如 `map`、`filter`、`sorted`）。',
    pitfall: '在 Python 里 `sorted(items, key=len)` 别写成 `key=len()`，传的是函数本身而不是调用结果！',
    codeExample: `nums = [1, 2, 3, 4, 5, 6]\nevens = list(filter(lambda x: x % 2 == 0, nums))\ndoubled = list(map(lambda x: x * 2, evens))\nprint("筛选偶数并翻倍:", doubled)`,
    relatedTerms: ['first-class function', 'map', 'filter', 'decorator'],
  },
  'first-class function': {
    chapter: 'iter-func', difficulty: 2,
    plainTip: '在 Python 里函数也是普通“一等公民”：可以塞进变量、放进列表和字典、还能当参数到处传。',
    pitfall: '把函数放字典里做“分派表”，往往比写十个 `elif` 简洁得多！',
    codeExample: `ops = {\n    "+": lambda a, b: a + b,\n    "*": lambda a, b: a * b,\n}\nprint("3 + 4 =", ops["+"](3, 4))\nprint("3 * 4 =", ops["*"](3, 4))`,
    relatedTerms: ['first-class object', 'higher-order function', 'function object'],
  },
  'pure function': {
    chapter: 'iter-func', difficulty: 2,
    plainTip: '纯函数不偷改传进来的参数，也不依赖外部可变状态：只要输入一样，输出永远一样，超级好测试！',
    pitfall: '相反，“修改器”函数会原地改动传入的列表，往往容易产生意外副作用。',
    codeExample: `def pure_add_item(items, x):\n    return items + [x]  # 返回新列表，不改原列表\na = [1, 2]\nb = pure_add_item(a, 3)\nprint("原列表不变:", a, "新列表:", b)`,
    relatedTerms: ['modifier', 'functional programming style', 'deterministic'],
  },
  'map': {
    chapter: 'iter-func', difficulty: 2,
    plainTip: '对序列里的每个元素都套用同一个函数做转换。日常也可以用列表推导式实现，读起来更直观。',
    pitfall: 'Python 3 里 `map()` 返回的是惰性迭代器，想直接打印全部内容要包一层 `list()`。',
    codeExample: `raw = ["1", "2", "3", "4"]\nnums = list(map(int, raw))\nprint("批量转整数:", nums)`,
    relatedTerms: ['filter', 'reduce', 'list comprehension', 'lazy'],
  },
  'filter': {
    chapter: 'iter-func', difficulty: 2,
    plainTip: '按条件筛出满足要求的元素。`filter(判断函数, 序列)` 和列表推导式 `[x for x in 序列 if 条件]` 等价。',
    pitfall: '和 `map` 一样，记得 `list(...)` 才能看到具体元素列表。',
    codeExample: `scores = [45, 78, 92, 55, 88]\npassed = list(filter(lambda s: s >= 60, scores))\nprint("及格成绩:", passed)`,
    relatedTerms: ['map', 'reduce', 'list comprehension'],
  },
  'reduce': {
    chapter: 'iter-func', difficulty: 2,
    plainTip: '把一堆元素两两合并“浓缩”成一个值（比如连乘、求总和）。Python 3 中它藏在 `functools` 里。',
    pitfall: '求和用内置 `sum()`、拼接用 `join()`，它们比 `reduce` 更清晰也更快。',
    codeExample: `from functools import reduce\nnums = [2, 3, 4, 5]\nproduct = reduce(lambda a, b: a * b, nums)\nprint("连乘结果:", product)`,
    relatedTerms: ['accumulator', 'map', 'filter', 'higher-order function'],
  },

  // === 7. modules-errors: 模块、异常与工程实践 ===
  'module': {
    chapter: 'modules-errors', difficulty: 1,
    plainTip: '一个 `.py` 文件就是一个模块。把相关功能拆到不同模块里，再用 `import` 引入，代码再大也不会乱成一锅粥。',
    pitfall: '千万别把自己的脚本起名叫 `random.py` 或 `math.py`，否则会遮蔽标准库导致导入报错！',
    codeExample: `import math\nprint("圆周率:", round(math.pi, 4))\nprint("sqrt(81) =", math.sqrt(81))`,
    relatedTerms: ['package', 'import statement', 'dot notation', 'namespace'],
  },
  'import statement': {
    chapter: 'modules-errors', difficulty: 1,
    plainTip: '常用三种姿势：`import math`、`from math import sqrt`、`import math as m`。',
    pitfall: '尽量避免 `from xxx import *`，它会把一大堆不知道哪来的名字倒进当前作用域。',
    codeExample: `from math import sqrt as s\nprint("s(144) =", s(144))`,
    relatedTerms: ['module', 'importing', 'module object', 'dot notation'],
  },
  'exception': {
    chapter: 'modules-errors', difficulty: 1,
    plainTip: '程序跑起来才遇到的问题叫异常（如除零、文件不存在）。用 `try...except` 接住它，程序就不会直接崩溃。',
    pitfall: '不要写光秃秃的 `except:` 吞掉所有错误，要指明具体异常类型（如 `ValueError`）。',
    codeExample: `for text in ["42", "abc"]:\n    try:\n        print("转换成功:", int(text))\n    except ValueError:\n        print(f"提示：'{text}' 不是有效数字")`,
    relatedTerms: ['raise statement', 'traceback', 'debugging', 'syntax error'],
  },
  'raise statement': {
    chapter: 'modules-errors', difficulty: 2,
    plainTip: '遇到不合理的输入时，与其偷偷返回错误结果，不如主动用 `raise ValueError("原因")` 大声报告！',
    pitfall: '配合“尽早失败（fail-fast）”原则，主动抛异常往往能帮你在源头迅速定位 Bug。',
    codeExample: `def set_age(age):\n    if age < 0:\n        raise ValueError("年龄不能为负数")\n    return age\ntry:\n    set_age(-5)\nexcept ValueError as e:\n    print("捕获主动抛出的异常:", e)`,
    relatedTerms: ['exception', 'assert statement', 'fail-fast'],
  },
  'assert statement': {
    chapter: 'modules-errors', difficulty: 2,
    plainTip: '`assert 条件, "说明"` 就像给代码装“安检门”，开发调试时快速确认假设一定成立。',
    pitfall: '别用 `assert` 做线上用户输入校验，因为 `python -O` 优化模式会跳过所有断言。',
    codeExample: `def avg(nums):\n    assert len(nums) > 0, "列表不能为空"\n    return sum(nums) / len(nums)\nprint("平均值:", avg([10, 20, 30]))`,
    relatedTerms: ['raise statement', 'exception', 'preconditions', 'debugging'],
  },
  'syntax error': {
    chapter: 'modules-errors', difficulty: 1,
    plainTip: '语法错误是“还没开始跑就读不懂”的错误（如漏冒号、括号没闭合、中文符号）。',
    pitfall: '报错箭头 `^` 有时指在下一行，记得往前多看一行检查漏掉的括号或逗号。',
    codeExample: `bad_code = "if True print('oops')"\ntry:\n    compile(bad_code, "<demo>", "exec")\nexcept SyntaxError as e:\n    print("捕获语法错误:", e.msg)`,
    relatedTerms: ['syntax', 'semantic error', 'parse', 'exception'],
  },
  'semantic error': {
    chapter: 'modules-errors', difficulty: 1,
    plainTip: '程序顺利跑完一条报错都没有，但结果和你想的不一样——这就是最隐蔽的语义（逻辑）错误。',
    pitfall: '把中间结果 print 出来，或用小黄鸭调试法一步步推演，最容易抓住语义错误。',
    codeExample: `# 语义错误示例：想求华氏温度却漏了括号\nc = 100\nwrong = c * 9 / 5 + 32\nprint("100°C =", wrong, "°F (这个是对的)")\nwrong_avg = 10 + 20 / 2\nprint("错误平均:", wrong_avg, "正确:", (10 + 20) / 2)`,
    relatedTerms: ['semantics', 'debugging', 'bug', 'rubber duck debugging'],
  },
  'traceback': {
    chapter: 'modules-errors', difficulty: 1,
    plainTip: '看长长的红色报错（回溯）有秘诀：**先看最下面一行**（错误类型和原因），再往上找你自己写的 `.py` 文件和行号。',
    pitfall: '别一看到一大段红字就慌，traceback 其实是在贴心地告诉你案发路线图。',
    codeExample: `import traceback\ndef inner(): return 1 / 0\ndef outer(): return inner()\ntry:\n    outer()\nexcept ZeroDivisionError:\n    print("捕获回溯信息：")\n    print(traceback.format_exc().strip())`,
    relatedTerms: ['exception', 'debugging', 'frame', 'stack'],
  },
  'rubber duck debugging': {
    chapter: 'modules-errors', difficulty: 1,
    plainTip: '卡 Bug 时，试着对着一只橡皮小黄鸭（或朋友）把代码逐行解释一遍，常常讲到一半自己就喊“哦！我懂了！”。',
    pitfall: '千万别用脑子跳步默读代码，逐行说出口才能发现自己脑补的假设和实际代码不一样。',
    codeExample: `steps = ["1. 复现问题", "2. 逐行讲给小黄鸭听", "3. 发现脑补和代码不一致", "4. 修好 Bug!"]\nfor s in steps:\n    print(s)`,
    relatedTerms: ['debugging', 'bug', 'semantic error'],
  },
  'regular expression': {
    chapter: 'modules-errors', difficulty: 2,
    plainTip: '正则表达式是用特殊符号写的“文本搜索模板”，找手机号、邮箱、替换特定格式文本一招搞定。',
    pitfall: '在 Python 里写正则务必在引号前加 `r`（原始字符串 `r"\d+"`），免得反斜杠转义打架。',
    codeExample: `import re\ntext = "订单号: A1024, 金额: 199元, 编号: B2048"\nprint("提取数字:", re.findall(r"\\d+", text))`,
    relatedTerms: ['greedy regular expressions', 'string', 'parse'],
  },
  'kiss': {
    chapter: 'modules-errors', difficulty: 1,
    plainTip: 'Keep It Simple, Stupid：能用 5 行清晰代码解决的事，千万别过度设计成 50 行花哨架构。',
    pitfall: '写完代码隔一周自己都能一眼看懂，才是真正的好代码。',
    codeExample: `# KISS: 直接用内置方法，简单又稳\nnums = [3, 1, 4, 1, 5, 9]\nprint("最大值:", max(nums), "去重升序:", sorted(set(nums)))`,
    relatedTerms: ['dry', 'pythonic', 'refactoring'],
  },
  'dry': {
    chapter: 'modules-errors', difficulty: 1,
    plainTip: 'Don\'t Repeat Yourself：同样的逻辑如果复制粘贴了三遍，就该抽成一个函数来复用。',
    pitfall: '以后改规则时只要改一个地方，不会出现“改了两处漏了一处”的惨案。',
    codeExample: `def format_price(yuan):\n    return f"¥{yuan:.2f}"\nfor p in [9.9, 100, 35.5]:\n    print(format_price(p))`,
    relatedTerms: ['kiss', 'encapsulation', 'refactoring'],
  },
  'virtual environment': {
    chapter: 'modules-errors', difficulty: 2,
    plainTip: '虚拟环境（`python -m venv .venv`）给每个项目准备独立的“工具箱”，避免项目 A 要旧版库、项目 B 要新版库打架。',
    pitfall: '记得把 `.venv` 加进 `.gitignore`，不要把整个虚拟环境传到 Git 仓库。',
    codeExample: `import sys\nprint("当前 Python 路径:", sys.executable)\nprint("是否处于虚拟环境:", sys.prefix != sys.base_prefix)`,
    relatedTerms: ['PyPI', 'package', 'module'],
  },
  'pep': {
    chapter: 'modules-errors', difficulty: 2,
    plainTip: 'Python 官方改进提案。新手最该知道的是 **PEP 8**（代码风格指南）和彩蛋 `import this`（Python 之禅，PEP 20）。',
    pitfall: 'PEP 8 推荐使用 4 个空格缩进、每行尽量不超过 79–88 个字符。',
    codeExample: `print("PEP 20 精选：")\nprint("• 优美胜于丑陋")\nprint("• 明了胜于晦涩")\nprint("• 简洁胜于复杂")`,
    relatedTerms: ['pythonic', 'snake case', 'idiom'],
  },
  'type hint': {
    chapter: 'modules-errors', difficulty: 2,
    plainTip: '类型提示给参数和返回值加上“预期类型标签”（如 `name: str -> int`），让编辑器自动补全和提前抓错。',
    pitfall: 'Python 运行时默认**不会**强制拦截类型不匹配！想真正检查要配合 mypy/pyright。',
    codeExample: `def welcome(name: str, count: int = 1) -> str:\n    return f"欢迎 {name}! " * count\nprint(welcome("小明", 2))\nprint("注解信息:", welcome.__annotations__)`,
    relatedTerms: ['function annotation', 'variable annotation', 'annotation', 'dynamic typing'],
  },
  'tkinter': {
    chapter: 'modules-errors', difficulty: 2,
    plainTip: '`tkinter` 是 Python 自带的简易桌面窗口 GUI 库。浏览器沙盒里没有桌面窗口系统，这里用文字模拟它的布局结构。',
    pitfall: '在自己电脑运行 tkinter 窗口时，别忘了最后调用 `root.mainloop()`。',
    codeExample: `# 浏览器沙盒无桌面窗口，用数据结构模拟 tkinter 组件树\nui_tree = {"Window": "我的小工具", "Children": ["Label: 你好", "Button: 点击运行"]}\nfor k, v in ui_tree.items():\n    print(f"{k} -> {v}")`,
    relatedTerms: ['module', 'package', 'object'],
  },

  // === 8. advanced: 进阶机制与底层原理 ===
  'context manager': {
    chapter: 'advanced', difficulty: 2,
    plainTip: '用 `with` 语句自动“借东西 -> 用完自动还”：不管是打开文件还是加锁，就算中途报错也会自动关闭清理！',
    pitfall: '自己写上下文管理器可以用标准库 `@contextmanager` 装饰器，比手写类简洁得多。',
    codeExample: `from contextlib import contextmanager\n@contextmanager\ndef step(name):\n    print(f"[进入] {name}")\n    try:\n        yield\n    finally:\n        print(f"[清理退出] {name}")\n\nwith step("读取数据"):\n    print("  正在处理中...")`,
    relatedTerms: ['asynchronous context manager', 'dunder', 'exception'],
  },
  'coroutine': {
    chapter: 'advanced', difficulty: 3,
    plainTip: '协程是能“中途暂停、把时间让给别的任务、等网络回来再接着跑”的轻量任务，是异步并发（asyncio）的核心。',
    pitfall: '调用 `async def` 函数只是造出协程对象，必须用 `await` 或 `asyncio.run()` 才能真正运行。',
    codeExample: `def simple_coro():\n    x = yield "准备好了"\n    yield f"收到值: {x}"\nc = simple_coro()\nprint(next(c))       # 预激\nprint(c.send(42))    # 发送值继续运行`,
    relatedTerms: ['coroutine function', 'prime', 'awaitable', 'asynchronous iterable'],
  },
  'prime': {
    chapter: 'advanced', difficulty: 3,
    plainTip: '对于基于生成器的旧式协程，第一次必须先 `next(coro)` 让它跑到第一个 `yield` 处等待，这个启动动作叫预激。',
    pitfall: '没预激就直接 `coro.send(值)`（非 None）会报错 `TypeError`。',
    codeExample: `def echo():\n    msg = yield "等待输入"\n    yield f"回声: {msg}"\nc = echo()\nprint("预激:", next(c))\nprint("发送:", c.send("你好协程"))`,
    relatedTerms: ['coroutine', 'generator function', 'iterator'],
  },
  'GIL': {
    chapter: 'advanced', difficulty: 3,
    plainTip: '全局解释器锁（GIL）：在传统 CPython 里，同一时刻只有一个线程能真正执行 Python 字节码。',
    pitfall: '网络请求等 I/O 密集任务依然适合多线程/协程；CPU 计算密集任务想提速要用多进程 `multiprocessing`。',
    codeExample: `import sys\nprint("解释器实现:", sys.implementation.name)\nprint("提示: I/O 并发用 asyncio/threading，CPU 并行用 multiprocessing")`,
    relatedTerms: ['CPython', 'bytecode', 'virtual machine'],
  },
  'CPython': {
    chapter: 'advanced', difficulty: 2,
    plainTip: '我们平时官网下载安装的标准 Python 就是 CPython——用 C 语言写的 Python 解释器。',
    pitfall: '除了 CPython 还有 PyPy（带 JIT 加速）、MicroPython（跑在单片机上）等不同实现。',
    codeExample: `import platform\nprint("Python 实现:", platform.python_implementation())\nprint("Python 版本:", platform.python_version())`,
    relatedTerms: ['PyPy', 'bytecode', 'GIL', 'interpreter'],
  },
  'bytecode': {
    chapter: 'advanced', difficulty: 3,
    plainTip: 'Python 运行前会先把你的源码翻译成内部“字节码”（`__pycache__/*.pyc`），再交给 Python 虚拟机执行。',
    pitfall: '内置 `dis` 模块能让你亲眼看到一行 Python 到底被翻译成了哪几条字节码！',
    codeExample: `import dis\ndef add(a, b):\n    return a + b\ndis.dis(add)`,
    relatedTerms: ['CPython', 'virtual machine', 'parse', 'GIL'],
  },
  'garbage collection': {
    chapter: 'advanced', difficulty: 3,
    plainTip: 'Python 主要靠“引用计数”自动释放没人用的对象，再辅以循环垃圾回收器清理“互相指着对方”的孤岛。',
    pitfall: '不用像 C 语言一样手动 free 内存，但要注意别让全局列表无限 `append` 造成逻辑上的内存泄漏。',
    codeExample: `import gc, sys\nobj = [1, 2, 3]\nprint("当前引用计数(含getrefcount自身):", sys.getrefcount(obj))\nprint("GC 回收阈值:", gc.get_threshold())`,
    relatedTerms: ['reference count', 'strong reference', 'weak reference'],
  },
  'reference count': {
    chapter: 'advanced', difficulty: 3,
    plainTip: 'Python 会记着每个对象现在被几个变量或容器引用；计数一归零，对象立刻就被清理腾地方。',
    pitfall: '`sys.getrefcount(x)` 会比实际多 1，因为调用这个函数时参数本身也临时引用了它一下。',
    codeExample: `import sys\nx = object()\nprint("初始:", sys.getrefcount(x))\ny = x\nprint("多了一个别名 y:", sys.getrefcount(x))\ndel y\nprint("删除 y 后:", sys.getrefcount(x))`,
    relatedTerms: ['garbage collection', 'strong reference', 'weak reference', 'aliasing'],
  },
  'metaclass': {
    chapter: 'advanced', difficulty: 3,
    plainTip: '实例是由“类”造出来的，而“类”本身是由“元类”（默认是 `type`）造出来的！',
    pitfall: 'Python 之父曾说过：99% 的用户根本不需要操心元类；做框架级黑魔法时才会用。',
    codeExample: `class Dog: pass\nd = Dog()\nprint("d 的类型:", type(d))\nprint("Dog 的类型(元类):", type(Dog))\nprint("type 的类型:", type(type))`,
    relatedTerms: ['class object', 'metaprogramming', 'type'],
  },
  'reflection': {
    chapter: 'advanced', difficulty: 3,
    plainTip: '反射让程序在运行时也能“照镜子”：动态按字符串名字查属性（`getattr`）、改属性（`setattr`）、看方法列表（`dir`）。',
    pitfall: '反射很灵活，但别拿不可信的用户输入直接拼属性名或调用 `eval()`。',
    codeExample: `class Robot:\n    def wave(self): return "挥挥手"\nr = Robot()\ncmd = "wave"\nfn = getattr(r, cmd)\nprint("动态调用:", fn())`,
    relatedTerms: ['introspection', 'metaprogramming', 'monkey patching'],
  },
  'serialization': {
    chapter: 'advanced', difficulty: 2,
    plainTip: '序列化 = 把内存里的字典/列表打包成 JSON 文本或二进制字节，方便存硬盘或发给网页/另一台电脑。',
    pitfall: '跨语言传输优先用 `json`（安全又通用），别随便反序列化来历不明的 `pickle` 文件！',
    codeExample: `import json\ndata = {"user": "小琳", "xp": 120, "tags": ["Python", "刷词"]}\ntext = json.dumps(data, ensure_ascii=False)\nprint("序列化 JSON:", text)\nrestored = json.loads(text)\nprint("反序列化还原:", restored["user"], restored["xp"])`,
    relatedTerms: ['encode', 'persistent', 'text encoding'],
  },
  'ORM': {
    chapter: 'advanced', difficulty: 3,
    plainTip: '对象关系映射（如 SQLAlchemy / Django ORM）：让你用熟悉的 Python 类和对象操作数据库，少写重复 SQL。',
    pitfall: 'ORM 虽方便，但遇到复杂统计和性能问题时依然需要懂 SQL 查询原理。',
    codeExample: `# 用纯 Python 类模拟 ORM 映射一行数据库记录\nclass UserRow:\n    def __init__(self, id, name):\n        self.id, self.name = id, name\n    def to_sql(self):\n        return f"INSERT INTO users VALUES ({self.id}, '{self.name}');"\nprint(UserRow(1, "阿伟").to_sql())`,
    relatedTerms: ['class', 'object', 'crud', 'serialization'],
  },
  'monkey patching': {
    chapter: 'advanced', difficulty: 3,
    plainTip: '猴子补丁指在运行时临时把模块或类的某个方法替换成新版本，最常见于写单元测试时模拟外部接口。',
    pitfall: '生产代码里慎用猴子补丁，改着改着别人会完全看不懂函数真正的行为是从哪来的。',
    codeExample: `class Greeter:\n    def hi(self): return "旧版问候"\ng = Greeter()\nprint(g.hi())\nGreeter.hi = lambda self: "运行时打补丁后的新版问候"\nprint(g.hi())`,
    relatedTerms: ['reflection', 'dynamic typing', 'metaprogramming'],
  },
};

// Explicit chapter override table for precise categorization of the remaining terms
const CHAPTER_KEYWORDS = [
  ['advanced', [
    'async', 'await', 'coroutine', 'gil', 'cpython', 'pypy', 'bytecode', 'virtual machine',
    'garbage', 'reference count', 'strong reference', 'weak reference', 'metaclass',
    'metaprogramming', 'reflection', 'introspection', 'monkey patch', 'context manager',
    'context variable', 'descriptor', 'managed ', 'storage attribute', 'name mangling',
    'orm', 'liveness', 'interpreter shutdown', 'buffer', 'bytes-like', 'extension module',
    'code segment', 'bom', 'universal newlines', 'binary file', 'binary sequence',
    'codec', 'text encoding', 'single dispatch', 'generic function', 'type-based dispatch',
    'uniform access', 'overloading', 'new-style', 'bound method', 'unbound method',
    'callable object', 'prime', 'flat sequence', 'multiset', 'serialization', 'persistent',
    'portability', 'low-level', 'high-level', 'platform', 'provisional', 'meta path',
    'path based', 'path entry', 'finder', 'loader', 'importer', 'module spec', 'import path',
    'portion', 'import time', 'namespace package', 'regular package', 'qualified name',
    'wart', 'overflow', 'deterministic', 'pseudorandom',
  ]],
  ['oop', [
    'class', 'object', 'instance', 'instantiate', 'method', 'attribute', 'self',
    'inheritance', 'subclass', 'parent class', 'mixin', 'abc', 'abstract',
    'polymorphic', 'duck-typing', 'encapsulation', 'data encapsulation', 'information hiding',
    'initializer', 'constructor', 'dunder', 'magic method', 'special method',
    'mutator', 'accessor', 'dependency', 'multiplicity', 'generalization',
    'field', 'subject', 'user-defined', 'embedded object', 'veneer', 'factory',
    'interface', 'design', 'object-oriented', 'singleton', 'deep copy', 'shallow copy',
  ]],
  ['iter-func', [
    'iterable', 'iterator', 'generator', 'lazy', 'eager', 'yield', 'lambda',
    'decorator', 'higher-order', 'first-class', 'pure function', 'functional programming',
    'filter', 'map', 'reduce', 'zip object', 'key function', 'memo', 'modifier',
  ]],
  ['modules-errors', [
    'module', 'package', 'import', 'exception', 'raise', 'assert', 'traceback',
    'syntax error', 'semantic error', 'bug', 'debug', 'rubber duck', 'fail-fast',
    'guardian', 'precondition', 'postcondition', 'invariant', 'kiss', 'dry',
    'refactor', 'code smell', 'scaffolding', 'benchmark', 'special case',
    'development', 'incremental', 'prototype', 'problem solving', 'algorithm',
    'implementation', 'crud', 'api', 'pypi', 'virtual environment', 'pep',
    'regex', 'regular expression', 'greedy', 'type hint', 'annotation', 'type alias',
    'tkinter', 'idle', 'interactive', 'script', 'file object', 'file-like', 'text file',
    'path-like', 'dataset', 'feature', 'prompt', 'program', 'interpreted', 'formal language',
    'natural language', 'docstring', 'state diagram', 'object diagram', 'call graph',
    'stack diagram', 'class diagram',
  ]],
  ['containers', [
    'list', 'tuple', 'dict', 'dictionary', 'key', 'value', 'pair', 'lookup',
    'sequence', 'slice', 'index', 'collection', 'container', 'mapping',
    'data structure', 'hash', 'stack', 'unpack', 'assignment', 'item', 'view',
    'homogenous', 'aliasing', 'traversal', 'search', 'scatter', 'comprehension',
    'referent', 'reference', 'identical', 'equivalent', 'mutable', 'immutable',
  ]],
  ['control-func', [
    'if', 'conditional', 'branch', 'condition', 'loop', 'while', 'for', 'iteration',
    'recursion', 'recursive', 'base case', 'infinite', 'function', 'parameter', 'argument',
    'positional', 'keyword-only', 'keyword argument', 'optional', 'default', 'override',
    'return', 'void', 'fruitful', 'body', 'header', 'scope', 'local', 'global',
    'declaration', 'closure', 'namespace', 'frame', 'flow of execution', 'dead code',
    'accumulator', 'counter', 'invocation', 'embedded function', 'composition',
  ]],
  ['types', [
    'int', 'integer', 'float', 'floating', 'bool', 'boolean', 'truthy', 'falsy',
    'str', 'string', 'unicode', 'code point', 'encode', 'bytes', 'complex',
    'none', 'type', 'cast', 'conversion', 'coercion', 'format', 'title',
    'delimiter', 'concatenate', 'digit',
  ]],
  ['basics', [
    'variable', 'constant', 'assign', 'update', 'increment', 'decrement', 'initialize',
    'operator', 'operand', 'division', 'modulus', 'order of operations', 'expression',
    'statement', 'syntax', 'semantics', 'token', 'parse', 'evaluate', 'execute',
    'comment', 'print', 'output', 'snake', 'camel', 'keyword', 'built-in',
    'flag', 'pythonic', 'idiom', 'repl',
  ]],
];

export function classifyChapter(term, meaning = '', detail = '') {
  const lower = term.toLowerCase();
  if (HANDCRAFTED_MAP[term]?.chapter) return HANDCRAFTED_MAP[term].chapter;
  if (HANDCRAFTED_MAP[lower]?.chapter) return HANDCRAFTED_MAP[lower].chapter;

  // Check exact/substring matches in priority order
  for (const [chapter, keys] of CHAPTER_KEYWORDS) {
    if (keys.some((k) => lower === k || lower.includes(k))) {
      return chapter;
    }
  }
  const blob = `${meaning} ${detail}`.toLowerCase();
  if (/异步|协程|线程|字节码|虚拟机|元类|描述器|回收|引用计数/.test(blob)) return 'advanced';
  if (/类|实例|继承|对象|方法|多态|封装/.test(blob)) return 'oop';
  if (/迭代|生成|装饰器|高阶|匿名/.test(blob)) return 'iter-func';
  if (/模块|包|导入|异常|错误|调试|正则|文件/.test(blob)) return 'modules-errors';
  if (/列表|字典|元组|切片|索引|序列|哈希|集合/.test(blob)) return 'containers';
  if (/函数|参数|循环|条件|递归|分支|作用域|返回/.test(blob)) return 'control-func';
  if (/整数|浮点|布尔|字符串|编码|转换|空值/.test(blob)) return 'types';
  return 'basics';
}

export function inferDifficulty(chapter, term) {
  const lower = term.toLowerCase();
  if (HANDCRAFTED_MAP[term]?.difficulty) return HANDCRAFTED_MAP[term].difficulty;
  if (HANDCRAFTED_MAP[lower]?.difficulty) return HANDCRAFTED_MAP[lower].difficulty;
  if (chapter === 'advanced') return 3;
  if (chapter === 'basics' || chapter === 'types') return 1;
  if (/descriptor|metaclass|coroutin|async|mro|method resolution|mangling|single dispatch|path entry|meta path|weak reference|bytes-like|coercion|liveness|prime|overloading|abc|mixin/.test(lower)) {
    return 3;
  }
  if (/list|tuple|dict|loop|if|variable|string|print|comment|index|slice|function|return|parameter|argument|class|instance|self|module|import/.test(lower)) {
    return 1;
  }
  return 2;
}

// Per-term targeted, safe, runnable Python snippets for every non-handcrafted term
export function buildFallbackEnrichment(term, meaning, detail, chapter) {
  const safeTerm = term.replace(/"/g, "'");
  const safeMeaning = (meaning || '').replace(/"/g, "'");
  const lower = term.toLowerCase();

  let plainTip = detail
    ? `理解「${term}」（${meaning}）：抓住核心关键词——${detail.slice(0, 60)}${detail.length > 60 ? '…' : ''} 试着运行下面的代码加深印象！`
    : `「${term}」在 Python 中常指“${meaning}”，结合示例边跑边改能记得更牢。`;

  let pitfall = `阅读英文报错或文档时遇到 ${term}，立刻联想到“${meaning}”，能明显加快定位问题。`;

  /** @type {string} */
  let codeExample;

  if (lower.includes('async') || lower.includes('awaitable') || lower.includes('coroutine')) {
    plainTip = `异步编程让程序在等待网络/IO 时不干瞪眼，而是先去干别的任务。浏览器沙盒里这里用轻量步骤演示「${term}」的核心流程。`;
    pitfall = '调用 async def 定义的协程函数后，记得用 await 或 asyncio.run() 驱动它，否则代码根本不会执行！';
    codeExample = `import inspect\n\nasync def fetch_data(name):\n    return f"拿到 {name} 的数据"\n\ncoro = fetch_data("${safeTerm}")\nprint("是协程函数?", inspect.iscoroutinefunction(fetch_data))\nprint("是协程对象?", inspect.iscoroutine(coro))\ntry:\n    coro.send(None)\nexcept StopIteration as done:\n    print("协程返回值:", done.value)`;
  } else if (lower.includes('descriptor') || lower.includes('managed ')) {
    plainTip = `「${term}」属于 Python 描述器协议的一部分：让类属性在被点号读取或赋值时，能够自动触发自定义检查逻辑。`;
    pitfall = '数据（覆盖型）描述器优先级高于实例字典；非覆盖型描述器会被实例属性遮盖。';
    codeExample = `class LoggedAttr:\n    def __set_name__(self, owner, name):\n        self.private = "_" + name\n    def __get__(self, obj, objtype=None):\n        return getattr(obj, self.private, "未设置")\n    def __set__(self, obj, val):\n        print(f"拦截写入 {self.private} = {val}")\n        setattr(obj, self.private, val)\n\nclass Box:\n    value = LoggedAttr()\n\nb = Box()\nb.value = "${safeTerm}"\nprint("读取:", b.value)`;
  } else if (lower.includes('finder') || lower.includes('loader') || lower.includes('importer') || lower.includes('module spec') || lower.includes('import path') || lower.includes('path entry') || lower.includes('portion')) {
    plainTip = `「${term}」是 Python 导入系统（importlib）的内部角色：当你写 import 时，查找器负责找到模块，加载器负责把它跑起来。`;
    pitfall = '平时很少需要手写导入器，但排查 ModuleNotFoundError 时，先打印 `sys.path` 最管用。';
    codeExample = `import importlib.util, sys\nspec = importlib.util.find_spec("math")\nprint("演示术语: ${safeTerm}")\nprint("模块名:", spec.name)\nprint("加载器:", type(spec.loader).__name__)\nprint("sys.path 项数:", len(sys.path))`;
  } else if (lower.includes('weak reference') || lower.includes('strong reference')) {
    plainTip = `强引用会“拉住对象不让它被回收”；弱引用（weakref）只记着它在哪，一旦没有强引用，对象依然可以被垃圾回收。`;
    pitfall = '基础类型如 int、str、list 不能直接建弱引用，通常用于自定义类实例。';
    codeExample = `import weakref\n\nclass Item:\n    pass\n\nobj = Item()\nref = weakref.ref(obj)\nprint("存活时 ref():", ref() is obj)\ndel obj\nprint("强引用删除后 ref():", ref())`;
  } else if (lower.includes('encoding') || lower.includes('codec') || lower.includes('code point') || lower.includes('bom') || lower.includes('universal newlines')) {
    plainTip = `「${term}」和文字在计算机里的表示方式有关：Python 内部统一用 Unicode 字符，读写文件时再按 UTF-8 等编码互转。`;
    pitfall = '在 Windows 上读写中文文件，务必显式写上 `encoding="utf-8"`，远离乱码！';
    codeExample = `ch = "🐍"\ncode = ord(ch)\nprint("术语: ${safeTerm}")\nprint(f"字符 {ch} 的码位: U+{code:X}")\nprint("UTF-8 字节:", ch.encode("utf-8"))\nprint("通用换行拆分:", "a\\r\\nb\\nc".splitlines())`;
  } else if (lower.includes('buffer') || lower.includes('bytes-like') || lower.includes('binary')) {
    plainTip = `「${term}」处理的是原始二进制字节数据，用 ` + '`bytes` / `bytearray` / `memoryview`' + ` 可以高效零拷贝操作。`;
    pitfall = '`bytes` 是不可变的，`bytearray` 才支持原地修改某个字节。';
    codeExample = `buf = bytearray(b"Hello")\nmv = memoryview(buf)\nmv[0] = ord("Y")\nprint("零拷贝视图演示 (${safeTerm}):", buf)`;
  } else if (lower.includes('hash') || lower.includes('dict') || lower.includes('key') || lower.includes('value') || lower.includes('lookup') || lower.includes('mapping') || lower.includes('view')) {
    plainTip = `字典的核心思想是“键 -> 值”映射：给每个键算一个数字指纹（哈希），查起来快到飞起。`;
    pitfall = '字典的键必须是不可变/可哈希类型（如字符串、数字、元组），不能是列表。';
    codeExample = `data = {"term": "${safeTerm}", "meaning": "${safeMeaning}", "level": 1}\nfor k, v in data.items():\n    print(f"{k} => {v}")\nprint("安全查找:", data.get("missing", "没找到"))`;
  } else if (lower.includes('list') || lower.includes('sequence') || lower.includes('item') || lower.includes('flat sequence') || lower.includes('container') || lower.includes('collection') || lower.includes('homogenous') || lower.includes('singleton')) {
    plainTip = `序列/容器把多个元素按规则装在一起。列表适合装同类有序数据，想一次处理全部元素就用 ` + '`for`' + ` 遍历。`;
    pitfall = '小心用乘法重复嵌套列表（如 `[[]] * 3`），它们会共享同一个内部列表。';
    codeExample = `items = ["a", "b", "c", "d"]\nprint("演示 (${safeTerm}):", items)\nprint("切片:", items[1:3], "长度:", len(items))\nprint("单元素元组:", ("only",))`;
  } else if (lower.includes('class') || lower.includes('object') || lower.includes('method') || lower.includes('mixin') || lower.includes('subclass') || lower.includes('parent') || lower.includes('encapsulation') || lower.includes('constructor') || lower.includes('instantiate') || lower.includes('field') || lower.includes('subject') || lower.includes('accessor') || lower.includes('mutator') || lower.includes('dependency') || lower.includes('multiplicity') || lower.includes('generalization') || lower.includes('factory') || lower.includes('interface') || lower.includes('veneer') || lower.includes('user-defined') || lower.includes('special method') || lower.includes('overloading') || lower.includes('new-style')) {
    plainTip = `面向对象把“数据（属性）”和“动作（方法）”打包进一个类里，理解「${term}」能帮你写出结构更清晰的大型程序。`;
    pitfall = '能用简单函数解决的小脚本不必强行建类；数据+行为强相关时再封装成类。';
    codeExample = `class Concept:\n    def __init__(self, name, desc):\n        self.name = name\n        self.desc = desc\n    def show(self):\n        return f"[{self.name}] -> {self.desc}"\n\nc = Concept("${safeTerm}", "${safeMeaning}")\nprint(c.show())`;
  } else if (lower.includes('regex') || lower.includes('regular expression') || lower.includes('greedy')) {
    plainTip = '贪婪匹配会“能吃多长吃多长”，在量词后加个 `?`（如 `.*?`）就能变成非贪婪的最小匹配。';
    pitfall = '处理 HTML/标签时误用贪婪匹配 `.*` 常常会把整段都吞进去。';
    codeExample = `import re\ns = "<b>一</b> 和 <b>二</b>"\nprint("贪婪:", re.findall(r"<b>.*</b>", s))\nprint("非贪婪:", re.findall(r"<b>.*?</b>", s))`;
  } else if (lower.includes('package') || lower.includes('module') || lower.includes('import') || lower.includes('namespace') || lower.includes('qualified name') || lower.includes('pypi')) {
    plainTip = `包是装着多个模块（.py 文件）的文件夹。良好的模块和命名空间设计能防止不同文件里的变量名“撞车”。`;
    pitfall = '在 Python 里可以通过 `对象.__qualname__` 查看类或方法的完整限定名称。';
    codeExample = `class Outer:\n    class Inner:\n        def run(self):\n            return "${safeTerm}"\nprint("限定名称:", Outer.Inner.run.__qualname__)\nprint("调用结果:", Outer.Inner().run())`;
  } else if (lower.includes('file') || lower.includes('text') || lower.includes('path-like')) {
    plainTip = `现代 Python 处理文件/路径最推荐用标准库 ` + '`pathlib.Path`' + `，读写文本记得用 ` + '`with`' + ` 自动关闭。`;
    pitfall = '在沙盒里可以用 `io.StringIO` 模拟内存文件对象（file-like object），不用真的碰磁盘。';
    codeExample = `import io\nf = io.StringIO("第一行\\n第二行\\n")\nfor idx, line in enumerate(f, 1):\n    print(f"(${safeTerm}) {idx}: {line.strip()}")`;
  } else if (lower.includes('copy') || lower.includes('alias') || lower.includes('refer') || lower.includes('identical') || lower.includes('equivalent')) {
    plainTip = `记住一个关键区别：` + '`==`' + ` 问的是“长得一样吗（值相等）”，` + '`is`' + ` 问的是“是同一个东西吗（id 相同）”。`;
    pitfall = '两个内容一样的列表 `a == b` 是 True，但 `a is b` 是 False！';
    codeExample = `a = [1, 2, 3]\nb = [1, 2, 3]\nc = a\nprint("值相等 a == b:", a == b)\nprint("同一对象 a is b:", a is b)\nprint("别名引用 a is c:", a is c)`;
  } else if (lower.includes('scope') || lower.includes('global') || lower.includes('declaration') || lower.includes('frame') || lower.includes('stack diagram') || lower.includes('call graph')) {
    plainTip = `Python 查找变量的顺序叫 LEGB：局部(Local) → 嵌套外层(Enclosing) → 全局(Global) → 内置(Built-in)。`;
    pitfall = '嵌套函数里想修改外层函数的变量，要加 `nonlocal`；改模块最外层变量才用 `global`。';
    codeExample = `x = "全局"\ndef outer():\n    x = "外层嵌套"\n    def inner():\n        print("inner 看到的是:", x)\n    inner()\nouter()\nprint("模块层:", x)`;
  } else if (lower.includes('function') || lower.includes('parameter') || lower.includes('argument') || lower.includes('default') || lower.includes('optional') || lower.includes('override') || lower.includes('return') || lower.includes('void') || lower.includes('fruitful') || lower.includes('header') || lower.includes('body') || lower.includes('invocation') || lower.includes('callable') || lower.includes('annotation') || lower.includes('hint') || lower.includes('scatter') || lower.includes('unpack') || lower.includes('assign')) {
    plainTip = `在 Python 里，函数定义包含函数头（def 行）和函数体（缩进块），传参支持默认、位置、关键字、解包多种灵活写法。`;
    pitfall = '忘写 `return` 的函数会悄悄返回 `None`，拿到结果做后续运算时就会报错。';
    codeExample = `def demo(msg, tag="${safeTerm}"):\n    return f"[{tag}] {msg}"\npair = ("参数解包很方便",)\nprint(demo(*pair))`;
  } else if (lower.includes('loop') || lower.includes('condition') || lower.includes('branch') || lower.includes('traversal') || lower.includes('iteration') || lower.includes('search') || lower.includes('flow')) {
    plainTip = `程序的执行流程默认从上往下，遇到 ` + '`if`' + ` 就分岔，遇到 ` + '`for`/`while`' + ` 就兜圈子。`;
    pitfall = '`for` 循环后面也能接 `else:`——只有在循环**没被 break 打断**正常结束时才会执行。';
    codeExample = `target = 3\nfor n in [1, 2, 3, 4, 5]:\n    if n == target:\n        print(f"(${safeTerm}) 找到目标:", n)\n        break\nelse:\n    print("没找到")`;
  } else if (lower.includes('debug') || lower.includes('bug') || lower.includes('fail') || lower.includes('guard') || lower.includes('precondition') || lower.includes('postcondition') || lower.includes('invariant') || lower.includes('special case') || lower.includes('code smell') || lower.includes('refactor') || lower.includes('benchmark') || lower.includes('prototype') || lower.includes('development') || lower.includes('algorithm') || lower.includes('problem solving') || lower.includes('scaffolding') || lower.includes('implementation') || lower.includes('crud') || lower.includes('api')) {
    plainTip = `编程思维类术语：「${term}」（${meaning}）讲的不是某一条语法，而是怎么把代码写得更稳、更好排查、更好维护。`;
    pitfall = '先写最简单能跑通的小版本（增量开发），每写完一小步就测一下，比一口气写 200 行再找 Bug 轻松十倍。';
    codeExample = `import time\n# 演示术语: ${safeTerm} — 用小测试验证结果\ndef safe_divide(a, b):\n    if b == 0:  # 卫语句 / 尽早失败\n        return None\n    return a / b\nt0 = time.perf_counter()\nassert safe_divide(10, 2) == 5.0\nassert safe_divide(10, 0) is None\nprint(f"测试通过! 耗时 {(time.perf_counter()-t0)*1000:.3f} ms")`;
  } else if (lower.includes('format') || lower.includes('string') || lower.includes('delimiter') || lower.includes('title') || lower.includes('quote') || lower.includes('prompt')) {
    plainTip = 'Python 内置了非常丰富的字符串方法，如 `.split()` 拆、`.join()` 拼、`.strip()` 去空格、`.title()` 标题化。';
    pitfall = '字符串不可变，所有方法都会返回新字符串，别忘了接住返回值。';
    codeExample = `raw = "  hello python world  "\nprint("去空格:", repr(raw.strip()))\nprint("标题化:", raw.strip().title())\nprint("按空格拆分:", raw.strip().split(" "))`;
  } else if (lower.includes('number') || lower.includes('digit') || lower.includes('math') || lower.includes('overflow') || lower.includes('pseudorandom') || lower.includes('deterministic') || lower.includes('random') || lower.includes('update') || lower.includes('initialize') || lower.includes('constant') || lower.includes('operand') || lower.includes('operator')) {
    plainTip = `Python 的数字和随机数工具开箱即用：设置固定 ` + '`random.seed()`' + ` 就能让“伪随机”每次产生一模一样的序列，方便复现结果。`;
    pitfall = '命名常量时约定全大写（如 `MAX_COUNT = 100`），提醒自己和队友不要随意改它。';
    codeExample = `import random\nMAX_TRY = 5\nrandom.seed(42)  # 固定种子可复现伪随机\nsamples = [random.randint(1, 100) for _ in range(MAX_TRY)]\nprint("${safeTerm} 示例:", samples)`;
  } else if (lower.includes('conversion') || lower.includes('coercion') || lower.includes('type') || lower.includes('dynamic') || lower.includes('static')) {
    plainTip = `Python 在 ` + '`3 + 2.5`' + ` 时会自动把整数隐式升级成浮点数（` + '`5.5`' + `）；但数字和字符串之间必须显式转换。`;
    pitfall = '做类型判断时优先用 `isinstance(x, (int, float))`，它支持一次检查多种类型。';
    codeExample = `mixed = 3 + 2.5\nprint("3 + 2.5 =", mixed, "类型:", type(mixed).__name__)\nprint("是否数值类型:", isinstance(mixed, (int, float)))`;
  } else if (lower.includes('parse') || lower.includes('token') || lower.includes('syntax') || lower.includes('bytecode') || lower.includes('interpreter') || lower.includes('compiled') || lower.includes('virtual machine') || lower.includes('pypy') || lower.includes('cpython') || lower.includes('idle') || lower.includes('interactive') || lower.includes('script') || lower.includes('mode') || lower.includes('high-level') || lower.includes('low-level') || lower.includes('formal') || lower.includes('natural')) {
    plainTip = `从源码变成结果要经过：切记号(token) → 解析语法树(parse) → 编译成字节码 → 解释器执行。`;
    pitfall = '内置 `ast` 和 `tokenize` 模块都能在纯 Python 里查看代码是怎么被拆解理解的。';
    codeExample = `import ast\ncode = "result = (1 + 2) * 3"\ntree = ast.parse(code)\nprint("术语: ${safeTerm}")\nprint("语法树:", ast.dump(tree))`;
  } else if (lower.includes('diagram') || lower.includes('state') || lower.includes('portability') || lower.includes('platform') || lower.includes('persistent') || lower.includes('liveness') || lower.includes('wart') || lower.includes('provisional') || lower.includes('shutdown') || lower.includes('built-in') || lower.includes('flag') || lower.includes('output') || lower.includes('feature') || lower.includes('dataset') || lower.includes('multiset') || lower.includes('dispatch') || lower.includes('generic') || lower.includes('uniform') || lower.includes('composition') || lower.includes('eager') || lower.includes('lazy') || lower.includes('info') || lower.includes('program') || lower.includes('execute')) {
    plainTip = `「${term}」（${meaning}）是理解 Python 运行规律与工程实践的重要概念，搭配下面的小例子看一眼输出就能抓住感觉。`;
    pitfall = '学概念最好的方式不是死背定义，而是亲自改一行参数重新运行看看变化。';
    if (lower.includes('multiset')) {
      codeExample = `from collections import Counter\nc = Counter("mississippi")\nprint("多重集(Counter):", c)\nprint("最多的2个字符:", c.most_common(2))`;
    } else if (lower.includes('dispatch') || lower.includes('generic')) {
      codeExample = `from functools import singledispatch\n@singledispatch\ndef show(x):\n    return f"默认: {x}"\n@show.register\ndef _(x: int):\n    return f"整数翻倍: {x * 2}"\n@show.register\ndef _(x: str):\n    return f"字符串大写: {x.upper()}"\nprint(show(10), "|", show("python"))`;
    } else if (lower.includes('built-in')) {
      codeExample = `nums = [4, 1, 7, 2]\nprint("len:", len(nums), "min:", min(nums), "max:", max(nums), "sum:", sum(nums))\nprint("sorted:", sorted(nums))`;
    } else if (lower.includes('flag')) {
      codeExample = `found_even = False\nfor n in [1, 3, 5, 8, 9]:\n    if n % 2 == 0:\n        found_even = True\n        break\nprint("是否存在偶数:", found_even)`;
    } else if (lower.includes('eager')) {
      codeExample = `eager_list = [x * 2 for x in range(5)]  # 一次全造好\nprint("及早求值结果:", eager_list)`;
    } else if (lower.includes('lazy')) {
      codeExample = `lazy_gen = (x * 2 for x in range(5))  # 按需逐个算\nprint("惰性对象:", lazy_gen)\nprint("逐个取出:", next(lazy_gen), next(lazy_gen))`;
    } else {
      codeExample = `term = "${safeTerm}"\nmeaning = "${safeMeaning}"\nprint(f"Python 核心术语: {term}")\nprint(f"中文含义: {meaning}")\nprint("试试在沙盒里改写这段代码做个小实验吧！")`;
    }
  } else {
    codeExample = `term = "${safeTerm}"\nmeaning = "${safeMeaning}"\nprint(f"📌 {term}: {meaning}")\nnums = [1, 2, 3]\nprint("小测试:", [n * 10 for n in nums])`;
  }

  return { plainTip, pitfall, codeExample, chapter };
}
