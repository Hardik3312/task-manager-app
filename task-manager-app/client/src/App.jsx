import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

import MainLayout from './layouts/MainLayout';

import Login     from './pages/Login';
import Register  from './pages/Register';
import Dashboard from './pages/Dashboard';
import Tasks     from './pages/Tasks';
import TaskDetails from './pages/TaskDetails';
import Starred   from './pages/Starred';
import Completed from './pages/Completed';
import Settings  from './pages/Settings';

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes */}
          <Route element={<MainLayout />}>
            <Route path="/dashboard"    element={<Dashboard />} />
            <Route path="/tasks"        element={<Tasks />} />
            <Route path="/tasks/:id"    element={<TaskDetails />} />
            <Route path="/starred"      element={<Starred />} />
            <Route path="/completed"    element={<Completed />} />
            <Route path="/settings"     element={<Settings />} />
          </Route>

          {/* Fallback */}
          <Route path="/"  element={<Navigate to="/dashboard" replace />} />
          <Route path="*"  element={<Navigate to="/dashboard" replace />} />
        </Routes>

        <Toaster
          position="top-right"
          gutter={8}
          toastOptions={{
            duration: 3500,
            style: {
              background: '#111e35',
              color: '#f1f5f9',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: '500',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            },
            success: {
              iconTheme: { primary: '#10b981', secondary: '#040810' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#040810' },
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
