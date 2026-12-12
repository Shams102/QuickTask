import { useEffect } from 'react';
import {
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { PRIORITY_OPTIONS } from '../constants/taskConstants.js';

const NAV_ITEMS = [
  { value: 'all', label: 'All Tasks', icon: Layers, statKey: 'total' },
  { value: 'pending', label: 'Pending', icon: Clock, statKey: 'pending' },
  { value: 'completed', label: 'Completed', icon: CheckCircle2, statKey: 'completed' },
];

export default function Sidebar({
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  stats,
  onNewTask,
  mobileOpen,
  onCloseMobile,
}) {
  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-slate-900/95 border-r border-slate-800/80 px-4 py-5">
      <div className="space-y-7">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="block text-base font-semibold tracking-tight text-white">
                QuickTask
              </span>
              <span className="block text-[11px] font-medium text-slate-400">
                Workspace
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Create CTA */}
        <button
          type="button"
          onClick={() => {
            onNewTask();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-md shadow-indigo-600/25 transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400/60"
        >
          <Plus className="h-4 w-4" />
          New Task
        </button>

        {/* Status Navigation */}
        <nav aria-label="Task views" className="space-y-1">
          <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Views
          </p>
          {NAV_ITEMS.map(({ value, label, icon: Icon, statKey }) => {
            const isActive = statusFilter === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => {
                  onStatusChange(value);
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-500/15 text-indigo-200 border border-indigo-500/30'
                    : 'text-slate-400 border border-transparent hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? 'text-indigo-400' : 'text-slate-500'
                    }`}
                  />
                  {label}
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-xs tabular-nums ${
                    isActive
                      ? 'bg-indigo-500/20 text-indigo-200'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {stats[statKey] ?? 0}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Priority Filter */}
        <div className="space-y-1">
          <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Priority Filter
          </p>
          <button
            type="button"
            onClick={() => {
              onPriorityChange('all');
              onCloseMobile();
            }}
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
              priorityFilter === 'all'
                ? 'bg-slate-800 text-slate-100'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-slate-400" />
            All Priorities
          </button>

          {PRIORITY_OPTIONS.map((item) => {
            const isActive = priorityFilter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => {
                  onPriorityChange(item.value);
                  onCloseMobile();
                }}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-slate-800 text-slate-100'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${item.dotClass}`} />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Progress Summary Card */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-300">Completion Rate</span>
          <span className="font-semibold tabular-nums text-indigo-300">
            {completionRate}%
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-300"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] text-slate-500">
          {stats.completed} of {stats.total} tasks completed
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto shadow-2xl shadow-black/60">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}

