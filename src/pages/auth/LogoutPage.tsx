import React from 'react';
import { Shield, LogOut, CheckCircle2, ArrowRight, Home, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const LogoutPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { lastLogout, clearLogoutSummary } = useAuth();

  const handleGoTo = (page: string) => {
    clearLogoutSummary();
    onNavigate(page);
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-b from-white via-[#F4F8FD] to-[#EAF2FC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-lg space-y-6 text-center">
        <div className="space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
            <LogOut className="w-7 h-7 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#0F294A] tracking-tight">
            You Have Signed Out
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Your RoadWise portal session has been closed and your authentication token has been
            invalidated on the server.
          </p>
        </div>

        {lastLogout && (
          <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 text-xs text-left space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Account</span>
              <span className="font-bold text-[#0F294A]">{lastLogout.name}</span>
            </div>
            {lastLogout.email && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Email</span>
                <span className="font-mono text-slate-700">{lastLogout.email}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Role Cleared</span>
              <span className="font-mono uppercase font-bold text-[#0F294A]">
                {lastLogout.role}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Signed Out At</span>
              <span className="font-mono text-slate-600">{lastLogout.loggedOutAt}</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex items-center gap-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {lastLogout.tokenRevoked
                  ? 'Server session token revoked'
                  : 'Local session cleared'}
              </span>
            </div>
          </div>
        )}

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => handleGoTo('login')}
            className="w-full py-3 text-xs font-bold text-white bg-[#0F294A] hover:bg-[#0A1D36] rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2"
          >
            <Shield className="w-4 h-4 text-sky-300" />
            <span>Go to Role Login Portals</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleGoTo('register')}
              className="py-2.5 text-xs font-semibold text-[#0F294A] bg-[#F8FAFC] hover:bg-sky-50 border border-slate-200 rounded-xl transition-colors flex items-center justify-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Owner Register</span>
            </button>

            <button
              type="button"
              onClick={() => handleGoTo('landing')}
              className="py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center justify-center gap-1.5"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
