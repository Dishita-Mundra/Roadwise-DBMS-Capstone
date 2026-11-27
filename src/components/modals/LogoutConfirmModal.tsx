import React, { useState } from 'react';
import { LogOut, X, ShieldCheck, Loader2 } from 'lucide-react';

interface LogoutConfirmModalProps {
  isOpen: boolean;
  userName?: string;
  userRole?: string;
  onCancel: () => void;
  onConfirmLogout: () => Promise<void>;
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
  isOpen,
  userName,
  userRole,
  onCancel,
  onConfirmLogout,
}) => {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setIsLoggingOut(true);
    try {
      await onConfirmLogout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const roleLabel =
    userRole === 'admin'
      ? 'Administrator'
      : userRole === 'officer'
      ? 'Traffic Officer'
      : 'Vehicle Owner';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F294A]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
    >
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#F8FAFC] border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <LogOut className="w-4 h-4" />
            </div>
            <div>
              <h3 id="logout-modal-title" className="text-base font-bold text-[#0F294A]">
                Confirm Logout
              </h3>
              <p className="text-xs text-slate-500">End active RoadWise session</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoggingOut}
            aria-label="Close logout dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm font-semibold text-[#0F294A]">
            Are you sure you want to log out?
          </p>

          <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-slate-200 text-xs text-slate-600 space-y-1.5">
            {userName && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Signed in as</span>
                <span className="font-semibold text-[#0F294A] truncate">
                  {userName} · {roleLabel}
                </span>
              </div>
            )}
            <div className="flex items-start gap-2 text-slate-600 pt-1">
              <ShieldCheck className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
              <span>
                Your session token will be revoked on the server and all local session data will be cleared.
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoggingOut}
              className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isLoggingOut}
              className="px-5 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {isLoggingOut ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Logging out...</span>
                </>
              ) : (
                <>
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
