import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { taskService } from '../services/taskService';
import { useAuthContext } from './AuthContext';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';
import { TOKEN_KEY } from '../utils/constants';

const TaskContext = createContext(null);

export const TaskProvider = ({ children }) => {
  const { user } = useAuthContext();

  const [tasks, setTasks]           = useState([]);
  const [stats, setStats]           = useState(null);
  const [loading, setLoading]       = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters]       = useState({ status: '', priority: '', category: '', search: '', sort: 'newest' });
  const [socket, setSocket]         = useState(null);

  // Initialize socket
  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem(TOKEN_KEY);
    const s = io(import.meta.env.VITE_SOCKET_URL || '', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    s.on('connect', () => s.emit('join', user._id));
    s.on('task:created', (t) => setTasks((prev) => [t, ...prev]));
    s.on('task:updated', (t) => setTasks((prev) => prev.map((x) => (x._id === t._id ? t : x))));
    s.on('task:deleted', ({ _id }) => setTasks((prev) => prev.filter((x) => x._id !== _id)));

    setSocket(s);
    return () => s.disconnect();
  }, [user]);

  const fetchTasks = useCallback(async (overrideFilters = {}) => {
    setLoading(true);
    try {
      const params = { ...filters, ...overrideFilters };
      // Remove empty params
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await taskService.getTasks(params);
      setTasks(res.data.tasks);
      setPagination(res.pagination);
    } catch (err) {
      toast.error(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await taskService.getStats();
      setStats(res.data);
    } catch (err) {
      console.error('Stats error:', err.message);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const createTask = useCallback(async (data) => {
    const res = await taskService.createTask(data);
    toast.success('Task created!');
    await fetchStats();
    return res;
  }, [fetchStats]);

  const updateTask = useCallback(async (id, data) => {
    const res = await taskService.updateTask(id, data);
    setTasks((prev) => prev.map((t) => (t._id === id ? res.data.task : t)));
    toast.success('Task updated');
    await fetchStats();
    return res;
  }, [fetchStats]);

  const deleteTask = useCallback(async (id) => {
    await taskService.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t._id !== id));
    toast.success('Task deleted');
    await fetchStats();
  }, [fetchStats]);

  const toggleStar = useCallback(async (id) => {
    const res = await taskService.toggleStar(id);
    setTasks((prev) => prev.map((t) => (t._id === id ? res.data.task : t)));
  }, []);

  const updateSubtask = useCallback(async (taskId, subtaskId, data) => {
    const res = await taskService.updateSubtask(taskId, subtaskId, data);
    setTasks((prev) => prev.map((t) => (t._id === taskId ? res.data.task : t)));
    return res;
  }, []);

  const applyFilters = useCallback((newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({ status: '', priority: '', category: '', search: '', sort: 'newest' });
  }, []);

  return (
    <TaskContext.Provider value={{
      tasks, stats, loading, statsLoading, pagination, filters,
      fetchTasks, fetchStats, createTask, updateTask, deleteTask,
      toggleStar, updateSubtask, applyFilters, resetFilters,
    }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTaskContext = () => {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskContext must be used within TaskProvider');
  return ctx;
};
