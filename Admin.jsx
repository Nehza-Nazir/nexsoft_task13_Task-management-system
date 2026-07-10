import { useEffect, useState } from 'react';
import { Trash2, ShieldCheck } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import { RoleBadge } from '../components/Badge';

const ROLES = ['admin', 'manager', 'member'];

export default function Admin() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => api.get('/users').then(({ data }) => setUsers(data.users));

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, []);

  const handleRoleChange = async (userId, role) => {
    setError('');
    try {
      await api.patch(`/users/${userId}/role`, { role });
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not update role.');
    }
  };

  const handleDelete = async (userId) => {
    if (!confirm('Remove this member from the workspace?')) return;
    try {
      await api.delete(`/users/${userId}`);
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not remove this member.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fadeUp">
      <div className="flex items-center gap-2.5 mb-1">
        <ShieldCheck className="text-accent" size={22} />
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Members &amp; Roles</h2>
      </div>
      <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
        Admins manage everything. Managers create teams and assign tasks. Members work their assigned tasks.
      </p>

      {error && (
        <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">{error}</div>
      )}

      <div className="rounded-2xl border border-cloud-border dark:border-ink-border bg-cloud-soft dark:bg-ink-soft shadow-card dark:shadow-card-dark overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-14 rounded-lg bg-slate-100 dark:bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <ul className="divide-y divide-cloud-border dark:divide-ink-border">
            {users.map((u) => (
              <li key={u.id} className="flex items-center gap-4 px-5 py-3.5">
                <Avatar name={u.name} color={u.avatar_color} size={36} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {u.name} {u.id === me.id && <span className="text-slate-400 font-normal">(you)</span>}
                  </p>
                  <p className="text-xs text-slate-400 truncate">{u.email}</p>
                </div>
                <RoleBadge role={u.role} />
                {u.id !== me.id ? (
                  <>
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="text-sm px-2.5 py-1.5 rounded-lg border border-cloud-border dark:border-ink-border bg-cloud dark:bg-ink capitalize"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                    <button onClick={() => handleDelete(u.id)} className="text-slate-300 hover:text-danger">
                      <Trash2 size={16} />
                    </button>
                  </>
                ) : (
                  <div className="w-[140px]" />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
