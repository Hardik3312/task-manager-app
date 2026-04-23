import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTaskContext } from '../context/TaskContext';
import { getPriority, getStatus, getCategory, formatDate, getDueDateColor, isOverdue, timeAgo } from '../utils/helpers';

const StarIcon = ({ filled }) => (
  <svg className={`w-4 h-4 transition-colors ${filled ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600 hover:text-yellow-400'}`} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
  </svg>
);

const TaskCard = ({ task, onEdit, view = 'grid' }) => {
  const { toggleStar, deleteTask, updateTask } = useTaskContext();
  const [deleting, setDeleting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const priority  = getPriority(task.priority);
  const status    = getStatus(task.status);
  const category  = getCategory(task.category);
  const overdue   = isOverdue(task.dueDate, task.status);
  const dueDateColor = getDueDateColor(task.dueDate, task.status);

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Delete this task?')) return;
    setDeleting(true);
    try { await deleteTask(task._id); } finally { setDeleting(false); }
  };

  const handleStar = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleStar(task._id);
  };

  const handleStatusChange = async (newStatus) => {
    setMenuOpen(false);
    await updateTask(task._id, { status: newStatus });
  };

  const completedSubtasks = task.subtasks?.filter((s) => s.completed).length || 0;
  const totalSubtasks = task.subtasks?.length || 0;
  const progress = task.progress ?? (task.status === 'completed' ? 100 : 0);

  if (view === 'list') {
    return (
      <Link
        to={`/tasks/${task._id}`}
        className={`group flex items-center gap-4 px-5 py-3.5 bg-[#0d1528] border rounded-xl transition-all duration-200 hover:border-blue-500/20 hover:bg-[#111e35] ${deleting ? 'opacity-50' : ''}`}
        style={{ borderColor: 'rgba(255,255,255,0.05)' }}
      >
        {/* Completion toggle */}
        <button
          onClick={(e) => { e.preventDefault(); handleStatusChange(task.status === 'completed' ? 'todo' : 'completed'); }}
          className={`shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
            ${task.status === 'completed' ? 'border-emerald-500 bg-emerald-500' : 'border-slate-600 hover:border-blue-500'}`}
        >
          {task.status === 'completed' && (
            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>

        {/* Title + description */}
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold truncate ${task.status === 'completed' ? 'line-through text-slate-500' : 'text-white'}`}>
            {task.title}
          </p>
          {task.description && (
            <p className="text-xs text-slate-500 truncate mt-0.5">{task.description}</p>
          )}
        </div>

        {/* Meta */}
        <div className="flex items-center gap-3 shrink-0">
          <span className={`badge border ${priority.color} ${priority.bg} ${priority.border} hidden sm:inline-flex`}>
            <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
            {priority.label}
          </span>
          {task.dueDate && (
            <span className={`text-xs font-mono ${dueDateColor} hidden md:block`}>
              {formatDate(task.dueDate)}
            </span>
          )}
          <button onClick={handleStar}><StarIcon filled={task.isStarred} /></button>
          <button onClick={handleDelete} className="text-slate-600 hover:text-red-400 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>
        </div>
      </Link>
    );
  }

  // Grid view
  return (
    <Link
      to={`/tasks/${task._id}`}
      className={`group card p-5 flex flex-col gap-3 animate-fade-in cursor-pointer ${deleting ? 'opacity-50 pointer-events-none' : ''}`}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`badge border text-xs ${priority.color} ${priority.bg} ${priority.border}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
            {priority.label}
          </span>
          <span className="text-xs text-slate-600">{category.emoji} {category.label}</span>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={handleStar} className="p-1"><StarIcon filled={task.isStarred} /></button>
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit && onEdit(task); }}
            className="p-1 text-slate-600 hover:text-blue-400 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
            </svg>
          </button>
          <button onClick={handleDelete} className="p-1 text-slate-600 hover:text-red-400 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>
        </div>
      </div>

      {/* Title */}
      <h3 className={`font-display font-semibold text-base leading-snug truncate-2 ${task.status === 'completed' ? 'line-through text-slate-500' : 'text-white'}`}>
        {task.title}
      </h3>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-slate-500 leading-relaxed truncate-2">{task.description}</p>
      )}

      {/* Tags */}
      {task.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {task.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/5 text-slate-500 border border-white/5">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Subtask progress */}
      {totalSubtasks > 0 && (
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-slate-500 font-medium">Subtasks</span>
            <span className="text-[10px] font-mono text-slate-500">{completedSubtasks}/{totalSubtasks}</span>
          </div>
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-1 border-t border-white/5 mt-auto">
        <span className={`badge border text-[10px] ${status.color} ${status.bg} ${status.border}`}>
          {status.label}
        </span>
        <div className="flex items-center gap-2">
          {task.dueDate && (
            <span className={`text-[10px] font-mono ${overdue ? 'text-red-400 font-semibold' : dueDateColor}`}>
              {overdue && '⚠ '}{formatDate(task.dueDate)}
            </span>
          )}
          {!task.dueDate && (
            <span className="text-[10px] text-slate-600 font-mono">{timeAgo(task.createdAt)}</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default TaskCard;
