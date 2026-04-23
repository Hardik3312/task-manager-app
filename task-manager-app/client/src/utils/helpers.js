import { format, formatDistanceToNow, isToday, isTomorrow, isPast, parseISO } from 'date-fns';
import { PRIORITIES, STATUSES, CATEGORIES } from './constants';

export const formatDate = (date) => {
  if (!date) return null;
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  return format(d, 'MMM d, yyyy');
};

export const formatDateTime = (date) => {
  if (!date) return null;
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMM d, yyyy · h:mm a');
};

export const timeAgo = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
};

export const isOverdue = (date, status) => {
  if (!date || status === 'completed' || status === 'archived') return false;
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isPast(d);
};

export const getPriority = (value) =>
  PRIORITIES.find((p) => p.value === value) || PRIORITIES[1];

export const getStatus = (value) =>
  STATUSES.find((s) => s.value === value) || STATUSES[0];

export const getCategory = (value) =>
  CATEGORIES.find((c) => c.value === value) || CATEGORIES[5];

export const truncate = (str, n = 80) =>
  str && str.length > n ? `${str.slice(0, n)}...` : str;

export const capitalize = (str) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1) : '';

export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const groupTasksByStatus = (tasks) => {
  return tasks.reduce((acc, task) => {
    const key = task.status;
    if (!acc[key]) acc[key] = [];
    acc[key].push(task);
    return acc;
  }, {});
};

export const getDueDateColor = (date, status) => {
  if (!date || status === 'completed') return 'text-slate-500';
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (isPast(d)) return 'text-red-400';
  if (isToday(d)) return 'text-orange-400';
  if (isTomorrow(d)) return 'text-yellow-400';
  return 'text-slate-400';
};

export const sortTasks = (tasks, sortBy) => {
  const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
  return [...tasks].sort((a, b) => {
    switch (sortBy) {
      case 'newest':    return new Date(b.createdAt) - new Date(a.createdAt);
      case 'oldest':    return new Date(a.createdAt) - new Date(b.createdAt);
      case 'due-asc':   return (a.dueDate ? new Date(a.dueDate) : Infinity) - (b.dueDate ? new Date(b.dueDate) : Infinity);
      case 'priority':  return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
      case 'title':     return a.title.localeCompare(b.title);
      default:          return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });
};

export const debounce = (fn, delay = 300) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

export const classNames = (...classes) => classes.filter(Boolean).join(' ');
