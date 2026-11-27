import React from 'react';
import {
  LayoutDashboard,
  Users,
  Car,
  FileBadge,
  ShieldAlert,
  FileText,
  CreditCard,
  Scale,
  Camera,
  BarChart3,
  Bell,
  Settings,
  LogOut,
  UserCheck,
  PlusCircle,
  History,
  Wallet,
  Sparkles,
  Database,
  Layers,
  Shield,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRoadWise } from '../../context/RoadWiseContext';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onRequestLogout: () => void;
  isOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  onRequestLogout,
  isOpen,
  onCloseMobile,
}) => {
  const { user, role } = useAuth();
  const { notifications } = useRoadWise();

  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const adminNav = [
    { id: 'admin-dashboard', label: 'Command Overview', icon: LayoutDashboard },
    { id: 'owners', label: 'Vehicle Owners', icon: Users },
    { id: 'vehicles', label: 'Vehicles Registry', icon: Car },
    { id: 'drivers', label: 'Drivers', icon: UserCheck },
    { id: 'licenses', label: 'Driving Licenses', icon: FileBadge },
    { id: 'officers', label: 'Traffic Officers', icon: Shield },
    { id: 'violations', label: 'Violations', icon: ShieldAlert },
    { id: 'challans', label: 'Challans', icon: FileText },
    { id: 'payments', label: 'Payments & Audit', icon: CreditCard },
    { id: 'appeals', label: 'Appeals Review', icon: Scale },
    { id: 'evidence-vault', label: 'Evidence Vault', icon: Camera },
    { id: 'mongo-evidence', label: 'NoSQL Evidence', icon: Layers },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'dbms-hub', label: 'DBMS Architecture', icon: Database },
    { id: 'notifications', label: 'Notifications', icon: Bell, count: unreadNotifs },
    { id: 'settings', label: 'Platform Settings', icon: Settings },
  ];

  const officerNav = [
    { id: 'officer-dashboard', label: 'Duty Console', icon: LayoutDashboard },
    { id: 'register-violation', label: 'Record Violation', icon: PlusCircle },
    { id: 'officer-history', label: 'My Issued Challans', icon: History },
    { id: 'vehicles', label: 'Vehicle Lookup', icon: Car },
    { id: 'evidence-vault', label: 'Evidence Vault', icon: Camera },
    { id: 'appeals', label: 'Review Appeals', icon: Scale },
    { id: 'notifications', label: 'Notifications', icon: Bell, count: unreadNotifs },
    { id: 'settings', label: 'Officer Preferences', icon: Settings },
  ];

  const ownerNav = [
    { id: 'owner-dashboard', label: 'Owner Dashboard', icon: LayoutDashboard },
    { id: 'smart-wallet', label: 'My Vehicle Wallet', icon: Wallet },
    { id: 'owner-challans', label: 'My Challans & Pay', icon: FileText },
    { id: 'owner-appeals', label: 'Fair Appeal Center', icon: Scale },
    { id: 'safety-insights', label: 'Safety Insights', icon: Sparkles },
    { id: 'payments', label: 'Payment Receipts', icon: CreditCard },
    { id: 'notifications', label: 'Notifications', icon: Bell, count: unreadNotifs },
    { id: 'settings', label: 'Account Settings', icon: Settings },
  ];

  const currentNav = role === 'admin' ? adminNav : role === 'officer' ? officerNav : ownerNav;

  const portalTheme =
    role === 'admin'
      ? {
          title: 'Admin Command',
          subtitle: 'System Governance',
          badgeText: 'Administrator',
          icon: Building2,
          badgeBox: 'bg-[#E8EFF8] border-slate-300 text-[#0F294A]',
          activeItem: 'bg-[#0F294A] text-white shadow-xs',
          activeIcon: 'text-sky-300',
        }
      : role === 'officer'
      ? {
          title: user?.isDemo ? 'Demo Officer Mode' : 'Officer Patrol',
          subtitle: user?.isDemo ? 'Development Demo Session' : 'Field Enforcement',
          badgeText: user?.isDemo ? 'DEMO OFFICER' : 'Traffic Officer',
          icon: ShieldCheck,
          badgeBox: user?.isDemo
            ? 'bg-amber-50 border-amber-200 text-amber-800'
            : 'bg-blue-50 border-blue-200 text-blue-800',
          activeItem: 'bg-blue-700 text-white shadow-xs',
          activeIcon: 'text-blue-100',
        }
      : {
          title: 'Citizen Portal',
          subtitle: 'Vehicle & Challan Care',
          badgeText: 'Vehicle Owner',
          icon: Car,
          badgeBox: 'bg-sky-50 border-sky-200 text-sky-800',
          activeItem: 'bg-sky-600 text-white shadow-xs',
          activeIcon: 'text-sky-100',
        };

  const RoleIcon = portalTheme.icon;

  const handleNavClick = (pageId: string) => {
    onNavigate(pageId);
    onCloseMobile();
  };

  const handleLogoutClick = () => {
    onCloseMobile();
    onRequestLogout();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-[#0F294A]/35 backdrop-blur-xs lg:hidden transition-opacity"
        />
      )}

      {/* Light-Themed Role-Separated Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white text-[#0F294A] flex flex-col transition-transform duration-300 ease-in-out border-r border-slate-200 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 sm:h-20 px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
          <div
            onClick={() => handleNavClick('landing')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-[#0F294A] flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
              <Shield className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <span className="font-extrabold text-[#0F294A] text-lg tracking-tight block leading-tight">
                RoadWise
              </span>
              <span className="text-[11px] text-slate-500 font-medium block">
                {portalTheme.title}
              </span>
            </div>
          </div>
        </div>

        {/* Role Identity Card */}
        <div className="px-4 py-3 bg-[#F8FAFC] border-b border-slate-200">
          <div className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${portalTheme.badgeBox}`}>
            <div className="flex items-center gap-2 min-w-0">
              <RoleIcon className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">{portalTheme.badgeText}</p>
                <p className="text-[10px] opacity-80 truncate">{portalTheme.subtitle}</p>
              </div>
            </div>
            {user?.badgeNumber && (
              <span className="text-[10px] font-mono font-semibold shrink-0">
                {user.badgeNumber}
              </span>
            )}
          </div>
        </div>

        {/* Role-Specific Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {currentNav.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                  active
                    ? portalTheme.activeItem
                    : 'text-slate-600 hover:bg-[#F4F8FD] hover:text-[#0F294A]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      active
                        ? portalTheme.activeIcon
                        : 'text-slate-400 group-hover:text-[#0F294A]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                      active ? 'bg-white text-[#0F294A]' : 'bg-rose-600 text-white'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Profile & Logout Footer */}
        <div className="p-3 border-t border-slate-200 bg-[#F8FAFC] shrink-0 space-y-2">
          <div
            onClick={() => handleNavClick('profile')}
            className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-slate-200 hover:border-sky-300 cursor-pointer transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-blue-200 flex items-center justify-center text-[#0F294A] font-bold text-xs shrink-0 overflow-hidden">
              {user?.avatarUrl && user?.role !== 'officer' ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name || 'User'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                user?.name?.charAt(0) || 'U'
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#0F294A] truncate">
                {user?.name || 'RoadWise User'}
              </p>
              <p className="text-[10px] text-slate-500 truncate font-mono">{user?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogoutClick}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};
