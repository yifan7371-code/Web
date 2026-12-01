# 第 13 周 Todo V4.0 RC 验收与协作材料

第 13 周项目位于 [13/](../../13/)。根据实验 PPT 完成三条路由，在 Vite 实际打印的 `http://127.0.0.1:4173/` 上验证 `dist`。浏览器测试使用独立上下文和示例任务，旧数据检查使用第 12 周的 `{ id, text, completed }` 结构。

## 任务一　路由接入与页面映射

| 文件 | 改动与用途 |
| --- | --- |
| `package.json`、`package-lock.json` | 安装并锁定 React Router v6。本次解析的 `react-router-dom` 为 `6.30.6`。 |
| `src/App.tsx` | 在 `BrowserRouter` 内配置三个路由和公共导航，用 `useTheme` 给页面外层设置主题。 |
| `src/pages/HomePage.tsx` | 展示版本和进入待办清单的入口。 |
| `src/pages/TodoPage.tsx` | 从 `src/components/TodoApp.tsx` 迁移任务、草稿、筛选和读写逻辑。原组件文件随迁移移除。复用 TodoForm、TodoList、TodoItem 和 `src/todo.ts`。 |
| `src/pages/NotFoundPage.tsx` | 展示未知路径的兜底视图，提供返回首页的链接。 |
| `src/main.ts` | 在现有 `createRoot` 和 `StrictMode` 挂载流程中，将 ThemeProvider 的子元素换成 `App`。 |
| `src/style.css` | 增加导航高亮和链接样式，适配已有浅色和深色主题。 |
| `index.html` | 更新版本标题，显式声明空图标以避免浏览器请求缺失的 `favicon.ico`。 |
| `README.md` | 更新运行、验证、路由与状态行为说明。 |

### 实际路由与导航代码

`src/App.tsx` 中的渲染代码如下。两个 `NavLink` 都使用 `end`，当前项由 React Router 设置 `aria-current="page"`，CSS 以该属性显示高亮。

```tsx
export function App() {
  const { theme } = useTheme();

  return (
    <BrowserRouter>
      <div className="todo-page" data-theme={theme}>
        <nav className="site-nav" aria-label="主导航">
          <NavLink to="/" end>
            首页
          </NavLink>
          <NavLink to="/todos" end>
            待办
          </NavLink>
        </nav>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/todos" element={<TodoPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
```

首页与 404 页分别提供页面内的 `Link`。

```tsx
// src/pages/HomePage.tsx
<Link className="page-link" to="/todos">
  进入待办清单
</Link>

// src/pages/NotFoundPage.tsx
<Link className="page-link" to="/">
  返回首页
</Link>
```

`src/main.ts` 在路由之前挂载同一个 ThemeProvider。

```ts
const app = createElement(ThemeProvider, { children: createElement(App) });
createRoot(root).render(createElement(StrictMode, null, app));
```

## 任务二　类型检查、构建与生产预览

| 执行项 | 实测结果 | 原始记录 |
| --- | --- | --- |
| `npm install react-router-dom@6` | 联网安装退出码 0。依赖审计报告列出 15 项发现。 | [安装输出](logs/install.txt) |
| `npx tsc --noEmit` | 退出码 0，命令本身无输出。 | [类型检查输出](logs/typecheck.txt) |
| `npm run build` | Vite 5.4.21 处理 42 个模块，退出码 0。生成 HTML、CSS 和 JS。 | [构建输出](logs/build.txt) · [dist 清单](logs/dist.txt) |
| `npm run preview` | 实际监听 `http://127.0.0.1:4173/`。浏览器加载了 `/assets/` 下的构建资源。 | [预览输出](logs/preview.txt) |
| `npm run test` | 2 个测试文件，23 项通过，退出码 0。 | [Vitest 输出](logs/test.txt) |
| `npm run lint:all` | 退出码 0，无 ESLint 诊断。 | [ESLint 输出](logs/lint.txt) |

### 浏览器验证

| 操作 | 实测表现 |
| --- | --- |
| 打开 `/` 并点击「进入待办清单」 | 首页标题为 Todo V4.0 RC。进入 `/todos` 后显示待办清单，导航从仅高亮首页变为仅高亮待办。 |
| 经公共导航往返首页和待办页 | 文档标记和 `performance.timeOrigin` 相同。网络记录在站内往返和历史导航期间只有最初的一个 HTML 文档请求。 |
| 访问 `/week13/unmatched-route` | Vite 的 SPA 回退返回 HTTP 200，React 渲染「404 页面未找到」。两项导航均不高亮，点击「返回首页」留在同一文档内。 |
| 新增、编辑、删除、完成切换 | 空白输入被拒绝。新增内容去除首尾空格，编辑对话框载入旧值，保存后更新文本。完成状态可以双向切换，删除后计数为 2 项、已完成 1 项。 |
| 选择全部、进行中和已完成 | 三个视图各自显示符合条件的任务，计数仍统计全部任务。 |
| 深色主题和草稿下进入首页，再回到待办页 | 首页和返回后的待办页都保持深色。两条已保存任务恢复，完成状态保留。草稿清空，筛选恢复「全部」。 |
| 使用浏览器后退、前进 | 后退到 `/` 显示首页，前进到 `/todos` 显示待办及其任务，主题保持深色。 |
| 直接刷新 `/todos` | 请求了新的 HTML 文档，仍显示待办页。两条任务及完成状态恢复，主题重新初始化为浅色。 |
| 放入符合第 12 周结构的存储数据 | 恢复有效已完成任务，忽略重复编号和非法完成字段，显示部分恢复提示。只读取时原存储值保持原样。 |
| 复验浏览器错误 | 对最终产物的隔离环境验收中没有页面脚本异常或控制台错误。 |

浏览器断言及观测值共 14 项，详见 [实际浏览器记录](logs/browser.json)。

### 截图

| 内容 | 实际文件 |
| --- | --- |
| 首页与首页高亮 | [01-home.png](screenshots/01-home.png) |
| 待办页，往返后仍为深色，草稿为空且筛选恢复「全部」 | [02-todos.png](screenshots/02-todos.png) |
| 未知路径及返回首页入口 | [03-not-found.png](screenshots/03-not-found.png) |
| 生产预览中刷新 `/todos`，任务仍在且主题恢复浅色 | [04-preview-refresh.png](screenshots/04-preview-refresh.png) |
| 真实终端中的类型检查、成功构建与产物清单 | [05-build-terminal.png](screenshots/05-build-terminal.png) |

### 错误、处理位置与复验

- 默认 npm 沙箱使用离线缓存，安装遇到 `ENOTCACHED`。在允许联网的环境重跑同一安装命令，退出码 0。[安装输出](logs/install.txt)
- 首次生产构建在 Vite 加载 `vite.config.ts` 时遇到 `spawn EPERM`，堆栈显示 esbuild 子进程启动被拒。处理位置是构建执行环境。沙箱外运行同一份配置后构建成功。[失败输出](logs/build-sandbox-error.txt) · [成功输出](logs/build.txt)
- 初次预览访问时，浏览器对缺失的 `favicon.ico` 发出请求并收到 404。在 `index.html` 加入空图标声明后重新构建，最终浏览器验收中无此错误。[初次错误](logs/browser-initial-console.txt) · [复验](logs/browser.json)
- **课件演练**。在临时副本内把 `src/App.tsx` 第 4 行的 `./pages/TodoPage` 写成 `./pages/TodoPages`。构建的类型检查阶段报 `TS2307`，退出码 2。恢复正确路径后生成 `dist`，退出码 0。最终项目的 `App.tsx` 在演练前后哈希一致。[演练前](logs/drill-before.txt) · [修复后](logs/drill-after.txt)

## 任务三　架构建议与学生审查

本次实际请求中的架构提问原文如下。

> 最后，基于实际 `App.tsx` 和 ThemeProvider 挂载位置，单独分析「只有三个路由时，是否值得把路由配置抽到独立文件」。说明它能解决什么具体问题、会增加多少结构复杂度，以及单纯移动路由声明和改变组件挂载位置分别会怎样影响 Todo 与主题状态。这个环节只输出建议，保留原文供协作记录引用，由我决定是否采纳。

[AI 的路由组织建议原文](路由组织建议.md)

AI 完成了第 12 周源码复制、第 13 周代码修改、命令与浏览器验证、课件演练、证据整理和架构分析。学生本人的修改内容与原因、独立审查、采纳判断和一句话总结由本人补充。
