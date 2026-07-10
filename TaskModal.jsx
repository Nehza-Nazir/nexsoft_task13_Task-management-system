import { useEffect, useState } from 'react';
import { X, Trash2, Send, Clock } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

const STATUSES = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'in-review', label: 'In Review' },
  { value: 'done', label: 'Done' },
];
const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr + 'Z').getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function TaskModal({ taskId, isNew, teams, users, defaultStatus, onClose, onSaved, onDeleted }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: defaultStatus || 'todo',
    priority: 'medium',
    teamId: '',
    assigneeId: '',
    dueDate: '',
  });
  const [task, setTask] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isNew && taskId) {
      api
        .get(`/tasks/${taskId}`)
        .then(({ data }) => {
          const t = data.task;
          setTask(t);
          setForm({
            title: t.title,
            description: t.description || '',
            status: t.status,
            priority: t.priority,
            teamId: t.team_id || '',
            assigneeId: t.assignee_id || '',
            dueDate: t.due_date || '',
          });
        })
        .finally(() => setLoading(false));
    }
  }, [taskId, isNew]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title,
        description: form.description,
        status: form.status,
        priority: form.priority,
        teamId: form.teamId || null,
        assigneeId: form.assigneeId || null,
        dueDate: form.dueDate || null,
      };
      if (isNew) {
        await api.post('/tasks', payload);
      } else {
        await api.patch(`/tasks/${taskId}`, payload);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save this task.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this task? This cannot be undone.')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      onDeleted();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not delete this task.');
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    const { data } = await api.post(`/tasks/${taskId}/comments`, { content: comment });
    setTask(data.task);
    setComment('');
  };

  const inputClass =
    'w-full px-3 py-2 rounded-lg border border-cloud-border dark:border-ink-border bg-cloud dark:bg-ink text-slate-800 dark:text-slate-100 text-sm focus-ring';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-cloud-soft dark:bg-ink-soft rounded-2xl border border-cloud-border dark:border-ink-border w-full max-w-2xl max-h-[88vh] overflow-y-auto shadow-glow animate-popIn">
        <div className="flex items-center justify-between px-6 py-4 border-b border-cloud-border dark:border-ink-border sticky top-0 bg-cloud-soft dark:bg-ink-soft z-10">
          <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
            {isNew ? 'New Task' : 'Edit Task'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus-ring rounded p-1">
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-400 text-sm">Loading…</div>
        ) : (
          <form onSubmit={handleSave} className="p-6 space-y-4">
            {error && (
              <div className="px-3.5 py-2.5 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Title</label>
              <input
                className={inputClass}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Design the settings page"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Description</label>
              <textarea
                className={inputClass}
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Add more detail…"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Status</label>
                <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Priority</label>
                <select className={inputClass} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  {PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Team</label>
                <select className={inputClass} value={form.teamId} onChange={(e) => setForm({ ...form, teamId: e.target.value })}>
                  <option value="">No team</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Assignee</label>
                <select className={inputClass} value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}>
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Due date</label>
              <input
                type="date"
                className={inputClass}
                value={form.dueDate || ''}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                {!isNew && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="flex items-center gap-1.5 text-sm font-medium text-danger hover:bg-danger/5 px-3 py-2 rounded-lg"
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-accent hover:bg-accent-dim text-white disabled:opacity-60"
                >
                  {saving ? 'Saving…' : isNew ? 'Create Task' : 'Save Changes'}
                </button>
              </div>
            </div>

            {!isNew && task && (
              <div className="pt-5 mt-2 border-t border-cloud-border dark:border-ink-border">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                  Comments ({task.comments.length})
                </h4>
                <div className="space-y-3 max-h-52 overflow-y-auto mb-3 pr-1">
                  {task.comments.map((c) => (
                    <div key={c.id} className="flex gap-2.5">
                      <Avatar name={c.user_name} color={c.user_color} size={26} />
                      <div className="flex-1 bg-slate-50 dark:bg-white/5 rounded-lg px-3 py-2">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{c.user_name}</span>
                          <span className="text-[11px] text-slate-400">{timeAgo(c.created_at)}</span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{c.content}</p>
                      </div>
                    </div>
                  ))}
                  {task.comments.length === 0 && (
                    <p className="text-xs text-slate-400">No comments yet — start the discussion.</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Avatar name={user?.name} color={user?.avatar_color} size={26} />
                  <form onSubmit={handleComment} className="flex-1 flex gap-2">
                    <input
                      className={inputClass}
                      placeholder="Write a comment…"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                    <button type="submit" className="shrink-0 h-9 w-9 flex items-center justify-center rounded-lg bg-accent text-white hover:bg-accent-dim">
                      <Send size={15} />
                    </button>
                  </form>
                </div>

                {task.activity?.length > 0 && (
                  <div className="mt-5">
                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2.5 flex items-center gap-1.5">
                      <Clock size={14} /> Activity
                    </h4>
                    <ul className="space-y-1.5">
                      {task.activity.slice(0, 6).map((a) => (
                        <li key={a.id} className="text-xs text-slate-400">
                          <span className="font-medium text-slate-500 dark:text-slate-300">{a.user_name}</span> {a.action} ·{' '}
                          {timeAgo(a.created_at)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
