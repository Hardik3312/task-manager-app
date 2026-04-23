import { Navigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { PageLoader } from '../components/Loader';

const AuthLayout = ({ children }) => {
  const { user, loading } = useAuthContext();
  if (loading) return <PageLoader />;
  if (user)    return <Navigate to="/dashboard" replace />;
  return (
    <div className="min-h-screen bg-[#040810] flex">
      {/* Left panel — decorative */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#080f1e]">
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'linear-gradient(rgba(59,130,246,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.15) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        {/* Glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-600/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-56 h-56 bg-cyan-500/15 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-12 py-16">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
            </div>
            <span className="font-display text-2xl font-bold text-white">TaskFlow</span>
          </div>

          <div className="space-y-6">
            <h1 className="font-display text-5xl font-extrabold text-white leading-tight">
              Organize your
              <span className="block gradient-text">work flow.</span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed max-w-md">
              The modern task manager built for teams and individuals who ship. Real-time sync, smart filtering, zero friction.
            </p>
          </div>

          {/* Feature bullets */}
          <div className="mt-12 space-y-4">
            {[
              { icon: '⚡', text: 'Real-time updates via WebSocket' },
              { icon: '🎯', text: 'Smart priority & due date tracking' },
              { icon: '📊', text: 'Live dashboard with analytics' },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-base">{f.icon}</span>
                <span className="text-sm text-slate-400">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-10 justify-center">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 flex items-center justify-center">
              <svg className="w-4.5 h-4.5 w-[18px] h-[18px] text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
            </div>
            <span className="font-display text-xl font-bold text-white">TaskFlow</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
