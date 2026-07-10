import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ListChecks, UserCheck2, AlertTriangle, TrendingUp, ArrowUpRight } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import { PriorityBadge, StatusBadge } from '../components/Badge';
import Avatar from '../components/Avatar';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/tasks/stats'), api.get('/tasks')])
      .then(([s, t]) => {
        setStats(s.data);
        setTasks(t.data.tasks.slice(0, 6));
      })
      .finally(() => setLoading(false));
  }, []);

  const doneCount = stats?.byStatus?.find((s) => s.status === 'done')?.count || 0;
  const completionRate = stats?.total ? Math.round((doneCount / stats.total) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto animate-fadeUp">
      <div className="mb-7">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-1">
          Welcome back, {user?.name?.split(' ')[0]}
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Here's what's happening across your workspace.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-100 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total tasks" value={stats.total} icon={ListChecks} tint="accent" />
          <StatCard label="Assigned to me" value={stats.myTasks} icon={UserCheck2} tint="success" />
          <StatCard label="Overdue" value={stats.overdue} icon={AlertTriangle} tint="danger" />
          <StatCard label="Completion rate" value={`${completionRate}%`} icon={TrendingUp} tint="warning" />
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">Recent tasks</h3>
        <Link
          to="/board"
          className="text-sm font-semibold text-accent hover:underline flex items-center gap-1"
        >
          Open board <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="rounded-2xl border border-cloud-border dark:border-ink-border bg-cloud-soft dark:bg-ink-soft shadow-card dark:shadow-card-dark overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 rounded-lg bg-slate-100 dark:bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">
            No tasks yet. Head to the board to create your first one.
          </div>
        ) : (
          <ul className="divide-y divide-cloud-border dark:divide-ink-border">
            {tasks.map((t) => (
              <li key={t.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">{t.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{t.team_name || 'No team'}</p>
                </div>
                <StatusBadge status={t.status} />
                <PriorityBadge priority={t.priority} />
                {t.assignee_name ? (
                  <Avatar name={t.assignee_name} color={t.assignee_color} size={26} />
                ) : (
                  <div className="h-6.5 w-6.5 rounded-full border border-dashed border-slate-300 dark:border-slate-600" />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
