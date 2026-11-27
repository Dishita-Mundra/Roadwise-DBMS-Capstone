import React, { useState } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { Vehicle, Challan } from '../../types';
import {
  Wallet,
  Car,
  ShieldCheck,
  Calendar,
  AlertTriangle,
  QrCode,
  FileText,
  CreditCard,
  CheckCircle2,
  Cpu
} from 'lucide-react';

interface SmartWalletPageProps {
  onInspectChallan?: (challan: Challan) => void;
  onPayChallan?: (challan: Challan) => void;
}

export const SmartWalletPage: React.FC<SmartWalletPageProps> = ({ onInspectChallan, onPayChallan }) => {
  const { user } = useAuth();
  const { vehicles, challans, owners } = useRoadWise();

  const myOwner =
    owners.find(
      o => o.ownerId === user?.ownerId || o.email.toLowerCase() === user?.email?.toLowerCase()
    ) || owners[0];
  const myVehicles = myOwner
    ? vehicles.filter(v => v.ownerId === myOwner.ownerId || v.ownerName === myOwner.ownerName)
    : vehicles;

  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | undefined>(myVehicles[0] || vehicles[0]);
  const [rcModalOpen, setRcModalOpen] = useState(false);

  React.useEffect(() => {
    if (!selectedVehicle && myVehicles.length > 0) {
      setSelectedVehicle(myVehicles[0]);
    }
  }, [myVehicles, selectedVehicle]);

  if (!selectedVehicle) {
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-3xl p-12 border border-slate-200/80 shadow-xs text-center space-y-3">
        <Car className="w-12 h-12 text-slate-300 mx-auto" />
        <h3 className="text-lg font-bold text-[#252642]">No Vehicles Linked Yet</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          No motor vehicles are currently registered under your citizen account ({user?.email}). Once an administrator or RTO links a vehicle to your owner profile, your Digital Smart RC Dossier will appear here.
        </p>
      </div>
    );
  }

  const vehicleChallans = challans.filter(c => c.vehicleRegistration === selectedVehicle.registrationNumber);
  const pendingChallans = vehicleChallans.filter(c => c.challanStatus === 'Pending' || c.challanStatus === 'Overdue');
  const totalDueForVehicle = pendingChallans.reduce((acc, c) => acc + c.totalAmount, 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#A99AE8] font-mono">
            INNOVATIVE FEATURE • CITIZEN VEHICLE WALLET
          </span>
          <h2 className="text-2xl font-extrabold text-[#252642] tracking-tight mt-0.5">
            Smart Vehicle Wallet & Digital RC Dossier
          </h2>
          <p className="text-xs text-slate-500">
            Encrypted digital card storing vehicle telemetry, PUC compliance, insurance milestones, and chronological violation history.
          </p>
        </div>

        <button
          onClick={() => setRcModalOpen(true)}
          className="px-4 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors flex items-center gap-2"
        >
          <Cpu className="w-4 h-4 text-[#A99AE8]" />
          <span>View Digital Smart RC Card</span>
        </button>
      </div>

      {/* Vehicle Selector Carousel */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2">
        {myVehicles.map(v => {
          const isSelected = selectedVehicle.vehicleId === v.vehicleId;
          const vChallans = challans.filter(c => c.vehicleRegistration === v.registrationNumber && (c.challanStatus === 'Pending' || c.challanStatus === 'Overdue'));
          return (
            <button
              key={v.vehicleId}
              onClick={() => setSelectedVehicle(v)}
              className={`p-4 rounded-2xl border text-left shrink-0 min-w-56 transition-all ${
                isSelected
                  ? 'border-[#252642] bg-[#252642] text-white shadow-md'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono font-bold text-sm">{v.registrationNumber}</span>
                {vChallans.length > 0 ? (
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                )}
              </div>
              <p className={`font-bold text-xs truncate ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                {v.brand} {v.model}
              </p>
              <p className={`text-[10px] mt-0.5 ${isSelected ? 'text-slate-400' : 'text-slate-500'}`}>
                {v.vehicleType}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Vehicle Deep Dive */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Smart RC Display Card */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-gradient-to-br from-[#252642] via-[#1a1b30] to-[#252642] text-white rounded-3xl p-6 shadow-xl border border-slate-700/60 relative overflow-hidden space-y-5">
            {/* Holographic Chip */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#A99AE8]/20 border border-[#A99AE8]/40 flex items-center justify-center text-[#A99AE8]">
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block">MINISTRY OF ROAD TRANSPORT</span>
                  <span className="font-bold text-xs text-white">SMART RC DOSSIER</span>
                </div>
              </div>
              <div className="w-9 h-7 rounded-md bg-amber-400/80 border border-amber-300/80 flex items-center justify-center text-[9px] font-mono font-bold text-amber-950">
                CHIP
              </div>
            </div>

            <div className="py-2">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-mono">REGISTRATION PLATE</span>
              <div className="text-2xl font-black font-mono tracking-wider text-white mt-0.5">
                {selectedVehicle.registrationNumber}
              </div>
              <p className="text-xs font-semibold text-[#A99AE8] mt-1">
                {selectedVehicle.brand} {selectedVehicle.model} ({selectedVehicle.color})
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-300 pt-2 border-t border-white/10">
              <div>
                <span className="text-slate-500 block">CHASSIS</span>
                <span className="truncate block font-semibold">{selectedVehicle.chassisNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 block">ENGINE</span>
                <span className="truncate block font-semibold">{selectedVehicle.engineNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 block">FUEL CLASS</span>
                <span className="font-semibold text-white">{selectedVehicle.fuelType}</span>
              </div>
              <div>
                <span className="text-slate-500 block">REG. DATE</span>
                <span className="font-semibold text-white">{selectedVehicle.registrationDate}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] pt-2 border-t border-white/10">
              <span className="text-slate-400">Owner: {selectedVehicle.ownerName}</span>
              <span className="text-emerald-400 font-mono font-bold">DIGITALLY SIGNED</span>
            </div>
          </div>

          {/* Compliance Status Cards */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3">
            <h4 className="text-xs font-bold text-[#252642] uppercase tracking-wider">Statutory Compliance Meters</h4>
            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-800 block">Motor Insurance</span>
                  <p className="font-bold text-emerald-950 font-mono">Valid Till: {selectedVehicle.insuranceValidTill}</p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>

              <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-indigo-800 block">Pollution Certificate (PUC)</span>
                  <p className="font-bold text-indigo-950 font-mono">Valid Till: {selectedVehicle.pucValidTill}</p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-indigo-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Infringements & Payment Balance */}
        <div className="lg:col-span-2 space-y-6">
          {/* Outstanding Fine Summary */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase">Outstanding Fine Balance</span>
              <div className="text-2xl font-black font-mono text-[#252642] mt-0.5">
                ₹{totalDueForVehicle.toLocaleString('en-IN')}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {pendingChallans.length} unpaid infringement notice(s) linked to plate {selectedVehicle.registrationNumber}
              </p>
            </div>

            {pendingChallans.length > 0 && onPayChallan && (
              <button
                onClick={() => onPayChallan(pendingChallans[0])}
                className="px-5 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors"
              >
                Settle Fine Now (₹{totalDueForVehicle})
              </button>
            )}
          </div>

          {/* Chronological Violation Timeline */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-[#252642]">
              Infringement Timeline for {selectedVehicle.registrationNumber}
            </h3>

            {vehicleChallans.length > 0 ? (
              <div className="space-y-3">
                {vehicleChallans.map(ch => (
                  <div
                    key={ch.challanId}
                    className="p-4 rounded-2xl bg-[#F8F7FC] border border-slate-200/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-800">{ch.challanNumber}</span>
                        <StatusBadge status={ch.challanStatus} size="sm" />
                      </div>
                      <p className="font-semibold text-rose-600">{ch.violationType} ({ch.sectionCode})</p>
                      <p className="text-slate-500 text-[11px]">{ch.locationName} • Issued: {ch.issueDate}</p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200">
                      <div className="text-right">
                        <span className="font-mono font-bold text-slate-900 text-sm">
                          ₹{ch.totalAmount.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-slate-400 block">Due: {ch.dueDate}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {onInspectChallan && (
                          <button
                            onClick={() => onInspectChallan(ch)}
                            className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                          >
                            Receipt
                          </button>
                        )}
                        {(ch.challanStatus === 'Pending' || ch.challanStatus === 'Overdue') && onPayChallan && (
                          <button
                            onClick={() => onPayChallan(ch)}
                            className="px-3 py-1.5 text-xs font-bold text-white bg-[#252642] rounded-lg hover:bg-[#1a1b30]"
                          >
                            Pay
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 space-y-2">
                <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto" />
                <h4 className="font-bold text-[#252642] text-sm">Clean Driving Record!</h4>
                <p className="text-xs text-slate-400">Zero active traffic violations recorded for this vehicle.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Digital Smart RC Modal */}
      <Modal
        isOpen={rcModalOpen}
        onClose={() => setRcModalOpen(false)}
        title="Digital Registration Certificate (e-RC)"
        subtitle={`Vehicle Plate: ${selectedVehicle.registrationNumber}`}
        maxWidth="md"
      >
        <div className="space-y-4 text-xs">
          <div className="p-5 bg-gradient-to-r from-[#252642] to-[#1a1b30] text-white rounded-2xl space-y-3 font-mono">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="text-[10px] text-[#A99AE8]">UNION OF INDIA • FORM 23</span>
              <span className="text-[10px] text-emerald-400">AUTHENTICATED</span>
            </div>
            <div className="text-center py-2">
              <span className="text-[10px] text-slate-400">REGISTRATION NUMBER</span>
              <div className="text-3xl font-black tracking-widest text-white">{selectedVehicle.registrationNumber}</div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-300">
              <div>Owner: {selectedVehicle.ownerName}</div>
              <div>Class: {selectedVehicle.vehicleType}</div>
              <div>Chassis: {selectedVehicle.chassisNumber}</div>
              <div>Engine: {selectedVehicle.engineNumber}</div>
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl text-center text-slate-500 text-[11px]">
            This electronic Registration Certificate complies with Section 41 of the Motor Vehicles Act, 1988 and is legally accepted by traffic enforcement authorities across all state jurisdictions.
          </div>

          <div className="pt-2 text-right">
            <button
              onClick={() => setRcModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-white bg-[#252642] rounded-xl"
            >
              Close e-RC Card
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
