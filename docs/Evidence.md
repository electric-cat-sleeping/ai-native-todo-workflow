# 交付与验收证据

> 对应 Issue [#5](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues/5)。本文件只做一件事：把“作业要求的每一格”映射到一个可点击的、真实存在的证据。

## 1. 作业交付物清单

| 要求 | 仓库位置 | 证据 |
| --- | --- | --- |
| README：简介、工具链、工作流图、图片 | [README.md](../README.md) | 顶部截图、工具链表、工作流 SVG、PR/CI/测试索引 |
| `.cursorrules` 或 `prompt_contract.md` | [.cursorrules](../.cursorrules)、[prompt_contract.md](../prompt_contract.md)、[AGENTS.md](../AGENTS.md) | v1.1 契约，包含角色边界、质量门与反幻觉约束 |
| 微型应用源码 | [src/](../src/)、[public/](../public/)、[index.html](../index.html) | 待办领域 + 存储 + 响应式 UI |
| 测试用例 | [tests/](../tests/)、[docs/TestPlan.md](TestPlan.md) | 50 条 Vitest 测试、测试矩阵、手工检查表 |
| GitHub Issues | [#1–#5](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues?q=is%3Aissue) | 每条都有 Given-When-Then、数据契约、人工审查点 |
| 规范 Commits | [Commit history](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/commits/main) | 20+ 条 Conventional Commits，含失败的测试提交与修复提交 |
| Feature Branch + PR | [#6–#10](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/pulls?q=is%3Apr) | 每个 PR 都有关联 Issue、AI 贡献比例、审查范围 |
| GitHub Actions | [Actions](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/actions/workflows/ci.yml) | Node 22：`npm ci` → `npm test` → `npm run build` 绿灯 |
| 反思报告（1000 字以上） | [docs/Reflection.md](Reflection.md) | 提效分析、UTC 日期翻车、角色认知、后续改进 |

## 2. GitHub 记录

### 2.1 Issues

| Issue | 主题 | 状态 | 关闭 / 关联 |
| --- | --- | --- | --- |
| [#1](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues/1) | VS Code + Codex 环境与全局 AI 规范 | Closed | PR #6 |
| [#2](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues/2) | 待办核心领域模型与日期契约 | Closed | PR #7 |
| [#3](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues/3) | 响应式待办界面与本地存储 | Closed | PR #8 |
| [#4](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues/4) | Vitest 单元测试与 GitHub Actions 门禁 | Closed | PR #9 |
| [#5](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues/5) | 固化 AI 原生工作流、Prompt 契约与反思报告 | Closed | PR #10 |

> 看板说明：本项目以 GitHub Issues + Labels + Closed 状态作为任务看板；没有额外创建 Projects，避免重复维护两套状态。

### 2.2 Pull Requests 与 AI 贡献

| PR | 分支 | 主题 | AI 贡献（PR 声明） | 关键证据 |
| --- | --- | --- | --- | --- |
| [#6](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/pull/6) | `chore/ai-environment` | VS Code / Codex / AI 契约 | 约 85% | 扩展安装、`.vscode`、三份 AI 规范 |
| [#7](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/pull/7) | `feat/todo-core` | 领域模型、日期契约、存储 | 约 90% | 50 条测试；失败用例与修复链 |
| [#8](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/pull/8) | `feat/todo-ui` | 响应式界面与本地持久化 | 约 88% | 31 项浏览器断言、四视口截图 |
| [#9](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/pull/9) | `ci/quality-gates` | Vitest + GitHub Actions | 约 80% | 两次 Actions 绿灯；TestPlan/TestReport |
| [#10](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/pull/10) | `docs/assignment` | 工作流、需求、证据、反思 | 约 90% | 工作流 SVG/PNG、README、本文件、Reflection |

### 2.3 规范提交示例

```text
8e67f8e chore: scaffold Vite workspace and quality scripts
9dc00cb chore: configure VS Code and AI collaboration contracts
729463e feat: add pure todo domain model
7c65321 feat: add versioned local storage adapter
d772300 test: cover domain rules, local dates, and storage
f48bfa7 fix: derive local date keys from local calendar fields
77e2b68 docs: codify local-date contract after regression
cce6557 feat: add deterministic demo dataset
2a3525e feat: build responsive todo interface with local persistence
11a2c28 ci: add GitHub Actions quality pipeline
1cc57c6 docs: add test plan and verification report
```

关键失败记录：`d772300` 提交保留了 UTC 日期断言失败；`f48bfa7` 修复实现；`77e2b68` 修订契约。详见 [Reflection.md](Reflection.md) 与 [TestReport.md](TestReport.md)。

## 3. CI 运行证据

| 运行 | 触发 | 提交 | 结果 |
| --- | --- | --- | --- |
| [51034802796](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/actions/runs/51034802796) | PR #9 | `11a2c28` | success，约 8 秒 |
| [51035055640](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/actions/runs/51035055640) | PR #9 | `1cc57c6` | success，约 13 秒 |
| 文档 PR #10 运行 | PR #10 | 文档提交 | 见 [Actions](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/actions/workflows/ci.yml) 当前结果 |

工作流每次执行：

```text
actions/checkout@v4
actions/setup-node@v4 (Node 22, npm cache)
npm ci
npm test
npm run build
```

## 4. 本机环境证据

以下为实际命令输出（2026-12-22，Windows 11）：

```text
$ code --version
1.149.0
fd90a6deb021003d28f232fd2199a70348aa3d28
x64

$ code --list-extensions --show-versions | Select-String "openai\.chatgpt|github\.vscode"
openai.chatgpt@26.1215.61830
github.vscode-pull-request-github@0.184.0
github.vscode-github-actions@0.32.3

$ codex --version
codex-cli 0.161.0
```

- Codex CLI 登录状态已通过 `codex login status` 确认；输出可能含密钥前缀，未粘贴到仓库；
- VS Code 推荐扩展清单见 [.vscode/extensions.json](../.vscode/extensions.json)；
- Codex 扩展按指南安装（`openai.chatgpt`），Codex CLI 与 VS Code 使用同一账号认证；
- I Code Easy / CC Switch 路径、凭证边界和排错步骤见 [Toolchain.md](Toolchain.md)。

### 4.1 安全核查

- [x] `.gitignore` 忽略 `.codex/`、`.env*`、本地凭据；
- [x] 全仓库没有 API Key、Token、密码或真实个人数据；
- [x] 没有把老师提供的 pptx/docx 原件放入作业仓库；
- [x] 页面不请求第三方脚本、字体、图片或 API；
- [x] 用户标题在浏览器注入测试中只作为文本显示。

## 5. 测试与视觉证据

| 类型 | 结果 | 位置 |
| --- | --- | --- |
| 单元测试 | 50 / 50 通过 | `npm test`；[TestReport.md](TestReport.md) |
| 构建 | Vite 8 通过 | `npm run build` |
| Actions | 绿灯 | 第 3 节 |
| 浏览器交互 | 31 项通过 | [TestReport.md](TestReport.md) |
| 浅色 / 深色 / 手机 / 平板 | 通过 | [images/](images/) |

关键截图：

| 浅色桌面 | 深色桌面 |
| --- | --- |
| [app-light.png](images/app-light.png) | [app-dark.png](images/app-dark.png) |

| 手机 390px | 编辑对话框 | 删除撤销 |
| --- | --- | --- |
| [app-mobile.png](images/app-mobile.png) | [app-dialog.png](images/app-dialog.png) | [app-toast.png](images/app-toast.png) |

工作流： [workflow.svg](images/workflow.svg) · [workflow.png](images/workflow.png)。

## 6. 复核方式

```bash
git clone https://github.com/electric-cat-sleeping/ai-native-todo-workflow.git
cd ai-native-todo-workflow
npm ci
npm test
npm run build
npm run dev
```

- 功能入口：<http://127.0.0.1:5173/>；
- 演示数据：<http://127.0.0.1:5173/?demo=1>；
- 逐条验收：按 [TestPlan.md](TestPlan.md) 第 7 节手工检查，或查看 [TestReport.md](TestReport.md)；
- 环境复现：按 [Toolchain.md](Toolchain.md) 第 3 节配置 VS Code + Codex。

## 7. 交付结论

- 作业要求的全部交付物已落在同一个公开仓库；
- 应用具备完整的待办创建、完成、编辑、删除撤销、搜索、筛选、排序、统计与持久化能力；
- 至少 5 条 Conventional Commits、5 个特性/文档分支、5 个 PR、5 个 Issue、Actions 绿灯均已形成记录；
- AI 的角色、人类的审核点、失败和修复过程都有具体证据，而不是只停留在口号。
