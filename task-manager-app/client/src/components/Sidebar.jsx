import { NavLink, useLocation } from 'react-router-dom';
import { useTaskContext } from '../context/TaskContext';

const navItems = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: (
      <svg className="w-4.5 h-4.5 w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
      </svg>
    ),
  },
  {
    to: '/tasks',
    label: 'All Tasks',
    icon: (
      <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
  {
    to: '/starred',
    label: 'Starred',
    icon: (
      <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
      </svg>
    ),
  },
  {
    to: '/completed',
    label: 'Completed',
    icon: (
      <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

const categoryLinks = [
  { to: '/tasks?category=work',     label: 'Work',     color: 'bg-blue-500',    emoji: '💼' },
  { to: '/tasks?category=personal', label: 'Personal', color: 'bg-purple-500',  emoji: '👤' },
  { to: '/tasks?category=health',   label: 'Health',   color: 'bg-emerald-500', emoji: '❤️' },
  { to: '/tasks?category=finance',  label: 'Finance',  color: 'bg-yellow-500',  emoji: '💰' },
];

const Sidebar = ({ open, onClose }) => {
  const { stats } = useTaskContext();
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full z-30 w-64
          bg-[#080f1e] border-r border-white/5
          flex flex-col
          transition-transform duration-300 ease-in-out
          ${open ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen lg:shrink-0
        `}
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-5 border-b border-white/5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
            </div>
            <span className="font-display text-lg font-bold text-white">TaskFlow</span>
          </div>
        </div>

        {/* Scrollable nav */}
        <div className="flex-1 overflow-y-auto scrollbar-none py-4 px-3">
          {/* Main nav */}
          <nav className="space-y-0.5 mb-6">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'active' : ''}`
                }
              >
                {item.icon}
                <span>{item.label}</span>
                {item.label === 'All Tasks' && stats && (
                  <span className="ml-auto text-xs bg-white/10 text-slate-400 px-2 py-0.5 rounded-md font-mono">
                    {stats.total}
                  </span>
                )}
                {item.label === 'Starred' && stats?.starred > 0 && (
                  <span className="ml-auto text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-md font-mono">
                    {stats.starred}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Quick stats */}
          {stats && (
            <div className="mb-6">
              <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest px-3 mb-2">
                Overview
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'To Do',   value: stats.todo,       color: 'text-slate-300', bg: 'bg-slate-500/10' },
                  { label: 'Active',  value: stats.inProgress, color: 'text-blue-400',  bg: 'bg-blue-500/10'  },
                  { label: 'Done',    value: stats.completed,  color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                  { label: 'Overdue', value: stats.overdue,    color: 'text-red-400',   bg: 'bg-red-500/10'   },
                ].map((s) => (
                  <div key={s.label} className={`${s.bg} rounded-xl p-2.5`}>
                    <p className={`text-lg font-bold font-display ${s.color}`}>{s.value}</p>
                    <p className="text-[10px] text-slate-500 font-medium">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Categories */}
          <div>
            <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest px-3 mb-2">
              Categories
            </p>
            <div className="space-y-0.5">
              {categoryLinks.map((c) => (
                <NavLink
                  key={c.to}
                  to={c.to}
                  onClick={onClose}
                  className="nav-item"
                >
                  <span className={`w-2 h-2 rounded-full ${c.color} shrink-0`} />
                  <span>{c.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom: version */}
        <div className="px-5 py-3 border-t border-white/5 shrink-0">
          <p className="text-[10px] text-slate-600 font-mono">TaskFlow v1.0.0</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
