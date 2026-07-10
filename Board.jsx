import { useEffect, useState, useMemo } from 'react';
import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import api from '../api/axios';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';

const COLUMNS = [
  { id: 'todo', label: 'To Do', dot: 'bg-slate-400' },
  { id: 'in-progress', label: 'In Progress', dot: 'bg-accent' },
  { id: 'in-review', label: 'In Review', dot: 'bg-warning' },
  { id: 'done', label: 'Done', dot: 'bg-success' },
];

export default function Board() {
  const [tasks, setTasks] = useState([]);
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [teamFilter, setTeamFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [modalState, setModalState] = useState(null); // { isNew, taskId, defaultStatus }
  const [dragOverCol, setDragOverCol] = useState(null);

  const loadTasks = () => {
    api.get('/tasks').then(({ data }) => setTasks(data.tasks));
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([api.get('/tasks'), api.get('/teams'), api.get('/users')])
      .then(([t, tm, u]) => {
        setTasks(t.data.tasks);
        setTeams(tm.data.teams);
        setUsers(u.data.users);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
      if (priorityFilter && t.priority !== priorityFilter) return false;
      if (teamFilter && t.team_id !== teamFilter) return false;
      return true;
    });
  }, [tasks, search, priorityFilter, teamFilter]);

  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('taskId', task.id);
  };

  const handleDrop = async (e, status) => {
    e.preventDefault();
    setDragOverCol(null);
    const taskId = e.dataTransfer.getData('taskId');
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === status) return;
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
    try {
      await api.patch(`/tasks/${taskId}`, { status });
    } catch {
      loadTasks();
    }
  };

  const closeModal = () => setModalState(null);
  const handleSaved = () => {
    closeModal();
    loadTasks();
  };
  const handleDeleted = () => {
    closeModal();
    loadTasks();
  };

  return (
    <div className="max-w-[1400px] mx-auto animate-fadeUp">
      <div className="flex flex-wrap items-center gap-3 justify-between mb-6">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks…"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-cloud-border dark:border-ink-border bg-cloud-soft dark:bg-ink-soft text-sm text-slate-700 dark:text-slate-200 focus-ring"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
              showFilters
                ? 'bg-accent/10 text-accent border-accent/30'
                : 'border-cloud-border dark:border-ink-border text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            <SlidersHorizontal size={15} /> Filters
          </button>
          <button
            onClick={() => setModalState({ isNew: true })}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-accent hover:bg-accent-dim text-white transition-colors"
          >
            <Plus size={16} /> New Task
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="flex flex-wrap gap-3 mb-6 animate-fadeUp">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-cloud-border dark:border-ink-border bg-cloud-soft dark:bg-ink-soft text-sm text-slate-600 dark:text-slate-300"
          >
            <option value="">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-cloud-border dark:border-ink-border bg-cloud-soft dark:bg-ink-soft text-sm text-slate-600 dark:text-slate-300"
          >
            <option value="">All teams</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          {(priorityFilter || teamFilter || search) && (
            <button
              onClick={() => {
                setPriorityFilter('');
                setTeamFilter('');
                setSearch('');
              }}
              className="text-sm text-accent font-medium hover:underline"
            >
              Clear all
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-96 rounded-2xl bg-slate-100 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COLUMNS.map((col) => {
            const colTasks = filtered.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCol(col.id);
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={(e) => handleDrop(e, col.id)}
                className={`rounded-2xl p-3 min-h-[70vh] border transition-colors ${
                  dragOverCol === col.id
                    ? 'bg-accent/5 border-accent/40 border-dashed'
                    : 'bg-slate-50/60 dark:bg-white/[0.02] border-cloud-border dark:border-ink-border'
                }`}
              >
                <div className="flex items-center justify-between px-1.5 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                    <h3 className="font-display font-semibold text-sm text-slate-700 dark:text-slate-200">
                      {col.label}
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-slate-400 bg-slate-100 dark:bg-white/5 px-1.5 py-0.5 rounded">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onDragStart={handleDragStart}
                      onClick={() => setModalState({ isNew: false, taskId: task.id })}
                    />
                  ))}
                  {colTasks.length === 0 && (
                    <div className="text-center text-xs text-slate-400 py-8 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                      Drop tasks here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalState && (
        <TaskModal
          isNew={modalState.isNew}
          taskId={modalState.taskId}
          defaultStatus={modalState.defaultStatus}
          teams={teams}
          users={users}
          onClose={closeModal}
          onSaved={handleSaved}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}
