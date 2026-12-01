import type { Todo } from '../todo';
import { useTheme } from '../theme';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onEdit: (id: number, text: string) => void;
}

export function TodoItem({ todo, onToggle, onDelete, onEdit }: TodoItemProps) {
  const { theme } = useTheme();
  const { id, text, completed } = todo;

  function handleEdit() {
    const value = window.prompt('修改任务', text);
    if (value !== null) onEdit(id, value);
  }

  return (
    <li
      className={completed ? 'todo-item is-completed' : 'todo-item'}
      data-id={id}
      data-theme={theme}
    >
      <label className="todo-content">
        <input
          type="checkbox"
          id={`todo-${id}`}
          checked={completed}
          aria-label={`切换任务完成状态：${text}`}
          onChange={() => onToggle(id)}
        />
        <span>
          <span className="todo-text">{text}</span>
          <span className="todo-state">{completed ? '已完成' : '进行中'}</span>
        </span>
      </label>
      <button
        type="button"
        className="action-btn"
        aria-label={`编辑任务：${text}`}
        onClick={handleEdit}
      >
        <span>编辑</span>
      </button>
      <button
        type="button"
        className="action-btn"
        aria-label={`删除任务：${text}`}
        onClick={() => onDelete(id)}
      >
        <span>删除</span>
      </button>
    </li>
  );
}
