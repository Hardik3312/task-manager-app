import { useEffect } from 'react';
import { useTaskContext } from '../context/TaskContext';

export const useTasks = (autoFetch = true) => {
  const ctx = useTaskContext();

  useEffect(() => {
    if (autoFetch) ctx.fetchTasks();
  }, [ctx.filters]); // eslint-disable-line

  return ctx;
};

export const useTaskStats = () => {
  const { stats, statsLoading, fetchStats } = useTaskContext();
  useEffect(() => { fetchStats(); }, []); // eslint-disable-line
  return { stats, statsLoading, fetchStats };
};
