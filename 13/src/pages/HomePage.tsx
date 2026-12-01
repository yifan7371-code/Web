import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <main className="todo-card">
      <header className="todo-header">
        <h1>Todo V4.0 RC</h1>
      </header>
      <p>记录待办事项，按完成状态查看任务。</p>
      <Link className="page-link" to="/todos">
        进入待办清单
      </Link>
    </main>
  );
}
