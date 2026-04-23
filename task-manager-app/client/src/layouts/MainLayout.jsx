import { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { TaskProvider } from '../context/TaskContext';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { PageLoader } from '../components/Loader';

const MainLayout = () => {
  const { user, loading } = useAuthContext();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) return <PageLoader />;
  if (!user)   return <Navigate to="/login" replace />;

  return (
    <TaskProvider>
      <div className="min-h-screen bg-[#040810] flex">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 flex flex-col min-w-0">
          <Navbar
            onMenuToggle={() => setSidebarOpen((o) => !o)}
            sidebarOpen={sidebarOpen}
          />
          <main className="flex-1 overflow-auto">
            <div className="max-w-7xl mx-auto p-4 lg:p-6 animate-fade-in">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </TaskProvider>
  );
};

export default MainLayout;
