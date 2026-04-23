import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';

export const useAuth = () => {
  const { user, loading, register, login, logout } = useAuthContext();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async (data) => {
    setSubmitting(true);
    try {
      await register(data);
      toast.success(`Welcome, ${data.name}! 🎉`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (data) => {
    setSubmitting(true);
    try {
      await login(data);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return { user, loading, submitting, handleRegister, handleLogin, handleLogout };
};
