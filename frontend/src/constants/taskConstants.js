export const PRIORITY_OPTIONS = [
  {
    value: 'high',
    label: 'High',
    dotClass: 'bg-rose-400',
    badgeClass: 'bg-rose-500/10 text-rose-300 border-rose-500/25',
    accentBorderClass: 'border-l-rose-500',
    activeButtonClass: 'bg-rose-500/15 text-rose-200 border-rose-500/50',
  },
  {
    value: 'medium',
    label: 'Medium',
    dotClass: 'bg-amber-400',
    badgeClass: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
    accentBorderClass: 'border-l-amber-500',
    activeButtonClass: 'bg-amber-500/15 text-amber-200 border-amber-500/50',
  },
  {
    value: 'low',
    label: 'Low',
    dotClass: 'bg-emerald-400',
    badgeClass: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
    accentBorderClass: 'border-l-emerald-500',
    activeButtonClass: 'bg-emerald-500/15 text-emerald-200 border-emerald-500/50',
  },
];

export const PRIORITY_MAP = Object.fromEntries(
  PRIORITY_OPTIONS.map((item) => [item.value, item])
);

export const STATUS_FILTERS = [
  { value: 'all', label: 'All Tasks' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
];

