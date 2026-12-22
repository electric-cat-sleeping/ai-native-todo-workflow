# 测试报告

- 对应 Issue：[#4](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/issues/4)
- 执行日期：2026-12-22
- 被测版本：`main` 上的待办应用（CI 参照提交 `11a2c28`）
- 测试计划：[TestPlan.md](TestPlan.md)

## 1. 结论摘要

| 项目 | 结果 | 证据 |
| --- | --- | --- |
| 单元测试 | **50 / 50 通过** | `npm test`；测试文件 2 个 |
| 生产构建 | **通过** | `npm run build`；生成 `dist/` |
| GitHub Actions | **通过** | [run 51034802796](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/actions/runs/51034802796)，8 秒 |
| 浏览器交互冒烟 | **31 项通过** | 2026-12-22 本地 Edge headless + CDP |
| 视觉验收 | **通过** | 1440 / 1024 / 820 / 390 四档，浅色与深色 |
| 阻塞缺陷 | 无 | — |

**结论：达到本轮迭代的退出准则，可进入文档与最终交付阶段。**

## 2. 环境

| 组件 | 本地验收 | CI |
| --- | --- | --- |
| 系统 | Windows 11 家庭版 中文版 | `ubuntu-latest` |
| Node.js | v24.22.0 | 22.x |
| npm | 11.19.1 | 随 Node 提供 |
| Vite | 8.4.5 | 8.4.5 |
| Vitest | 5.1.2 | 5.1.2 |
| 浏览器 | Microsoft Edge headless（Chromium） | 不运行浏览器 |
| 测试时区 | `Asia/Shanghai` | `Asia/Shanghai`（`tests/setup.js`） |

## 3. 单元测试结果

```text
Test Files  2 passed (2)
Tests       50 passed (50)
```

| 测试文件 | 数量 | 关注点 |
| --- | ---: | --- |
| `tests/todo.test.js` | 39 | 领域模型、校验、筛选、排序、统计、日期与标签 |
| `tests/storage.test.js` | 11 | 序列化、schema、容错清洗、异常写入、主题 |
| **合计** | **50** | — |

### 3.1 关键断言

- 标题空白折叠、默认优先级、UTC 不参与本地日期推导；
- 无效日期 `2026-02-30` 被拒绝，闰日 `2024-02-29` 被接受；
- 更新与筛选不修改传入对象；
- 已完成任务始终排在未完成任务之后；
- 逾期统计不包含已完成任务；
- 非法 JSON、重复 ID、非法字段不会让应用崩溃；
- localStorage 抛出异常时返回空列表或 `false`，不向 UI 抛错。

### 3.2 测试有效性复核

测试不是为了“让数字变绿”：

- 时区测试在修复前真实失败（见下节）；
- `sortTodos` / `filterTodos` 有输入不可变断言；
- `sanitizeTodos` 覆盖重复 ID 与混合坏数据；
- Write failure 使用会抛异常的 storage 替身验证降级。

## 4. GitHub Actions

- 工作流：[`.github/workflows/ci.yml`](../.github/workflows/ci.yml)
- 事件：`pull_request`（PR #9）
- 提交：`11a2c28acdc22a6835c8cfd8c4f3d8ae336baee7`
- 运行：[CI run 51034802796](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/actions/runs/51034802796)
- 结果：`success`；耗时约 8 秒
- 步骤：Checkout → Setup Node 22 → `npm ci` → `npm test` → `npm run build` → 全部成功
- 文档 PR #10 运行：[51036343574](https://github.com/electric-cat-sleeping/ai-native-todo-workflow/actions/runs/51036343574)（`7374b7d`），同样 `success`

本地构建输出（同一实现）：

```text
dist/index.html                 12.79 kB │ gzip: 3.67 kB
dist/assets/index-*.css         27.87 kB │ gzip: 6.77 kB
dist/assets/index-*.js          23.73 kB │ gzip: 8.81 kB
✓ built in 137ms
```

## 5. 失败记录与修复

### 5.1 本地日期被 UTC 截断

- 失败提交：`test: cover domain rules, local dates, and storage`（`d772300`）
- 失败用例：

```text
FAIL tests/todo.test.js > date helpers > uses local calendar dates instead of UTC slicing
Expected: "2026-01-01"
Received: "2025-12-31"
```

- 根因：`toLocalDateKey()` 使用 `toISOString().slice(0, 10)`；在 UTC+8 的凌晨，本地日期已经进入新的一天，但 UTC 仍在前一天。
- 修复：改为读取本地 `getFullYear / getMonth / getDate` 并补零（`f48bfa7`）；
- 契约改进：`prompt_contract.md` 升到 v1.1，明确“本地日历日、禁止 UTC 截断”（`77e2b68`）；
- 回归：修复后 50 / 50 通过，CI 在 UTC 运行环境同样通过。

### 5.2 浏览器测试脚本自身的错误

在本地浏览器冒烟中，测试脚本一度断言“搜索快捷键 `/` 在标题输入框聚焦时会聚焦搜索”。实际上输入框获得焦点时，`/` 应当作为文本输入，这是有意设计。修正测试操作（先撤销输入焦点）后，全部通过。

这不是产品缺陷，但记录了“测试本身也需要被审查”，避免为了绿灯而改变正确的产品行为。

## 6. 浏览器交互冒烟（31 项）

执行方式：Edge headless + Chrome DevTools Protocol，针对 `http://127.0.0.1:5173/?demo=1` 运行；执行前使用临时浏览器 profile。

| 组别 | 断言 | 结果 |
| --- | --- | --- |
| 初始状态 | 8 条演示任务、5 条待完成、默认全部视图 | 通过 |
| 添加 | 任务进入列表、计数 +1、写入 localStorage、返回全部视图 | 通过 |
| 安全 | 标题中的 `<img onerror=...>` 被转义、未创建 DOM 元素 | 通过 |
| 搜索 | 命中标题、清除按钮出现、清除后恢复 | 通过 |
| 筛选 | 待完成视图只显示活动任务、`aria-pressed` 更新 | 通过 |
| 完成 | 任务从活动视图移除、统计更新、状态持久化 | 通过 |
| 编辑 | 对话框打开、保存关闭、标题/备注/存储一致 | 通过 |
| 删除 | 任务移除、Toast 显示、提示包含标题 | 通过 |
| 撤销 | 任务按原样恢复 | 通过 |
| 主题 | 切换到深色并写入存储 | 通过 |
| 键盘 | `N` 聚焦新任务、`/` 在非输入状态聚焦搜索 | 通过 |

补充验证：在浅色 / 深色切换后刷新页面，主题偏好仍保持；写入 `localStorage` 的 `shiguang.theme` 为 `light` 或 `dark`。

## 7. 视觉与响应式验收

| 场景 | 证据 | 结论 |
| --- | --- | --- |
| 桌面浅色 1440×1000 | [app-light.png](images/app-light.png) | 标题/搜索/列表层级清晰，无溢出 |
| 桌面深色 1440×1000 | [app-dark.png](images/app-dark.png) | 对比度与卡片区分正常 |
| 平板 1024×900 | 视觉检查（顶部摘要条 + 单栏） | 无横向滚动，标题不挤压 |
| 平板 820×1000 | [app-tablet.png](images/app-tablet.png) | 进度与统计不重叠 |
| 手机 390×844 | [app-mobile.png](images/app-mobile.png) | 操作按钮可见，筛选可横滑 |
| 首次使用空状态 | [app-empty.png](images/app-empty.png) | 文案与操作一致 |
| 编辑对话框 | [app-dialog.png](images/app-dialog.png) | 字段、错误区和按钮完整 |
| 删除 Toast | [app-toast.png](images/app-toast.png) | 撤销入口可见且不遮挡主要操作 |

补充检查：

- 浅色正文对比度经 WCAG 公式核对；辅助文字与高优先级标签使用加深色，避免小字号低对比；
- 深色主题对侧栏、正文、按钮、标签分别核对；
- `prefers-color-scheme` 跟随系统，显式切换后保存偏好；
- 390px 下通过过滤条横向滚动保留全部筛选项，任务操作按钮始终可见；
- 页面无外部字体、图片、API 请求，离线可用。

## 8. 无障碍与键盘

- 跳过链接 `跳到任务列表` 可获得焦点；
- 过滤按钮使用 `aria-pressed`，复选框使用 `role="checkbox"` 与 `aria-checked`；
- 删除/编辑/主题/关闭按钮均有可读 `aria-label`；
- 编辑对话框使用原生 `<dialog>`，支持 `Esc` 关闭，关闭后焦点返回触发任务；
- Toast 使用 `aria-live="polite"`，操作后由 `#announcer` 播报结果；
- 焦点可见样式使用统一 `:focus-visible`；
- 支持 `prefers-reduced-motion`。

未自动化的部分：未集成 axe-core；未在真实 iOS Safari / Android Chrome 上做设备测试；这些作为已知限制列入报告。

## 9. 未测试 / 已知限制

1. 浏览器仅覆盖 Chromium/Edge，不对 Firefox / Safari 作兼容承诺；
2. localStorage 按浏览器与设备隔离，卸载浏览器数据会清空任务；
3. 只使用本地日期，不处理跨时区旅行导致的任务日期变化；
4. 没有后端同步、账号与多端协作；
5. 没有自动化性能压测；当前小数据量下首屏与操作延迟未发现异常；
6. 工作流图中的部分人工审查由课程提交者完成，AI 无法验证人类是否已逐项审查。
