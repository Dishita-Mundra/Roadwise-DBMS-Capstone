import React from 'react';
import {
  Car,
  ShieldCheck,
  Building2,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  Lock,
  Shield,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface LoginPageProps {
  onNavigate: (page: string) => void;
  notice?: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate, notice }) => {
  const { lastLogout, clearLogoutSummary } = useAuth();

  const handleSelectPortal = (targetPage: string) => {
    clearLogoutSummary();
    onNavigate(targetPage);
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-b from-white via-[#F4F8FD] to-[#EAF2FC] py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="max-w-6xl mx-auto w-full space-y-8">
        {/* Status Banners */}
        {lastLogout && (
          <div className="max-w-3xl mx-auto p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">You have been securely logged out.</p>
                <p className="text-emerald-800/90 mt-0.5">
                  Session ended for {lastLogout.name} ({lastLogout.role})
                  {lastLogout.tokenRevoked ? ' · Server session token revoked.' : ' · Local session cleared.'}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-mono text-emerald-700 shrink-0">
              {lastLogout.loggedOutAt}
            </span>
          </div>
        )}

        {notice && !lastLogout && (
          <div className="max-w-3xl mx-auto p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5 shadow-2xs">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#0F294A] text-white flex items-center justify-center mx-auto shadow-sm">
            <Shield className="w-6 h-6 text-sky-300" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A] tracking-tight">
            RoadWise Portal Sign In
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Select your account category below to access your dedicated RoadWise dashboard with role-verified authentication.
          </p>
        </div>

        {/* Three Separated Role-Based Login Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* Card 1: Vehicle Owner Login */}
          <div className="bg-[#F8FAFC] hover:bg-white rounded-2xl border border-slate-200 hover:border-sky-300 shadow-sm hover:shadow-lg transition-all duration-200 p-7 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-700">
                  <Car className="w-6 h-6" />
                </div>
                <span className="text-xs font-semibold text-sky-700">Citizen Services</span>
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-bold text-[#0F294A]">Vehicle Owner Login</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Check e-challans, manage registered vehicles in your wallet, settle penalties, and file fair appeals.
                </p>
              </div>

              <ul className="text-xs text-slate-600 space-y-2 pt-2 border-t border-slate-200/80">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>Vehicle dossier & compliance status</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>Online challan payments & receipts</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>New owner self-registration available</span>
                </li>
              </ul>
            </div>

            <div className="pt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => handleSelectPortal('login-owner')}
                className="w-full py-3 px-4 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>Owner Login</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleSelectPortal('register')}
                className="w-full py-2.5 px-4 text-xs font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create Owner Account</span>
              </button>
            </div>
          </div>

          {/* Card 2: Traffic Officer Login */}
          <div className="bg-[#F8FAFC] hover:bg-white rounded-2xl border border-slate-200 hover:border-blue-400 shadow-sm hover:shadow-lg transition-all duration-200 p-7 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-800">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <span className="text-xs font-semibold text-blue-800">Field Enforcement</span>
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-bold text-[#0F294A]">Traffic Officer Login</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Record live traffic infringements, upload camera ANPR evidence, issue digital challans, and review appeals.
                </p>
              </div>

              <ul className="text-xs text-slate-600 space-y-2 pt-2 border-t border-slate-200/80">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                  <span>Patrol duty console & notice log</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                  <span>Evidence vault & vehicle verification</span>
                </li>
                <li className="flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>Authorized department credentials only</span>
                </li>
              </ul>
            </div>

            <div className="pt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => handleSelectPortal('login-officer')}
                className="w-full py-3 px-4 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>Officer Login</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-center text-slate-500 py-2">
                Officer accounts are issued by System Administrators.
              </p>
            </div>
          </div>

          {/* Card 3: Administrator Login */}
          <div className="bg-[#F8FAFC] hover:bg-white rounded-2xl border border-slate-200 hover:border-[#0F294A] shadow-sm hover:shadow-lg transition-all duration-200 p-7 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-[#E8EFF8] border border-slate-300 flex items-center justify-center text-[#0F294A]">
                  <Building2 className="w-6 h-6" />
                </div>
                <span className="text-xs font-semibold text-[#0F294A]">Command & Control</span>
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-bold text-[#0F294A]">Administrator Login</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Oversee owners, vehicles, drivers, licensing, officer rosters, adjudication, and city-wide analytics.
                </p>
              </div>

              <ul className="text-xs text-slate-600 space-y-2 pt-2 border-t border-slate-200/80">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F294A] shrink-0" />
                  <span>Full 12-entity DBMS administration</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F294A] shrink-0" />
                  <span>Officer provisioning & system governance</span>
                </li>
                <li className="flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>Protected administrative access</span>
                </li>
              </ul>
            </div>

            <div className="pt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => handleSelectPortal('login-admin')}
                className="w-full py-3 px-4 text-xs font-bold text-white bg-[#0F294A] hover:bg-[#0A1D36] rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>Administrator Login</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-center text-slate-500 py-2">
                Role verification enforced on the server.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Security Info */}
        <div className="text-center text-xs text-slate-500 pt-2">
          Your dashboard destination is always determined by your verified server role after sign in.
        </div>
      </div>
    </div>
  );
};
