import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('coderx-theme', next ? 'dark' : 'light');
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to sketchbook paper mode' : 'Switch to Hack Club dark mode'}
      title={dark ? 'light paper' : 'dark mode'}
      className="key-btn px-3 py-1.5 text-xs font-[var(--font-mono)]"
      style={{ '--key-deep': '3px', transform: dark ? 'rotate(3deg)' : 'rotate(-4deg)' } as React.CSSProperties}
    >
      {dark ? (
        <>
          <Sun size={16} className="text-[var(--orange)]" strokeWidth={2.5} />
          <span className="hidden sm:inline">paper</span>
        </>
      ) : (
        <>
          <Moon size={16} className="text-[var(--ink)]" strokeWidth={2.5} />
          <span className="hidden sm:inline">dark</span>
        </>
      )}
    </button>
  );
}
