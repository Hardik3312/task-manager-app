import api from './api';
import { TOKEN_KEY, USER_KEY } from '../utils/constants';

export const authService = {
  async register(data) {
    const res = await api.post('/auth/register', data);
    this._persist(res.data.data);
    return res.data;
  },

  async login(data) {
    const res = await api.post('/auth/login', data);
    this._persist(res.data.data);
    return res.data;
  },

  async getMe() {
    const res = await api.get('/auth/me');
    return res.data;
  },

  async updateProfile(data) {
    const res = await api.put('/auth/profile', data);
    return res.data;
  },

  async changePassword(data) {
    const res = await api.put('/auth/password', data);
    return res.data;
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },

  getStoredUser() {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch {
      return null;
    }
  },

  _persist({ user, token }) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
};
