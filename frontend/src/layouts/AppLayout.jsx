import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, Grid3X3, ScrollText, LogOut } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

const navItems = [
  { to: '/', label: 'Policy Sandbox', icon: LayoutDashboard, end: true },
  { to: '/users', label: 'Users Directory', icon: Users },
  { to: '/matrix', label: 'Permissions Matrix', icon: Grid3X3 },
  { to: '/logs', label: 'Access-Denied Logs', icon: ScrollText },
];

export default function AppLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#FAF8FC] text-[#1E1B4B]">
      <div className="flex min-h-screen">
        <aside className="flex w-[240px] shrink-0 flex-col border-r border-[#3B0764] bg-[#1E0B36] text-white">
          <BrandLogo tone="light" size={40} className="border-b border-[#3B0764] px-5 py-5" />
          <nav className="flex-1 space-y-1 px-3 py-4">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200 ease-in-out ' +
                  (isActive ? 'bg-[#9F1239] text-white shadow-sm' : 'text-violet-100 hover:bg-[#3B0764] hover:text-white')
                }
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="border-t border-[#3B0764] px-4 py-4 text-xs text-violet-200">
            <p className="font-medium text-white">Signed in as</p>
            <p className="mt-1 truncate" title={user?.email}>{user?.email}</p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b-4 border-[#9F1239] bg-[#2E1065] px-6 py-4 text-white">
            <div>
              <p className="text-sm text-violet-200">Enterprise Access Governance</p>
              <h1 className="text-lg font-semibold text-white">AegisVault Security Console</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-white">{user?.email}</p>
                <div className="mt-1 flex items-center justify-end gap-2">
                  <span className="inline-flex items-center rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-xs font-semibold text-[#4C1D95]">
                    {user?.role?.name || 'Unknown'}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-[#FFE4E6] px-2.5 py-0.5 text-xs font-semibold text-[#9F1239]">
                    {user?.status || 'ACTIVE'}
                  </span>
                </div>
              </div>
              <button
                onClick={logout}
                className="inline-flex items-center gap-2 rounded-lg bg-[#9F1239] px-3 py-2 text-sm font-medium text-white transition-colors duration-200 ease-in-out hover:bg-[#881337]"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </header>

          <main className="relative min-w-0 flex-1 p-6">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: "url('/images/workspace-architecture.svg')" }}
              aria-hidden="true"
            />
            <div className="absolute inset-0 bg-[#F3E8FF]/35" aria-hidden="true" />
            <div className="relative z-10 min-h-full">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
