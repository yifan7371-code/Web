import { createElement, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ThemeProvider } from './theme';
import './style.css';

const root = document.getElementById('root');
if (!root) throw new Error('缺少 React 挂载容器 #root');

const appTitle = import.meta.env.VITE_APP_TITLE;
if (appTitle) document.title = appTitle;
const app = createElement(ThemeProvider, { children: createElement(App) });
createRoot(root).render(createElement(StrictMode, null, app));
