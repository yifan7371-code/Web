import type { FormEvent, RefObject } from 'react';

interface TodoFormProps {
  text: string;
  inputRef: RefObject<HTMLInputElement>;
  onTextChange: (text: string) => void;
  onAdd: () => void;
}

export function TodoForm({
  text,
  inputRef,
  onTextChange,
  onAdd,
}: TodoFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onAdd();
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="todo-input">待办事项</label>
      <div className="todo-controls">
        <input
          ref={inputRef}
          id="todo-input"
          type="text"
          placeholder="添加一件待办…"
          value={text}
          onChange={(event) => onTextChange(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && event.nativeEvent.isComposing)
              event.preventDefault();
          }}
        />
        <button type="submit" id="add-btn">
          添加
        </button>
      </div>
    </form>
  );
}
