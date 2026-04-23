import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTaskContext } from '../context/TaskContext';
import { useAuthContext } from '../context/AuthContext';
import { useTaskStats } from '../hooks/useTasks';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import { SkeletonList } from '../components/Loader';
import {
  getPriority,
  getCategory,
} from '../utils/helpers';

// ------------------ Stat Card ------------------
const StatCard = ({ label, value, sub, color, icon, to }) => (
  <Link
    to={to || '#'}
    className="card p-5 flex flex-col gap-3 hover:border-blue-500/15 transition-all group"
  >
    <div className="flex items-center justify-between">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${color}`}
      >
        {icon}
      </div>

      <svg
        className="w-4 h-4 text-slate-700 group-hover:text-slate-500 transition-colors"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
        />
      </svg>
    </div>

    <div>
      <p className="font-display text-3xl font-extrabold text-white">
        {value ?? '—'}
      </p>
      <p className="text-sm text-slate-400 font-medium mt-0.5">
        {label}
      </p>
      {sub && (
        <p className="text-xs text-slate-600 mt-1">{sub}</p>
      )}
    </div>
  </Link>
);

// ------------------ Progress Bar ------------------
const MiniProgressBar = ({ value, color = 'bg-blue-500' }) => (
  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
    <div
      className={`h-full ${color} rounded-full transition-all duration-700`}
      style={{ width: `${Math.min(value, 100)}%` }}
    />
  </div>
);

// ------------------ Dashboard ------------------
const Dashboard = () => {
  const { user } = useAuthContext();
  const { stats } = useTaskStats();
  const { tasks, loading, fetchTasks } = useTaskContext();

  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchTasks({ limit: 6, sort: 'newest' });
  }, []);

  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? 'Good morning'
      : hour < 17
      ? 'Good afternoon'
      : 'Good evening';

  const completionRate =
    stats?.total > 0
      ? Math.round((stats.completed / stats.total) * 100)
      : 0;

  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-slate-500">{greeting} 👋</p>
          <h2 className="text-3xl font-bold text-white">
            {user?.name?.split(' ')[0]}
          </h2>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="btn btn-primary"
        >
          + New Task
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total" value={stats?.total} icon="📋" />
        <StatCard label="Active" value={stats?.inProgress} icon="🔄" />
        <StatCard label="Done" value={stats?.completed} icon="✅" />
        <StatCard label="Overdue" value={stats?.overdue} icon="⚠️" />
      </div>

      {/* Tasks */}
      <div>
        <h3 className="text-lg font-bold text-white mb-3">
          Recent Tasks
        </h3>

        {loading ? (
          <SkeletonList count={3} />
        ) : tasks.length === 0 ? (
          <EmptyDashboard onNew={() => setShowForm(true)} />
        ) : (
          <div className="space-y-3">
            {tasks.map((t) => (
              <TaskCard key={t._id} task={t} />
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showForm && (
        <TaskForm onClose={() => setShowForm(false)} />
      )}
    </div>
  );
};

// ------------------ Empty State ------------------
const EmptyDashboard = ({ onNew }) => (
  <div className="card p-10 text-center">
    <h3 className="text-white text-xl font-bold">
      No tasks yet
    </h3>
    <button onClick={onNew} className="btn btn-primary mt-4">
      Create Task
    </button>
  </div>
);

export default Dashboard;