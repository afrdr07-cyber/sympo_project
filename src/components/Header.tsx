import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, LogOut, UserCircle2, Volume2, VolumeX } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useAuthContext } from '../lib/AuthProvider';
import { soundEngine } from '../lib/soundEngine';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Events', href: '/events' },
  { label: 'Winners', href: '/winners' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(soundEngine.getMuted());
  const { user, logout } = useAuthContext();

  const handleToggleSound = () => {
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
    if (!muted) {
      soundEngine.playClick();
    }
  };

  return (
    <header className="sticky top-4 z-50 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="rounded-full border border-sky-400/30 bg-white/70 px-4 py-3 backdrop-blur-2xl shadow-glass transition-all duration-300 dark:border-white/15 dark:bg-slate-900/80 dark:shadow-glass-dark sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            onMouseEnter={() => soundEngine.playHover()}
            onClick={() => soundEngine.playClick()}
            className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white group"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-sky-500 via-blue-600 to-purple-600 text-xs font-black text-white shadow-lg shadow-sky-500/30 group-hover:scale-105 transition-transform">
              S
              <span className="absolute -inset-0.5 rounded-full bg-sky-400/40 blur-sm -z-10 group-hover:opacity-100 opacity-0 transition-opacity" />
            </span>
            <span className="flex items-center gap-1.5">
              Sympo<span className="text-sky-500">.</span>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                Live
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border border-white/40 bg-white/40 px-3 py-1.5 text-sm font-medium text-slate-700 backdrop-blur-md dark:border-white/10 dark:bg-slate-800/40 dark:text-slate-200 lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                onMouseEnter={() => soundEngine.playHover()}
                onClick={() => soundEngine.playClick()}
                className="relative rounded-full px-4 py-1.5 transition-all hover:bg-white/60 hover:text-sky-600 dark:hover:bg-white/10 dark:hover:text-sky-400 group"
              >
                {item.label}
                {/* Laser beam underline effect */}
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-sky-400 to-purple-500 rounded-full group-hover:w-3/4 transition-all duration-300 shadow-sm shadow-sky-400" />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Audio Toggle Button */}
            <button
              type="button"
              onClick={handleToggleSound}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sky-400/30 bg-sky-500/10 text-sky-600 dark:text-sky-400 hover:bg-sky-500/20 transition"
              title={isMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} className="animate-pulse" />}
            </button>

            <ThemeToggle />

            {user ? (
              <div className="hidden items-center gap-3 lg:flex">
                <Link
                  to={user.role === 'participant' ? '/dashboard' : '/admin'}
                  className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/60 px-4 py-2 text-sm font-semibold text-slate-900 backdrop-blur-md shadow-sm transition-all hover:bg-white/90 dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-100 dark:hover:bg-slate-700/80"
                >
                  <UserCircle2 size={16} className="text-sky-500" />
                  {user.displayName || user.email}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    logout();
                  }}
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/80 bg-slate-100/80 px-4 text-xs font-semibold text-slate-700 backdrop-blur-md transition hover:bg-rose-50 hover:text-rose-600 dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-rose-900/30 dark:hover:text-rose-400"
                >
                  <LogOut size={14} />
                  Sign out
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  onMouseEnter={() => soundEngine.playHover()}
                  onClick={() => soundEngine.playClick()}
                  className="hidden rounded-full border border-slate-200/80 bg-white/60 px-4 py-2 text-sm font-semibold text-slate-900 backdrop-blur-md transition hover:bg-white/90 dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-100 dark:hover:bg-slate-700 lg:inline-flex"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onMouseEnter={() => soundEngine.playHover()}
                  onClick={() => soundEngine.playClick()}
                  className="hidden rounded-full bg-gradient-to-r from-sky-500 via-blue-600 to-purple-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-sky-500/25 transition-all hover:shadow-lg hover:shadow-sky-500/40 hover:scale-105 lg:inline-flex"
                >
                  Register Now
                </Link>
              </>
            )}
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-white/60 text-slate-700 backdrop-blur-md transition hover:bg-white dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-100 dark:hover:bg-slate-700 lg:hidden"
              onClick={() => {
                soundEngine.playClick();
                setMenuOpen(!menuOpen);
              }}
              aria-label="Toggle navigation menu"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div className="mt-3 border-t border-white/40 pt-4 dark:border-white/10 lg:hidden">
            <div className="space-y-2">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="block rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-white/60 dark:text-slate-200 dark:hover:bg-white/10"
                  onClick={() => {
                    soundEngine.playClick();
                    setMenuOpen(false);
                  }}
                >
                  {item.label}
                </a>
              ))}
              {user ? (
                <div className="pt-2 space-y-2">
                  <Link
                    to={user.role === 'participant' ? '/dashboard' : '/admin'}
                    className="block rounded-2xl bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100"
                    onClick={() => setMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                    }}
                    className="block w-full rounded-2xl bg-rose-500/10 px-4 py-2.5 text-left text-sm font-semibold text-rose-600 dark:text-rose-400"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="pt-2 space-y-2">
                  <Link
                    to="/login"
                    className="block rounded-2xl bg-white/80 px-4 py-2.5 text-center text-sm font-semibold text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100"
                    onClick={() => setMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="block rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-md shadow-sky-500/25"
                    onClick={() => setMenuOpen(false)}
                  >
                    Register Now
                  </Link>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
