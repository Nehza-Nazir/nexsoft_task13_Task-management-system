export default function StatCard({ label, value, icon: Icon, tint = 'accent' }) {
  const tints = {
    accent: 'bg-accent/10 text-accent',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    danger: 'bg-danger/10 text-danger',
  };

  return (
    <div className="rounded-2xl bg-cloud-soft dark:bg-ink-soft border border-cloud-border dark:border-ink-border p-5 shadow-card dark:shadow-card-dark">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</span>
        <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${tints[tint]}`}>
          <Icon size={17} />
        </div>
      </div>
      <p className="font-display text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}
