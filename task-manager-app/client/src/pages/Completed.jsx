import { useEffect } from 'react';
import { useTaskContext } from '../context/TaskContext';
import TaskCard from '../components/TaskCard';
import { SkeletonList } from '../components/Loader';
import { Link } from 'react-router-dom';
import { formatDate } from '../utils/helpers';

const Completed = () => {
  const { tasks, loading, fetchTasks } = useTaskContext();

  useEffect(() => {
    fetchTasks({ status: 'completed', sort: 'newest', limit: 50 });
  }, []); // eslint-disable-line

  const completed = tasks.filter((t) => t.status === 'completed');

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <span className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center text-lg">✅</span>
            Completed Tasks
          </h2>
          <p className="text-slate-500 text-sm mt-1">{completed.length} completed</p>
        </div>
      </div>

      {loading ? <SkeletonList count={4} /> : completed.length === 0 ? (
        <div className="card p-16 text-center space-y-4">
          <div className="text-5xl animate-float">🎯</div>
          <h3 className="font-display text-xl font-bold text-white">No completed tasks yet</h3>
          <p className="text-slate-500 text-sm">Complete tasks to see them here. You've got this!</p>
          <Link to="/tasks" className="btn btn-primary btn-md mx-auto">View Tasks</Link>
        </div>
      ) : (
        <div className="space-y-2">
          {completed.map((t) => (
            <div key={t._id} className="relative">
              <TaskCard task={t} view="list" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Completed;
