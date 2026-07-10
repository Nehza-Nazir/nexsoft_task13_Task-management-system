const PRIORITY_STYLES = {
  low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  medium: 'bg-accent/10 text-accent dark:text-accent-soft border-accent/20',
  high: 'bg-warning/10 text-warning border-warning/25',
  urgent: 'bg-urgent/10 text-urgent border-urgent/25',
};

const PRIORITY_LABEL = { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' };

export function PriorityBadge({ priority }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${PRIORITY_STYLES[priority] || PRIORITY_STYLES.medium}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {PRIORITY_LABEL[priority] || priority}
    </span>
  );
}

const STATUS_STYLES = {
  todo: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  'in-progress': 'bg-accent/10 text-accent dark:text-accent-soft',
  'in-review': 'bg-warning/10 text-warning',
  done: 'bg-success/10 text-success',
};

const STATUS_LABEL = { todo: 'To Do', 'in-progress': 'In Progress', 'in-review': 'In Review', done: 'Done' };

export function StatusBadge({ status }) {
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-semibold ${STATUS_STYLES[status] || ''}`}>
      {STATUS_LABEL[status] || status}
    </span>
  );
}

export function RoleBadge({ role }) {
  const styles = {
    admin: 'bg-urgent/10 text-urgent border-urgent/20',
    manager: 'bg-accent/10 text-accent border-accent/20',
    member: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700',
  };
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-semibold border capitalize ${styles[role] || ''}`}>
      {role}
    </span>
  );
}
