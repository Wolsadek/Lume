'use client';

import { useEffect, useState } from 'react';

const key = 'lume-theme';

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState('light');
  useEffect(() => {
    const saved = localStorage.getItem(key);
    const next = saved === 'dark' ? 'dark' : 'light';
    setTheme(next); applyTheme(next);
  }, []);
  function toggle() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next); localStorage.setItem(key, next); applyTheme(next);
  }
  return <button className="theme-toggle" type="button" onClick={toggle} aria-pressed={theme === 'dark'} aria-label={`Usar tema ${theme === 'light' ? 'escuro' : 'claro'}`}>
    <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span><span>{theme === 'light' ? 'Escuro' : 'Claro'}</span>
  </button>;
}
