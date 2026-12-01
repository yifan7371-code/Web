import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main className="todo-card">
      <header className="todo-header">
        <h1>404 页面未找到</h1>
      </header>
      <p>当前地址没有对应的页面。</p>
      <Link className="page-link" to="/">
        返回首页
      </Link>
    </main>
  );
}
