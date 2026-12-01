export interface Todo {
  readonly id: number;
  readonly text: string;
  readonly completed: boolean;
}

export type Filter = 'all' | 'active' | 'completed';
export const MAX_TEXT_LENGTH = 200;

export function isValidId(id: unknown): id is number {
  return typeof id === 'number' && Number.isSafeInteger(id) && id > 0;
}

export function parseTodoId(raw: string | undefined): number | null {
  if (raw === undefined || raw.trim() === '') return null;
  const id = Number(raw);
  return isValidId(id) ? id : null;
}

export function isFilter(value: unknown): value is Filter {
  return value === 'all' || value === 'active' || value === 'completed';
}

export function normalizeText(text: unknown): string | null {
  if (typeof text !== 'string') return null;
  const value = text.trim();
  if (value === '' || value.length > MAX_TEXT_LENGTH) return null;
  // 数据层拒绝 script 标签，页面通过 JSX 文本表达式展示。
  if (/<\s*script\b/i.test(value)) return null;
  return value;
}

// 有效操作返回新数组，无效操作保留原引用。
export function addTodo(
  todos: readonly Todo[],
  text: unknown,
): readonly Todo[] {
  const value = normalizeText(text);
  if (value === null) return todos;
  let maxId = 0;
  for (const todo of todos) maxId = Math.max(maxId, todo.id);
  const id = maxId + 1;
  if (!isValidId(id)) return todos;
  return [...todos, { id, text: value, completed: false }];
}

export function toggleTodo(
  todos: readonly Todo[],
  id: unknown,
): readonly Todo[] {
  if (!isValidId(id) || !todos.some((todo) => todo.id === id)) return todos;
  return todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo,
  );
}

export function deleteTodo(
  todos: readonly Todo[],
  id: unknown,
): readonly Todo[] {
  if (!isValidId(id) || !todos.some((todo) => todo.id === id)) return todos;
  return todos.filter((todo) => todo.id !== id);
}

export function updateTodo(
  todos: readonly Todo[],
  id: unknown,
  text: unknown,
): readonly Todo[] {
  if (!isValidId(id)) return todos;
  const value = normalizeText(text);
  if (value === null || !todos.some((todo) => todo.id === id)) return todos;
  return todos.map((todo) =>
    todo.id === id ? { ...todo, text: value } : todo,
  );
}

export function isTodo(value: unknown): value is Todo {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    isValidId(value.id) &&
    'text' in value &&
    normalizeText(value.text) !== null &&
    'completed' in value &&
    typeof value.completed === 'boolean'
  );
}

export function restoreTodos(data: unknown): Todo[] {
  if (!Array.isArray(data)) return [];
  const items: unknown[] = data;
  const todos: Todo[] = [];
  for (const item of items) {
    if (!isTodo(item) || todos.some((todo) => todo.id === item.id)) continue;
    todos.push({
      id: item.id,
      text: item.text.trim(),
      completed: item.completed,
    });
  }
  return todos;
}
