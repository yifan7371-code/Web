import { test, expect } from 'vitest';
import { addTodo, deleteTodo, toggleTodo, updateTodo } from '../src/todo';
import type { Todo } from '../src/todo';

test('正常添加，文本和初始状态正确', () => {
  const todos = addTodo([], '学习TS');
  expect(todos.length).toBe(1);
  expect(todos[0].text).toBe('学习TS');
  expect(todos[0].completed).toBe(false);
  expect(todos[0].id).toBe(1);
});

test('纯空格不添加，也不改变原任务', () => {
  const todos: Todo[] = [{ id: 1, text: '原任务', completed: true }];
  expect(addTodo(todos, '   ')).toBe(todos);
  expect(todos).toEqual([{ id: 1, text: '原任务', completed: true }]);
});

test('空字符串不添加', () => {
  const todos: Todo[] = [];
  expect(addTodo(todos, '')).toBe(todos);
});

test('只切换指定任务，能够从完成状态切回来', () => {
  const todos: Todo[] = [
    { id: 1, text: '学习TS', completed: false },
    { id: 2, text: '写测试', completed: false },
  ];
  const toggled = toggleTodo(todos, 1);
  expect(toggled[0].completed).toBe(true);
  expect(toggled[1]).toEqual({ id: 2, text: '写测试', completed: false });
  expect(toggleTodo(toggled, 1)[0].completed).toBe(false);
});

test('不存在的编号不报错，原数据不变', () => {
  const todos: Todo[] = [{ id: 1, text: '学习TS', completed: false }];
  expect(toggleTodo(todos, 999)).toBe(todos);
  expect(todos).toEqual([{ id: 1, text: '学习TS', completed: false }]);
});

test('有效操作产生新数组，编辑与切换只替换目标对象', () => {
  const original = Object.freeze({ id: 1, text: '原任务', completed: false });
  const other = Object.freeze({ id: 2, text: '保留任务', completed: true });
  const before = Object.freeze([original, other]);

  const added = addTodo(before, '新任务');
  const toggled = toggleTodo(added, 1);
  const edited = updateTodo(toggled, 1, '修改后');
  const deleted = deleteTodo(edited, 2);

  expect(added).not.toBe(before);
  expect(toggled).not.toBe(added);
  expect(edited).not.toBe(toggled);
  expect(deleted).not.toBe(edited);
  expect(toggled[0]).not.toBe(original);
  expect(edited[0]).not.toBe(toggled[0]);
  expect(edited[1]).toBe(other);
  expect(before).toEqual([
    { id: 1, text: '原任务', completed: false },
    { id: 2, text: '保留任务', completed: true },
  ]);
  expect(deleted).toEqual([
    { id: 1, text: '修改后', completed: true },
    { id: 3, text: '新任务', completed: false },
  ]);
});
