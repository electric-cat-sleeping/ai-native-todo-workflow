import { addDaysToDateKey, createTodo, toLocalDateKey, toggleTodo } from './core/todo.js';

const DEMO_ITEMS = [
  {
    id: 'demo-notes',
    title: '整理本周课程笔记并归档',
    notes: '把 AI 原生工作流的截图与版本记录补进报告。',
    priority: 'high',
    dueOffset: 0,
  },
  {
    id: 'demo-report',
    title: '给实验报告补完结论与参考链接',
    notes: '核对引用格式，避免“看起来完成”。',
    priority: 'medium',
    dueOffset: 0,
  },
  {
    id: 'demo-room',
    title: '预约图书馆研讨间（周五小组讨论）',
    notes: '',
    priority: 'medium',
    dueOffset: 1,
  },
  {
    id: 'demo-workflow',
    title: '复盘 AI 工作流并更新 prompt_contract.md',
    notes: '记录一次失败测试和它的修复过程。',
    priority: 'high',
    dueOffset: 2,
  },
  {
    id: 'demo-book',
    title: '阅读《重构》第三章',
    notes: '摘录 3 条可立刻实践的做法。',
    priority: 'low',
    dueOffset: -1,
  },
  {
    id: 'demo-walk',
    title: '晨间散步 20 分钟',
    notes: '不带手机，看看路边的树。',
    priority: 'low',
    dueOffset: 0,
    completed: true,
  },
  {
    id: 'demo-mentor',
    title: '给导师发本周进展',
    notes: '附上报告链接和下周计划。',
    priority: 'medium',
    dueOffset: 0,
    completed: true,
  },
  {
    id: 'demo-desk',
    title: '整理桌面与收件箱',
    notes: '',
    priority: 'low',
    dueOffset: -1,
    completed: true,
  },
];

/**
 * Deterministic demo tasks for screenshots and manual QA.
 * Only seeded by main.js when ?demo=1 and local storage has no tasks.
 */
export function createDemoTodos(now = new Date()) {
  const today = toLocalDateKey(now);
  return DEMO_ITEMS.map((item) => {
    const todo = createTodo(
      {
        title: item.title,
        notes: item.notes,
        priority: item.priority,
        dueDate: addDaysToDateKey(today, item.dueOffset),
      },
      { id: item.id, now },
    );
    return item.completed ? toggleTodo(todo, now) : todo;
  });
}
