import React, { useState } from 'react';
import {
  KeyRound,
  Mail,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { api } from '../../services/api';

export const ForgotPasswordPage: React.FC<{ onNavigate: (page: string) => void }> = ({
  onNavigate,
}) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [responseMsg, setResponseMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim()) return;
    setIsLoading(true);
    try {
      const res = await api.forgotPassword(email.trim());
      setResponseMsg(res.message);
      setSubmitted(true);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send recovery request.');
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
          <div className="px-6 py-6 bg-[#F8FAFC] border-b border-slate-200 text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-[#0F294A] text-white flex items-center justify-center mx-auto shadow-xs">
              <KeyRound className="w-6 h-6 text-sky-300" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#0F294A] tracking-tight">
              Password Recovery
            </h1>
            <p className="text-xs text-slate-600">
              Request recovery instructions for your RoadWise account
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {submitted ? (
              <div className="text-center py-4 space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <div className="space-y-1.5">
                  <h2 className="text-base font-bold text-[#0F294A]">Recovery Request Logged</h2>
                  <p className="text-xs text-slate-600 leading-relaxed">{responseMsg}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="w-full py-2.5 px-4 text-xs font-bold text-white bg-[#0F294A] hover:bg-[#0A1D36] rounded-xl transition-colors"
                >
                  Return to Login Portals
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="forgot-email"
                    className="block text-xs font-semibold text-[#0F294A] mb-1.5"
                  >
                    Registered Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="forgot-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@roadwise.gov.in"
                      autoComplete="email"
                      required
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-600 text-[#0F294A]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 text-xs font-bold text-white bg-[#0F294A] hover:bg-[#0A1D36] rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending Request...</span>
                    </>
                  ) : (
                    <span>Send Recovery Instructions</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
