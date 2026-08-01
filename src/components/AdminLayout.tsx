import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Layers, Users, CalendarDays, Bell, ClipboardList, Settings, Home, Trophy, FileText, Sparkles, QrCode } from 'lucide-react';
import { useAuthContext } from '../lib/AuthProvider';

const navItems = [
  { title: 'Dashboard', path: '/admin', icon: Home },
  { title: 'Participants', path: '/admin/participants', icon: Users },
  { title: 'Events', path: '/admin/events', icon: Layers },
  { title: 'Quizzes', path: '/admin/quizzes', icon: FileText },
  { title: 'Attendance', path: '/admin/attendance', icon: CalendarDays },
  { title: 'QR Scanner', path: '/admin/attendance/scan', icon: QrCode },
  { title: 'Winners', path: '/admin/winners', icon: Trophy },
  { title: 'AI Assistant', path: '/admin/ai', icon: Sparkles },
  { title: 'Announcements', path: '/admin/announcements', icon: Bell },
  { title: 'Notifications', path: '/admin/notifications', icon: ClipboardList },
  { title: 'Reports', path: '/admin/reports', icon: FileText },
  { title: 'Payments', path: '/admin/payments', icon: ClipboardList },
  { title: 'Analytics', path: '/admin/analytics', icon: CalendarDays },
  { title: 'Settings', path: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { user } = useAuthContext();

  const currentPath = useMemo(() => location.pathname, [location.pathname]);

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <header className="rounded-3xl border border-white/60 bg-white/70 px-6 py-4 backdrop-blur-2xl shadow-glass dark:border-white/10 dark:bg-slate-900/70 dark:shadow-glass-dark">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
                <p className="text-xs font-bold uppercase tracking-[0.28em] text-sky-600 dark:text-sky-400">Admin ERP Control</p>
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Sympo Platform Studio</h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-full border border-white/60 bg-white/50 px-4 py-2 text-sm text-slate-700 backdrop-blur-md shadow-sm dark:border-white/10 dark:bg-slate-800/50 dark:text-slate-200">
                <span className="font-bold text-slate-900 dark:text-white">{user?.displayName ?? user?.email}</span>
                <span className="ml-2 rounded-full bg-sky-500/10 px-2 py-0.5 text-xs font-bold text-sky-600 dark:text-sky-400">
                  {user?.role.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="hidden flex-col gap-4 lg:flex">
            <div className="space-y-4 rounded-3xl border border-white/60 bg-white/70 p-5 backdrop-blur-2xl shadow-glass dark:border-white/10 dark:bg-slate-900/70 dark:shadow-glass-dark">
              <p className="px-2 text-xs font-bold uppercase tracking-[0.24em] text-slate-400 dark:text-slate-500">Navigation</p>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = currentPath === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`group relative flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                        active
                          ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/25'
                          : 'text-slate-700 hover:bg-white/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                      }`}
                    >
                      <Icon className={`h-4 w-4 transition-transform group-hover:scale-110 ${active ? 'text-white' : 'text-slate-400 group-hover:text-sky-500 dark:text-slate-500 dark:group-hover:text-sky-400'}`} />
                      {item.title}
                    </Link>
                  );
                })}
              </nav>
            </div>
            <div className="rounded-3xl border border-white/60 bg-white/70 p-5 backdrop-blur-2xl shadow-glass dark:border-white/10 dark:bg-slate-900/70 dark:shadow-glass-dark">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-400 dark:text-slate-500">Quick Operations</p>
              <div className="mt-4 flex flex-col gap-2">
                <Link
                  to="/admin/events"
                  className="rounded-2xl border border-sky-500/30 bg-sky-500/10 px-4 py-2.5 text-center text-xs font-bold text-sky-700 backdrop-blur-md transition hover:bg-sky-500/20 dark:text-sky-300"
                >
                  + Create New Event
                </Link>
                <Link
                  to="/admin/participants"
                  className="rounded-2xl border border-white/60 bg-white/60 px-4 py-2.5 text-center text-xs font-bold text-slate-800 backdrop-blur-md transition hover:bg-white dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-200"
                >
                  Manage Participants
                </Link>
              </div>
            </div>
          </aside>

          <main className="space-y-6">{children}</main>
        </div>
      </div>
    </div>
  );
}

