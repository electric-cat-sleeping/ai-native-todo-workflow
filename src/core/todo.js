/**
 * Pure domain layer for 拾光清单.
 *
 * Every export is deterministic when its inputs (including `now`) are provided.
 * This module must never touch the DOM, timers, or storage.
 */

export const TITLE_MAX_LENGTH = 120;
export const NOTES_MAX_LENGTH = 600;

export const PRIORITIES = Object.freeze({
  low: Object.freeze({ label: '低', rank: 3 }),
  medium: Object.freeze({ label: '中', rank: 2 }),
  high: Object.freeze({ label: '高', rank: 1 }),
});

export const PRIORITY_OPTIONS = Object.freeze([
  Object.freeze({ value: 'high', label: '高优先' }),
  Object.freeze({ value: 'medium', label: '中优先' }),
  Object.freeze({ value: 'low', label: '低优先' }),
]);

export const FILTER_OPTIONS = Object.freeze([
  Object.freeze({ value: 'all', label: '全部' }),
  Object.freeze({ value: 'today', label: '今天' }),
  Object.freeze({ value: 'active', label: '待完成' }),
  Object.freeze({ value: 'completed', label: '已完成' }),
]);

export const SORT_OPTIONS = Object.freeze([
  Object.freeze({ value: 'smart', label: '智能排序' }),
  Object.freeze({ value: 'dueDate', label: '按截止日期' }),
  Object.freeze({ value: 'priority', label: '按优先级' }),
  Object.freeze({ value: 'createdAt', label: '最近创建' }),
]);

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_IN_MS = 24 * 60 * 60 * 1000;

export class TodoValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'TodoValidationError';
  }
}

function assertObject(value, message) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TodoValidationError(message);
  }
}

function toIsoTimestamp(value = Date.now(), fieldName = '时间') {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new TodoValidationError(`${fieldName}不是合法的时间。`);
  }
  return date.toISOString();
}

function normalizeTitle(value) {
  if (value == null) return '';
  if (typeof value !== 'string') {
    throw new TodoValidationError('任务标题必须是文本。');
  }
  return value.replace(/\s+/g, ' ').trim();
}

function normalizeNotes(value) {
  if (value == null) return '';
  if (typeof value !== 'string') {
    throw new TodoValidationError('任务备注必须是文本。');
  }
  return value.replace(/\r\n?/g, '\n').trim();
}

function normalizePriority(value) {
  const priority = value == null || value === '' ? 'medium' : value;
  if (typeof priority !== 'string' || !Object.hasOwn(PRIORITIES, priority)) {
    throw new TodoValidationError('优先级只能是 low、medium 或 high。');
  }
  return priority;
}

export function isValidDateKey(value) {
  if (typeof value !== 'string') return false;
  const match = DATE_KEY_PATTERN.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1000 || month < 1 || month > 12 || day < 1) return false;

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= daysInMonth[month - 1];
}

function normalizeDueDate(value) {
  if (value == null || value === '') return null;
  if (!isValidDateKey(value)) {
    throw new TodoValidationError('截止日期必须是真实存在的 YYYY-MM-DD 日期。');
  }
  return value;
}

function generateId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `todo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function localDateKey(date) {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dateKeyFromUtcDate(date) {
  const year = String(date.getUTCFullYear()).padStart(4, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Return a local calendar day key. */
export function toLocalDateKey(date = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TodoValidationError('无法从不合法的日期生成日期键。');
  }
  return localDateKey(date);
}

/** Parse a validated YYYY-MM-DD key as a UTC midnight, used only for arithmetic. */
export function parseDateKey(dateKey) {
  if (!isValidDateKey(dateKey)) {
    throw new TodoValidationError(`日期键不合法：${dateKey}`);
  }
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(Date.UTC(2000, month - 1, day));
  date.setUTCFullYear(year);
  return date;
}

export function addDaysToDateKey(dateKey, amount) {
  if (!Number.isInteger(amount)) {
    throw new TodoValidationError('日期偏移量必须是整数。');
  }
  const date = parseDateKey(dateKey);
  date.setUTCDate(date.getUTCDate() + amount);
  return dateKeyFromUtcDate(date);
}

export function diffDateKeys(leftKey, rightKey) {
  return Math.round((parseDateKey(leftKey).getTime() - parseDateKey(rightKey).getTime()) / DAY_IN_MS);
}

export function getDueTone(dueDate, today = toLocalDateKey()) {
  if (!isValidDateKey(dueDate) || !isValidDateKey(today)) return 'none';
  if (dueDate < today) return 'overdue';
  if (dueDate === today) return 'today';
  return 'upcoming';
}

export function formatDueLabel(dueDate, today = toLocalDateKey()) {
  if (!isValidDateKey(dueDate) || !isValidDateKey(today)) return '';
  const difference = diffDateKeys(dueDate, today);

  if (difference < 0) return `已逾期 ${Math.abs(difference)} 天`;
  if (difference === 0) return '今天';
  if (difference === 1) return '明天';

  const date = parseDateKey(dueDate);
  const todayDate = parseDateKey(today);
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  if (date.getUTCFullYear() === todayDate.getUTCFullYear()) {
    return `${month}月${day}日`;
  }
  return `${date.getUTCFullYear()}年${month}月${day}日`;
}

/**
 * Create a normalized todo. Options allow tests to inject deterministic ids/time.
 */
export function createTodo(input, options = {}) {
  assertObject(input, '创建任务时必须提供任务输入对象。');

  const title = normalizeTitle(input.title);
  if (!title) {
    throw new TodoValidationError('任务标题不能为空。');
  }
  if (title.length > TITLE_MAX_LENGTH) {
    throw new TodoValidationError(`任务标题不能超过 ${TITLE_MAX_LENGTH} 个字符。`);
  }

  const notes = normalizeNotes(input.notes);
  if (notes.length > NOTES_MAX_LENGTH) {
    throw new TodoValidationError(`任务备注不能超过 ${NOTES_MAX_LENGTH} 个字符。`);
  }

  const createdAt = toIsoTimestamp(options.now ?? Date.now(), '创建时间');
  const id =
    typeof options.id === 'string' && options.id.trim() ? options.id.trim() : generateId();

  return {
    id,
    title,
    notes,
    priority: normalizePriority(input.priority),
    dueDate: normalizeDueDate(input.dueDate),
    completed: false,
    createdAt,
    updatedAt: createdAt,
    completedAt: null,
  };
}

/**
 * Return a new todo with editable fields updated. `id` and `createdAt` are immutable.
 */
export function updateTodo(todo, patch, now = Date.now()) {
  assertObject(todo, '要更新的任务不合法。');
  assertObject(patch, '更新内容不合法。');

  const next = { ...todo };

  if (Object.hasOwn(patch, 'title')) {
    const title = normalizeTitle(patch.title);
    if (!title) throw new TodoValidationError('任务标题不能为空。');
    if (title.length > TITLE_MAX_LENGTH) {
      throw new TodoValidationError(`任务标题不能超过 ${TITLE_MAX_LENGTH} 个字符。`);
    }
    next.title = title;
  }

  if (Object.hasOwn(patch, 'notes')) {
    const notes = normalizeNotes(patch.notes);
    if (notes.length > NOTES_MAX_LENGTH) {
      throw new TodoValidationError(`任务备注不能超过 ${NOTES_MAX_LENGTH} 个字符。`);
    }
    next.notes = notes;
  }

  if (Object.hasOwn(patch, 'priority')) {
    next.priority = normalizePriority(patch.priority);
  }

  if (Object.hasOwn(patch, 'dueDate')) {
    next.dueDate = normalizeDueDate(patch.dueDate);
  }

  next.updatedAt = toIsoTimestamp(now, '更新时间');
  return next;
}

/** Toggle completion while preserving the original todo. */
export function toggleTodo(todo, now = Date.now()) {
  assertObject(todo, '要切换状态的任务不合法。');
  const timestamp = toIsoTimestamp(now, '完成时间');
  const completed = !todo.completed;
  return {
    ...todo,
    completed,
    completedAt: completed ? timestamp : null,
    updatedAt: timestamp,
  };
}

/**
 * Filter without mutating. `today` is injectable so tests and callers share one clock.
 */
export function filterTodos(
  todos,
  { status = 'all', query = '', priority = 'all', today = toLocalDateKey() } = {},
) {
  if (!Array.isArray(todos)) throw new TodoValidationError('任务集合必须是数组。');
  if (!['all', 'active', 'today', 'completed'].includes(status)) {
    throw new TodoValidationError(`不支持的筛选条件：${status}`);
  }
  if (priority !== 'all' && !Object.hasOwn(PRIORITIES, priority)) {
    throw new TodoValidationError(`不支持的优先级筛选：${priority}`);
  }

  const keyword =
    typeof query === 'string' ? query.trim().replace(/\s+/g, ' ').toLowerCase() : '';
  const todayKey = isValidDateKey(today) ? today : toLocalDateKey();

  return todos.filter((todo) => {
    const matchesStatus =
      status === 'all' ||
      (status === 'active' && !todo.completed) ||
      (status === 'completed' && todo.completed) ||
      (status === 'today' && todo.dueDate === todayKey);

    if (!matchesStatus) return false;
    if (priority !== 'all' && todo.priority !== priority) return false;

    if (!keyword) return true;
    return `${todo.title}\n${todo.notes}`.toLowerCase().includes(keyword);
  });
}

function compareDueDates(left, right) {
  if (!left && !right) return 0;
  if (!left) return 1;
  if (!right) return -1;
  return left < right ? -1 : left > right ? 1 : 0;
}

function compareCreatedDesc(left, right) {
  if (left.createdAt === right.createdAt) return 0;
  return left.createdAt < right.createdAt ? 1 : -1;
}

function compareIds(left, right) {
  if (left.id === right.id) return 0;
  return left.id < right.id ? -1 : 1;
}

/** Sort a copy of the list. Completed items are always placed after active items. */
export function sortTodos(todos, sort = 'smart') {
  if (!Array.isArray(todos)) throw new TodoValidationError('任务集合必须是数组。');
  if (!SORT_OPTIONS.some((option) => option.value === sort)) {
    throw new TodoValidationError(`不支持的排序方式：${sort}`);
  }

  const byPriority = (left, right) =>
    PRIORITIES[left.priority].rank - PRIORITIES[right.priority].rank;

  const copies = [...todos];
  copies.sort((left, right) => {
    const completion = Number(left.completed) - Number(right.completed);
    if (completion !== 0) return completion;

    if (sort === 'smart') {
      return (
        byPriority(left, right) ||
        compareDueDates(left.dueDate, right.dueDate) ||
        compareCreatedDesc(left, right) ||
        compareIds(left, right)
      );
    }

    if (sort === 'dueDate') {
      return (
        compareDueDates(left.dueDate, right.dueDate) ||
        byPriority(left, right) ||
        compareCreatedDesc(left, right) ||
        compareIds(left, right)
      );
    }

    if (sort === 'priority') {
      return (
        byPriority(left, right) ||
        compareDueDates(left.dueDate, right.dueDate) ||
        compareCreatedDesc(left, right) ||
        compareIds(left, right)
      );
    }

    return compareCreatedDesc(left, right) || byPriority(left, right) || compareIds(left, right);
  });
  return copies;
}

export function getStats(todos, today = toLocalDateKey()) {
  if (!Array.isArray(todos)) throw new TodoValidationError('任务集合必须是数组。');
  const total = todos.length;
  const completed = todos.filter((todo) => todo.completed).length;
  const activeTodos = todos.filter((todo) => !todo.completed);
  const dueToday = activeTodos.filter((todo) => todo.dueDate === today).length;
  const overdue = activeTodos.filter((todo) => todo.dueDate && todo.dueDate < today).length;

  return {
    total,
    completed,
    active: total - completed,
    dueToday,
    overdue,
    completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}
