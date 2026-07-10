import { NavLink } from 'react-router-dom';
import { LayoutGrid, KanbanSquare, Users2, ShieldCheck, Workflow, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const linkBase =
  'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150';
const linkActive = 'bg-accent text-white shadow-glow';
const linkInactive =
  'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-800 dark:hover:text-slate-200';

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();

  const items = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
    { to: '/board', label: 'Task Board', icon: KanbanSquare },
    { to: '/teams', label: 'Teams', icon: Users2 },
  ];
  if (user?.role === 'admin') {
    items.push({ to: '/admin', label: 'Members & Roles', icon: ShieldCheck });
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}
      <aside
        className={`fixed lg:static z-40 inset-y-0 left-0 w-64 shrink-0 bg-cloud-soft dark:bg-ink-soft border-r border-cloud-border dark:border-ink-border flex flex-col transition-transform duration-200 ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-cloud-border dark:border-ink-border">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center">
              <Workflow className="h-4.5 w-4.5 text-white" size={18} />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-slate-900 dark:text-white">
              TaskFlow
            </span>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 focus-ring rounded p-1">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkInactive}`}
            >
              <Icon size={18} strokeWidth={2.2} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 mx-3 mb-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-cloud-border dark:border-ink-border">
          <p className="text-xs font-mono text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
            Signed in as
          </p>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 capitalize">{user?.role}</p>
        </div>
      </aside>
    </>
  );
}
