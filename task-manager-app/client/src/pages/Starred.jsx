import { useEffect } from 'react';
import { useTaskContext } from '../context/TaskContext';
import { useTasks } from '../hooks/useTasks';
import TaskCard from '../components/TaskCard';
import { SkeletonList } from '../components/Loader';
import { Link } from 'react-router-dom';

const Starred = () => {
  const { tasks, loading, fetchTasks } = useTaskContext();

  useEffect(() => {
    fetchTasks({ isStarred: true });
  }, []); // eslint-disable-line

  // Client-side filter fallback
  const starred = tasks.filter((t) => t.isStarred);

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
          <svg className="w-6 h-6 text-yellow-400 fill-yellow-400" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
          </svg>
          Starred Tasks
        </h2>
        <p className="text-slate-500 text-sm mt-1">{starred.length} starred task{starred.length !== 1 ? 's' : ''}</p>
      </div>

      {loading ? <SkeletonList count={4} /> : starred.length === 0 ? (
        <div className="card p-16 text-center space-y-4">
          <div className="text-5xl animate-float">⭐</div>
          <h3 className="font-display text-xl font-bold text-white">No starred tasks</h3>
          <p className="text-slate-500 text-sm">Star tasks to quickly find your most important ones here.</p>
          <Link to="/tasks" className="btn btn-ghost btn-md mx-auto">Browse Tasks</Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {starred.map((t) => <TaskCard key={t._id} task={t} view="grid" />)}
        </div>
      )}
    </div>
  );
};

export default Starred;
