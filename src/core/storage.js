import { createTodo } from './todo.js';

export const SCHEMA_VERSION = 1;
export const TODOS_STORAGE_KEY = 'shiguang.todos';
export const THEME_STORAGE_KEY = 'shiguang.theme';

function isIsoTimestamp(value) {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

/**
 * Convert an untrusted persisted record into a valid todo, or null if it is not recoverable.
 */
export function sanitizeTodo(raw, now = Date.now()) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : undefined;
  const createdAt = isIsoTimestamp(raw.createdAt) ? raw.createdAt : now;

  try {
    const todo = createTodo(
      {
        title: raw.title,
        notes: typeof raw.notes === 'string' ? raw.notes : '',
        priority: raw.priority,
        dueDate: raw.dueDate,
      },
      { id, now: createdAt },
    );

    todo.completed = raw.completed === true;
    todo.completedAt = todo.completed && isIsoTimestamp(raw.completedAt) ? raw.completedAt : null;
    if (isIsoTimestamp(raw.updatedAt)) todo.updatedAt = raw.updatedAt;
    return todo;
  } catch {
    return null;
  }
}

/**
 * Keep valid records and remove duplicate ids so UI actions stay unambiguous.
 */
export function sanitizeTodos(rawTodos, now = Date.now()) {
  if (!Array.isArray(rawTodos)) return [];

  const seenIds = new Set();
  const todos = [];
  for (const raw of rawTodos) {
    const todo = sanitizeTodo(raw, now);
    if (!todo || seenIds.has(todo.id)) continue;
    seenIds.add(todo.id);
    todos.push(todo);
  }
  return todos;
}

export function serializeTodos(todos, now = Date.now()) {
  return JSON.stringify({
    version: SCHEMA_VERSION,
    todos: sanitizeTodos(todos, now),
  });
}

export function deserializeTodos(serialized, now = Date.now()) {
  if (typeof serialized !== 'string' || serialized.trim() === '') return [];

  let parsed;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    return [];
  }

  if (Array.isArray(parsed)) return sanitizeTodos(parsed, now);
  if (parsed && typeof parsed === 'object' && Array.isArray(parsed.todos)) {
    return sanitizeTodos(parsed.todos, now);
  }
  return [];
}

export function readTodos(storage, now = Date.now()) {
  if (!storage || typeof storage.getItem !== 'function') return [];
  try {
    return deserializeTodos(storage.getItem(TODOS_STORAGE_KEY), now);
  } catch {
    return [];
  }
}

export function writeTodos(storage, todos, now = Date.now()) {
  if (!storage || typeof storage.setItem !== 'function') return false;
  try {
    storage.setItem(TODOS_STORAGE_KEY, serializeTodos(todos, now));
    return true;
  } catch {
    return false;
  }
}

export function readTheme(storage) {
  if (!storage || typeof storage.getItem !== 'function') return null;
  try {
    const theme = storage.getItem(THEME_STORAGE_KEY);
    return theme === 'light' || theme === 'dark' ? theme : null;
  } catch {
    return null;
  }
}

export function writeTheme(storage, theme) {
  if (theme !== 'light' && theme !== 'dark') return false;
  if (!storage || typeof storage.setItem !== 'function') return false;
  try {
    storage.setItem(THEME_STORAGE_KEY, theme);
    return true;
  } catch {
    return false;
  }
}
