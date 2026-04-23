import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { taskService } from '../services/taskService';
import { useTaskContext } from '../context/TaskContext';
import TaskForm from '../components/TaskForm';
import { Loader } from '../components/Loader';
import { getPriority, getStatus, getCategory, formatDate, formatDateTime, timeAgo, isOverdue, getDueDateColor } from '../utils/helpers';
import toast from 'react-hot-toast';

const BackIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
  </svg>
);

const TaskDetails = () => {
  const { id }        = useParams();
  const navigate      = useNavigate();
  const { updateTask, deleteTask, updateSubtask, toggleStar } = useTaskContext();

  const [task, setTask]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchTask = async () => {
    setLoading(true);
    try {
      const res = await taskService.getTask(id);
      setTask(res.data.task);
    } catch {
      toast.error('Task not found');
      navigate('/tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTask(); }, [id]); // eslint-disable-line

  const handleDelete = async () => {
    if (!confirm('Delete this task permanently?')) return;
    setDeleting(true);
    try {
      await deleteTask(task._id);
      navigate('/tasks');
    } catch {
      setDeleting(false);
    }
  };

  const handleStatusChange = async (status) => {
    const res = await updateTask(task._id, { status });
    setTask(res.data.task);
  };

  const handleSubtaskToggle = async (subtaskId, completed) => {
    const res = await updateSubtask(task._id, subtaskId, { completed });
    setTask(res.data.task);
  };

  const handleStar = async () => {
    const res = await taskService.toggleStar(task._id);
    setTask(res.data.task);
  };

  const handleFormClose = () => {
    setEditing(false);
    fetchTask();
  };

  if (loading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Loader size="lg" text="Loading task..." />
    </div>
  );

  if (!task) return null;

  const priority     = getPriority(task.priority);
  const status       = getStatus(task.status);
  const category     = getCategory(task.category);
  const overdue      = isOverdue(task.dueDate, task.status);
  const dueDateColor = getDueDateColor(task.dueDate, task.status);
  const progress     = task.progress ?? 0;
  const totalSub     = task.subtasks?.length ?? 0;
  const doneSub      = task.subtasks?.filter((s) => s.completed).length ?? 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12 animate-fade-in">
      {/* Back */}
      <Link to="/tasks" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-white transition-colors font-medium">
        <BackIcon /> Back to Tasks
      </Link>

      {/* Hero card */}
      <div className="card p-6 lg:p-8 space-y-5">
        {/* Top meta row */}
        <div className="flex flex-wrap items-center gap-2">
          <span className={`badge border ${priority.color} ${priority.bg} ${priority.border}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} /> {priority.label}
          </span>
          <span className={`badge border ${status.color} ${status.bg} ${status.border}`}>
            {status.label}
          </span>
          <span className="badge bg-white/5 border border-white/5 text-slate-500">
            {category.emoji} {category.label}
          </span>
          {overdue && (
            <span className="badge bg-red-500/10 border border-red-500/20 text-red-400">
              ⚠ Overdue
            </span>
          )}
        </div>

        {/* Title */}
        <div className="flex items-start justify-between gap-4">
          <h1 className={`font-display text-2xl lg:text-3xl font-extrabold leading-tight flex-1 ${task.status === 'completed' ? 'line-through text-slate-500' : 'text-white'}`}>
            {task.title}
          </h1>
          <button onClick={handleStar} className="shrink-0 mt-1">
            <svg
              className={`w-6 h-6 transition-colors ${task.isStarred ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600 hover:text-yellow-400'}`}
              viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
            </svg>
          </button>
        </div>

        {/* Description */}
        {task.description && (
          <p className="text-slate-400 leading-relaxed text-sm">{task.description}</p>
        )}

        {/* Meta grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 border-t border-white/5">
          <MetaItem label="Created" value={formatDateTime(task.createdAt)} />
          <MetaItem label="Updated" value={timeAgo(task.updatedAt)} />
          {task.dueDate && (
            <MetaItem
              label="Due Date"
              value={formatDate(task.dueDate)}
              valueClass={overdue ? 'text-red-400 font-semibold' : dueDateColor}
            />
          )}
          {task.completedAt && (
            <MetaItem label="Completed" value={formatDateTime(task.completedAt)} valueClass="text-emerald-400" />
          )}
        </div>

        {/* Tags */}
        {task.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {task.tags.map((tag) => (
              <span key={tag} className="text-xs font-mono px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/15 text-blue-400">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-3 pt-2 border-t border-white/5">
          {/* Quick status buttons */}
          {task.status !== 'completed' && (
            <button
              onClick={() => handleStatusChange('completed')}
              className="btn btn-md bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-600/20"
            >
              ✓ Mark Complete
            </button>
          )}
          {task.status === 'completed' && (
            <button
              onClick={() => handleStatusChange('todo')}
              className="btn btn-ghost btn-md"
            >
              ↩ Reopen
            </button>
          )}
          {task.status === 'todo' && (
            <button
              onClick={() => handleStatusChange('in-progress')}
              className="btn btn-md bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-600/20"
            >
              ▶ Start Progress
            </button>
          )}
          <button onClick={() => setEditing(true)} className="btn btn-ghost btn-md">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
            </svg>
            Edit
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="btn btn-danger btn-md ml-auto"
          >
            {deleting ? '…' : '🗑 Delete'}
          </button>
        </div>
      </div>

      {/* Subtasks card */}
      {totalSub > 0 && (
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-white">Subtasks</h3>
            <span className="text-xs font-mono text-slate-500">{doneSub}/{totalSub} done</span>
          </div>

          {/* Progress bar */}
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <ul className="space-y-2">
            {task.subtasks.map((sub) => (
              <li
                key={sub._id}
                onClick={() => handleSubtaskToggle(sub._id, !sub.completed)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/3 border border-white/5 cursor-pointer hover:bg-white/5 transition-colors group"
              >
                <div
                  className={`shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
                    ${sub.completed ? 'border-emerald-500 bg-emerald-500' : 'border-slate-600 group-hover:border-blue-500'}`}
                >
                  {sub.completed && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className={`text-sm flex-1 transition-colors ${sub.completed ? 'line-through text-slate-600' : 'text-slate-300 group-hover:text-white'}`}>
                  {sub.title}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {editing && <TaskForm task={task} onClose={handleFormClose} />}
    </div>
  );
};

const MetaItem = ({ label, value, valueClass = 'text-slate-300' }) => (
  <div>
    <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest mb-1">{label}</p>
    <p className={`text-sm font-medium font-mono ${valueClass}`}>{value}</p>
  </div>
);

export default TaskDetails;
