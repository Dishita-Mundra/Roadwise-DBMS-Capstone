import React, { useState } from 'react';
import { Shield, Search, ArrowRight, Menu, X, BookOpen, Info, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  onOpenCheckChallan: () => void;
  onNavigate: (page: string) => void;
  onRequestLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenCheckChallan,
  onNavigate,
  onRequestLogout,
}) => {
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    setMobileMenuOpen(false);
    if (onRequestLogout) {
      onRequestLogout();
      return;
    }
    await logout();
    onNavigate('login');
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Brand */}
          <div
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#0F294A] flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
              <Shield className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-[#0F294A] text-xl tracking-tight">
                  RoadWise
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Smart Traffic Violation & Challan Platform
              </p>
            </div>
          </div>

          {/* Center Navigation Links */}
          <div className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button
              onClick={() => onNavigate('landing')}
              className="hover:text-[#0F294A] transition-colors whitespace-nowrap shrink-0"
            >
              Home
            </button>
            <button
              onClick={onOpenCheckChallan}
              className="hover:text-[#0F294A] transition-colors flex items-center gap-1.5 text-[#0F294A] whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-sky-600" />
              <span>Check Challan</span>
            </button>
            <button
              onClick={() => onNavigate('rules')}
              className="hover:text-[#0F294A] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 text-slate-400" />
              <span>Traffic Rules</span>
            </button>
            {isAuthenticated && user?.role === 'admin' && (
              <button
                onClick={() => onNavigate('dbms-hub')}
                className="hover:text-[#0F294A] transition-colors flex items-center gap-1.5 text-blue-700 whitespace-nowrap shrink-0"
              >
                <Info className="w-3.5 h-3.5" />
                <span>DBMS Hub</span>
              </button>
            )}
          </div>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-2.5">
            <button
              onClick={onOpenCheckChallan}
              className="px-3.5 py-2 text-xs font-bold text-[#0F294A] bg-[#F4F8FD] hover:bg-[#E8F1FC] rounded-xl border border-slate-200 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-sky-600" />
              <span>Quick Search</span>
            </button>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    onNavigate(
                      user.role === 'admin'
                        ? 'admin-dashboard'
                        : user.role === 'officer'
                        ? 'officer-dashboard'
                        : 'owner-dashboard'
                    )
                  }
                  className="px-4 py-2 text-xs font-bold text-white bg-[#0F294A] hover:bg-[#0A1D36] rounded-xl shadow-xs transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span className="capitalize">Open {user.role} Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleSignOut}
                  className="px-3 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate('login')}
                  className="px-4 py-2 text-xs font-bold text-[#0F294A] hover:bg-[#F4F8FD] rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  Login Portals
                </button>
                <button
                  onClick={() => onNavigate('register')}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#0F294A] hover:bg-[#0A1D36] rounded-xl shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <span>Owner Register</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex sm:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle mobile menu"
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 shadow-xl">
          <button
            onClick={() => {
              onNavigate('landing');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 text-sm font-semibold text-slate-700"
          >
            Home
          </button>
          <button
            onClick={() => {
              onOpenCheckChallan();
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 text-sm font-semibold text-[#0F294A] flex items-center gap-2"
          >
            <Search className="w-4 h-4 text-sky-600" />
            <span>Check Challan Record</span>
          </button>
          <button
            onClick={() => {
              onNavigate('rules');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 text-sm font-semibold text-slate-700"
          >
            Traffic Rules & Penalties
          </button>

          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {isAuthenticated && user ? (
              <>
                <button
                  onClick={() => {
                    onNavigate(
                      user.role === 'admin'
                        ? 'admin-dashboard'
                        : user.role === 'officer'
                        ? 'officer-dashboard'
                        : 'owner-dashboard'
                    );
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 text-center text-xs font-bold text-white bg-[#0F294A] rounded-xl capitalize"
                >
                  Open {user.role} Dashboard
                </button>
                <button
                  onClick={handleSignOut}
                  className="w-full py-2.5 text-center text-xs font-bold text-rose-700 bg-rose-50 rounded-xl border border-rose-200"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    onNavigate('login');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 text-center text-xs font-bold text-white bg-[#0F294A] rounded-xl"
                >
                  Login Portals
                </button>
                <button
                  onClick={() => {
                    onNavigate('register');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 text-center text-xs font-bold text-[#0F294A] bg-[#F4F8FD] border border-slate-200 rounded-xl"
                >
                  Owner Register
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
