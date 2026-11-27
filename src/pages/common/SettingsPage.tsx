import React, { useState } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { useAuth } from '../../context/AuthContext';
import { RotateCcw, Download, Database, Sliders, CheckCircle2, AlertCircle } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { role } = useAuth();
  const { resetDemoData, challans, vehicles, violations, payments } = useRoadWise();
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);

  const handleExportBackup = () => {
    const backupData = {
      exportTimestamp: new Date().toISOString(),
      platform: 'RoadWise DBMS Capstone',
      version: '2.4',
      records: {
        vehiclesCount: vehicles.length,
        violationsCount: violations.length,
        challansCount: challans.length,
        paymentsCount: payments.length
      }
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `roadwise_dbms_backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = async () => {
    setIsResetting(true);
    setResetError(null);
    setResetNotice(null);
    try {
      await resetDemoData();
      setConfirmingReset(false);
      setResetNotice('Demonstration database records have been restored to initial seed state.');
    } catch (err: unknown) {
      setResetError(err instanceof Error ? err.message : 'Unable to reset demonstration records.');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#252642] tracking-tight">
          Application & Platform Settings
        </h2>
        <p className="text-xs text-slate-500">
          Enforcement engine parameters, fine schedules, camera sync intervals, and demonstration database control.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6 text-xs">
        {/* Section 1: Fine Parameters */}
        <div className="space-y-3 pb-6 border-b border-slate-100">
          <h3 className="text-sm font-bold text-[#252642] flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#A99AE8]" />
            Statutory Fine & Notice Grace Periods
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#F8F7FC] border border-slate-200 space-y-1">
              <span className="text-slate-500 block">Notice Payment Window</span>
              <span className="font-mono font-bold text-sm text-[#252642]">30 Days</span>
              <p className="text-[10px] text-slate-400">Grace period prior to late fee escalation.</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F7FC] border border-slate-200 space-y-1">
              <span className="text-slate-500 block">Overdue Late Surcharge</span>
              <span className="font-mono font-bold text-sm text-rose-600">50% Statutory</span>
              <p className="text-[10px] text-slate-400">Calculated via trigger trg_check_challan_overdue.</p>
            </div>
          </div>
        </div>

        {/* Section 2: Camera Sync */}
        <div className={`space-y-3 ${role === 'admin' ? 'pb-6 border-b border-slate-100' : ''}`}>
          <h3 className="text-sm font-bold text-[#252642] flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-600" />
            Polyglot Database Synchronization
          </h3>
          <p className="text-slate-600">
            Primary storage in <strong>MySQL 8.0 (3NF)</strong> with semi-structured optical evidence documents archived in <strong>MongoDB 7.0</strong>.
          </p>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={handleExportBackup}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export DBMS Schema & Records JSON</span>
            </button>
          </div>
        </div>

        {/* Section 3: Reset Demonstration Data (Admin only) */}
        {role === 'admin' && (
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-rose-700 flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-rose-600" />
              Reset Demonstration Data State
            </h3>
            <p className="text-slate-600">
              Restores all 12 relational entities back to their initial seed state while preserving registered user accounts.
            </p>

            {resetNotice && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{resetNotice}</span>
              </div>
            )}

            {resetError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{resetError}</span>
              </div>
            )}

            {confirmingReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={handleReset}
                  className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors disabled:opacity-60"
                >
                  {isResetting ? 'Resetting...' : 'Confirm Database Reset'}
                </button>
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={() => setConfirmingReset(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="px-4 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo Records</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
