import { CheckCircle2, Circle, Clock, Flame } from 'lucide-react';

const cards = [
  { title: 'Wireframe onboarding flow', priority: 'medium', icon: Circle, col: 0 },
  { title: 'Fix auth token refresh bug', priority: 'urgent', icon: Flame, col: 1 },
  { title: 'Write API documentation', priority: 'low', icon: Clock, col: 1 },
  { title: 'QA pass on billing page', priority: 'high', icon: Clock, col: 2 },
  { title: 'Ship v2.3 release', priority: 'medium', icon: CheckCircle2, col: 3 },
];

const colColors = ['bg-slate-500', 'bg-accent', 'bg-warning', 'bg-success'];
const colLabels = ['Backlog', 'In Progress', 'In Review', 'Shipped'];

const priorityColor = {
  low: 'text-slate-400',
  medium: 'text-accent-soft',
  high: 'text-warning',
  urgent: 'text-urgent',
};

export default function AuthShowcase() {
  return (
    <div className="hidden lg:flex relative bg-ink overflow-hidden items-center justify-center p-14">
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(59,91,255,0.25), transparent 40%), radial-gradient(circle at 80% 70%, rgba(236,72,153,0.15), transparent 45%)',
        }}
      />
      <div className="relative z-10 max-w-md w-full">
        <p className="font-mono text-xs text-accent-soft tracking-widest uppercase mb-3">Live team board</p>
        <h2 className="font-display text-3xl font-bold text-white leading-tight mb-3">
          Every task, status,
          <br />
          and teammate — in sync.
        </h2>
        <p className="text-slate-400 text-sm mb-10 max-w-xs">
          Track priority, assign work, and watch your team's progress move across the board in real time.
        </p>

        <div className="grid grid-cols-4 gap-2.5">
          {colLabels.map((label, ci) => (
            <div key={label} className="space-y-2">
              <div className="flex items-center gap-1.5 mb-2">
                <span className={`h-1.5 w-1.5 rounded-full ${colColors[ci]}`} />
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wide">{label}</span>
              </div>
              {cards
                .filter((c) => c.col === ci)
                .map((c, i) => {
                  const Icon = c.icon;
                  return (
                    <div
                      key={c.title}
                      className="rounded-lg bg-white/5 border border-white/10 p-2.5 animate-fadeUp backdrop-blur-sm"
                      style={{ animationDelay: `${(ci * 2 + i) * 90}ms` }}
                    >
                      <Icon size={13} className={priorityColor[c.priority]} />
                      <p className="text-[11px] text-slate-200 mt-1.5 leading-snug font-medium">{c.title}</p>
                    </div>
                  );
                })}
              {cards.filter((c) => c.col === ci).length === 0 && (
                <div className="rounded-lg border border-dashed border-white/10 h-12" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
