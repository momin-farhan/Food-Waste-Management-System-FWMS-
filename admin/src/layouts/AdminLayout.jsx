import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  BarChart3,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  PackageCheck,
  PlusCircle,
  Sprout,
  Sun,
  Truck,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/authState';
import { useTheme } from '../context/themeState';
import { PUBLIC_SITE_URL } from '../services/api';

const SIDEBAR_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/donations', label: 'Manage Donations', icon: HeartHandshake },
  { to: '/add', label: 'Add Donation', icon: PlusCircle },
  { to: '/pickup', label: 'Assign Pickup', icon: Truck },
  { to: '/distribution', label: 'Food Distribution', icon: PackageCheck },
  { to: '/donors', label: 'Manage Donors', icon: Users },
  { to: '/ngos', label: 'Manage NGOs', icon: Building2 },
  { to: '/volunteers', label: 'Manage Volunteers', icon: Truck },
  { to: '/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/messages', label: 'Contact Messages', icon: Mail },
  { to: '/profile', label: 'Admin Profile', icon: UserCircle2 },
];

const MOBILE_BOTTOM_TABS = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/donations', label: 'Donations', icon: HeartHandshake },
  { to: '/add', label: 'Add', icon: PlusCircle },
  { to: '/pickup', label: 'Pickup', icon: Truck },
  { to: '/distribution', label: 'Distribute', icon: PackageCheck },
];

export default function AdminLayout() {
  const { account, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpenForPath, setDrawerOpenForPath] = useState(null);
  const [profileOpenForPath, setProfileOpenForPath] = useState(null);
  const dropdownRef = useRef(null);

  const mobileOpen = drawerOpenForPath === pathname;
  const profileOpen = profileOpenForPath === pathname;

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDrawerOpenForPath(null);
        setProfileOpenForPath(null);
      }
    };
    const onPointerDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpenForPath(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Signed out securely.');
    } catch {
      toast.error('Could not sign out. Check your connection and retry.');
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden border-r admin-border bg-[#123D34] text-white transition-all duration-200 lg:flex lg:flex-col ${
          collapsed ? 'w-[78px]' : 'w-[260px]'
        }`}
      >
        <div className="flex h-[68px] items-center justify-between border-b border-white/10 px-4">
          <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DEF68D] text-[#123D34]">
              <Sprout className="h-5 w-5" aria-hidden="true" />
            </span>
            {!collapsed && (
              <span className="truncate text-base font-extrabold tracking-tight">
                FWMS Admin
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav aria-label="Admin sidebar" className="flex-1 space-y-1 overflow-y-auto p-3">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex min-h-[42px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#DEF68D] text-[#123D34]'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  } ${collapsed ? 'justify-center px-0' : ''}`
                }
              >
                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
            className={`flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-red-200 hover:bg-red-500/20 hover:text-white ${
              collapsed ? 'justify-center px-0' : ''
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setDrawerOpenForPath(null)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-[#123D34] text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <span className="flex items-center gap-2 font-extrabold">
                <Sprout className="h-5 w-5 text-[#DEF68D]" aria-hidden="true" />
                <span>FWMS Admin</span>
              </span>
              <button
                type="button"
                aria-label="Close navigation drawer"
                onClick={() => setDrawerOpenForPath(null)}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-white/80 hover:bg-white/10"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Mobile admin menu" className="flex-1 space-y-1 overflow-y-auto p-3">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-semibold ${
                        isActive
                          ? 'bg-[#DEF68D] text-[#123D34]'
                          : 'text-white/85 hover:bg-white/10'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
            <div className="border-t border-white/10 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 text-sm font-semibold text-red-200 hover:bg-red-500/20"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-3 border-b admin-border px-4 backdrop-blur-md sm:px-6" style={{ backgroundColor: 'var(--color-surface)' }}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpenForPath(pathname)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border admin-border lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-bold uppercase tracking-wider text-[#12674E]">
                Operations Portal
              </p>
              <p className="text-sm font-semibold">Food Waste Management System</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={PUBLIC_SITE_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden min-h-[38px] items-center gap-1.5 rounded-xl border admin-border px-3 py-1.5 text-xs font-semibold hover:bg-black/5 sm:inline-flex"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
              className="flex h-10 w-10 items-center justify-center rounded-xl border admin-border hover:bg-black/5"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4 text-[#DEF68D]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                aria-expanded={profileOpen}
                onClick={() =>
                  setProfileOpenForPath((prev) => (prev === pathname ? null : pathname))
                }
                className="flex min-h-[40px] items-center gap-2 rounded-xl border admin-border px-3 py-1.5 text-sm font-semibold hover:bg-black/5"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#123D34] text-xs font-bold text-[#DEF68D]">
                  {account?.name?.slice(0, 1).toUpperCase() || 'A'}
                </span>
                <span className="hidden max-w-[140px] truncate sm:inline">{account?.name}</span>
                <ChevronDown className="h-4 w-4 admin-muted" aria-hidden="true" />
              </button>

              {profileOpen && (
                <div
                  className="admin-card absolute right-0 mt-2 w-56 p-2 shadow-xl"
                  style={{ backgroundColor: 'var(--color-surface)' }}
                >
                  <div className="border-b admin-border px-3 py-2">
                    <p className="truncate text-sm font-bold">{account?.name}</p>
                    <p className="truncate text-xs admin-muted">{account?.email}</p>
                  </div>
                  <div className="mt-1 space-y-1">
                    <Link
                      to="/profile"
                      className="flex min-h-[38px] items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-black/5"
                    >
                      <UserCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Admin Profile</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex min-h-[38px] w-full items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[#EF4444] hover:bg-red-500/10"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 pb-24 sm:p-6 lg:pb-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile App-Style Bottom Navigation */}
      <nav
        aria-label="Quick mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t admin-border px-1 py-1.5 lg:hidden"
        style={{ backgroundColor: 'var(--color-surface)' }}
      >
        {MOBILE_BOTTOM_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold ${
                  isActive ? 'bg-[#123D34] text-[#DEF68D]' : 'admin-muted'
                }`
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
