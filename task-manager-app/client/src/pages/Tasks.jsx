import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTasks } from '../hooks/useTasks';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import { SkeletonList } from '../components/Loader';
import { PRIORITIES, STATUSES, CATEGORIES, SORT_OPTIONS } from '../utils/constants';
import { debounce } from '../utils/helpers';

const FilterChip = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
      active
        ? 'bg-blue-600/20 border-blue-500/40 text-blue-400'
        : 'bg-white/5 border-white/5 text-slate-500 hover:text-slate-300 hover:bg-white/8'
    }`}
  >
    {label}
  </button>
);

const GridIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
  </svg>
);

const ListIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
  </svg>
);

const Tasks = () => {
  const [searchParams] = useSearchParams();
  const { tasks, loading, pagination, filters, applyFilters, resetFilters } = useTasks();
  const [view, setView]         = useState('grid');
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [searchVal, setSearchVal] = useState(filters.search);
  const [showFilters, setShowFilters] = useState(false);

  // Sync URL params → filters
  useEffect(() => {
    const status   = searchParams.get('status')   || '';
    const category = searchParams.get('category') || '';
    if (status || category) applyFilters({ status, category });
  }, []); // eslint-disable-line

  // Debounced search
  const debouncedSearch = useCallback(
    debounce((val) => applyFilters({ search: val }), 400),
    [] // eslint-disable-line
  );

  const handleSearch = (val) => {
    setSearchVal(val);
    debouncedSearch(val);
  };

  const activeFilterCount = [filters.status, filters.priority, filters.category, filters.search]
    .filter(Boolean).length;

  const handleEdit = (task) => { setEditTask(task); setShowForm(true); };
  const handleCloseForm = () => { setShowForm(false); setEditTask(null); };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">All Tasks</h2>
          <p className="text-slate-500 text-sm mt-0.5">
            {pagination.total} task{pagination.total !== 1 ? 's' : ''} total
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {/* View toggle */}
          <div className="flex items-center bg-white/5 border border-white/5 rounded-lg p-0.5">
            <button
              onClick={() => setView('grid')}
              className={`p-2 rounded-md transition-colors ${view === 'grid' ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <GridIcon />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2 rounded-md transition-colors ${view === 'list' ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <ListIcon />
            </button>
          </div>
          <button onClick={() => { setEditTask(null); setShowForm(true); }} className="btn btn-primary btn-md">
            + New Task
          </button>
        </div>
      </div>

      {/* Search + filter bar */}
      <div className="space-y-3">
        <div className="flex gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchVal}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search tasks..."
              className="input pl-10"
            />
            {searchVal && (
              <button
                onClick={() => handleSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
              >
                ×
              </button>
            )}
          </div>

          {/* Sort */}
          <select
            value={filters.sort}
            onChange={(e) => applyFilters({ sort: e.target.value })}
            className="input w-auto min-w-[160px] cursor-pointer"
          >
            {SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn btn-md border relative ${showFilters || activeFilterCount > 0 ? 'bg-blue-600/20 border-blue-500/30 text-blue-400' : 'btn-ghost border-white/5'}`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
            </svg>
            Filters
            {activeFilterCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-blue-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Expandable filter chips */}
        {showFilters && (
          <div className="card p-4 space-y-3 animate-slide-up">
            {/* Status */}
            <div>
              <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest mb-2">Status</p>
              <div className="flex flex-wrap gap-2">
                <FilterChip label="All" active={!filters.status} onClick={() => applyFilters({ status: '' })} />
                {STATUSES.map((s) => (
                  <FilterChip key={s.value} label={s.label} active={filters.status === s.value} onClick={() => applyFilters({ status: s.value })} />
                ))}
              </div>
            </div>

            {/* Priority */}
            <div>
              <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest mb-2">Priority</p>
              <div className="flex flex-wrap gap-2">
                <FilterChip label="All" active={!filters.priority} onClick={() => applyFilters({ priority: '' })} />
                {PRIORITIES.map((p) => (
                  <FilterChip key={p.value} label={p.label} active={filters.priority === p.value} onClick={() => applyFilters({ priority: p.value })} />
                ))}
              </div>
            </div>

            {/* Category */}
            <div>
              <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest mb-2">Category</p>
              <div className="flex flex-wrap gap-2">
                <FilterChip label="All" active={!filters.category} onClick={() => applyFilters({ category: '' })} />
                {CATEGORIES.map((c) => (
                  <FilterChip key={c.value} label={`${c.emoji} ${c.label}`} active={filters.category === c.value} onClick={() => applyFilters({ category: c.value })} />
                ))}
              </div>
            </div>

            {activeFilterCount > 0 && (
              <button onClick={resetFilters} className="text-xs text-red-400 hover:text-red-300 transition-colors font-medium">
                ✕ Clear all filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Task grid / list */}
      {loading ? (
        <SkeletonList count={6} />
      ) : tasks.length === 0 ? (
        <EmptyState onNew={() => setShowForm(true)} hasFilters={activeFilterCount > 0} onReset={resetFilters} />
      ) : view === 'grid' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((t) => <TaskCard key={t._id} task={t} onEdit={handleEdit} view="grid" />)}
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((t) => <TaskCard key={t._id} task={t} onEdit={handleEdit} view="list" />)}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => applyFilters({ page: p })}
              className={`w-9 h-9 rounded-lg text-sm font-mono font-semibold transition-all ${
                p === pagination.page
                  ? 'bg-blue-600 text-white glow-blue'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {showForm && <TaskForm task={editTask} onClose={handleCloseForm} />}
    </div>
  );
};

const EmptyState = ({ onNew, hasFilters, onReset }) => (
  <div className="card p-16 text-center space-y-4">
    <div className="w-16 h-16 mx-auto bg-slate-500/10 rounded-2xl flex items-center justify-center text-3xl animate-float">
      {hasFilters ? '🔍' : '📋'}
    </div>
    <h3 className="font-display text-xl font-bold text-white">
      {hasFilters ? 'No matching tasks' : 'No tasks yet'}
    </h3>
    <p className="text-slate-500 text-sm max-w-sm mx-auto">
      {hasFilters
        ? 'Try adjusting or clearing your filters to see more tasks.'
        : 'Get started by creating your first task.'}
    </p>
    {hasFilters ? (
      <button onClick={onReset} className="btn btn-ghost btn-md mx-auto">Clear Filters</button>
    ) : (
      <button onClick={onNew} className="btn btn-primary btn-md mx-auto">+ New Task</button>
    )}
  </div>
);

export default Tasks;
