# 拾光清单 · AI 原生软件工程工作流实践

> 课程大作业：AI 原生时代的软件开发工作流构建与实践  
> 小项目选择：**待办事项清单**（本地优先的待办 Web 应用）  
> 仓库：[electric-cat-sleeping/ai-native-todo-workflow](https://github.com/electric-cat-sleeping/ai-native-todo-workflow)

[![CI](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/actions/workflows/ci.yml)
![Tests](https://img.shields.io/badge/unit%20tests-50%20passed-436554)
![AI workflow](https://img.shields.io/badge/workflow-prompt%20as%20contract-9E5B41)

“拾光清单”是一个打开就能用的待办小工具：把散落的小事写下来，标出优先级与截止日，用搜索、筛选和进度回看今天。它不登录、不联网、不推送——数据只在本机浏览器里。

它同时是一个可验证的工程样本：从需求契约、原型、实现、分支与 PR，到测试、Actions 和复盘，每一步都留下可复查的证据。

![拾光清单界面](docs/images/app-light.png)

## 作业交付物导航

| 交付物 | 位置 | 说明 |
| --- | --- | --- |
| README | [README.md](README.md) | 项目简介、工具链、工作流图、运行方式与记录索引 |
| AI 协作规范 | [.cursorrules](.cursorrules) · [prompt_contract.md](prompt_contract.md) · [AGENTS.md](AGENTS.md) | 全局 AI 契约；v1.1 经过一次真实回归修订 |
| 微型项目源码 | [src/](src/) · [public/](public/) | 原生 ESM + Vite；核心领域、存储、界面 |
| 单元测试 | [tests/](tests/) | Vitest；领域、日期、存储共 50 条 |
| GitHub 记录 | [#1–#5 Issues](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues?q=is%3Aissue) · [#6–#10 PRs](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/pulls?q=is%3Apr) | 结构化 Issue、特性分支、PR、Actions |
| 工作流与需求 | [docs/Workflow.md](docs/Workflow.md) · [docs/Requirements.md](docs/Requirements.md) · [docs/images/workflow.svg](docs/images/workflow.svg) | AI 角色、人类审核点、Given-When-Then、数据契约 |
| 工具链配置 | [docs/Toolchain.md](docs/Toolchain.md) · [.vscode/](.vscode/) | VS Code + Codex + I Code Easy / CC Switch 路径 |
| 测试报告 | [docs/TestPlan.md](docs/TestPlan.md) · [docs/TestReport.md](docs/TestReport.md) | 测试策略、50 条单测、31 项浏览器断言、CI 证据 |
| 反思报告 | [docs/Reflection.md](docs/Reflection.md) | 提效分析、时区翻车记录、角色认知 |

> 任务管理采用 **GitHub Issues + Labels + 关闭状态** 作为看板，不使用功能重叠的 GitHub Projects，避免“看板与 Issue 双写”。每次 PR 都关联 Issue 并披露 AI 贡献比例。

## 项目是什么

- **产品**：一个“慢一点、把今天安放好”的待办 Web 应用；
- **目标用户**：需要管理作业、阅读与个人事务的学生/个人用户；
- **关键取舍**：没有后端、没有账号、没有网络请求；用 localStorage 换取隐私与零运维；
- **工程重点**：不是堆业务功能，而是把质量门禁、契约与 AI 协作过程做完整。

它解决的问题很具体：记下太快会乱、管理太重会拖、看不见进度会散。拾光清单用单页、轻量、低干扰的界面降低记录成本，用优先级、截止日、搜索和进度环帮助回看。

## 功能

- 快速添加：标题、优先级、截止日；支持 Enter 添加与 `today` / `tomorrow` 快捷日期；
- 完成切换：圆形复选框、完成时间、活动/已完成视觉区分；
- 编辑：标题、备注、优先级、截止日；原生 `<dialog>`，支持 `Esc`；
- 删除与撤销：Toast 提示、8–9 秒内可撤销、恢复原位置；
- 搜索与筛选：按标题/备注搜索；全部、今天、待完成、已完成四种视图；
- 排序：智能、截止日期、优先级、最近创建；
- 统计：完成率环、未完成、今日待办、逾期数量；空状态与动态文案；
- 深浅主题：跟随系统或手动切换，偏好持久化；
- 本地持久化：版本化 Schema、legacy 数组兼容、损坏数据清洗；
- 键盘与无障碍：`N` 新建、`/` 搜索、跳转链接、ARIA 语义、减少动效；
- 响应式：1440 / 1024 / 820 / 390 四档验收，无横向溢出；
- 演示模式：`?demo=1` 在空数据时注入 8 条可复现任务。

## 快速开始

环境：Node.js ≥ 22.12、npm；本地验证使用 Node 24，CI 使用 Node 22。

```bash
git clone https://github.com/electric-cat-sleeping/ai-native-todo-workflow.git
cd ai-native-todo-workflow
npm ci
npm run dev
```

打开 <http://127.0.0.1:5173/>；带演示数据打开 <http://127.0.0.1:5173/?demo=1>。

```bash
npm test        # Vitest：50 条单元测试
npm run build   # Vite 生产构建
npm run check   # test + build
```

应用运行时不请求任何网络资源；所有任务与主题保存在浏览器 `localStorage` 中。清除站点数据会清空任务。

## 工作流：Prompt as Contract

完整图与说明：[docs/Workflow.md](docs/Workflow.md)；可点击查看 [SVG](docs/images/workflow.svg) / [PNG](docs/images/workflow.png)。

<a href="docs/images/workflow.svg">
  <img src="docs/images/workflow.svg" alt="AI 原生软件工程工作流：需求契约、原型、实现、版本协作、测试与质量门" width="820" />
</a>

工作流不是“需求 → 让 AI 写 → 提交”，而是**契约驱动的闭环**：

| 阶段 | AI 的角色 | 人类审核 / 决策点 |
| --- | --- | --- |
| 需求分析与契约化 | 追问边界、补反例、起草 Given-When-Then 与 Schema | 确认问题与非目标，**G1 签字接受验收标准** |
| 原型与设计 | 快速生成可点击原型、比较方案、输出设计 tokens | 选择方向、判断值得投入，**G2 确认进入实现** |
| 实现 | 先复述计划，再写代码与测试，解释 diff 与风险 | 确认文件范围、逐段 review，**G3 本地 diff 可审** |
| 版本控制与协作 | 建议小步提交、生成 PR 摘要与 AI 贡献声明 | 创建特性分支、审 PR，**G4 人工批准合并** |
| 测试与质量保障 | 补边界/失败用例、分析 CI 红灯、给出最小修复 | 判断测试有效性、验收风险，**G5 CI 绿灯 + 人工验收** |

闭环规则：**CI 红灯或审查不通过 → 补一个失败测试 → 回到实现；需求缺失 → 修改 Given-When-Then；复盘 → 更新 `prompt_contract.md` 与 Issue 模板。**

## 需求契约（Given-When-Then）

完整契约见 [docs/Requirements.md](docs/Requirements.md)，仓库按功能拆分了 5 个结构化 Issue。

### 示例 1：添加任务

- **Given** 标题含首尾空格与连续空白
- **When** 按 Enter 或点击“添加”
- **Then** 创建任务：标题规范化、优先级默认中、未完成、无截止日期；任务即时可见并持久化

### 示例 2：非法输入

- **Given** 标题为空、超长、优先级非法或日期为 `2026-02-30`
- **When** 创建或更新任务
- **Then** 抛出校验错误、不产生半成品；界面显示错误并保持焦点

### 示例 3：本地日历日

- **Given** 浏览器处于 UTC+8 的 `2026-01-01 00:30`
- **When** 生成“今天”的日期键
- **Then** 必须是 `2026-01-01`，不得用 UTC 截断得到 `2025-12-31`

### 数据契约

```text
Todo {
  id: string                 // 唯一，创建后不可变
  title: string              // 1–120 字符，空白折叠
  notes: string              // 0–600 字符，保留换行
  priority: 'low' | 'medium' | 'high'
  dueDate: string | null     // 本地日历日 YYYY-MM-DD
  completed: boolean
  createdAt: string          // ISO 8601
  updatedAt: string          // ISO 8601
  completedAt: string | null // 完成时写入，恢复时清空
}
```

所有验证、筛选、排序、统计、日期逻辑都是 `src/core/todo.js` 的纯函数；UI 不复制业务规则。

## 工具链与环境

| 层次 | 工具 | 在本项目中的角色 |
| --- | --- | --- |
| 需求与任务 | GitHub Issues + Labels | 契约、验收标准、审查点、关闭记录 |
| 编辑器与本地环境 | **VS Code 1.149.0** | 代码、终端、任务、Git diff、PR 审查 |
| AI 编程助手 | **Codex**：VS Code 扩展 `openai.chatgpt` + Codex CLI 0.161.0 | 读契约、提计划、实现、补测试、解释风险 |
| 模型接入（指南路径） | I Code Easy（API Key/Base URL） + CC Switch（配置切换） | 获取与切换 OpenAI 兼容模型供应商 |
| 版本控制与协作 | Git 2.53.0 + GitHub | 特性分支、Conventional Commits、PR、Actions |
| 运行时 | Node.js 22+、npm | Vite 开发服务器、构建、测试 |
| 测试 | Vitest 5.1.2 | 50 条纯逻辑与存储契约测试 |
| 持续集成 | GitHub Actions | Node 22 上 `npm ci` → `npm test` → `npm run build` |

按课程指南的完整配置步骤、本机核验值、凭证边界与排查表见 [docs/Toolchain.md](docs/Toolchain.md)。仓库推荐扩展在 [.vscode/extensions.json](.vscode/extensions.json)，测试/构建任务在 [.vscode/tasks.json](.vscode/tasks.json)。

> 应用本身不需要 API Key，也不依赖任何模型供应商；更换 I Code Easy / CC Switch / 其他 OpenAI 兼容 provider 不改变 `src/` 代码。API Key 只保存在本机凭证库，不进入仓库。

## AI 协作规范

- [prompt_contract.md](prompt_contract.md)：完整的“Prompt as Contract”，定义优先级、人类/AI 边界、实现约束、质量门、Git 规则、安全与反幻觉要求；
- [AGENTS.md](AGENTS.md)：给 Codex 等编码代理的仓库入口与地图；
- [.cursorrules](.cursorrules)：Cursor 兼容的精简规则；
- `.github/ISSUE_TEMPLATE/`：强制在 Issue 中写 Given-When-Then、Schema 与审查点；
- `.github/PULL_REQUEST_TEMPLATE.md`：强制 PR 写验收证据、风险与 AI 贡献比例。

契约不是装饰：`prompt_contract.md` 的 **v1.1** 就是因为一次真实的日期回归而升级——AI 初版用 `toISOString().slice(0, 10)` 推导“今天”，在 UTC+8 凌晨出现偏移；失败测试、修复提交与契约修订都保留在历史里。详见 [Reflection.md](docs/Reflection.md)。

## GitHub 实践记录

### Issues（需求与验收）

| Issue | 主题 | 结果 |
| --- | --- | --- |
| [#1](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues/1) | VS Code + Codex 环境与全局 AI 规范 | 由 PR #6 完成，Issue 已关闭 |
| [#2](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues/2) | 待办核心领域模型与日期契约 | 由 PR #7 完成；含失败测试与契约修订 |
| [#3](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues/3) | 响应式待办界面与本地存储 | 由 PR #8 完成 |
| [#4](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues/4) | Vitest 测试与 GitHub Actions 门禁 | 由 PR #9 完成，两次 CI 绿灯 |
| [#5](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues/5) | 工作流、契约、证据与反思 | 由文档 PR #10 完成 |

每条 Issue 都有背景、In/Out scope、数据/接口契约、Given-When-Then 验收、人工审查点与开工前检查。

### Pull Requests（分支与合并）

| PR | 分支 | 关联合并 | AI 贡献声明 |
| --- | --- | --- | --- |
| [#6](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/pull/6) | `chore/ai-environment` | 配置 VS Code、Codex 与 AI 契约 | 约 85% |
| [#7](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/pull/7) | `feat/todo-core` | 领域模型、日期修复与 50 条测试 | 约 90% |
| [#8](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/pull/8) | `feat/todo-ui` | 响应式界面、演示数据与浏览器验收 | 约 88% |
| [#9](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/pull/9) | `ci/quality-gates` | Actions、TestPlan、TestReport | 约 80% |
| [#10](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/pull/10) | `docs/assignment` | 工作流图、需求、证据、反思与 README | 约 90% |

每个 PR 描述都包含变更、验收证据、测试命令、风险、AI 贡献比例与人工审查范围。分支命名遵循 `feat/*`、`fix/*`、`chore/*`、`ci/*`、`docs/*`。

### 提交历史

至少 5 条以上符合 Conventional Commits 的小步提交，关键示例：

```text
chore: scaffold Vite workspace and quality scripts
chore: configure VS Code and AI collaboration contracts
feat: add pure todo domain model
feat: add versioned local storage adapter
test: cover domain rules, local dates, and storage
fix: derive local date keys from local calendar fields
docs: codify local-date contract after regression
feat: add deterministic demo dataset
feat: build responsive todo interface with local persistence
ci: add GitHub Actions quality pipeline
docs: add test plan and verification report
docs: add AI-native workflow diagram and reflection
```

完整记录：[Commit history](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/commits/main)。其中 test 提交 `d772300` 保留了真实失败用例，随后由 `f48bfa7` 修复。

### CI 绿灯

- 工作流：[CI](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/actions/workflows/ci.yml)
- PR #9 运行：[51034802796](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/actions/runs/51034802796)（`11a2c28`，success）
- PR #9 更新后：[51035055640](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/actions/runs/51035055640)（`1cc57c6`，success）
- 文档 PR #10 运行：[51036343574](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/actions/runs/51036343574)（`7374b7d`，success）

Node 22 上依次执行 `npm ci`、`npm test`、`npm run build`。

## 测试与质量

```text
Test Files  2 passed (2)
Tests       50 passed (50)
```

- 39 条领域/日期测试 + 11 条存储契约测试；
- 浏览器冒烟 31 项：添加、搜索、筛选、完成、编辑、删除撤销、主题、键盘、XSS 注入；
- 视觉验收：1440 / 1024 / 820 / 390，浅色/深色、空状态、对话框、Toast；
- 构建：Vite 8 生产构建通过。

| 浅色桌面 | 深色桌面 |
| --- | --- |
| ![浅色桌面](docs/images/app-light.png) | ![深色桌面](docs/images/app-dark.png) |

| 手机 390px | 编辑对话框 |
| --- | --- |
| ![手机界面](docs/images/app-mobile.png) | ![编辑对话框](docs/images/app-dialog.png) |

更多证据：[docs/TestReport.md](docs/TestReport.md) · [docs/Evidence.md](docs/Evidence.md)。

## 项目结构

```text
.
├─ .github/
│  ├─ ISSUE_TEMPLATE/            # 强制 Given-When-Then 与契约字段
│  ├─ PULL_REQUEST_TEMPLATE.md   # 验收、风险与 AI 贡献声明
│  └─ workflows/ci.yml           # npm ci + test + build
├─ .vscode/                      # 推荐扩展、设置、测试/构建任务
├─ docs/
│  ├─ Requirements.md            # 数据契约与 FR-01–FR-09
│  ├─ Workflow.md                # 工作流阶段、门禁与失败回退
│  ├─ Toolchain.md               # VS Code + Codex + 指南环境
│  ├─ TestPlan.md / TestReport.md
│  ├─ Reflection.md              # 反思报告
│  └─ images/                    # 工作流图、产品截图
├─ scripts/make_workflow.py      # 可复现的 SVG 图生成脚本
├─ src/
│  ├─ core/todo.js               # 纯领域逻辑
│  ├─ core/storage.js            # 版本化 localStorage
│  ├─ demo.js                    # ?demo=1 演示任务
│  ├─ main.js                    # DOM 交互与渲染
│  └─ styles.css                 # 设计系统与响应式
├─ tests/                        # Vitest
├─ prompt_contract.md            # Prompt as Contract
├─ AGENTS.md / .cursorrules
└─ README.md
```

## 已知限制与下一步

- 只支持本地浏览器存储，没有多端同步；卸载浏览器数据会丢失任务；
- 只对 Chromium/Edge 做了自动化视觉与交互验收；未在真实 iOS/Android 上做设备矩阵测试；
- 没有将浏览器冒烟纳入 CI；下一步可用 Playwright 做跨浏览器 E2E；
- 没有自动化 axe 可访问性扫描；已有键盘、ARIA 和对比度人工检查；
- 没有部署演示站点；如需要，可在后续 PR 增加 GitHub Pages/静态部署流水线。

## 反思

本次实践最明显的体感是：**AI 节省了实现与测试草稿的时间，却把更多时间放到了契约、审查和取舍上**。AI 可以在很短时间内写出结构整洁的代码，但“是否真的符合业务语义”仍需要人类用失败测试、边界和验收标准去追问。

完整反思见 [docs/Reflection.md](docs/Reflection.md)，包含提效阶段判断、一次 UTC 日期偏差的完整翻车与修复记录，以及对“AI 时代软件工程师核心竞争力”的回答。

## License

MIT © 2026 electric-cat-sleeping

本项目用于软件工程课程作业与教学演示。第三方工具（VS Code、Codex、I Code Easy、CC Switch、GitHub 等）归各自权利人所有。
