import { CheckCircle2, Clock, ListTodo } from 'lucide-react';

export default function StatsGrid({ stats, isLoading }) {
  const cards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      icon: ListTodo,
      iconWrap: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/25',
      subtitle: 'All tracked items',
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: Clock,
      iconWrap: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
      subtitle: 'Needs attention',
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: CheckCircle2,
      iconWrap: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
      subtitle: 'Finished tasks',
    },
  ];

  return (
    <section
      aria-label="Task statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
    >
      {cards.map(({ label, value, icon: Icon, iconWrap, subtitle }) => (
        <div
          key={label}
          className="flex items-center justify-between rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 shadow-sm transition hover:border-slate-700/80"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              {label}
            </p>
            {isLoading ? (
              <div className="mt-2 h-8 w-14 animate-pulse rounded-lg bg-slate-800" />
            ) : (
              <p className="mt-1.5 text-3xl font-semibold tracking-tight tabular-nums text-white">
                {value}
              </p>
            )}
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          </div>
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl border ${iconWrap}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>
      ))}
    </section>
  );
}

