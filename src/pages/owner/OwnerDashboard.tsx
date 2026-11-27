import React from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Challan } from '../../types';
import {
  Car,
  FileText,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Wallet,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Scale
} from 'lucide-react';

interface OwnerDashboardProps {
  onNavigate: (page: string) => void;
  onInspectChallan: (challan: Challan) => void;
  onPayChallan: (challan: Challan) => void;
  onAppealChallan: (challan: Challan) => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  onNavigate,
  onInspectChallan,
  onPayChallan,
  onAppealChallan
}) => {
  const { user } = useAuth();
  const { vehicles, challans, owners } = useRoadWise();

  const myOwner =
    owners.find(
      o => o.ownerId === user?.ownerId || o.email.toLowerCase() === user?.email?.toLowerCase()
    ) || owners[0];
  const myVehicles = myOwner
    ? vehicles.filter(v => v.ownerId === myOwner.ownerId || v.ownerName === myOwner.ownerName)
    : vehicles;

  const myChallans = challans.filter(c =>
    myVehicles.some(v => v.registrationNumber === c.vehicleRegistration) ||
    (myOwner && c.ownerName === myOwner.ownerName)
  );

  const pendingChallans = myChallans.filter(c => c.challanStatus === 'Pending' || c.challanStatus === 'Overdue');
  const paidChallans = myChallans.filter(c => c.challanStatus === 'Paid');
  const pendingFineAmount = pendingChallans.reduce((acc, c) => acc + c.totalAmount, 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="bg-[#252642] text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono font-bold bg-[#A99AE8] text-[#252642] px-2.5 py-0.5 rounded-full">
              CITIZEN PORTAL
            </span>
            <span className="text-xs text-slate-300">Aadhar Verified: {myOwner?.aadharNumber || 'KYC Verified'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Hello, {myOwner?.ownerName || user?.name || 'Citizen'}
          </h2>
          <p className="text-xs text-slate-300">
            Manage your registered motor vehicles, digital challans, instant payments, and safety compliance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onNavigate('smart-wallet')}
            className="px-4 py-2.5 text-xs font-bold text-[#252642] bg-[#A99AE8] hover:bg-[#b8abfa] rounded-xl shadow-xs transition-all flex items-center gap-2"
          >
            <Wallet className="w-4 h-4" />
            <span>Open Vehicle Wallet</span>
          </button>
          <button
            onClick={() => onNavigate('safety-insights')}
            className="px-4 py-2.5 text-xs font-bold text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl transition-colors flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-emerald-300" />
            <span>Safety Insights (88/100)</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="My Registered Vehicles"
          value={myVehicles.length}
          subtitle="Linked to your RC"
          icon={Car}
          accentColor="navy"
          onClick={() => onNavigate('smart-wallet')}
        />
        <StatCard
          title="Total Challans Issued"
          value={myChallans.length}
          subtitle="Lifetime notices"
          icon={FileText}
          accentColor="lavender"
          onClick={() => onNavigate('owner-challans')}
        />
        <StatCard
          title="Outstanding Fines"
          value={`₹${pendingFineAmount.toLocaleString('en-IN')}`}
          subtitle={`${pendingChallans.length} pending settlement`}
          icon={CreditCard}
          accentColor={pendingFineAmount > 0 ? 'rose' : 'emerald'}
          onClick={() => onNavigate('owner-challans')}
        />
        <StatCard
          title="Settled Notices"
          value={paidChallans.length}
          subtitle="Receipts archived"
          icon={CheckCircle2}
          accentColor="emerald"
          onClick={() => onNavigate('owner-challans')}
        />
      </div>

      {/* Outstanding Challans Callout if any */}
      {pendingChallans.length > 0 && (
        <div className="bg-rose-50/70 border border-rose-200 rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 font-bold shadow-xs">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-rose-900 text-sm">
                You have {pendingChallans.length} Outstanding Challan(s) totaling ₹{pendingFineAmount.toLocaleString('en-IN')}
              </h4>
              <p className="text-xs text-rose-700 mt-0.5">
                Please settle before the respective due dates to avoid automatic 50% late fee surcharges or dispute wrongful fines via the Fair Appeal Center.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onPayChallan(pendingChallans[0])}
              className="px-5 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors"
            >
              Pay Oldest Fine (₹{pendingChallans[0].totalAmount})
            </button>
            <button
              onClick={() => onNavigate('owner-challans')}
              className="px-3.5 py-2.5 text-xs font-bold text-rose-900 hover:bg-rose-100 rounded-xl transition-colors"
            >
              View All
            </button>
          </div>
        </div>
      )}

      {/* Vehicle Wallet Preview Cards */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#252642]">My Registered Vehicles</h3>
            <p className="text-xs text-slate-500">Digital Registration Certificate (RC) status and compliance timeline</p>
          </div>
          <button
            onClick={() => onNavigate('smart-wallet')}
            className="text-xs font-bold text-[#A99AE8] hover:text-[#252642] flex items-center gap-1"
          >
            <span>Smart Vehicle Wallet</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myVehicles.map(veh => {
            const vehChallans = challans.filter(c => c.vehicleRegistration === veh.registrationNumber);
            const vehPending = vehChallans.filter(c => c.challanStatus === 'Pending' || c.challanStatus === 'Overdue');
            return (
              <div
                key={veh.vehicleId}
                className="p-5 rounded-2xl bg-[#F8F7FC] border border-slate-200/80 hover:border-[#A99AE8] transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-base text-[#252642] bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs">
                    {veh.registrationNumber}
                  </span>
                  <StatusBadge status={veh.vehicleStatus} size="sm" />
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{veh.brand} {veh.model}</h4>
                  <p className="text-xs text-slate-500">{veh.vehicleType} • {veh.fuelType} • {veh.color}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-200/60 text-slate-600">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Insurance Till</span>
                    <span className="font-mono font-semibold">{veh.insuranceValidTill}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Pollution (PUC)</span>
                    <span className="font-mono font-semibold">{veh.pucValidTill}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2">
                  <span className="text-slate-500 text-[11px]">
                    {vehPending.length > 0 ? (
                      <span className="text-rose-600 font-semibold">{vehPending.length} Active Challan(s)</span>
                    ) : (
                      <span className="text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> All Fines Cleared
                      </span>
                    )}
                  </span>
                  <button
                    onClick={() => onNavigate('smart-wallet')}
                    className="text-xs font-bold text-[#252642] hover:text-[#A99AE8]"
                  >
                    View Wallet Card →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Challan Activity Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#252642]">Notice History for Your Vehicles</h3>
            <p className="text-xs text-slate-500">Official digital challans generated for your motor vehicles</p>
          </div>
          <button
            onClick={() => onNavigate('owner-challans')}
            className="text-xs font-bold text-[#A99AE8] hover:text-[#252642] flex items-center gap-1"
          >
            <span>View All Notices</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F7FC] text-slate-500 font-semibold uppercase border-b border-slate-100">
              <tr>
                <th className="px-4 py-3">Notice Ref</th>
                <th className="px-4 py-3">Vehicle Plate</th>
                <th className="px-4 py-3">Violation</th>
                <th className="px-4 py-3">Payable Fine</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myChallans.map(c => (
                <tr key={c.challanId} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono font-bold text-slate-800">{c.challanNumber}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-[#252642]">{c.vehicleRegistration}</td>
                  <td className="px-4 py-3 text-slate-700">{c.violationType}</td>
                  <td className="px-4 py-3 font-mono font-bold text-slate-900">₹{c.totalAmount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-500">{c.dueDate}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.challanStatus} size="sm" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onInspectChallan(c)}
                        className="px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-md"
                      >
                        Receipt
                      </button>
                      {(c.challanStatus === 'Pending' || c.challanStatus === 'Overdue') && (
                        <button
                          onClick={() => onPayChallan(c)}
                          className="px-2.5 py-1 text-xs font-bold text-white bg-[#252642] rounded-md hover:bg-[#1a1b30]"
                        >
                          Pay
                        </button>
                      )}
                    </div>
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
