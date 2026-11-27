import React, { useState, useEffect } from 'react';
import {
  Building2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  KeyRound,
  CheckCircle2,
  Loader2,
  Shield,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api, AdminStatus } from '../../services/api';
import { UserRole } from '../../types';

function routeForRole(role: UserRole): string {
  return role === 'admin'
    ? 'admin-dashboard'
    : role === 'officer'
    ? 'officer-dashboard'
    : 'owner-dashboard';
}

export const AdminLoginPage: React.FC<{ onNavigate: (page: string) => void }> = ({
  onNavigate,
}) => {
  const { login, setupAdmin, loginWithGoogle } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // First-Run Admin Setup state (shown strictly when backend reports adminConfigured === false)
  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);
  const [setupMode, setSetupMode] = useState(false);
  const [adminName, setAdminName] = useState('Dr. Alok Verma (Director General)');
  const [adminPass, setAdminPass] = useState('');
  const [adminPassConfirm, setAdminPassConfirm] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [showAdminPassConfirm, setShowAdminPassConfirm] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getAdminStatus()
      .then((status) => {
        if (!active) return;
        setAdminStatus(status);
        if (!status.adminConfigured) {
          setEmail(status.adminEmail);
        }
      })
      .catch(() => {
        // ignore if server is restarting
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const signedInUser = await login(email.trim(), password);
      onNavigate(routeForRole(signedInUser.role));
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (adminPass.length < 8) {
      setErrorMsg('Administrator password must be at least 8 characters.');
      return;
    }
    if (adminPass !== adminPassConfirm) {
      setErrorMsg('Administrator passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const adminUser = await setupAdmin(adminPass, adminName.trim());
      onNavigate(routeForRole(adminUser.role));
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Admin setup failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const signedInUser = await loginWithGoogle();
      onNavigate(routeForRole(signedInUser.role));
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled or blocked.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-b from-white via-[#F4F8FD] to-[#EAF2FC] py-10 px-4 flex items-center justify-center">
      <div className="w-full max-w-md space-y-4">
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F294A] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Portal Selection</span>
        </button>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
          {/* Executive Administrative Header */}
          <div className="px-6 py-6 bg-[#F1F5F9] border-b border-slate-200 text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-[#0F294A] text-white flex items-center justify-center mx-auto shadow-xs">
              <Building2 className="w-6 h-6 text-sky-300" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              Command & Control Authority
            </p>
            <h1 className="text-2xl font-extrabold text-[#0F294A] tracking-tight">
              {setupMode ? 'Initial Administrator Setup' : 'Administrator Login'}
            </h1>
            <p className="text-xs text-slate-600">
              {setupMode
                ? 'Configure the first-run administrator password for this deployment'
                : 'Restricted portal for RoadWise system administrators'}
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            {/* First-Run Admin Setup Prompt (only shown when backend confirms required) */}
            {adminStatus && !adminStatus.adminConfigured && !setupMode && (
              <div className="p-4 rounded-xl bg-[#EFF6FF] border border-blue-200 text-xs space-y-2.5">
                <div className="flex items-center gap-2 font-bold text-[#0F294A]">
                  <KeyRound className="w-4 h-4 text-blue-700" />
                  <span>First-Run Administrator Setup Required</span>
                </div>
                <p className="text-slate-700 leading-relaxed">
                  No administrator password has been configured yet for{' '}
                  <span className="font-mono font-semibold text-[#0F294A]">
                    {adminStatus.adminEmail}
                  </span>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSetupMode(true);
                    setErrorMsg(null);
                  }}
                  className="w-full py-2.5 text-xs font-bold text-white bg-[#0F294A] hover:bg-[#0A1D36] rounded-xl transition-colors"
                >
                  Set Administrator Password
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {setupMode ? (
              <form onSubmit={handleAdminSetupSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F294A] mb-1.5">
                    Administrator Email
                  </label>
                  <input
                    type="email"
                    value={adminStatus?.adminEmail || 'admin@roadwise.gov.in'}
                    disabled
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-100 border border-slate-200 rounded-xl font-mono text-slate-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="setup-admin-name"
                    className="block text-xs font-semibold text-[#0F294A] mb-1.5"
                  >
                    Administrator Display Name
                  </label>
                  <input
                    id="setup-admin-name"
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F294A]/20 focus:border-[#0F294A] text-[#0F294A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="setup-admin-password"
                    className="block text-xs font-semibold text-[#0F294A] mb-1.5"
                  >
                    New Admin Password (min 8 characters)
                  </label>
                  <div className="relative">
                    <input
                      id="setup-admin-password"
                      type={showAdminPass ? 'text' : 'password'}
                      value={adminPass}
                      onChange={(e) => setAdminPass(e.target.value)}
                      required
                      minLength={8}
                      placeholder="Create a strong password"
                      className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F294A]/20 focus:border-[#0F294A] text-[#0F294A]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPass(!showAdminPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      aria-label={showAdminPass ? 'Hide password' : 'Show password'}
                    >
                      {showAdminPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="setup-admin-confirm"
                    className="block text-xs font-semibold text-[#0F294A] mb-1.5"
                  >
                    Confirm Admin Password
                  </label>
                  <div className="relative">
                    <input
                      id="setup-admin-confirm"
                      type={showAdminPassConfirm ? 'text' : 'password'}
                      value={adminPassConfirm}
                      onChange={(e) => setAdminPassConfirm(e.target.value)}
                      required
                      minLength={8}
                      placeholder="Repeat password"
                      className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F294A]/20 focus:border-[#0F294A] text-[#0F294A]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPassConfirm(!showAdminPassConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      aria-label={showAdminPassConfirm ? 'Hide password' : 'Show password'}
                    >
                      {showAdminPassConfirm ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSetupMode(false);
                      setErrorMsg(null);
                    }}
                    disabled={isLoading}
                    className="flex-1 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-[2] py-2.5 text-xs font-bold text-white bg-[#0F294A] hover:bg-[#0A1D36] rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Activating...</span>
                      </>
                    ) : (
                      <>
                        <span>Activate Admin Account</span>
                        <CheckCircle2 className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="admin-login-email"
                      className="block text-xs font-semibold text-[#0F294A] mb-1.5"
                    >
                      Administrator Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="admin-login-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@roadwise.gov.in"
                        autoComplete="email"
                        required
                        className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F294A]/20 focus:border-[#0F294A] text-[#0F294A]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="admin-login-password"
                        className="text-xs font-semibold text-[#0F294A]"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => onNavigate('forgot-password')}
                        className="text-xs font-semibold text-[#0F294A] hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="admin-login-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter administrator password"
                        autoComplete="current-password"
                        required
                        className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F294A]/20 focus:border-[#0F294A] text-[#0F294A]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 px-4 text-xs font-bold text-white bg-[#0F294A] hover:bg-[#0A1D36] rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Authenticating...</span>
                      </>
                    ) : (
                      <>
                        <span>Secure Admin Login</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={handleGoogleSignIn}
                    className="w-full py-2.5 px-4 border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 rounded-xl text-xs font-semibold text-[#0F294A] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Admin Sign-In with Google</span>
                  </button>

                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2">
                    <Shield className="w-4 h-4 text-[#0F294A] shrink-0 mt-0.5" />
                    <span>
                      Access is verified against server-side administrator records. Non-admin credentials will route strictly to their assigned portal.
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
