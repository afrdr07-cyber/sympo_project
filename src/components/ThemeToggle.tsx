import { Moon, SunMedium } from 'lucide-react';
import { useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

export default function ThemeToggle() {
  const darkMode = useAppStore((state) => state.darkMode);
  const setDarkMode = useAppStore((state) => state.setDarkMode);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      document.body.classList.add('dark');
      root.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
      root.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <button
      type="button"
      aria-label="Toggle theme"
      onClick={() => setDarkMode(!darkMode)}
      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
    >
      {darkMode ? <SunMedium size={18} /> : <Moon size={18} />}
      {darkMode ? 'Light' : 'Dark'}
    </button>
  );
}
