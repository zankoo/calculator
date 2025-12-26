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

### README 更新规则

**README.md 的任何更新都必须交给 `document-writer` 处理。**

**每次 commit 前必须检查并更新 README.md**，确保：
- 新功能已记录在功能特性中
- 项目结构反映当前文件
- 键盘快捷键表保持最新

### 前端页面修改规则

**任何更改页面元素的操作都必须交给 `frontend-ui-ux-engineer` 处理。**

包括但不限于：
- 组件布局调整
- 样式修改（颜色、间距、字体等）
- 新增/删除 UI 元素
- 响应式设计调整
- 动画效果

纯逻辑修改（API 调用、状态管理、事件处理逻辑）可直接处理。

### LSP 工具使用规则

**在日常操作和编码中积极使用 LSP 工具**，提高代码质量和开发效率。

| 场景 | 推荐工具 |
|------|----------|
| 查看类型/文档 | `lsp_hover` |
| 跳转定义 | `lsp_goto_definition` |
| 查找所有引用 | `lsp_find_references` |
| 文件符号大纲 | `lsp_document_symbols` |
| 全局搜索符号 | `lsp_workspace_symbols` |
| 编辑后检查错误 | `lsp_diagnostics` |
| 重命名符号 | `lsp_prepare_rename` + `lsp_rename` |
| 快速修复/重构 | `lsp_code_actions` + `lsp_code_action_resolve` |
| AST 模式搜索 | `ast_grep_search` |
| AST 模式替换 | `ast_grep_replace` (先 dryRun=true) |

**必须使用 LSP 的场景：**
- 重命名变量/函数/类型时，使用 `lsp_rename` 而非手动查找替换
- 修改代码后，使用 `lsp_diagnostics` 检查错误
- 理解陌生代码时，使用 `lsp_hover` 和 `lsp_goto_definition`
- 重构前，使用 `lsp_find_references` 评估影响范围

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

## 架构评审记录 (2025-12-26)

### 总体评价

**核心设计扎实**：`engine/` 纯函数 + 测试覆盖，UI 层薄（hooks/components）。适合扩展 undo/redo 和导出功能。

### 优势

| 方面 | 评价 |
|------|------|
| 关注点分离 | ✅ engine 纯逻辑，hooks 管理副作用，components 展示 |
| 类型安全 | ✅ Actions 显式类型化，易于扩展 |
| 错误处理 | ✅ 状态驱动 (`phase: 'error'`)，符合规范 |
| 测试覆盖 | ✅ reducer.test.ts 和 reducer-scientific.test.ts |

### 发现的问题

1. **状态冗余**：`display`、`currentOperand`、`expression`、`tokens` 表示重叠信息，易产生不一致
2. **遗留代码**：`src/components/Calculator.tsx` 和 `src/hooks/useCalculator.ts` 未使用，造成混淆
3. **常量处理**：`Token` 类型支持 `constant`，但 reducer 中使用 `number` 类型

### 架构决策

#### Undo/Redo 实现方案

采用 **Reducer 包装器模式**：

```typescript
type UndoableState = {
  past: CalcState[];      // 历史状态栈
  present: CalcState;     // 当前状态
  future: CalcState[];    // 重做状态栈
};

type UndoAction = { type: 'undo' };
type RedoAction = { type: 'redo' };
```

**关键决策**：
- `history`（计算历史）**不纳入** undo 快照，仅回退计算状态
- 每条历史记录保存独立的 undo 栈 (`HistoryItem.past`)，恢复时可继续撤销
- `=` 后可立即撤销回到输入状态
- Undo 深度限制：50 步
- 仅对"用户意图明确"的 action 创建快照（digit/operator/equals 等）

#### History Export 实现方案

```
engine/export.ts (纯函数)
├── exportHistoryToCSV(history): string
└── exportHistoryToJSON(history): string
```

导出内容：`expression`、`result`、`timestamp`、`id`（不导出 tokens）

---

## 近期变更

### 功能实现 (2025-12-26)
- **Undo/Redo**: 实现 Reducer 包装器模式 (`engine/undoable.ts`)，支持 Ctrl+Z / Ctrl+Y 快捷键，UI 按钮已集成
- **History Export**: 实现 `engine/export.ts` 纯函数，HistoryPanel 添加 CSV/JSON 导出按钮

### 架构评审 (2025-12-26)
- 完成 Oracle 架构评审，记录优势、问题和决策
- 确定 Undo/Redo 采用 Reducer 包装器模式
- 确定 History Export 采用纯函数 + UI 按钮模式

### 文档更新
- **README**: 重写了项目的 `README.md`，增加了功能特性、技术栈、项目结构及键盘快捷键等详细内容。

### UI - Flat Engineering Blueprint 风格
- **主题**: 扁平化工程蓝图风格，高对比度，无装饰
- **配色**: 浅灰背景 (#f8fafc) + 纯白画布 + 岩石灰边框
- **排版**: Inter (标题) + JetBrains Mono (数据/代码)
- **交互**: 1px 实线边框，方形按钮，Hover 反色效果
- **技术**: Tailwind CSS v4, `tailwindcss-animate`

### 待办功能
- [x] 撤销/重做 (Undo/Redo)
- [x] 导出历史 (CSV/JSON)
- [x] 清理遗留代码 (`src/components/`, `src/hooks/`)
