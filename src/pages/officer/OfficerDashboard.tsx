import React from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Shield, PlusCircle, Car, Camera, History, MapPin, Radio, CheckCircle2, ArrowRight } from 'lucide-react';
import { Challan } from '../../types';

interface OfficerDashboardProps {
  onNavigate: (page: string) => void;
  onInspectChallan?: (challan: Challan) => void;
}

export const OfficerDashboard: React.FC<OfficerDashboardProps> = ({ onNavigate, onInspectChallan }) => {
  const { user } = useAuth();
  const { violations, challans, officers, locations } = useRoadWise();

  const currentOfficer =
    officers.find(
      (o) =>
        (user?.officerId && o.officerId === user.officerId) ||
        o.email.toLowerCase() === user?.email?.toLowerCase()
    ) || officers[0];
  const officerName = currentOfficer?.name || user?.name || 'Patrol Officer';
  const officerBadge = currentOfficer?.badgeNumber || user?.badgeNumber || 'TRF-PATROL';
  const officerZone = currentOfficer?.assignedZone || user?.assignedZone || 'Assigned Patrol Sector';
  const officerStatus = currentOfficer?.status || 'On Duty';
  const myViolations = currentOfficer
    ? violations.filter(v => v.officerBadge === currentOfficer.badgeNumber || v.officerId === currentOfficer.officerId)
    : [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Officer Duty Banner */}
      <div className="bg-[#252642] text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="relative z-10 space-y-2 max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono font-bold text-emerald-300 uppercase tracking-wider">
              ON DUTY PATROL SESSION
            </span>
            {user?.isDemo && (
              <span className="px-2 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] font-mono font-bold uppercase tracking-wider">
                DEMO OFFICER
              </span>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {officerName}
          </h2>
          <p className="text-xs text-slate-300 flex items-center gap-2">
            <span className="font-mono bg-white/10 px-2 py-0.5 rounded font-bold">{officerBadge}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#A99AE8]" />
              {officerZone}
            </span>
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigate('register-violation')}
            className="px-5 py-3 text-xs font-bold text-[#252642] bg-[#A99AE8] hover:bg-[#b8abfa] rounded-xl shadow-md transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Record New Infringement</span>
          </button>
          <button
            onClick={() => onNavigate('vehicles')}
            className="px-4 py-3 text-xs font-bold text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl transition-colors flex items-center gap-2"
          >
            <Car className="w-4 h-4" />
            <span>Search Plate</span>
          </button>
        </div>
      </div>

      {/* Duty Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="Recorded by You"
          value={myViolations.length}
          subtitle="Lifetime notice issuance"
          icon={Shield}
          accentColor="navy"
        />
        <StatCard
          title="Shift Status"
          value={officerStatus}
          subtitle="Assigned corridor active"
          icon={Radio}
          accentColor="emerald"
        />
        <StatCard
          title="Active ANPR Nodes"
          value="4 Cameras"
          subtitle="Speed radar linked"
          icon={Camera}
          accentColor="lavender"
        />
        <StatCard
          title="Corridor Speed Limit"
          value="50 km/h"
          subtitle="Statutory corridor limit"
          icon={MapPin}
          accentColor="rose"
        />
      </div>

      {/* Quick Launch Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          onClick={() => onNavigate('register-violation')}
          className="p-5 bg-white rounded-2xl border border-slate-200/80 hover:border-[#A99AE8] shadow-xs hover:shadow-md cursor-pointer transition-all space-y-2 group"
        >
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
            <PlusCircle className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-[#252642] text-sm group-hover:text-rose-600 transition-colors">
            Register Traffic Infringement
          </h4>
          <p className="text-xs text-slate-500">
            Auto-lookup vehicle details by license plate, attach photo proof, calculate fine and generate immediate e-challan.
          </p>
        </div>

        <div
          onClick={() => onNavigate('vehicles')}
          className="p-5 bg-white rounded-2xl border border-slate-200/80 hover:border-[#A99AE8] shadow-xs hover:shadow-md cursor-pointer transition-all space-y-2 group"
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Car className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-[#252642] text-sm group-hover:text-indigo-600 transition-colors">
            Vehicle & Owner Lookup
          </h4>
          <p className="text-xs text-slate-500">
            Check vehicle registration history, flagged alerts, insurance validity, and previous unpaid challan count.
          </p>
        </div>

        <div
          onClick={() => onNavigate('evidence-vault')}
          className="p-5 bg-white rounded-2xl border border-slate-200/80 hover:border-[#A99AE8] shadow-xs hover:shadow-md cursor-pointer transition-all space-y-2 group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Camera className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-[#252642] text-sm group-hover:text-emerald-600 transition-colors">
            Optical Evidence Vault
          </h4>
          <p className="text-xs text-slate-500">
            Review high-resolution ANPR camera snapshots and radar speed measurements captured during your duty shift.
          </p>
        </div>
      </div>

      {/* Officer's Recent Log Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#252642]">Your Recently Issued Notices</h3>
            <p className="text-xs text-slate-500">Notices electronically signed under Badge {officerBadge}</p>
          </div>
          <button
            onClick={() => onNavigate('officer-history')}
            className="text-xs font-bold text-[#A99AE8] hover:text-[#252642] flex items-center gap-1"
          >
            <span>View All My Notices</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F7FC] text-slate-500 uppercase font-semibold border-b border-slate-100">
              <tr>
                <th className="px-4 py-3">Violation ID</th>
                <th className="px-4 py-3">Vehicle Plate</th>
                <th className="px-4 py-3">Infringement</th>
                <th className="px-4 py-3">Penalty</th>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myViolations.map(v => (
                <tr key={v.violationId} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono font-bold text-slate-800">{v.violationId}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-[#252642]">{v.vehicleRegistration}</td>
                  <td className="px-4 py-3 text-slate-700">{v.violationType}</td>
                  <td className="px-4 py-3 font-mono font-bold text-slate-900">₹{v.penaltyAmount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-500">{v.violationDateTime}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={v.violationStatus} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
