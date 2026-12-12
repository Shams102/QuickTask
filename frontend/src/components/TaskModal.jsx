import { useEffect, useState } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { PRIORITY_OPTIONS } from '../constants/taskConstants.js';

export default function TaskModal({
  isOpen,
  initialTask,
  onClose,
  onSubmit,
  isSubmitting,
}) {
  const isEditMode = Boolean(initialTask);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setTitle(initialTask?.title ?? '');
    setDescription(initialTask?.description ?? '');
    setPriority(initialTask?.priority ?? 'medium');
    setError('');
  }, [isOpen, initialTask]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  async function handleFormSubmit(event) {
    event.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError('Please enter a task title.');
      return;
    }
    if (trimmedTitle.length > 120) {
      setError('Title must be 120 characters or fewer.');
      return;
    }
    if (description.trim().length > 1000) {
      setError('Description must be 1000 characters or fewer.');
      return;
    }

    setError('');
    try {
      await onSubmit({
        title: trimmedTitle,
        description: description.trim(),
        priority,
      });
    } catch (submitErr) {
      setError(submitErr.message || 'Failed to save task.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
        onClick={() => !isSubmitting && onClose()}
      />

      {/* Modal Panel */}
      <div className="relative z-10 max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl shadow-black/60 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="task-modal-title"
              className="text-lg font-semibold text-white"
            >
              {isEditMode ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="mt-0.5 text-sm text-slate-400">
              {isEditMode
                ? 'Update task details and priority level.'
                : 'Add a task to track in your QuickTask workspace.'}
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="task-title"
                className="text-sm font-medium text-slate-200"
              >
                Title <span className="text-rose-400">*</span>
              </label>
              <span className="text-xs tabular-nums text-slate-500">
                {title.length}/120
              </span>
            </div>
            <input
              id="task-title"
              type="text"
              autoFocus
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Ship Q3 analytics dashboard"
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          {/* Description */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="task-description"
                className="text-sm font-medium text-slate-200"
              >
                Description
              </label>
              <span className="text-xs tabular-nums text-slate-500">
                {description.length}/1000
              </span>
            </div>
            <textarea
              id="task-description"
              rows={3}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional notes, acceptance criteria, or context..."
              className="w-full resize-none rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          {/* Priority */}
          <div>
            <span className="mb-2 block text-sm font-medium text-slate-200">
              Priority
            </span>
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
              {PRIORITY_OPTIONS.map((option) => {
                const selected = priority === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setPriority(option.value)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-medium transition sm:gap-2 sm:px-3 sm:text-sm ${
                      selected
                        ? option.activeButtonClass
                        : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${option.dotClass}`} />
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-800/80 pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-xl border border-slate-700/80 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400/60 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : isEditMode ? (
                'Save Changes'
              ) : (
                'Create Task'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

