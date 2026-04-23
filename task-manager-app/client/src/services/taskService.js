import api from './api';

export const taskService = {
  async getTasks(params = {}) {
    const res = await api.get('/tasks', { params });
    return res.data;
  },

  async getStats() {
    const res = await api.get('/tasks/stats');
    return res.data;
  },

  async getTask(id) {
    const res = await api.get(`/tasks/${id}`);
    return res.data;
  },

  async createTask(data) {
    const res = await api.post('/tasks', data);
    return res.data;
  },

  async updateTask(id, data) {
    const res = await api.put(`/tasks/${id}`, data);
    return res.data;
  },

  async deleteTask(id) {
    const res = await api.delete(`/tasks/${id}`);
    return res.data;
  },

  async toggleStar(id) {
    const res = await api.patch(`/tasks/${id}/star`);
    return res.data;
  },

  async updateSubtask(taskId, subtaskId, data) {
    const res = await api.patch(`/tasks/${taskId}/subtasks/${subtaskId}`, data);
    return res.data;
  },

  async bulkUpdate(ids, update) {
    const res = await api.patch('/tasks/bulk', { ids, update });
    return res.data;
  },
};
