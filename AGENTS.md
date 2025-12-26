# AGENTS.md

## 开发指南

### 环境要求
- **Node.js**: >= 18
- **包管理器**: pnpm

### 常用命令

```bash
pnpm install          # 安装依赖
pnpm dev              # 启动开发服务器
pnpm build            # 生产构建
pnpm lint             # 代码检查
pnpm test             # 运行所有测试
pnpm test reducer     # 运行单个测试文件（匹配文件名）
pnpm test:run         # 单次运行测试（不监听）
pnpm test --ui        # 带 UI 界面运行测试
```

---

## 工作流程

### 任务开始
1. **阅读 AGENTS.md** 了解项目规范和近期变更
2. **检查待办功能** 确认当前任务上下文
3. **理解需求** 如有歧义，先询问再动手

### 任务完成后

每次完成任务后，Agent 必须执行以下步骤：

1. **总结本次工作**
   - 完成了哪些主要任务
   - 做出了哪些设计决策及原因
   - 遇到的问题及解决方案

2. **评估是否需要更新 AGENTS.md**
   - 是否有新的架构决策需要记录？
   - 是否发现了新的代码规范或最佳实践？
   - 是否有待办功能的状态变更（完成/新增）？
   - 是否有常见问题或故障排除方法需要记录？

3. **如需更新，立即修改 AGENTS.md**
   - 在「近期变更」部分记录重要变更
   - 更新「待办功能」状态
   - 保持文档与项目实际状态同步

---

## 代码规范

### 导入顺序

```typescript
// 1. 第三方库
import React from 'react';
import { cn } from 'clsx';
// 2. 内部组件
import { HistoryPanel } from './HistoryPanel';
// 3. Hooks
import { useCalculator } from '../hooks/useCalculator';
// 4. 逻辑/工具函数
import { formatNumber } from '../engine/format';
// 5. 类型定义
import type { CalcState, Token } from '../types';
```

### 路径别名
- **绝对路径**: `@/` 引用 `src/` 目录 (如 `import { cn } from '@/lib/utils'`)
- **相对路径**: 同级或子级用 `./` (如 `import { HistoryPanel } from './HistoryPanel'`)

### 命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 组件文件 | PascalCase | `Calculator.tsx` |
| Hook 文件 | camelCase + `use` 前缀 | `useCalculator.ts` |
| 工具/逻辑文件 | camelCase | `reducer.ts`, `format.ts` |
| 类型/接口 | PascalCase | `CalcState`, `Token` |
| Action 类型 | PascalCase + `Action` 后缀 | `DigitAction` |

### 格式化
- **缩进**: 2 空格
- **分号**: 必须使用
- **引号**: 单引号优先
- **Tailwind**: 直接在 `className` 使用，复杂条件用 `cn()` 合并

### 类型安全

```typescript
// ✅ 正确：显式定义接口
interface ButtonConfig {
  label: string;
  variant: ButtonVariant;
}

// ✅ 正确：判别联合类型
type Action =
  | { type: 'digit'; digit: Digit }
  | { type: 'operator'; op: Operator };

// ❌ 错误：隐式 any
const handleClick = (value) => { ... }
```

### 错误处理
- **纯函数原则**: `engine/` 目录下的核心逻辑必须是纯函数
- **状态驱动错误**: 使用 `phase: 'error'` 而非抛出异常

```typescript
// ✅ 正确：返回错误状态
if (!Number.isFinite(result)) {
  return { ...state, phase: 'error', display: 'Error' };
}
```

---

## 项目概述

React 19 + TypeScript + Vite 7 + Tailwind CSS v4 构建的计算器应用。

**核心功能**: 基础/科学运算、表达式解析(Shunting-yard)、历史记录、响应式 UI

## 项目结构

```
src/
├── features/calculator/
│   ├── components/
│   │   ├── Calculator.tsx      # 主 UI 组件
│   │   └── HistoryPanel.tsx    # 历史记录侧边栏
│   ├── engine/                 # 纯逻辑层（无 React 依赖）
│   │   ├── actions.ts          # Action 定义
│   │   ├── tokens.ts           # Token 类型
│   │   ├── shuntingYard.ts     # 表达式解析
│   │   ├── evaluate.ts         # 双目运算
│   │   ├── evaluateUnary.ts    # 单目运算
│   │   ├── format.ts           # 显示格式化
│   │   └── reducer.ts          # 状态机
│   ├── hooks/
│   │   ├── useCalculator.ts    # 状态管理封装
│   │   └── useCalculatorKeyboard.ts
│   └── types.ts                # 共享类型定义
└── index.css                   # 全局样式
```

## 核心架构

### Token 驱动状态机

```typescript
type CalcState = {
  display: string;              // 当前显示值
  expression: string;           // 完整表达式文本
  tokens: Token[];              // Token 序列
  currentOperand: string;       // 当前输入缓冲
  isOperandEditable: boolean;   // 是否处于数字编辑状态
  phase: 'entering' | 'evaluated' | 'error';
  history: HistoryItem[];
  mode: 'basic' | 'scientific';
};
```

### Shunting-yard 算法
- 运算符优先级：`^` > `×/÷` > `+/-`
- 单目运算包装：`sin(5)`, `ln(log(x))`
- 点击 `=` 时解析并计算整个 Token 序列

---

## 近期变更

### 文档更新
- **README**: 重写了项目的 `README.md`，增加了功能特性、技术栈、项目结构及键盘快捷键等详细内容。

### UI - Flat Engineering Blueprint 风格
- **主题**: 扁平化工程蓝图风格，高对比度，无装饰
- **配色**: 浅灰背景 (#f8fafc) + 纯白画布 + 岩石灰边框
- **排版**: Inter (标题) + JetBrains Mono (数据/代码)
- **交互**: 1px 实线边框，方形按钮，Hover 反色效果
- **技术**: Tailwind CSS v4, `tailwindcss-animate`

### 待办功能
- [ ] 撤销/重做
- [ ] 导出历史 (CSV/JSON)
