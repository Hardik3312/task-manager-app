export const API_URL = import.meta.env.VITE_API_URL || '/api';

export const PRIORITIES = [
  { value: 'low',    label: 'Low',    color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20', dot: 'bg-emerald-400' },
  { value: 'medium', label: 'Medium', color: 'text-blue-400',    bg: 'bg-blue-400/10',    border: 'border-blue-400/20',    dot: 'bg-blue-400' },
  { value: 'high',   label: 'High',   color: 'text-orange-400',  bg: 'bg-orange-400/10',  border: 'border-orange-400/20',  dot: 'bg-orange-400' },
  { value: 'urgent', label: 'Urgent', color: 'text-red-400',     bg: 'bg-red-400/10',     border: 'border-red-400/20',     dot: 'bg-red-400' },
];

export const STATUSES = [
  { value: 'todo',        label: 'To Do',       color: 'text-slate-400',   bg: 'bg-slate-400/10',   border: 'border-slate-400/20'   },
  { value: 'in-progress', label: 'In Progress', color: 'text-blue-400',    bg: 'bg-blue-400/10',    border: 'border-blue-400/20'    },
  { value: 'completed',   label: 'Completed',   color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20' },
  { value: 'archived',    label: 'Archived',    color: 'text-slate-500',   bg: 'bg-slate-500/10',   border: 'border-slate-500/20'   },
];

export const CATEGORIES = [
  { value: 'work',     label: 'Work',     icon: '💼' },
  { value: 'personal', label: 'Personal', icon: '👤' },
  { value: 'shopping', label: 'Shopping', icon: '🛒' },
  { value: 'health',   label: 'Health',   icon: '❤️' },
  { value: 'finance',  label: 'Finance',  icon: '💰' },
  { value: 'other',    label: 'Other',    icon: '📌' },
];

export const SORT_OPTIONS = [
  { value: 'newest',   label: 'Newest first' },
  { value: 'oldest',   label: 'Oldest first' },
  { value: 'due-asc',  label: 'Due date (soonest)' },
  { value: 'due-desc', label: 'Due date (latest)' },
  { value: 'priority', label: 'Priority' },
  { value: 'title',    label: 'Title A-Z' },
];

export const PRIORITY_ORDER = { urgent: 4, high: 3, medium: 2, low: 1 };

export const TOKEN_KEY = 'taskflow_token';
export const USER_KEY  = 'taskflow_user';
