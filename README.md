# Web 计算器应用 (Web Calculator App)

基于 **React 19** + **TypeScript** + **Vite 7** + **Tailwind CSS v4** 构建的现代化 Web 计算器应用。采用 **Flat Engineering Blueprint** 设计风格，结合极简扁平化界面，提供精确、客观的操作体验。

![计算器预览](./screenshot.png)

## ✨ 功能特性

- 🧪 **科学计算模式**：支持 `sin`, `cos`, `tan`, `log`, `ln`, `sqrt`, `x²`, `1/x`, `x^y` 等高级运算，以及 `π`, `e` 常数。
- ➕ **基础运算**：完整支持 `+`, `-`, `×`, `÷`, `%`, `±` 等日常计算需求。
- 🧠 **智能表达式解析**：内置 **Shunting-yard 算法**，精准处理运算符优先级，支持嵌套括号与复杂逻辑。
- 📜 **完整算式显示**：计算过程中实时显示完整表达式，结果一目了然。
- ↩️ **撤销/重做 (Undo/Redo)**：支持多步撤销与重做 (Ctrl+Z / Ctrl+Y)，计算状态随心切换。
- 🕒 **历史记录面板**：自动记录计算过程，点击记录可瞬间恢复完整的计算状态（包括 tokens 序列）。
- 📤 **历史导出 (History Export)**：支持将计算历史导出为 CSV 或 JSON 格式，方便数据分析与存档。
- ⌨️ **全键盘支持**：专为桌面端优化的键盘快捷键，输入效率倍增。
- 📱 **响应式设计**：完美适配不同屏幕尺寸。桌面端采用侧边历史面板，移动端自动切换为底部抽屉式设计。
- 💾 **数据持久化**：利用 `localStorage` 自动保存历史记录，即使刷新页面或重启浏览器，数据依然存在。
- 📐 **Flat Engineering Blueprint**：高数据墨水比的工程蓝图风格 UI，精确、客观、无装饰。

## 🛠️ 技术栈

- **核心框架**：React 19 (采用最新的并发特性)
- **开发工具**：Vite 7 (极速构建体验)
- **样式方案**：Tailwind CSS v4 (基于原生级性能优化的 CSS 框架)
- **类型安全**：TypeScript
- **算法实现**：Shunting-yard 算法 (用于表达式解析)
- **测试框架**：Vitest (高效的单元测试环境)

## 🚀 快速开始

### 环境要求
- **Node.js**: >= 18
- **包管理器**: pnpm

### 安装与运行
1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd caculator
   ```

2. **安装依赖**
   ```bash
   pnpm install
   ```

3. **启动开发服务器**
   ```bash
   pnpm dev
   ```

4. **构建生产版本**
   ```bash
   pnpm build
   ```

5. **运行测试**
   ```bash
   pnpm test
   ```

## 📂 项目结构

```
src/
├── features/calculator/        # 计算器核心功能模块
│   ├── components/             # UI 组件
│   │   ├── Calculator.tsx      # 主 UI 组件 (支持基础/科学模式切换)
│   │   └── HistoryPanel.tsx    # 历史记录侧边栏
│   ├── engine/                 # 核心逻辑层 (纯逻辑，无 UI 依赖)
│   │   ├── actions.ts          # Action 定义
│   │   ├── tokens.ts           # Token 类型与处理
│   │   ├── shuntingYard.ts     # 表达式解析算法
│   │   ├── evaluate.ts         # 双目运算处理
│   │   ├── evaluateUnary.ts    # 单目运算处理
│   │   ├── format.ts           # 显示数据格式化
│   │   ├── undoable.ts         # 撤销/重做逻辑 (Reducer Wrapper)
│   │   ├── export.ts           # 历史记录导出逻辑 (CSV/JSON)
│   │   └── reducer.ts          # 状态管理核心 (State Machine)
│   ├── hooks/                  # 自定义 Hooks
│   │   ├── useCalculator.ts    # 计算器状态管理封装
│   │   ├── useCalculatorKeyboard.ts # 键盘快捷键监听
│   │   └── useHistoryPersistence.ts # 历史记录持久化逻辑
│   └── types.ts                # 共享类型定义
├── index.css                   # 全局样式 (Tailwind v4 配置)
└── main.tsx                    # 入口文件
```

## ⌨️ 键盘快捷键

| 按键 | 功能 |
|------|------|
| `0` - `9` | 输入数字 |
| `+`, `-`, `*`, `/` | 输入运算符 |
| `^` | 幂运算 (x^y) |
| `Enter` 或 `=` | 执行计算 |
| `Backspace` | 删除最后一个字符 / 退格 |
| `Escape` | 清除当前 (AC) |
| `.` | 小数点 |
| `%` | 百分比 |
| `(` / `)` | 括号 (科学模式) |
| `s`, `c`, `t` | sin, cos, tan (科学模式) |
| `l` | log (科学模式) |
| `Ctrl + Z` | 撤销 (Undo) |
| `Ctrl + Y` | 重做 (Redo) |

## 🎨 UI 设计
项目采用了 **Flat Engineering Blueprint** 设计语言：
- **核心理念**：精确、客观、高数据墨水比。看起来像技术规格表而非营销页面。
- **视觉风格**：1px 实线边框，方形按钮，Hover 反色效果，使用 Inter 和 JetBrains Mono 字体。
- **动态交互**：科学模式展开时使用平滑的 CSS Grid 动画，确保视觉连贯性。

---

© 2025 Web Calculator Project. Built with ❤️ and modern tech.
