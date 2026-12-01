import { useEffect, useRef, useState } from 'react';
import {
  addTodo,
  deleteTodo,
  restoreTodos,
  toggleTodo,
  updateTodo,
} from '../todo';
import type { Filter, Todo } from '../todo';
import { useTheme } from '../theme';
import { TodoForm } from '../components/TodoForm';
import { TodoList } from '../components/TodoList';

const STORAGE_KEY = 'todos';
const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '进行中' },
  { value: 'completed', label: '已完成' },
];

interface AppState {
  todos: readonly Todo[];
  text: string;
  message: string;
}

function loadTodos(): Pick<AppState, 'todos' | 'message'> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data: unknown = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(data)) {
      return { todos: [], message: '保存内容不完整，只恢复了可用任务。' };
    }
    const todos = restoreTodos(data);
    return {
      todos,
      message:
        todos.length === data.length
          ? ''
          : '保存内容不完整，只恢复了可用任务。',
    };
  } catch {
    return {
      todos: [],
      message: '未能恢复已保存的任务，请检查浏览器存储。',
    };
  }
}

function matchesFilter(todo: Todo, filter: Filter): boolean {
  if (filter === 'active') return !todo.completed;
  if (filter === 'completed') return todo.completed;
  return true;
}

export function TodoPage() {
  const { theme, setTheme } = useTheme();
  const [state, setState] = useState<AppState>(() => ({
    ...loadTodos(),
    text: '',
  }));
  const [filter, setFilter] = useState<Filter>('all');
  const { todos, text, message } = state;
  const inputRef = useRef<HTMLInputElement>(null);
  const lastPersisted = useRef(todos);

  useEffect(() => {
    // 初次读取时不覆盖旧存储，后续只写入已提交的新列表。
    if (lastPersisted.current === todos) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
      lastPersisted.current = todos;
    } catch (error) {
      console.error('Todo 保存失败：', error);
      setState((prev) =>
        prev.todos === todos
          ? {
              ...prev,
              message: '页面已更新，但未能保存，刷新可能丢失本次修改。',
            }
          : prev,
      );
    }
  }, [todos]);

  useEffect(() => {
    if (
      import.meta.env.DEV &&
      new URLSearchParams(location.search).has('debug')
    ) {
      console.log('[Todo State]', JSON.stringify(todos));
    }
  }, [todos]);

  function handleTextChange(text: string) {
    setState((prev) => ({ ...prev, text }));
  }

  function handleAdd() {
    setState((prev) => {
      const todos = addTodo(prev.todos, prev.text);
      if (todos === prev.todos) {
        return {
          ...prev,
          message:
            '请输入 1～200 个字符，不能包含 script 标签；编号已满时也无法添加。',
        };
      }
      return { ...prev, todos, text: '', message: '已添加。' };
    });
    inputRef.current?.focus();
  }

  function handleToggle(id: number) {
    setState((prev) => {
      const todos = toggleTodo(prev.todos, id);
      return todos === prev.todos
        ? prev
        : { ...prev, todos, message: '已更新状态。' };
    });
  }

  function handleDelete(id: number) {
    setState((prev) => {
      const todos = deleteTodo(prev.todos, id);
      return todos === prev.todos
        ? prev
        : { ...prev, todos, message: '已删除。' };
    });
    inputRef.current?.focus();
  }

  function handleEdit(id: number, text: string) {
    setState((prev) => {
      const todos = updateTodo(prev.todos, id, text);
      if (todos === prev.todos) {
        return { ...prev, message: '内容不合法，已保留原内容。' };
      }
      return { ...prev, todos, message: '已修改。' };
    });
  }

  const visibleTodos = todos.filter((todo) => matchesFilter(todo, filter));
  const completedCount = todos.filter((todo) => todo.completed).length;
  const emptyMessage = todos.length
    ? '当前筛选下没有待办事项。'
    : '还没有待办事项。';

  return (
    <main className="todo-card">
      <header className="todo-header">
        <h1>待办清单</h1>
        <button
          type="button"
          className="action-btn"
          aria-pressed={theme === 'dark'}
          onClick={() =>
            setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
          }
        >
          深色主题
        </button>
      </header>
      <TodoForm
        text={text}
        inputRef={inputRef}
        onTextChange={handleTextChange}
        onAdd={handleAdd}
      />
      <p id="todo-message" className="todo-message" role="status">
        {message}
      </p>
      <div id="todo-filters" className="todo-filters" aria-label="筛选待办">
        {filters.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            data-filter={value}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <p id="todo-count" className="todo-count">
        共 {todos.length} 项，已完成 {completedCount} 项
      </p>
      <TodoList
        todos={visibleTodos}
        onToggle={handleToggle}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />
      {visibleTodos.length === 0 && (
        <p id="todo-empty" className="todo-empty">
          {emptyMessage}
        </p>
      )}
    </main>
  );
}
