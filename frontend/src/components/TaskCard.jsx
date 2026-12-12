import { useState } from 'react';
import { Calendar, Check, Loader2, Pencil, Trash2 } from 'lucide-react';
import { PRIORITY_MAP } from '../constants/taskConstants.js';

function formatDate(isoDate) {
  if (!isoDate) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(isoDate));
}

export default function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
  isToggling,
  isDeleting,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const priority = PRIORITY_MAP[task.priority] || PRIORITY_MAP.medium;
  const isBusy = isToggling || isDeleting;

  return (
    <article
      className={`group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-800/80 border-l-4 ${
        priority.accentBorderClass
      } bg-slate-900/65 p-4 transition duration-150 hover:border-slate-700/90 hover:bg-slate-900/90 sm:p-5 ${
        task.completed ? 'opacity-75' : ''
      }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Completion Toggle Button */}
        <button
          type="button"
          disabled={isBusy}
          onClick={() => onToggle(task._id)}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as pending`
              : `Mark "${task.title}" as completed`
          }
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition focus:outline-none focus:ring-2 focus:ring-indigo-400/60 disabled:cursor-not-allowed ${
            task.completed
              ? 'border-emerald-500 bg-emerald-500 text-slate-950'
              : 'border-slate-600 bg-slate-950/60 text-transparent hover:border-indigo-400'
          }`}
        >
          {isToggling ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-300" />
          ) : (
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          )}
        </button>

        {/* Task Content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className={`min-w-0 break-words [overflow-wrap:anywhere] text-base font-semibold leading-snug transition ${
                task.completed
                  ? 'text-slate-400 line-through decoration-slate-500'
                  : 'text-slate-100'
              }`}
            >
              {task.title}
            </h3>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${priority.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${priority.dotClass}`} />
              {priority.label}
            </span>
          </div>

          {task.description ? (
            <p
              className={`mt-2 whitespace-pre-line break-words [overflow-wrap:anywhere] text-sm leading-relaxed ${
                task.completed ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              {task.description}
            </p>
          ) : (
            <p className="mt-2 text-xs italic text-slate-600">
              No description provided
            </p>
          )}
        </div>
      </div>

      {/* Footer Meta + Actions */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/70 pt-3.5">
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-slate-500" />
            {formatDate(task.createdAt)}
          </span>
          <span
            className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
              task.completed
                ? 'bg-emerald-500/10 text-emerald-300'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {task.completed ? 'Completed' : 'Pending'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {confirmDelete ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => onDelete(task._id)}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-rose-500 disabled:opacity-60"
              >
                {isDeleting ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : null}
                Confirm
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setConfirmDelete(false)}
                className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onEdit(task)}
                aria-label={`Edit "${task.title}"`}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-slate-100 disabled:opacity-50"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setConfirmDelete(true)}
                aria-label={`Delete "${task.title}"`}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

