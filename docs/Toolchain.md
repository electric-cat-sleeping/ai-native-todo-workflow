# 工具链与 AI 编程环境

> 对应 [Issue #1](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues/1)。目标不是堆工具，而是让“需求—实现—验证—协作”每一段都有明确载体、明确责任人和可复查的证据。

## 1. 选型总览

| 层次 | 选择 | 在本项目中的职责 | 判定是否就绪的证据 |
| --- | --- | --- | --- |
| 需求与任务 | GitHub Issues + Labels | 承载背景、范围、Given-When-Then、审查点与关闭关系 | Issue #1–#5；PR 中的 `Closes #N` |
| 编辑与开发 | VS Code | 代码、终端、任务、Git diff、PR 审查的统一入口 | `code --version`；`.vscode/` 配置 |
| 版本控制 | Git + GitHub | 小步提交、特性分支、PR、合并记录 | `git log`、PR #6–#10 |
| AI 编程助手 | Codex（VS Code 扩展 + CLI） | 读契约、提出计划、实现、补测试、解释风险 | 扩展 `openai.chatgpt`；`codex --version` |
| 模型接入（指南路径） | I Code Easy + CC Switch | 获取/管理模型 API 凭证，并在 Codex 配置间切换 | 本机凭证库；不进入版本库 |
| 运行时 | Node.js + npm | 开发服务器、构建、测试 | `.nvmrc`/`package.json` 的 `engines`；`node --version` |
| 测试 | Vitest | 纯函数与存储契约的单元测试 | `npm test` |
| 流水线 | GitHub Actions | push / PR 自动执行测试与构建 | Actions 的绿色运行 |
| 文档与设计 | Markdown + SVG | 工作流图、需求契约、测试与反思 | `README.md`、`docs/` |

**边界说明**：I Code Easy 与 CC Switch 是模型接入/切换层，不是应用运行时依赖。应用本身完全离线，不需要任何 API Key；更换模型供应商不应改动 `src/` 代码。

## 2. 本机基线核验

本项目在以下环境完成开发与验收：

| 组件 | 实测值 | 核验命令 |
| --- | --- | --- |
| 操作系统 | Windows 11 家庭版 中文版（10.0.26300） | `winver` |
| VS Code | 1.149.0 | `code --version` |
| Codex 扩展 | `openai.chatgpt@26.1215.61830` | `code --list-extensions --show-versions` |
| GitHub PR 扩展 | `github.vscode-pull-request-github@0.184.0` | 同上 |
| GitHub Actions 扩展 | `github.vscode-github-actions@0.32.3` | 同上 |
| Codex CLI | 0.161.0 | `codex --version` |
| Node.js | v24.22.0（CI 使用 Node 22） | `node --version` |
| npm | 11.19.1 | `npm --version` |
| Git | 2.53.0.windows.1 | `git --version` |
| GitHub CLI | 2.101.0 | `gh --version` |

Codex CLI 的登录状态已通过 `codex login status` 确认。登录状态输出可能包含密钥前缀，**不要截图或粘贴到 Issue、PR 和文档中**。

## 3. 按指南搭建环境

### 3.1 VS Code

1. 安装 VS Code（Windows 使用 `.exe`，macOS 使用 `.dmg`），安装时保留“添加到 PATH”。
2. 确认命令行可用：

```bash
code --version
code --list-extensions
```

3. 打开本仓库后，VS Code 会提示安装 `.vscode/extensions.json` 中的推荐扩展；也可以直接执行：

```bash
code --install-extension openai.chatgpt
code --install-extension github.vscode-pull-request-github
code --install-extension github.vscode-github-actions
code --install-extension vitest.explorer
code --install-extension editorconfig.editorconfig
```

### 3.2 获取模型 API 凭证（指南中的 I Code Easy 路径）

1. 登录 <https://icodeeasy.ai/dashboard/>，在控制台创建并复制 API Key；
2. 记录平台提供的 API Base URL 与可用模型名；
3. 在控制台确认 Token 用量、响应时间与余额。

> 如果使用其他 OpenAI 兼容供应商，直接使用其 API Key、Base URL 与模型名即可，本仓库不绑定任何供应商。

**凭证边界**：API Key 只保存在本机凭证库、系统环境变量或 CC Switch 配置中。禁止写入 `.env` 后提交，禁止粘贴到 Issue、PR、聊天截图或代码注释。

### 3.3 用 CC Switch 管理 Codex 配置（指南中的切换层）

1. 从 <https://ccswitch.io/zh/download> 安装 CC Switch；
2. 打开 CC Switch，选择 Codex 对应的配置页；
3. 新增供应商配置：填入 API Base URL、API Key 和默认模型并保存；
4. 确认 Codex 当前使用的是目标供应商，再回到 VS Code。

CC Switch 的价值是“预设可切换”，而不是替代 Codex。切换供应商后，用一条最小请求验证网络与额度即可，不要反复修改项目环境变量。

### 3.4 安装并确认 Codex

1. 在 VS Code 扩展面板搜索 `Codex - OpenAI's coding agent`，确认发布者为 OpenAI，扩展 ID 为 `openai.chatgpt`；
2. 安装后重启窗口，左侧活动栏出现 Codex 图标；
3. 在 Codex 面板中登录，或沿用 Codex CLI 已保存的认证；
4. 在终端验证 CLI：

```bash
codex --version
codex login status
```

5. 在 VS Code 中打开 Codex 面板，先让它**只阅读** `prompt_contract.md` 与目标 Issue，并复述范围和验收条件；确认无误后再允许编辑文件。

扩展安装成功不等于模型调用一定成功。若出现 401、余额不足、限流或网络错误，应先在供应商控制台排查，而不要让 AI 反复修改业务代码来“绕过”错误。

### 3.5 仓库侧配置

```bash
git clone https://github.com/electric-cat-sleeping/ai-native-todo-workflow.git
cd ai-native-todo-workflow
npm ci
npm test
npm run dev
```

- 浏览器打开 <http://127.0.0.1:5173/>；
- 带演示数据：<http://127.0.0.1:5173/?demo=1>；
- VS Code 中通过 `Terminal → Run Task` 可执行 `npm: test`、`npm: build`、`npm: dev`；
- 第一次克隆后，网络只用于安装 npm 依赖；应用运行时不发任何网络请求。

### 3.6 GitHub 协作账号

```bash
gh auth status
git config --global user.name
git config --global user.email
```

本仓库要求：

- 所有功能分支通过 PR 合并；
- PR 中写明 AI 贡献比例与人工审查范围；
- 合并前至少通过一次 CI；
- 不在公开仓库中放置任何凭证或真实个人数据。

## 4. 日常闭环

```text
Issue 契约
  → 创建 feat/* 分支
  → 在 VS Code 中打开 Codex（显式指向 prompt_contract.md + Issue）
  → 人类确认计划与文件范围
  → 小步实现 + 测试
  → npm test / npm run build
  → 人工检查 diff 与界面
  → Conventional Commit
  → push + PR（填写 AI 贡献）
  → GitHub Actions
  → 人工审查与合并
  → 更新 Evidence / Reflection
```

工具链的“全链路打通”不是指每个按钮都存在，而是指任何一步都能留下可复查的证据：Issue 上的验收标准、提交上的动机、PR 里的 AI 贡献与审查范围、Actions 里的结果、文档里的复盘。

## 5. 检查清单

- [x] VS Code 已安装，推荐扩展可在仓库中识别；
- [x] Codex 扩展与 CLI 可用，登录状态已确认；
- [x] GitHub Issues、分支、PR、Actions 均已使用（Issues #1–#5、PR #6–#10）；
- [x] Node 版本满足 `package.json` 的 `engines`；
- [x] `.vscode` 提供测试/构建任务；
- [x] 仓库与提交历史中没有密钥；
- [x] 应用运行不需要 API Key，可离线使用。

## 6. 常见问题

| 现象 | 处理 |
| --- | --- |
| `code` 不是内部或外部命令 | 重新安装 VS Code 并勾选 “Add to PATH”，或使用安装目录下的 `bin/code.cmd` |
| 扩展安装后 Codex 面板空白 | 重启 VS Code 窗口；检查扩展版本与登录状态 |
| 模型请求 401 / 余额不足 / 429 | 在 I Code Easy 或其他供应商控制台检查 Key、余额与限流；不要改业务代码 |
| `npm ci` 报 Node 版本错误 | 使用 Node ≥ 22.12，必要时用 nvm 切换 |
| `gh` 未登录 | `gh auth login`，选择 HTTPS 与浏览器登录 |
| Actions 不触发 | 确认仓库为 public/private 可用 Actions，并检查 `.github/workflows/ci.yml` |
| 本地有数据想重置 | 清除浏览器中站点 `127.0.0.1:5173` 的 localStorage，或使用无痕窗口 |
