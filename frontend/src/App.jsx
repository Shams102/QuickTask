import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Menu,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import {
  createTask,
  deleteTask,
  fetchTasks,
  toggleTaskCompletion,
  updateTask,
} from './api/taskApi.js';
import EmptyState from './components/EmptyState.jsx';
import Sidebar from './components/Sidebar.jsx';
import StatsGrid from './components/StatsGrid.jsx';
import TaskCard from './components/TaskCard.jsx';
import TaskModal from './components/TaskModal.jsx';
import { PRIORITY_OPTIONS, STATUS_FILTERS } from './constants/taskConstants.js';

const INITIAL_STATS = { total: 0, pending: 0, completed: 0 };

function TaskSkeletonList() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {[0, 1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-36 animate-pulse rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-44 rounded bg-slate-800" />
            <div className="h-5 w-16 rounded-full bg-slate-800" />
          </div>
          <div className="mt-4 h-3 w-full rounded bg-slate-800/80" />
          <div className="mt-2 h-3 w-2/3 rounded bg-slate-800/80" />
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [togglingId, setTogglingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadTasks = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setLoadError('');

      try {
        const data = await fetchTasks({
          status: statusFilter,
          priority: priorityFilter,
          search: debouncedSearch,
        });
        setTasks(data.tasks || []);
        setStats(data.stats || INITIAL_STATS);
      } catch (err) {
        setLoadError(err.message || 'Unable to load tasks.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [statusFilter, priorityFilter, debouncedSearch]
  );

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  function openCreateModal() {
    setEditingTask(null);
    setIsModalOpen(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setIsModalOpen(true);
  }

  function closeModal() {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setEditingTask(null);
  }

  async function handleModalSubmit(payload) {
    setIsSubmitting(true);
    setActionError('');
    try {
      if (editingTask) {
        await updateTask(editingTask._id, payload);
      } else {
        await createTask(payload);
      }
      setIsModalOpen(false);
      setEditingTask(null);
      await loadTasks({ silent: true });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleTask(taskId) {
    setTogglingId(taskId);
    setActionError('');
    try {
      await toggleTaskCompletion(taskId);
      await loadTasks({ silent: true });
    } catch (err) {
      setActionError(err.message || 'Failed to update task status.');
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDeleteTask(taskId) {
    setDeletingId(taskId);
    setActionError('');
    try {
      await deleteTask(taskId);
      await loadTasks({ silent: true });
    } catch (err) {
      setActionError(err.message || 'Failed to delete task.');
    } finally {
      setDeletingId(null);
    }
  }

  function handleClearFilters() {
    setStatusFilter('all');
    setPriorityFilter('all');
    setSearchInput('');
    setDebouncedSearch('');
  }

  const hasActiveFilters =
    priorityFilter !== 'all' || Boolean(debouncedSearch);

  const activeViewLabel =
    STATUS_FILTERS.find((item) => item.value === statusFilter)?.label ||
    'All Tasks';

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-950 text-slate-100">
      <Sidebar
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        priorityFilter={priorityFilter}
        onPriorityChange={setPriorityFilter}
        stats={stats}
        onNewTask={openCreateModal}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Shell */}
      <div className="min-w-0 lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2.5 px-4 py-3.5 sm:gap-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="shrink-0 rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-semibold tracking-tight text-white sm:text-xl">
                  {activeViewLabel}
                </h1>
                <p className="hidden text-xs text-slate-400 sm:block">
                  Organize, prioritize, and track your deliverables in real time.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
              {/* Search Input */}
              <div className="relative hidden sm:block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search tasks..."
                  aria-label="Search tasks"
                  className="w-52 rounded-xl border border-slate-800 bg-slate-900/90 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 transition focus:w-64 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                />
              </div>

              <button
                type="button"
                onClick={() => loadTasks({ silent: true })}
                disabled={isLoading || isRefreshing}
                aria-label="Refresh tasks"
                title="Refresh tasks"
                className="rounded-xl border border-slate-800 bg-slate-900 p-2.5 text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
                />
              </button>

              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400/60"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">New Task</span>
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {/* Stats Cards */}
          <StatsGrid stats={stats} isLoading={isLoading} />

          {/* Mobile Search + Filter Toolbar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/45 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            {/* Status Filter Pills */}
            <div
              role="tablist"
              aria-label="Filter tasks by status"
              className="flex flex-wrap items-center gap-1.5"
            >
              {STATUS_FILTERS.map((tab) => {
                const active = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusFilter(tab.value)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition sm:text-sm ${
                      active
                        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Priority Select + Mobile Search */}
            <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative w-full min-w-0 sm:hidden">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search tasks..."
                  aria-label="Search tasks"
                  className="w-full min-w-0 rounded-xl border border-slate-800 bg-slate-950/80 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <label className="sr-only" htmlFor="priority-select">
                Filter by priority
              </label>
              <select
                id="priority-select"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full min-w-0 rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 text-xs font-medium text-slate-200 focus:border-indigo-500 focus:outline-none sm:w-auto sm:py-1.5 sm:text-sm"
              >
                <option value="all">All Priorities</option>
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label} Priority
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Error Banner */}
          {actionError && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{actionError}</span>
              </div>
              <button
                type="button"
                onClick={() => setActionError('')}
                aria-label="Dismiss error"
                className="rounded-lg p-1 text-rose-300 hover:bg-rose-500/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Task List / Loading / Error / Empty */}
          {loadError ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/5 px-6 py-12 text-center">
              <AlertTriangle className="h-8 w-8 text-rose-400" />
              <h2 className="mt-3 text-base font-semibold text-rose-100">
                Could not load tasks
              </h2>
              <p className="mt-1 max-w-md text-sm text-rose-200/80">
                {loadError}
              </p>
              <button
                type="button"
                onClick={() => loadTasks()}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-500"
              >
                <RefreshCw className="h-4 w-4" />
                Retry Connection
              </button>
            </div>
          ) : isLoading ? (
            <TaskSkeletonList />
          ) : tasks.length === 0 ? (
            <EmptyState
              hasFilters={hasActiveFilters}
              statusFilter={statusFilter}
              onClearFilters={handleClearFilters}
              onCreateTask={openCreateModal}
            />
          ) : (
            <section
              aria-label="Task list"
              className="grid grid-cols-1 gap-4 md:grid-cols-2"
            >
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onToggle={handleToggleTask}
                  onEdit={openEditModal}
                  onDelete={handleDeleteTask}
                  isToggling={togglingId === task._id}
                  isDeleting={deletingId === task._id}
                />
              ))}
            </section>
          )}
        </main>
      </div>

      {/* Create / Edit Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        initialTask={editingTask}
        onClose={closeModal}
        onSubmit={handleModalSubmit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}

