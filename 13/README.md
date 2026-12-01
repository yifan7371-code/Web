# 第13周 Todo V4.0 RC

基于第12周的 React + TypeScript 待办清单，使用 React Router v6。首页为 `/`，待办页为 `/todos`，其余路径显示 404 页面。

## 运行

```sh
npm ci
npm run dev
```

打开终端给出的本地地址。待办页可切换主题，应用内导航保留主题。返回待办页时，已保存的任务从同源 `localStorage` 的 `todos` 恢复，输入草稿和筛选重新初始化。整页刷新时主题回到浅色。开发模式访问 `/todos?debug` 可在控制台查看 `[Todo State]` 快照。

## 验收

```sh
npx tsc --noEmit
npm run build
npm run preview
```

使用预览命令输出的地址检查 `dist`。回归检查可运行 `npm run test` 和 `npm run lint:all`。

## 代码位置

- `src/main.ts` 挂载 React 和 ThemeProvider。`src/App.tsx` 设置三个路由和公共导航。
- `src/pages/TodoPage.tsx` 管理任务、输入、筛选和持久化，复用 `src/components/` 下的 TodoForm、TodoList 和 TodoItem。
- `src/todo.ts` 保留输入、编号及存储数据校验。新增、切换、删除、编辑成功时返回新数组，非法操作返回原引用。
- `tests/` 保留第10周回归场景，并检查数组及任务对象没有被原地改动。
