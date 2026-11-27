import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2, AlertCircle, Lock, LogOut } from 'lucide-react';

export const ProfilePage: React.FC<{
  onNavigate?: (page: string) => void;
  onRequestLogout?: () => void;
}> = ({ onNavigate, onRequestLogout }) => {
  const { user, role, updateProfile, changePassword, logout } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '+91 97115 67890');
  const [assignedZone, setAssignedZone] = useState(user?.assignedZone || '');
  const [savedNotice, setSavedNotice] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setSavedNotice(false);
    setIsSavingProfile(true);
    try {
      await updateProfile({ name, phone, assignedZone });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err: unknown) {
      setProfileError(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSaved(false);
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setIsSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSaved(true);
      setTimeout(() => setPasswordSaved(false), 3000);
    } catch (err: unknown) {
      setPasswordError(err instanceof Error ? err.message : 'Unable to change password.');
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleSignOut = async () => {
    if (onRequestLogout) {
      onRequestLogout();
      return;
    }
    const summary = await logout();
    if (onNavigate) onNavigate(summary.role === 'officer' ? 'login-officer' : 'login');
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#252642] tracking-tight">
            User Account & Security Profile
          </h2>
          <p className="text-xs text-slate-500">
            Manage your personal credentials, contact details, and password security.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="px-4 py-2 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors flex items-center gap-1.5"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Profile Update Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6 text-xs">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-[#252642] text-white flex items-center justify-center font-bold text-xl overflow-hidden border border-slate-200 shadow-xs">
            {user?.avatarUrl && user?.role !== 'officer' ? (
              <img src={user.avatarUrl} alt="User Avatar" className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0) || 'U'
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-[#252642]">{user?.name}</h3>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase font-mono ${
                  user?.isDemo
                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                    : 'bg-[#E8E4FA] text-[#252642]'
                }`}
              >
                {user?.isDemo && role === 'officer' ? 'DEMO OFFICER' : role}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-mono">{user?.email}</p>
            {user?.badgeNumber && (
              <p className="text-[11px] font-mono text-indigo-700 mt-0.5">
                Badge: {user.badgeNumber}
              </p>
            )}
          </div>
        </div>

        {profileError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{profileError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Verified Email Address
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl font-mono text-slate-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Assigned Zone / Jurisdiction
            </label>
            <input
              type="text"
              value={assignedZone}
              onChange={(e) => setAssignedZone(e.target.value)}
              placeholder="e.g. Sector 62, Noida"
              className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
            />
          </div>

          <div className="pt-2 flex items-center justify-between">
            {savedNotice ? (
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Profile saved on server!
              </span>
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={isSavingProfile}
              className="px-5 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors disabled:opacity-60"
            >
              {isSavingProfile ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Password Security Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#A99AE8]" />
            <h3 className="text-sm font-bold text-[#252642]">Update Portal Password</h3>
          </div>
          {user?.isDemo && (
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
              DEMO OFFICER
            </span>
          )}
        </div>

        {user?.isDemo ? (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            Demo Officer sessions authenticate with the server&apos;s development demo passcode and
            cannot set or modify a local password.
          </div>
        ) : (
          <>
            {passwordError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Current Password (leave blank if first time setting local password)
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between">
            {passwordSaved ? (
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Password updated!
              </span>
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={isSavingPassword}
              className="px-5 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors disabled:opacity-60"
            >
              {isSavingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
          </>
        )}
      </div>
    </div>
  );
};
