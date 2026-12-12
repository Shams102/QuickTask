import { ClipboardList, Plus, RotateCcw } from 'lucide-react';

export default function EmptyState({
  hasFilters,
  statusFilter,
  onClearFilters,
  onCreateTask,
}) {
  let title = 'No tasks yet';
  let subtitle = 'Create your first task to start organizing your work.';

  if (hasFilters) {
    title = 'No matching tasks found';
    subtitle = 'Try adjusting your status, priority, or search filters.';
  } else if (statusFilter === 'pending') {
    title = 'All caught up!';
    subtitle = 'You have no pending tasks right now.';
  } else if (statusFilter === 'completed') {
    title = 'No completed tasks yet';
    subtitle = 'Complete a task to see it tracked here.';
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 text-indigo-400">
        <ClipboardList className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-200">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-400">{subtitle}</p>

      <div className="mt-5 flex items-center gap-3">
        {hasFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Filters
          </button>
        ) : (
          <button
            type="button"
            onClick={onCreateTask}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Create Task
          </button>
        )}
      </div>
    </div>
  );
}

