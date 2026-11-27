import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Loader2,
  BadgeCheck,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { UserRole } from '../../types';

function routeForRole(role: UserRole): string {
  return role === 'admin'
    ? 'admin-dashboard'
    : role === 'officer'
    ? 'officer-dashboard'
    : 'owner-dashboard';
}

export const OfficerLoginPage: React.FC<{ onNavigate: (page: string) => void }> = ({
  onNavigate,
}) => {
  const { login, demoOfficerLogin, loginOfficerWithGoogle } = useAuth();

  // Standard Authorized Officer Login state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Dev-only Demo Officer Access state (controlled strictly by backend status)
  const [demoEnabled, setDemoEnabled] = useState(false);
  const [googleDemoEnabled, setGoogleDemoEnabled] = useState(false);
  const [authTab, setAuthTab] = useState<'standard' | 'demo'>('standard');
  const [demoEmail, setDemoEmail] = useState('');
  const [demoPasscode, setDemoPasscode] = useState('');
  const [showDemoPasscode, setShowDemoPasscode] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getDemoOfficerStatus()
      .then((res) => {
        if (active) {
          setDemoEnabled(Boolean(res.enabled));
          setGoogleDemoEnabled(Boolean(res.googleDemoEnabled));
        }
      })
      .catch(() => {
        if (active) {
          setDemoEnabled(false);
          setGoogleDemoEnabled(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const signedInUser = await login(identifier.trim(), password);
      onNavigate(routeForRole(signedInUser.role));
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const demoUser = await demoOfficerLogin(demoEmail.trim(), demoPasscode);
      onNavigate(routeForRole(demoUser.role));
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to start Demo Officer session.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOfficerGoogleSignIn = async () => {
    setErrorMsg(null);
    setIsGoogleLoading(true);
    try {
      const signedInUser = await loginOfficerWithGoogle();
      onNavigate(routeForRole(signedInUser.role));
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Google Sign-In was cancelled or your account is not authorized.'
      );
    } finally {
      setIsGoogleLoading(false);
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
          {/* Official Department Header */}
          <div className="px-6 py-6 bg-[#F8FAFC] border-b border-slate-200 text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-blue-700 text-white flex items-center justify-center mx-auto shadow-xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-800">
              Traffic Enforcement Division
            </p>
            <h1 className="text-2xl font-extrabold text-[#0F294A] tracking-tight">
              Traffic Officer Login
            </h1>
            <p className="text-xs text-slate-600">
              Authorized field patrol & digital challan enforcement access
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            {/* Mode Switcher when Dev-Only Demo Officer Mode is enabled on server */}
            {demoEnabled && (
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1F5F9] border border-slate-200 rounded-xl text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('standard');
                    setErrorMsg(null);
                  }}
                  className={`py-2 px-3 rounded-lg font-bold transition-all whitespace-nowrap ${
                    authTab === 'standard'
                      ? 'bg-white text-[#0F294A] shadow-2xs'
                      : 'text-slate-600 hover:text-[#0F294A]'
                  }`}
                >
                  Officer Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('demo');
                    setErrorMsg(null);
                  }}
                  className={`py-2 px-3 rounded-lg font-bold transition-all whitespace-nowrap ${
                    authTab === 'demo'
                      ? 'bg-blue-700 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-[#0F294A]'
                  }`}
                >
                  Demo Officer Access
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {demoEnabled && authTab === 'demo' ? (
              <form onSubmit={handleDemoSubmit} className="space-y-4">
                <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-blue-200 text-xs text-[#0F294A] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-blue-700" />
                      <span>Demo Officer Presentation Mode</span>
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-700 text-white">
                      DEMO OFFICER
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Enter any valid email address and your server-configured demo passcode to sign into an Officer-only demonstration session.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="demo-officer-email"
                    className="block text-xs font-semibold text-[#0F294A] mb-1.5"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="demo-officer-email"
                      type="email"
                      value={demoEmail}
                      onChange={(e) => setDemoEmail(e.target.value)}
                      placeholder="presenter@college.edu"
                      autoComplete="email"
                      required
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-700 text-[#0F294A]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="demo-officer-passcode"
                    className="block text-xs font-semibold text-[#0F294A] mb-1.5"
                  >
                    Demo Officer Passcode
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="demo-officer-passcode"
                      type={showDemoPasscode ? 'text' : 'password'}
                      value={demoPasscode}
                      onChange={(e) => setDemoPasscode(e.target.value)}
                      placeholder="Enter server demo passcode"
                      autoComplete="off"
                      required
                      className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-700 text-[#0F294A]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowDemoPasscode(!showDemoPasscode)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      aria-label={showDemoPasscode ? 'Hide demo passcode' : 'Show demo passcode'}
                    >
                      {showDemoPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Starting Demo Officer Session...</span>
                    </>
                  ) : (
                    <>
                      <span>Login as Demo Officer</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                {googleDemoEnabled && (
                  <div className="p-3 rounded-xl bg-[#EFF6FF] border border-blue-200 text-[11px] text-[#0F294A] flex items-center justify-between gap-2">
                    <span>
                      College Demo Mode active: non-roster Google accounts enter an isolated{' '}
                      <strong className="font-bold">DEMO OFFICER</strong> session.
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-700 text-white shrink-0">
                      DEMO MODE
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={isLoading || isGoogleLoading}
                  onClick={handleOfficerGoogleSignIn}
                  className="w-full py-3 px-4 border border-slate-300 bg-white hover:bg-[#F8FAFC] rounded-xl text-xs font-bold text-[#0F294A] shadow-2xs transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60"
                >
                  {isGoogleLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-blue-700" />
                      <span>Verifying Google Account...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
                      <span>Continue with Google</span>
                    </>
                  )}
                </button>

                <div className="relative flex items-center py-1" role="separator" aria-label="OR">
                  <div className="flex-grow border-t border-slate-200" />
                  <span className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    OR
                  </span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="officer-login-email"
                    className="block text-xs font-semibold text-[#0F294A] mb-1.5"
                  >
                    Official Email or Officer Badge ID
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="officer-login-email"
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="officer@roadwise.gov.in or TRF-DL-8821"
                      autoComplete="username"
                      required
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-700 text-[#0F294A]"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Enter your department email or assigned Officer Badge ID.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="officer-login-password"
                      className="text-xs font-semibold text-[#0F294A]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => onNavigate('forgot-password')}
                      className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="officer-login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter officer password"
                      autoComplete="current-password"
                      required
                      className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-700 text-[#0F294A]"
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
                  disabled={isLoading || isGoogleLoading}
                  className="w-full py-3 px-4 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying Officer Credentials...</span>
                    </>
                  ) : (
                    <>
                      <span>Secure Officer Login</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
              </div>
            )}

            {/* Authorized Provisioning Notice - No Public Officer Registration */}
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
              <BadgeCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-semibold text-[#0F294A]">Department Provisioned Access</p>
                <p className="text-[11px] leading-relaxed">
                  Public registration is disabled for Traffic Officers. Authorized officer accounts are provisioned and managed by System Administrators.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
