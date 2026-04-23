import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(authService.getStoredUser());
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  // Verify token on mount
  useEffect(() => {
    const verify = async () => {
      if (authService.getToken()) {
        try {
          const { data } = await authService.getMe();
          setUser(data.user);
        } catch {
          authService.logout();
          setUser(null);
        }
      }
      setLoading(false);
      setInitialized(true);
    };
    verify();
  }, []);

  // Listen for forced logout
  useEffect(() => {
    const handleLogout = () => {
      setUser(null);
      toast.error('Session expired. Please log in again.');
    };
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const register = useCallback(async (data) => {
    const res = await authService.register(data);
    setUser(res.data.user);
    return res;
  }, []);

  const login = useCallback(async (data) => {
    const res = await authService.login(data);
    setUser(res.data.user);
    return res;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    toast.success('Logged out successfully');
  }, []);

  const updateUser = useCallback((updated) => {
    setUser((prev) => ({ ...prev, ...updated }));
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, initialized, register, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider');
  return ctx;
};
