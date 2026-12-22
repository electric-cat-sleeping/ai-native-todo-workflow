import './styles.css';

import {
  PRIORITIES,
  addDaysToDateKey,
  createTodo,
  filterTodos,
  formatDueLabel,
  getDueTone,
  getStats,
  sortTodos,
  toLocalDateKey,
  toggleTodo,
  updateTodo,
} from './core/todo.js';
import { readTheme, readTodos, writeTheme, writeTodos } from './core/storage.js';
import { createDemoTodos } from './demo.js';

const FILTER_LABELS = {
  all: '全部',
  today: '今天',
  active: '待完成',
  completed: '已完成',
};

const FILTERS = new Set(Object.keys(FILTER_LABELS));
const SORTS = new Set(['smart', 'dueDate', 'priority', 'createdAt']);
const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

const $ = (selector, root = document) => root.querySelector(selector);

const els = {
  taskList: $('#task-list'),
  emptyState: $('#empty-state'),
  emptyTitle: $('#empty-title'),
  emptyCopy: $('#empty-copy'),
  emptyAction: $('#empty-action'),
  titleInput: $('#title-input'),
  priorityInput: $('#priority-input'),
  dueInput: $('#due-input'),
  composer: $('#composer'),
  composerError: $('#composer-error'),
  searchInput: $('#search-input'),
  searchClear: $('#search-clear'),
  sortSelect: $('#sort-select'),
  filterTabs: $('#filter-tabs'),
  filterButtons: [...document.querySelectorAll('[data-filter]')],
  filterCounts: [...document.querySelectorAll('[data-filter-count]')],
  progressValue: $('#progress-value'),
  progressRing: $('#progress-ring'),
  progressCopy: $('#progress-copy'),
  sidebarQuote: $('#sidebar-quote'),
  statActive: $('#stat-active'),
  statDueToday: $('#stat-due-today'),
  statOverdue: $('#stat-overdue'),
  overdueStat: $('#overdue-stat'),
  greeting: $('#greeting'),
  todayDate: $('#today-date'),
  daySummary: $('#day-summary'),
  resultSummary: $('#result-summary'),
  themeToggle: $('#theme-toggle'),
  storageNote: $('#storage-note'),
  storageDot: $('.storage-dot'),
  editDialog: $('#edit-dialog'),
  editForm: $('#edit-form'),
  editTitle: $('#edit-title'),
  editNotes: $('#edit-notes'),
  editPriority: $('#edit-priority'),
  editDue: $('#edit-due'),
  editError: $('#edit-error'),
  editClose: $('#edit-close'),
  editCancel: $('#edit-cancel'),
  toast: $('#toast'),
  toastMessage: $('#toast-message'),
  toastAction: $('#toast-action'),
  announcer: $('#announcer'),
  themeColor: $('meta[name="theme-color"]'),
};

function getBrowserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const storage = getBrowserStorage();
const params = new URLSearchParams(window.location.search);
const storedTodos = readTodos(storage);
const demoRequested = params.get('demo') === '1';
const seededDemo = demoRequested && storedTodos.length === 0;
const savedTheme = readTheme(storage);
const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;

const state = {
  todos: seededDemo ? createDemoTodos(new Date()) : storedTodos,
  filter: 'all',
  query: '',
  sort: 'smart',
  theme: savedTheme ?? (systemDark ? 'dark' : 'light'),
};

let userChoseTheme = savedTheme !== null;
let storageWarningShown = false;
let editingId = null;
let editTriggerId = null;
let toastTimer = null;
let toastActionHandler = null;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      case "'":
        return '&#39;';
      default:
        return character;
    }
  });
}

function truncate(value, maxLength = 28) {
  const characters = [...value];
  return characters.length > maxLength
    ? `${characters.slice(0, maxLength).join('')}…`
    : value;
}

function announce(message) {
  els.announcer.textContent = message;
}

function hideComposerError() {
  els.composerError.hidden = true;
  els.composerError.textContent = '';
  els.titleInput.removeAttribute('aria-invalid');
}

function showComposerError(message) {
  els.composerError.textContent = message;
  els.composerError.hidden = false;
  els.titleInput.setAttribute('aria-invalid', 'true');
  els.titleInput.focus();
}

function hideEditError() {
  els.editError.hidden = true;
  els.editError.textContent = '';
  els.editTitle.removeAttribute('aria-invalid');
}

function showEditError(message) {
  els.editError.textContent = message;
  els.editError.hidden = false;
  els.editTitle.setAttribute('aria-invalid', 'true');
  els.editTitle.focus();
  els.editTitle.select?.();
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.dataset.theme = theme;
  const nextLabel = theme === 'dark' ? '浅色模式' : '深色模式';
  els.themeToggle.setAttribute('aria-label', `切换到${nextLabel}`);
  els.themeToggle.title = `切换到${nextLabel}`;
  els.themeColor?.setAttribute('content', theme === 'dark' ? '#1b241f' : '#f4efe4');
}

function showToast(message, { actionLabel = null, onAction = null, duration = 7500 } = {}) {
  window.clearTimeout(toastTimer);
  toastActionHandler = onAction;
  els.toastMessage.textContent = message;
  els.toastAction.textContent = actionLabel ?? '撤销';
  els.toastAction.hidden = !actionLabel;
  els.toast.hidden = false;

  if (duration > 0) {
    toastTimer = window.setTimeout(hideToast, duration);
  }
}

function hideToast() {
  window.clearTimeout(toastTimer);
  toastTimer = null;
  toastActionHandler = null;
  els.toast.hidden = true;
}

function markStorageUnavailable() {
  els.storageNote.textContent = '本地存储不可用，刷新后任务会丢失';
  els.storageDot.classList.add('is-warning');
  if (!storageWarningShown) {
    storageWarningShown = true;
    showToast('浏览器禁用了本地存储，本次修改不会保留。', { duration: 8500 });
  }
}

function persist() {
  const saved = writeTodos(storage, state.todos);
  if (!saved) markStorageUnavailable();
  return saved;
}

function setFilter(filter) {
  if (!FILTERS.has(filter)) return;
  state.filter = filter;
  render();
}

function clearSearch({ focus = false } = {}) {
  state.query = '';
  els.searchInput.value = '';
  els.searchClear.hidden = true;
  render();
  if (focus) els.searchInput.focus();
}

function getVisibleTodos(today = toLocalDateKey()) {
  const filtered = filterTodos(state.todos, {
    status: state.filter,
    query: state.query,
    today,
  });
  return sortTodos(filtered, state.sort);
}

function getGreeting(date) {
  const hour = date.getHours();
  if (hour < 5) return '夜深了';
  if (hour < 11) return '早上好';
  if (hour < 13) return '中午好';
  if (hour < 18) return '下午好';
  return '晚上好';
}

function getProgressCopy(stats) {
  if (stats.total === 0) return '今天从一件小事开始';
  if (stats.active === 0) return '清单清空，留一点空白';
  if (stats.overdue > 0) return '先做最小的一步，焦虑会小一点';
  if (stats.completionRate >= 70) return '节奏不错，慢慢收尾';
  return '一件一件来，不必着急';
}

function getSidebarQuote(stats) {
  if (stats.overdue > 0) return '先做最小的一步，焦虑会小一点。';
  if (stats.total > 0 && stats.active === 0) return '今天的你，已经足够认真。';
  if (stats.total === 0) return '把心事写下来，今天就有了开始。';
  return '完成一件，就离从容近一步。';
}

function dueIcon() {
  return `
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="3"></rect>
      <path d="M8 3v4M16 3v4M3.5 10h17"></path>
    </svg>
  `;
}

function taskMarkup(todo, today) {
  const priority = PRIORITIES[todo.priority];
  const dueLabel = todo.dueDate ? formatDueLabel(todo.dueDate, today) : '';
  const dueTone = todo.dueDate ? getDueTone(todo.dueDate, today) : 'none';
  const title = escapeHtml(todo.title);
  const titleAttribute = escapeHtml(todo.title);
  const notes = todo.notes ? `<p class="task__notes">${escapeHtml(todo.notes)}</p>` : '';
  const dueChip = dueLabel
    ? `<span class="chip chip--due" data-tone="${dueTone}">${dueIcon()}${escapeHtml(dueLabel)}</span>`
    : '';

  return `
    <li class="task${todo.completed ? ' is-completed' : ''}" data-id="${escapeHtml(todo.id)}">
      <button
        class="check"
        type="button"
        role="checkbox"
        aria-checked="${todo.completed}"
        aria-label="${todo.completed ? '标记为未完成' : '标记为已完成'}：${titleAttribute}"
        data-action="toggle"
      >
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 12.5 4.4 4.4L19 6.8"></path>
        </svg>
      </button>
      <div class="task__body">
        <button
          class="task__title"
          type="button"
          data-action="edit"
          aria-label="编辑任务：${titleAttribute}"
          title="点击编辑"
        >${title}</button>
        ${notes}
        <div class="task__meta">
          <span class="chip chip--priority" data-priority="${todo.priority}">
            <span class="chip__dot" aria-hidden="true"></span>${priority.label}优先
          </span>
          ${dueChip}
        </div>
      </div>
      <div class="task__actions">
        <button
          class="task__action"
          type="button"
          data-action="edit"
          aria-label="编辑任务：${titleAttribute}"
          title="编辑"
        >
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m14.5 5.5 4 4M5 19l1-4L16.8 4.2a1.4 1.4 0 0 1 2 0l1 1a1.4 1.4 0 0 1 0 2L9 18l-4 1Z"></path>
          </svg>
        </button>
        <button
          class="task__action task__action--delete"
          type="button"
          data-action="delete"
          aria-label="删除任务：${titleAttribute}"
          title="删除"
        >
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M9 7V4.8h6V7M6.5 7l.8 12h9.4l.8-12M10 11v5M14 11v5"></path>
          </svg>
        </button>
      </div>
    </li>
  `;
}

function renderFilters(today) {
  const counts = {
    all: state.todos.length,
    today: filterTodos(state.todos, { status: 'today', today }).length,
    active: filterTodos(state.todos, { status: 'active', today }).length,
    completed: filterTodos(state.todos, { status: 'completed', today }).length,
  };

  for (const button of els.filterButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === state.filter));
  }

  for (const count of els.filterCounts) {
    count.textContent = String(counts[count.dataset.filterCount] ?? 0);
  }
}

function renderEmptyState(visibleCount) {
  if (visibleCount > 0) {
    els.emptyState.hidden = true;
    return;
  }

  const keyword = state.query.trim();
  let title = '清单还是空的';
  let copy = '写下第一件想完成的小事，按 N 快速开始。';
  let actionLabel = '写下第一件';
  let intent = 'focus-composer';

  if (keyword) {
    title = '没有找到相符的任务';
    copy = `换个关键词，或清除“${truncate(keyword, 18)}”再试。`;
    actionLabel = '清除搜索';
    intent = 'clear-search';
  } else if (state.filter === 'active') {
    title = '待完成清单已经空了';
    copy = '所有任务都已完成，给今天留一点空白。';
    actionLabel = '添加一件小事';
  } else if (state.filter === 'completed') {
    title = '还没有完成的任务';
    copy = '完成一件后，它会在这里留下一枚小小的印记。';
    actionLabel = '查看全部';
    intent = 'show-all';
  } else if (state.filter === 'today') {
    title = '今天没有到期的任务';
    copy = '可以看看全部清单，或为今天安排一件小事。';
    actionLabel = '查看全部';
    intent = 'show-all';
  } else if (state.todos.length === 0) {
    // Default copy already explains the first-run state.
    intent = 'focus-composer';
  } else {
    title = '没有可显示的任务';
    copy = '换一个筛选条件，或者清除搜索后再试。';
    actionLabel = '查看全部';
    intent = 'show-all';
  }

  els.emptyTitle.textContent = title;
  els.emptyCopy.textContent = copy;
  els.emptyAction.textContent = actionLabel;
  els.emptyAction.dataset.intent = intent;
  els.emptyState.hidden = false;
}

function renderHeader(today, stats) {
  const date = new Date();
  els.greeting.textContent = getGreeting(date);
  els.todayDate.textContent = `${date.getMonth() + 1}月${date.getDate()}日 · ${WEEKDAYS[date.getDay()]}`;
  els.daySummary.textContent =
    stats.total === 0
      ? '从一件小事开始'
      : stats.active === 0
        ? '今天的清单已经完成'
        : `${stats.active} 件待完成`;
  els.todayDate.dateTime = today;
}

function renderSidebar(stats) {
  els.progressValue.textContent = `${stats.completionRate}%`;
  els.progressRing.style.setProperty('--progress', `${stats.completionRate}%`);
  els.progressRing.setAttribute(
    'aria-label',
    `清单完成度 ${stats.completionRate}%，已完成 ${stats.completed} 项，共 ${stats.total} 项`,
  );
  els.progressCopy.textContent = getProgressCopy(stats);
  els.sidebarQuote.textContent = getSidebarQuote(stats);

  els.statActive.textContent = String(stats.active);
  els.statDueToday.textContent = String(stats.dueToday);
  els.statOverdue.textContent = String(stats.overdue);
  els.statDueToday.closest('.stat')?.classList.toggle('is-alert', stats.dueToday > 0);
  els.overdueStat.classList.toggle('is-alert', stats.overdue > 0);
}

function renderTitle(stats) {
  if (state.todos.length === 0) {
    document.title = '拾光清单 · 把今天安放好';
  } else if (stats.active === 0) {
    document.title = '拾光清单 · 全部完成';
  } else {
    document.title = `拾光清单 · ${stats.active} 件待完成`;
  }
}

function render() {
  const today = toLocalDateKey();
  const stats = getStats(state.todos, today);
  const visible = getVisibleTodos(today);

  renderHeader(today, stats);
  renderSidebar(stats);
  renderTitle(stats);
  renderFilters(today);

  els.taskList.innerHTML = visible.map((todo) => taskMarkup(todo, today)).join('');
  renderEmptyState(visible.length);

  els.searchClear.hidden = state.query.length === 0;
  els.sortSelect.value = state.sort;

  const keyword = state.query.trim();
  const summary = keyword
    ? `搜索“${truncate(keyword, 24)}”，显示 ${visible.length} 项任务`
    : `${FILTER_LABELS[state.filter]}视图，显示 ${visible.length} 项任务`;
  els.resultSummary.textContent = summary;
}

function focusTaskAction(id, action = 'edit') {
  const task = [...els.taskList.children].find((node) => node.dataset.id === id);
  const target = task?.querySelector(`[data-action="${action}"]`);
  if (target) {
    target.focus({ preventScroll: false });
    return;
  }
  const activeFilter = els.filterTabs.querySelector(`[data-filter="${state.filter}"]`);
  activeFilter?.focus();
}

function handleComposerSubmit(event) {
  event.preventDefault();
  hideComposerError();

  let todo;
  try {
    todo = createTodo({
      title: els.titleInput.value,
      priority: els.priorityInput.value,
      dueDate: els.dueInput.value || null,
    });
  } catch (error) {
    showComposerError(error.message);
    return;
  }

  state.todos = [todo, ...state.todos];
  // Adding a task should always show immediate feedback, even from a filtered/search view.
  state.filter = 'all';
  state.query = '';
  els.searchInput.value = '';
  persist();
  render();

  els.titleInput.value = '';
  els.priorityInput.value = 'medium';
  els.dueInput.value = '';
  els.titleInput.focus();
  announce(`已添加：${todo.title}`);
}

function handleQuickDate(event) {
  const button = event.target.closest('[data-quick-date]');
  if (!button) return;
  const offset = button.dataset.quickDate === 'tomorrow' ? 1 : 0;
  els.dueInput.value = addDaysToDateKey(toLocalDateKey(), offset);
}

function handleTaskListClick(event) {
  const actionButton = event.target.closest('[data-action]');
  if (!actionButton) return;
  const task = actionButton.closest('.task');
  if (!task) return;
  const id = task.dataset.id;
  const todo = state.todos.find((item) => item.id === id);
  if (!todo) return;

  if (actionButton.dataset.action === 'edit') {
    openEditDialog(id);
    return;
  }

  if (actionButton.dataset.action === 'delete') {
    deleteTodo(id);
    return;
  }

  if (actionButton.dataset.action === 'toggle') {
    const toggled = toggleTodo(todo);
    state.todos = state.todos.map((item) => (item.id === id ? toggled : item));
    persist();
    render();
    announce(toggled.completed ? `已完成：${todo.title}` : `已恢复为待完成：${todo.title}`);
    focusTaskAction(id, 'toggle');
  }
}

function focusAfterDelete(visibleIndex) {
  window.requestAnimationFrame(() => {
    const tasks = [...els.taskList.children];
    if (tasks.length === 0) {
      if (!els.emptyState.hidden) els.emptyAction.focus();
      else els.titleInput.focus();
      return;
    }
    const nextTask = tasks[Math.max(0, Math.min(visibleIndex, tasks.length - 1))];
    nextTask?.querySelector('[data-action="toggle"]')?.focus();
  });
}

function deleteTodo(id) {
  const index = state.todos.findIndex((todo) => todo.id === id);
  if (index === -1) return;

  const visibleBeforeDelete = getVisibleTodos();
  const visibleIndex = visibleBeforeDelete.findIndex((todo) => todo.id === id);
  const removed = state.todos[index];
  state.todos = state.todos.filter((todo) => todo.id !== id);
  persist();
  render();
  focusAfterDelete(visibleIndex);

  announce(`已删除：${removed.title}`);
  showToast(`已删除“${truncate(removed.title, 18)}”`, {
    actionLabel: '撤销',
    duration: 9000,
    onAction: () => {
      if (state.todos.some((todo) => todo.id === removed.id)) return;
      const restored = [...state.todos];
      restored.splice(Math.min(index, restored.length), 0, removed);
      state.todos = restored;
      persist();
      render();
      announce(`已恢复：${removed.title}`);
      focusTaskAction(removed.id, 'toggle');
    },
  });
}

function openEditDialog(id) {
  const todo = state.todos.find((item) => item.id === id);
  if (!todo || els.editDialog.open) return;

  editingId = id;
  editTriggerId = id;
  els.editTitle.value = todo.title;
  els.editNotes.value = todo.notes;
  els.editPriority.value = todo.priority;
  els.editDue.value = todo.dueDate ?? '';
  hideEditError();
  els.editDialog.showModal();
  window.requestAnimationFrame(() => {
    els.editTitle.focus();
    els.editTitle.select?.();
  });
}

function closeEditDialog() {
  if (els.editDialog.open) els.editDialog.close();
}

function handleEditSubmit(event) {
  event.preventDefault();
  const todo = state.todos.find((item) => item.id === editingId);
  if (!todo) {
    closeEditDialog();
    return;
  }

  hideEditError();

  let updated;
  try {
    updated = updateTodo(todo, {
      title: els.editTitle.value,
      notes: els.editNotes.value,
      priority: els.editPriority.value,
      dueDate: els.editDue.value || null,
    });
  } catch (error) {
    showEditError(error.message);
    return;
  }

  state.todos = state.todos.map((item) => (item.id === todo.id ? updated : item));
  persist();
  render();
  closeEditDialog();
  announce(`已更新：${updated.title}`);
}

function handleEmptyAction() {
  const intent = els.emptyAction.dataset.intent;
  if (intent === 'clear-search') {
    clearSearch({ focus: true });
    return;
  }
  if (intent === 'show-all') {
    setFilter('all');
    render();
    const filterButton = els.filterTabs.querySelector('[data-filter="all"]');
    filterButton?.focus();
    return;
  }
  els.titleInput.focus();
}

function handleGlobalKeydown(event) {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
  if (els.editDialog.open) return;

  const target = event.target;
  const isTextEntry =
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
  if (isTextEntry) return;

  if (event.key.toLowerCase() === 'n') {
    event.preventDefault();
    els.titleInput.focus();
  } else if (event.key === '/') {
    event.preventDefault();
    els.searchInput.focus();
  }
}

function bindEvents() {
  els.themeToggle.addEventListener('click', () => {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    userChoseTheme = true;
    applyTheme(nextTheme);
    if (!writeTheme(storage, nextTheme)) markStorageUnavailable();
    announce(`已切换到${nextTheme === 'dark' ? '深色' : '浅色'}模式`);
  });

  els.composer.addEventListener('submit', handleComposerSubmit);
  els.composer.addEventListener('click', handleQuickDate);
  els.titleInput.addEventListener('input', hideComposerError);

  els.taskList.addEventListener('click', handleTaskListClick);

  els.filterTabs.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (button) setFilter(button.dataset.filter);
  });

  els.sortSelect.addEventListener('change', () => {
    if (!SORTS.has(els.sortSelect.value)) return;
    state.sort = els.sortSelect.value;
    render();
  });

  els.searchInput.addEventListener('input', () => {
    state.query = els.searchInput.value;
    els.searchClear.hidden = state.query.length === 0;
    render();
  });

  els.searchClear.addEventListener('click', () => clearSearch({ focus: true }));
  els.emptyAction.addEventListener('click', handleEmptyAction);

  els.editClose.addEventListener('click', closeEditDialog);
  els.editCancel.addEventListener('click', closeEditDialog);
  els.editTitle.addEventListener('input', hideEditError);
  els.editForm.addEventListener('submit', handleEditSubmit);

  els.editDialog.addEventListener('click', (event) => {
    if (event.target === els.editDialog) closeEditDialog();
  });

  els.editDialog.addEventListener('close', () => {
    hideEditError();
    const returnId = editTriggerId;
    editingId = null;
    editTriggerId = null;
    if (returnId) {
      window.requestAnimationFrame(() => focusTaskAction(returnId, 'edit'));
    }
  });

  els.toastAction.addEventListener('click', () => {
    const handler = toastActionHandler;
    hideToast();
    if (handler) handler();
  });

  document.addEventListener('keydown', handleGlobalKeydown);

  const themeQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
  themeQuery?.addEventListener?.('change', (event) => {
    if (userChoseTheme) return;
    applyTheme(event.matches ? 'dark' : 'light');
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== 'shiguang.todos') return;
    state.todos = readTodos(storage);
    render();
  });
}

function init() {
  applyTheme(state.theme);
  bindEvents();
  render();
  if (seededDemo) persist();
}

init();
