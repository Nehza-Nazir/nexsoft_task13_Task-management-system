import { useEffect, useState } from 'react';
import { Plus, X, UserPlus, Trash2, Users2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';

export default function Teams() {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [addingTo, setAddingTo] = useState(null);
  const [error, setError] = useState('');

  const canManage = user?.role === 'admin' || user?.role === 'manager';

  const load = () => {
    Promise.all([api.get('/teams'), api.get('/users')]).then(([t, u]) => {
      setTeams(t.data.teams);
      setUsers(u.data.users);
    });
  };

  useEffect(() => {
    setLoading(true);
    load();
    setLoading(false);
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/teams', form);
      setForm({ name: '', description: '' });
      setShowCreate(false);
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create team.');
    }
  };

  const handleAddMember = async (teamId, userId) => {
    await api.post(`/teams/${teamId}/members`, { userId });
    load();
  };

  const handleRemoveMember = async (teamId, userId) => {
    await api.delete(`/teams/${teamId}/members/${userId}`);
    load();
  };

  const handleDeleteTeam = async (teamId) => {
    if (!confirm('Delete this team? Tasks assigned to it will become unassigned from any team.')) return;
    await api.delete(`/teams/${teamId}`);
    load();
  };

  return (
    <div className="max-w-5xl mx-auto animate-fadeUp">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-1">Teams</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Organize your workspace into collaborative teams.</p>
        </div>
        {canManage && (
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-accent hover:bg-accent-dim text-white"
          >
            <Plus size={16} /> New Team
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-44 rounded-2xl bg-slate-100 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : teams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-cloud-border dark:border-ink-border py-16 text-center">
          <Users2 className="mx-auto text-slate-300 dark:text-slate-600 mb-3" size={32} />
          <p className="text-slate-400 text-sm">No teams yet. Create one to start collaborating.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {teams.map((team) => (
            <div
              key={team.id}
              className="rounded-2xl bg-cloud-soft dark:bg-ink-soft border border-cloud-border dark:border-ink-border p-5 shadow-card dark:shadow-card-dark"
            >
              <div className="flex items-start justify-between mb-1.5">
                <h3 className="font-display font-semibold text-slate-900 dark:text-white">{team.name}</h3>
                {canManage && (
                  <button onClick={() => handleDeleteTeam(team.id)} className="text-slate-300 hover:text-danger">
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 min-h-[20px]">{team.description}</p>

              <div className="flex flex-wrap gap-2 mb-3">
                {team.members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full bg-slate-50 dark:bg-white/5 border border-cloud-border dark:border-ink-border"
                  >
                    <Avatar name={m.name} color={m.avatar_color} size={20} />
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{m.name}</span>
                    {canManage && m.role_in_team !== 'owner' && (
                      <button onClick={() => handleRemoveMember(team.id, m.id)} className="text-slate-300 hover:text-danger">
                        <X size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {canManage && (
                <div className="relative">
                  {addingTo === team.id ? (
                    <select
                      autoFocus
                      onBlur={() => setAddingTo(null)}
                      onChange={(e) => {
                        if (e.target.value) handleAddMember(team.id, e.target.value);
                        setAddingTo(null);
                      }}
                      className="w-full text-sm px-3 py-1.5 rounded-lg border border-cloud-border dark:border-ink-border bg-cloud dark:bg-ink"
                    >
                      <option value="">Select a member…</option>
                      {users
                        .filter((u) => !team.members.some((m) => m.id === u.id))
                        .map((u) => (
                          <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                    </select>
                  ) : (
                    <button
                      onClick={() => setAddingTo(team.id)}
                      className="flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                    >
                      <UserPlus size={13} /> Add member
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-cloud-soft dark:bg-ink-soft rounded-2xl border border-cloud-border dark:border-ink-border w-full max-w-md p-6 animate-popIn">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">New Team</h3>
              <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X size={20} />
              </button>
            </div>
            {error && (
              <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">
                {error}
              </div>
            )}
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Team name</label>
                <input
                  autoFocus
                  className="w-full px-3 py-2 rounded-lg border border-cloud-border dark:border-ink-border bg-cloud dark:bg-ink text-sm focus-ring"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Product Design"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Description</label>
                <textarea
                  className="w-full px-3 py-2 rounded-lg border border-cloud-border dark:border-ink-border bg-cloud dark:bg-ink text-sm focus-ring"
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="What does this team work on?"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-accent hover:bg-accent-dim text-white">
                  Create Team
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
