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
      title={dark ? 'Paper mode' : 'Late-night dark mode'}
      className="key-btn px-3 py-2 text-sm bg-[var(--card)] text-[var(--ink)] hover:bg-[var(--pastel-yellow)] dark:hover:bg-[var(--card-hover)]"
      style={{ transform: dark ? 'rotate(3deg)' : 'rotate(-4deg)' }}
    >
      {dark ? (
        <>
          <Sun size={18} className="text-[var(--orange)]" strokeWidth={2.5} />
          <span className="hidden sm:inline font-[var(--font-mono)] text-xs">PAPER</span>
        </>
      ) : (
        <>
          <Moon size={18} className="text-[var(--ink)]" strokeWidth={2.5} />
          <span className="hidden sm:inline font-[var(--font-mono)] text-xs">DARK</span>
        </>
      )}
    </button>
  );
}
