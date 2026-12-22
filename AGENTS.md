# AGENTS.md

本仓库的 AI 编程入口。**开始任何编辑前，先完整阅读 [`prompt_contract.md`](prompt_contract.md) 与关联 Issue。**

## 当前任务上下文

- 产品：拾光清单，一个本地优先的轻量待办 Web 应用；
- 目标：用一个小项目验证“需求契约 → 实现 → 测试 → CI → 人工审查”的 AI 原生工作流；
- 技术栈：原生 ESM JavaScript、Vite、Vitest、localStorage，无后端、无网络请求；
- 语言：界面与文档使用中文，提交主题使用英文 Conventional Commits。

## 仓库地图

| 路径 | 职责 |
| --- | --- |
| `src/core/todo.js` | 领域模型、校验、筛选、排序、统计、日期辅助 |
| `src/core/storage.js` | 版本化 localStorage、序列化与容错清洗 |
| `src/main.js` | DOM 渲染、事件、主题、Toast、对话框 |
| `src/styles.css` | 设计系统、响应式、深浅主题、动效 |
| `src/demo.js` | `?demo=1` 的演示数据 |
| `tests/` | Vitest 单元测试 |
| `docs/` | 工作流、契约、工具链、测试与反思 |
| `.github/` | Issue/PR 模板与 CI |

## 编辑前

1. 阅读目标 Issue 和当前实现；
2. 复述范围与非目标，指出任何不明确处；
3. 找到受影响的测试文件；
4. 确认 `package.json` 中已有的依赖，不凭记忆引入 API。

## 编码约束

- `src/core/` 必须保持纯函数/无副作用，不访问 DOM 或全局状态；
- 用不可变方式更新任务对象和数组；
- 日期键使用本地日历日 `YYYY-MM-DD`，不得用 `toISOString()` 截取本地日期；
- 用户文本在进入 `innerHTML` 前必须转义，或直接使用 `textContent`；
- localStorage 只能通过 `storage.js` 访问，读取必须容错；
- UI 改动必须保持键盘可达、ARIA 标签正确、窄屏无横向溢出；
- 不要为了通过测试而削弱或删除断言。

## 必须运行的验证

```bash
npm test
npm run build
```

UI 改动还需要：

```bash
npm run dev
# 浏览器查看 http://127.0.0.1:5173/?demo=1
```

## 提交与 PR

- 不允许直接向 `main` 提交功能改动；
- 分支：`feat/*`、`fix/*`、`chore/*`、`docs/*`、`test/*`；
- 提交示例：`feat: add todo filtering`、`test: cover local date keys`；
- PR 必须写：变更、验收证据、测试命令、风险、AI 贡献比例和人工审查范围；
- 若修改 AI 协作规则，必须同时更新 `prompt_contract.md` 的版本记录，并在 `docs/Reflection.md` 留下原因。

## 当遇到不确定时

先问，再写。禁止虚构库、API、配置项或验证结果。无法验证的内容标记为“未验证”，并说明需要什么证据。
