import { describe, expect, it } from 'vitest';

import { createTodo } from '../src/core/todo.js';
import {
  SCHEMA_VERSION,
  THEME_STORAGE_KEY,
  TODOS_STORAGE_KEY,
  deserializeTodos,
  readTheme,
  readTodos,
  sanitizeTodo,
  sanitizeTodos,
  serializeTodos,
  writeTheme,
  writeTodos,
} from '../src/core/storage.js';

const NOW = new Date('2026-12-22T10:00:00.000Z');

function makeTodo(overrides = {}) {
  return createTodo(
    {
      title: '整理笔记',
      notes: '归档到课程目录',
      priority: 'high',
      dueDate: '2026-12-25',
      ...overrides,
    },
    { id: 'todo-1', now: NOW },
  );
}

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    values,
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
    removeItem(key) {
      values.delete(key);
    },
  };
}

describe('todo serialization', () => {
  it('round-trips valid todos with a versioned envelope', () => {
    const todo = makeTodo();
    const serialized = serializeTodos([todo], NOW);

    expect(JSON.parse(serialized)).toEqual({
      version: SCHEMA_VERSION,
      todos: [todo],
    });
    expect(deserializeTodos(serialized, NOW)).toEqual([todo]);
  });

  it('reads the legacy bare-array format', () => {
    const todo = makeTodo();
    expect(deserializeTodos(JSON.stringify([todo]), NOW)).toEqual([todo]);
  });

  it('returns an empty list for corrupt or structurally invalid JSON', () => {
    for (const raw of ['', '{broken', 'null', '{"todos":"nope"}', '"text"']) {
      expect(deserializeTodos(raw, NOW)).toEqual([]);
    }
  });
});

describe('sanitizeTodo', () => {
  it('repairs missing ids and timestamps while preserving valid fields', () => {
    const todo = sanitizeTodo(
      {
        title: '  一个旧任务  ',
        notes: 42,
        priority: 'high',
        dueDate: '2026-12-24',
        completed: true,
        completedAt: '2026-12-22T09:00:00.000Z',
        createdAt: 'not-a-date',
      },
      NOW,
    );

    expect(todo.id).toEqual(expect.any(String));
    expect(todo.title).toBe('一个旧任务');
    expect(todo.notes).toBe('');
    expect(todo.completed).toBe(true);
    expect(todo.completedAt).toBe('2026-12-22T09:00:00.000Z');
    expect(todo.createdAt).toBe(NOW.toISOString());
  });

  it('drops records with invalid title, priority, or due date', () => {
    expect(sanitizeTodo(null, NOW)).toBeNull();
    expect(sanitizeTodo({ title: '   ' }, NOW)).toBeNull();
    expect(sanitizeTodo({ title: 'x', priority: 'urgent' }, NOW)).toBeNull();
    expect(sanitizeTodo({ title: 'x', dueDate: '2026-02-30' }, NOW)).toBeNull();
  });

  it('clears completedAt when a stored task is not completed', () => {
    const todo = sanitizeTodo(
      {
        title: '待办',
        completed: false,
        completedAt: '2026-12-22T09:00:00.000Z',
      },
      NOW,
    );
    expect(todo.completed).toBe(false);
    expect(todo.completedAt).toBeNull();
  });
});

describe('sanitizeTodos', () => {
  it('keeps valid items, drops invalid items, and removes duplicate ids', () => {
    const raw = [
      { id: 'keep', title: '保留', createdAt: NOW.toISOString() },
      { id: 'keep', title: '重复任务', createdAt: NOW.toISOString() },
      { id: 'bad-priority', title: '坏优先级', priority: 'urgent' },
      { id: 'bad-date', title: '坏日期', dueDate: '2026-02-30' },
      { id: 'bad-title', title: '   ' },
      { id: 'second', title: '第二个保留项', createdAt: NOW.toISOString() },
    ];

    expect(sanitizeTodos(raw, NOW).map((todo) => todo.id)).toEqual(['keep', 'second']);
    expect(sanitizeTodos('not-an-array', NOW)).toEqual([]);
  });
});

describe('storage adapter', () => {
  it('reads empty and writes/reads versioned tasks', () => {
    const storage = memoryStorage();
    expect(readTodos(storage, NOW)).toEqual([]);
    expect(writeTodos(storage, [], NOW)).toBe(true);

    const todo = makeTodo();
    expect(writeTodos(storage, [todo], NOW)).toBe(true);
    expect(storage.getItem(TODOS_STORAGE_KEY)).toContain('"version":1');
    expect(readTodos(storage, NOW)).toEqual([todo]);
  });

  it('returns false and tolerates failures when storage throws', () => {
    const failingStorage = {
      getItem() {
        throw new Error('blocked');
      },
      setItem() {
        throw new Error('quota exceeded');
      },
    };

    expect(readTodos(failingStorage, NOW)).toEqual([]);
    expect(writeTodos(failingStorage, [makeTodo()], NOW)).toBe(false);
    expect(readTodos(undefined, NOW)).toEqual([]);
    expect(writeTodos(undefined, [], NOW)).toBe(false);
  });

  it('sanitizes stored data when reading', () => {
    const storage = memoryStorage({
      [TODOS_STORAGE_KEY]: JSON.stringify({
        version: 1,
        todos: [
          { id: 'valid', title: '合法' },
          { id: 'invalid', title: '', dueDate: '2026-02-30' },
        ],
      }),
    });

    expect(readTodos(storage, NOW).map((todo) => todo.id)).toEqual(['valid']);
  });

  it('stores only supported themes and tolerates theme storage failures', () => {
    const storage = memoryStorage();
    expect(readTheme(storage)).toBeNull();
    expect(writeTheme(storage, 'dark')).toBe(true);
    expect(readTheme(storage)).toBe('dark');
    expect(writeTheme(storage, 'sepia')).toBe(false);
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    const failingStorage = {
      getItem() {
        throw new Error('blocked');
      },
      setItem() {
        throw new Error('blocked');
      },
    };
    expect(readTheme(failingStorage)).toBeNull();
    expect(writeTheme(failingStorage, 'light')).toBe(false);
  });
});
