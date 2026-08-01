import { Link } from 'react-router-dom';
import Button from '../components/ui/button';

export default function NotFoundPage() {
  return (
    <section className="flex min-h-[60vh] items-center justify-center py-16">
      <div className="space-y-6 rounded-[2rem] border border-slate-200 bg-white p-10 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm uppercase tracking-[0.28em] text-sky-600">Page not found</p>
        <h1 className="text-4xl font-semibold text-slate-900 dark:text-white">404</h1>
        <p className="max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-400">
          The page you were looking for does not exist. Use the navigation to return to the dashboard or homepage.
        </p>
        <Link to="/">
          <Button>Back to home</Button>
        </Link>
      </div>
    </section>
  );
}
