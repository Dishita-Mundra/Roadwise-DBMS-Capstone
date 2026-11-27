import React, { useState } from 'react';
import {
  Menu,
  Bell,
  Search,
  ChevronDown,
  RotateCcw,
  LogOut,
  User as UserIcon,
  Settings,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRoadWise } from '../../context/RoadWiseContext';

interface HeaderProps {
  onToggleSidebar: () => void;
  onNavigate: (page: string) => void;
  onRequestLogout: () => void;
  title: string;
  subtitle?: string;
  onOpenCheckChallan: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebar,
  onNavigate,
  onRequestLogout,
  title,
  subtitle,
  onOpenCheckChallan,
}) => {
  const { user, role } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead, resetDemoData } =
    useRoadWise();

  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const isDemoOfficer = role === 'officer' && Boolean(user?.isDemo);

  const portalLabel =
    role === 'admin'
      ? 'Administrator Portal'
      : isDemoOfficer
      ? 'DEMO OFFICER Portal (Development Mode)'
      : role === 'officer'
      ? 'Traffic Officer Portal'
      : 'Vehicle Owner Portal';

  const accountButtonStyle =
    role === 'admin'
      ? 'bg-[#0F294A] hover:bg-[#0A1D36] text-white'
      : role === 'officer'
      ? 'bg-blue-700 hover:bg-blue-800 text-white'
      : 'bg-sky-600 hover:bg-sky-700 text-white';

  const handleLogoutClick = () => {
    setAccountMenuOpen(false);
    onRequestLogout();
  };

  const handleReset = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    setConfirmReset(false);
    setIsResetting(true);
    try {
      await resetDemoData();
    } catch (err: unknown) {
      console.error('Unable to reset records:', err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 h-16 sm:h-20 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile hamburger & Role-Specific Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation sidebar"
          className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden transition-colors shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-base sm:text-xl font-bold text-[#0F294A] tracking-tight truncate">
            {title}
          </h1>
          <p className="text-xs text-slate-500 hidden sm:block truncate">
            {subtitle || portalLabel}
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Administrator-Only Reset Demo Data Control */}
        {role === 'admin' && (
          <button
            type="button"
            onClick={handleReset}
            disabled={isResetting}
            title="Reset Seed Records"
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors border whitespace-nowrap shrink-0 disabled:opacity-60 ${
              confirmReset
                ? 'text-rose-700 bg-rose-50 border-rose-300'
                : 'text-slate-700 bg-[#F8FAFC] hover:bg-slate-100 border-slate-200'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>
              {isResetting ? 'Resetting...' : confirmReset ? 'Confirm Reset' : 'Reset Data'}
            </span>
          </button>
        )}

        {/* Quick Challan Search */}
        <button
          type="button"
          onClick={onOpenCheckChallan}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F294A] bg-[#F4F8FD] hover:bg-[#E8F1FC] rounded-xl border border-slate-200 transition-colors whitespace-nowrap shrink-0"
        >
          <Search className="w-3.5 h-3.5 text-sky-600" />
          <span className="hidden sm:inline">Check Challan</span>
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
            aria-label="Notifications"
            className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {notifDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-50 text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="font-bold text-[#0F294A] text-sm">
                  Notifications ({notifications.length})
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllNotificationsRead()}
                    className="text-[11px] font-semibold text-sky-700 hover:text-[#0F294A]"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 my-2">
                {notifications.length === 0 ? (
                  <p className="py-6 text-center text-slate-500">No notifications yet.</p>
                ) : (
                  notifications.slice(0, 5).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.link) onNavigate(n.link.replace('/', ''));
                        setNotifDropdownOpen(false);
                      }}
                      className={`py-3 px-2 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors ${
                        !n.read ? 'bg-[#F4F8FD]' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className={`font-semibold ${!n.read ? 'text-[#0F294A]' : 'text-slate-600'}`}>
                          {n.title}
                        </p>
                        <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                          {n.timestamp}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 text-center">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('notifications');
                    setNotifDropdownOpen(false);
                  }}
                  className="text-xs font-bold text-[#0F294A] hover:text-sky-700"
                >
                  View All Notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Account Menu & Logout */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setAccountMenuOpen(!accountMenuOpen)}
            className={`flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-xl shadow-xs transition-colors whitespace-nowrap shrink-0 ${accountButtonStyle}`}
          >
            <div className="w-7 h-7 rounded-lg bg-white/15 text-white flex items-center justify-center font-bold text-xs overflow-hidden">
              {user?.avatarUrl && user?.role !== 'officer' ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                user?.name?.charAt(0) || 'U'
              )}
            </div>
            <span className="text-xs font-bold capitalize hidden sm:inline">
              {isDemoOfficer ? 'DEMO OFFICER' : role}
            </span>
            <ChevronDown className="w-3.5 h-3.5 opacity-80" />
          </button>

          {accountMenuOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 text-xs">
              <div className="px-3 py-2.5 border-b border-slate-100">
                <p className="font-bold text-[#0F294A] truncate">{user?.name}</p>
                <p className="text-[11px] text-slate-500 truncate font-mono">{user?.email}</p>
                <p className="text-[11px] font-semibold text-sky-700 mt-0.5 capitalize">
                  {isDemoOfficer ? 'DEMO OFFICER Account' : `${role} Account`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAccountMenuOpen(false);
                  onNavigate('profile');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 mt-1 rounded-xl text-slate-700 hover:bg-[#F4F8FD] hover:text-[#0F294A] font-semibold"
              >
                <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                <span>Profile & Password</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountMenuOpen(false);
                  onNavigate('settings');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-[#F4F8FD] hover:text-[#0F294A] font-semibold"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                <span>Settings</span>
              </button>
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                onClick={handleLogoutClick}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-rose-700 hover:bg-rose-50 font-bold"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
