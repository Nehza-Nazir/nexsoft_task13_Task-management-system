import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import { RoleBadge } from '../components/Badge';
import { Sun, Moon } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="max-w-2xl mx-auto animate-fadeUp">
      <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-6">Profile</h2>

      <div className="rounded-2xl bg-cloud-soft dark:bg-ink-soft border border-cloud-border dark:border-ink-border p-6 shadow-card dark:shadow-card-dark mb-5">
        <div className="flex items-center gap-4">
          <Avatar name={user?.name} color={user?.avatar_color} size={64} />
          <div>
            <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">{user?.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
            <div className="mt-1.5">
              <RoleBadge role={user?.role} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-cloud-soft dark:bg-ink-soft border border-cloud-border dark:border-ink-border p-6 shadow-card dark:shadow-card-dark">
        <h3 className="font-display font-semibold text-slate-900 dark:text-white mb-1">Appearance</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Switch between light and dark mode.</p>
        <div className="flex gap-3">
          <button
            onClick={() => theme !== 'light' && toggleTheme()}
            className={`flex-1 flex flex-col items-center gap-2 py-4 rounded-xl border-2 transition-colors ${
              theme === 'light' ? 'border-accent bg-accent/5' : 'border-cloud-border dark:border-ink-border'
            }`}
          >
            <Sun size={20} className={theme === 'light' ? 'text-accent' : 'text-slate-400'} />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Light</span>
          </button>
          <button
            onClick={() => theme !== 'dark' && toggleTheme()}
            className={`flex-1 flex flex-col items-center gap-2 py-4 rounded-xl border-2 transition-colors ${
              theme === 'dark' ? 'border-accent bg-accent/5' : 'border-cloud-border dark:border-ink-border'
            }`}
          >
            <Moon size={20} className={theme === 'dark' ? 'text-accent' : 'text-slate-400'} />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Dark</span>
          </button>
        </div>
      </div>
    </div>
  );
}
