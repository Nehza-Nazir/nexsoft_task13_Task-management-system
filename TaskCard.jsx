import { Calendar, MessageSquare } from 'lucide-react';
import { PriorityBadge } from './Badge';
import Avatar from './Avatar';

const PRIORITY_STRIPE = {
  low: 'before:bg-slate-300 dark:before:bg-slate-600',
  medium: 'before:bg-accent',
  high: 'before:bg-warning',
  urgent: 'before:bg-urgent',
};

function formatDate(d) {
  if (!d) return null;
  const date = new Date(d);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function TaskCard({ task, onClick, onDragStart }) {
  const overdue = task.due_date && task.status !== 'done' && new Date(task.due_date) < new Date();

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onClick={onClick}
      className={`relative before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:rounded-l-xl ${PRIORITY_STRIPE[task.priority]} cursor-pointer rounded-xl bg-cloud-soft dark:bg-ink-soft border border-cloud-border dark:border-ink-border p-3.5 pl-4 shadow-card dark:shadow-card-dark hover:-translate-y-0.5 hover:shadow-glow transition-all duration-150 group`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-snug group-hover:text-accent transition-colors">
          {task.title}
        </p>
      </div>

      {task.team_name && (
        <span className="inline-block text-[11px] font-mono text-slate-400 dark:text-slate-500 mb-2">
          {task.team_name}
        </span>
      )}

      <div className="flex items-center justify-between mt-2.5">
        <div className="flex items-center gap-2">
          <PriorityBadge priority={task.priority} />
          {task.comments?.length > 0 && (
            <span className="flex items-center gap-0.5 text-[11px] text-slate-400">
              <MessageSquare size={12} /> {task.comments.length}
            </span>
          )}
        </div>
        {task.assignee_name ? (
          <Avatar name={task.assignee_name} color={task.assignee_color} size={24} />
        ) : (
          <div className="h-6 w-6 rounded-full border border-dashed border-slate-300 dark:border-slate-600" />
        )}
      </div>

      {task.due_date && (
        <div
          className={`flex items-center gap-1 mt-2.5 text-[11px] font-medium ${
            overdue ? 'text-danger' : 'text-slate-400'
          }`}
        >
          <Calendar size={11} />
          {formatDate(task.due_date)} {overdue && '· Overdue'}
        </div>
      )}
    </div>
  );
}
