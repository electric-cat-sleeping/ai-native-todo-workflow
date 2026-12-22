import { describe, expect, it } from 'vitest';

import {
  NOTES_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  TodoValidationError,
  addDaysToDateKey,
  createTodo,
  diffDateKeys,
  filterTodos,
  formatDueLabel,
  getDueTone,
  getStats,
  isValidDateKey,
  parseDateKey,
  sortTodos,
  toLocalDateKey,
  toggleTodo,
  updateTodo,
} from '../src/core/todo.js';

const NOW = new Date('2026-12-22T10:00:00.000Z');
const TODAY = '2026-12-22';

let sequence = 0;
function makeTodo(input = {}, now = NOW) {
  sequence += 1;
  return createTodo(input, { id: `todo-${sequence}`, now });
}

function makeCompleted(input, now = NOW) {
  return toggleTodo(makeTodo(input, now), now);
}

describe('createTodo', () => {
  it('normalizes whitespace, applies defaults, and records timestamps', () => {
    const todo = createTodo(
      { title: '  写   周报 \n 并归档  ' },
      { id: 'fixed-id', now: NOW },
    );

    expect(todo).toEqual({
      id: 'fixed-id',
      title: '写 周报 并归档',
      notes: '',
      priority: 'medium',
      dueDate: null,
      completed: false,
      createdAt: '2026-12-22T10:00:00.000Z',
      updatedAt: '2026-12-22T10:00:00.000Z',
      completedAt: null,
    });
  });

  it('preserves supplied priority, due date, notes, and a generated id', () => {
    const todo = createTodo(
      {
        title: '完成读书笔记',
        notes: ' 第三章\n摘录与评论  ',
        priority: 'high',
        dueDate: '2026-12-25',
      },
      { now: NOW },
    );

    expect(todo.id).toEqual(expect.any(String));
    expect(todo.id.length).toBeGreaterThan(0);
    expect(todo.notes).toBe('第三章\n摘录与评论');
    expect(todo.priority).toBe('high');
    expect(todo.dueDate).toBe('2026-12-25');
  });

  it('rejects empty, non-text, and oversized titles', () => {
    expect(() => createTodo({ title: '   ' })).toThrow(TodoValidationError);
    expect(() => createTodo({ title: 123 })).toThrow(/文本/);
    expect(() => createTodo({ title: 'a'.repeat(TITLE_MAX_LENGTH + 1) })).toThrow(/不能超过/);
    expect(() => createTodo({})).toThrow(/不能为空/);
  });

  it('accepts a title at the exact maximum length', () => {
    const todo = createTodo({ title: 'a'.repeat(TITLE_MAX_LENGTH) }, { now: NOW });
    expect(todo.title).toHaveLength(TITLE_MAX_LENGTH);
  });

  it('rejects oversized or non-text notes', () => {
    expect(() => createTodo({ title: 'x', notes: 'n'.repeat(NOTES_MAX_LENGTH + 1) })).toThrow(
      /备注不能超过/,
    );
    expect(() => createTodo({ title: 'x', notes: ['a'] })).toThrow(/文本/);
  });

  it('rejects unknown priorities', () => {
    expect(() => createTodo({ title: 'x', priority: 'urgent' })).toThrow(/优先级/);
  });

  it.each(['2026-02-30', '2026-13-01', '2026-00-10', '2026-2-3', '2026/12/22'])(
    'rejects invalid due date %s',
    (value) => {
      expect(() => createTodo({ title: 'x', dueDate: value })).toThrow(/截止日期/);
    },
  );

  it('accepts leap-day due dates', () => {
    expect(createTodo({ title: 'x', dueDate: '2024-02-29' }, { now: NOW }).dueDate).toBe(
      '2024-02-29',
    );
  });
});

describe('updateTodo', () => {
  it('returns a new todo and never mutates the original', () => {
    const original = makeTodo({ title: '旧标题', priority: 'low' });
    const before = structuredClone(original);

    const updated = updateTodo(
      original,
      { title: '  新标题  ', priority: 'high', dueDate: '2026-12-24', notes: ' 新备注 ' },
      new Date('2026-12-22T11:00:00.000Z'),
    );

    expect(updated).not.toBe(original);
    expect(updated).toMatchObject({
      id: original.id,
      title: '新标题',
      notes: '新备注',
      priority: 'high',
      dueDate: '2026-12-24',
      updatedAt: '2026-12-22T11:00:00.000Z',
    });
    expect(original).toEqual(before);
  });

  it('keeps identity and completion fields immutable', () => {
    const original = makeCompleted({ title: '已完成任务', priority: 'high' });
    const updated = updateTodo(
      original,
      {
        id: 'hacked',
        createdAt: '1999-01-01T00:00:00.000Z',
        completed: false,
        completedAt: null,
        priority: 'low',
      },
      new Date('2026-12-22T12:00:00.000Z'),
    );

    expect(updated.id).toBe(original.id);
    expect(updated.createdAt).toBe(original.createdAt);
    expect(updated.completed).toBe(true);
    expect(updated.completedAt).toBe(original.completedAt);
    expect(updated.priority).toBe('low');
  });

  it('allows clearing dueDate and notes', () => {
    const original = makeTodo({ title: 'x', dueDate: '2026-12-25', notes: 'detail' });
    const updated = updateTodo(original, { dueDate: '', notes: '' }, NOW);
    expect(updated.dueDate).toBeNull();
    expect(updated.notes).toBe('');
  });

  it('throws on an invalid patch and leaves the source untouched', () => {
    const original = makeTodo({ title: 'x' });
    expect(() => updateTodo(original, { title: ' ' }, NOW)).toThrow(TodoValidationError);
    expect(() => updateTodo(original, { dueDate: '2026-02-30' }, NOW)).toThrow(/截止日期/);
    expect(() => updateTodo(original, { priority: 'p0' }, NOW)).toThrow(/优先级/);
    expect(original.title).toBe('x');
  });
});

describe('toggleTodo', () => {
  it('sets completedAt when completing and clears it when reopening', () => {
    const original = makeTodo({ title: '切换状态' });
    const completedAt = new Date('2026-12-22T11:30:00.000Z');
    const completed = toggleTodo(original, completedAt);

    expect(completed.completed).toBe(true);
    expect(completed.completedAt).toBe('2026-12-22T11:30:00.000Z');
    expect(original.completed).toBe(false);
    expect(original.completedAt).toBeNull();

    const reopened = toggleTodo(completed, new Date('2026-12-22T12:00:00.000Z'));
    expect(reopened.completed).toBe(false);
    expect(reopened.completedAt).toBeNull();
    expect(reopened.updatedAt).toBe('2026-12-22T12:00:00.000Z');
    expect(completed.completed).toBe(true);
  });
});

describe('filterTodos', () => {
  const fixtures = [
    makeTodo({ title: '写周报', notes: '整理本周数据', priority: 'high', dueDate: '2026-12-22' }),
    makeTodo({ title: '买咖啡豆', notes: '浅烘', priority: 'low', dueDate: '2026-12-23' }),
    makeCompleted({ title: '回复邮件', priority: 'medium', dueDate: '2026-12-22' }),
    makeTodo({ title: '阅读重构', notes: '整理周报模板', priority: 'medium' }),
  ];

  it('returns a new array for each status', () => {
    expect(filterTodos(fixtures, { status: 'all', today: TODAY })).toHaveLength(4);
    expect(filterTodos(fixtures, { status: 'active', today: TODAY }).map((t) => t.title)).toEqual([
      '写周报',
      '买咖啡豆',
      '阅读重构',
    ]);
    expect(
      filterTodos(fixtures, { status: 'completed', today: TODAY }).map((t) => t.title),
    ).toEqual(['回复邮件']);
    expect(filterTodos(fixtures, { status: 'today', today: TODAY })).toHaveLength(2);
  });

  it('searches title and notes case-insensitively', () => {
    expect(filterTodos(fixtures, { query: '周报', today: TODAY })).toHaveLength(2);
    expect(filterTodos(fixtures, { query: '  周报  ', today: TODAY })).toHaveLength(2);
    expect(filterTodos(fixtures, { query: 'COFFEE', today: TODAY })).toHaveLength(0);
    expect(filterTodos([...fixtures, makeTodo({ title: 'API DOCS' })], { query: 'api' })).toHaveLength(
      1,
    );
  });

  it('combines status, priority, and query conditions', () => {
    expect(
      filterTodos(fixtures, {
        status: 'active',
        priority: 'medium',
        query: '周报',
        today: TODAY,
      }).map((t) => t.title),
    ).toEqual(['阅读重构']);
  });

  it('does not mutate the source array or items', () => {
    const snapshot = JSON.stringify(fixtures);
    filterTodos(fixtures, { status: 'completed', query: '邮件', today: TODAY });
    expect(JSON.stringify(fixtures)).toBe(snapshot);
  });

  it('rejects invalid status and priority values', () => {
    expect(() => filterTodos(fixtures, { status: 'later' })).toThrow(/筛选条件/);
    expect(() => filterTodos(fixtures, { priority: 'urgent' })).toThrow(/优先级/);
  });
});

describe('sortTodos', () => {
  const a = makeTodo(
    { title: '高优先远期', priority: 'high', dueDate: '2026-12-25' },
    new Date('2026-12-20T08:00:00.000Z'),
  );
  const b = makeTodo(
    { title: '中优先近期', priority: 'medium', dueDate: '2026-12-22' },
    new Date('2026-12-21T08:00:00.000Z'),
  );
  const c = makeTodo(
    { title: '低优先无日期', priority: 'low' },
    new Date('2026-12-22T08:00:00.000Z'),
  );
  const d = makeCompleted(
    { title: '已完成高优先', priority: 'high', dueDate: '2026-12-21' },
    new Date('2026-12-23T08:00:00.000Z'),
  );

  it('sorts smart order with priority, due date, and completed items last', () => {
    expect(sortTodos([d, c, b, a], 'smart').map((t) => t.title)).toEqual([
      '高优先远期',
      '中优先近期',
      '低优先无日期',
      '已完成高优先',
    ]);
  });

  it('sorts by due date with no-date items and completed items last', () => {
    expect(sortTodos([d, a, b, c], 'dueDate').map((t) => t.title)).toEqual([
      '中优先近期',
      '高优先远期',
      '低优先无日期',
      '已完成高优先',
    ]);
  });

  it('sorts by priority and keeps completed items at the bottom', () => {
    expect(sortTodos([d, c, b, a], 'priority').map((t) => t.title)).toEqual([
      '高优先远期',
      '中优先近期',
      '低优先无日期',
      '已完成高优先',
    ]);
  });

  it('sorts by newest creation first', () => {
    expect(sortTodos([d, a, b, c], 'createdAt').map((t) => t.title)).toEqual([
      '低优先无日期',
      '中优先近期',
      '高优先远期',
      '已完成高优先',
    ]);
  });

  it('does not mutate the input and uses stable tie-breakers', () => {
    const input = [c, b, a];
    const before = input.map((todo) => todo.id);
    const result = sortTodos(input, 'priority');
    expect(result).not.toBe(input);
    expect(input.map((todo) => todo.id)).toEqual(before);
    expect(result.map((todo) => todo.id)).toEqual([a.id, b.id, c.id]);
  });

  it('rejects an unknown sort key', () => {
    expect(() => sortTodos([], 'random')).toThrow(/排序方式/);
  });
});

describe('getStats', () => {
  const fixtures = [
    makeTodo({ title: '今天', dueDate: '2026-12-22' }),
    makeTodo({ title: '逾期', dueDate: '2026-12-21' }),
    makeCompleted({ title: '已完成逾期', dueDate: '2026-12-20' }),
    makeTodo({ title: '无日期' }),
    makeTodo({ title: '未来', dueDate: '2026-12-30' }),
  ];

  it('counts active items, due today, overdue, and completion rate', () => {
    expect(getStats(fixtures, TODAY)).toEqual({
      total: 5,
      completed: 1,
      active: 4,
      dueToday: 1,
      overdue: 1,
      completionRate: 20,
    });
  });

  it('returns zeroes for an empty list', () => {
    expect(getStats([], TODAY)).toEqual({
      total: 0,
      completed: 0,
      active: 0,
      dueToday: 0,
      overdue: 0,
      completionRate: 0,
    });
  });

  it('does not count completed tasks as overdue', () => {
    const completedOverdue = makeCompleted({ title: '旧任务', dueDate: '2020-01-01' });
    expect(getStats([completedOverdue], TODAY)).toMatchObject({ overdue: 0, dueToday: 0 });
  });
});

describe('date helpers', () => {
  it('uses local calendar dates instead of UTC slicing', () => {
    const aroundMidnight = new Date(2026, 0, 1, 0, 30, 0);
    expect(toLocalDateKey(aroundMidnight)).toBe('2026-01-01');
  });

  it('handles local late-evening dates without shifting days', () => {
    const lateEvening = new Date(2026, 11, 31, 23, 30, 0);
    expect(toLocalDateKey(lateEvening)).toBe('2026-12-31');
  });

  it('adds days across month, year, and leap boundaries', () => {
    expect(addDaysToDateKey('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDaysToDateKey('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDaysToDateKey('2025-02-28', 1)).toBe('2025-03-01');
    expect(addDaysToDateKey('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysToDateKey('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('computes calendar-day differences', () => {
    expect(diffDateKeys('2026-12-22', '2026-12-22')).toBe(0);
    expect(diffDateKeys('2026-12-23', '2026-12-22')).toBe(1);
    expect(diffDateKeys('2026-12-21', '2026-12-22')).toBe(-1);
    expect(diffDateKeys('2027-01-01', '2026-12-31')).toBe(1);
  });

  it('validates real calendar dates and leap years', () => {
    expect(isValidDateKey('2024-02-29')).toBe(true);
    expect(isValidDateKey('2025-02-29')).toBe(false);
    expect(isValidDateKey('2026-12-22')).toBe(true);
    expect(isValidDateKey('2026-2-2')).toBe(false);
    expect(isValidDateKey(null)).toBe(false);
    expect(() => parseDateKey('2026-02-30')).toThrow(TodoValidationError);
  });

  it('rejects non-integer date offsets', () => {
    expect(() => addDaysToDateKey('2026-12-22', 1.5)).toThrow(/整数/);
  });

  it('formats due labels relative to today', () => {
    expect(formatDueLabel('2026-12-22', TODAY)).toBe('今天');
    expect(formatDueLabel('2026-12-23', TODAY)).toBe('明天');
    expect(formatDueLabel('2026-12-21', TODAY)).toBe('已逾期 1 天');
    expect(formatDueLabel('2026-12-25', TODAY)).toBe('12月25日');
    expect(formatDueLabel('2027-01-02', TODAY)).toBe('2027年1月2日');
    expect(formatDueLabel(null, TODAY)).toBe('');
    expect(formatDueLabel('2026-02-30', TODAY)).toBe('');
  });

  it('classifies due tone', () => {
    expect(getDueTone('2026-12-21', TODAY)).toBe('overdue');
    expect(getDueTone('2026-12-22', TODAY)).toBe('today');
    expect(getDueTone('2026-12-23', TODAY)).toBe('upcoming');
    expect(getDueTone(null, TODAY)).toBe('none');
    expect(getDueTone('nope', TODAY)).toBe('none');
  });
});
