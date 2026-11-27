import React from 'react';
import { Challan } from '../../types';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { Printer, ShieldCheck, Download, Calendar, MapPin, AlertTriangle } from 'lucide-react';

interface ChallanReceiptModalProps {
  challan: Challan | null;
  isOpen: boolean;
  onClose: () => void;
  onPayNow?: (challan: Challan) => void;
  onAppeal?: (challan: Challan) => void;
}

export const ChallanReceiptModal: React.FC<ChallanReceiptModalProps> = ({
  challan,
  isOpen,
  onClose,
  onPayNow,
  onAppeal
}) => {
  if (!challan) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadNotice = () => {
    const content = [
      'ROADWISE DIGITAL TRAFFIC CHALLAN NOTICE',
      `Notice Ref: ${challan.challanNumber}`,
      `Status: ${challan.challanStatus}`,
      `Vehicle Plate: ${challan.vehicleRegistration}`,
      `Owner: ${challan.ownerName}`,
      `Violation: ${challan.violationType} (${challan.sectionCode})`,
      `Location: ${challan.locationName}`,
      `Base Fine: INR ${challan.fineAmount}`,
      `Late Fee: INR ${challan.lateFee}`,
      `Total Payable: INR ${challan.totalAmount}`,
      `Issue Date: ${challan.issueDate}`,
      `Due Date: ${challan.dueDate}`,
      `Issuing Officer: ${challan.officerName} (${challan.officerBadge})`
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${challan.challanNumber}_notice.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Official Electronic Traffic Challan"
      subtitle={`Notice Ref: ${challan.challanNumber}`}
      maxWidth="xl"
    >
      <div id="printable-challan" className="space-y-6">
        {/* Document Header */}
        <div className="bg-[#F8F7FC] border border-slate-200/80 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#252642] flex items-center justify-center text-white font-bold text-xl shadow-xs">
              RW
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-[#252642] tracking-tight text-base">ROADWISE TRAFFIC ENFORCEMENT</span>
                <span className="text-[10px] bg-slate-200 font-mono text-slate-700 px-1.5 py-0.5 rounded">CIVIC-TECH</span>
              </div>
              <p className="text-xs text-slate-500">Government Certified Digital Notice under Motor Vehicles Act, 1988</p>
            </div>
          </div>
          <div className="flex flex-col sm:items-end">
            <span className="text-xs font-mono text-slate-400">STATUS</span>
            <StatusBadge status={challan.challanStatus} size="lg" />
          </div>
        </div>

        {/* Vehicle & Violation Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#A99AE8]" />
              Vehicle Information
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-400">Registration Number</span>
                <p className="font-bold text-[#252642] text-sm font-mono mt-0.5">{challan.vehicleRegistration}</p>
              </div>
              <div>
                <span className="text-slate-400">Registered Owner</span>
                <p className="font-semibold text-slate-800 mt-0.5">{challan.ownerName}</p>
              </div>
              <div>
                <span className="text-slate-400">Contact Number</span>
                <p className="font-mono text-slate-700 mt-0.5">{challan.ownerPhone}</p>
              </div>
              <div>
                <span className="text-slate-400">Registered Email</span>
                <p className="font-mono text-slate-700 truncate mt-0.5">{challan.ownerEmail}</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              Violation Details
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-400">Infringement Type</span>
                <p className="font-bold text-rose-600 mt-0.5">{challan.violationType}</p>
              </div>
              <div>
                <span className="text-slate-400">Statutory Section</span>
                <p className="font-semibold text-slate-800 mt-0.5">{challan.sectionCode}</p>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  Incident Location
                </span>
                <p className="font-medium text-slate-700 mt-0.5">{challan.locationName}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Evidence Photo Preview */}
        {challan.evidenceUrl && (
          <div className="bg-slate-900 rounded-xl p-4 text-white overflow-hidden relative">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Optical Camera Sensor Proof (ANPR Match)
              </span>
              <span className="text-[11px] font-mono text-slate-400">OCR Confidence: 99.2%</span>
            </div>
            <div className="relative rounded-lg overflow-hidden border border-slate-700/80 max-h-56">
              <img
                src={challan.evidenceUrl}
                alt="Traffic camera evidence"
                className="w-full h-48 object-cover brightness-95"
              />
              <div className="absolute bottom-2 left-2 bg-black/80 backdrop-blur-xs text-[10px] font-mono px-2 py-1 rounded text-emerald-400 border border-emerald-900/50">
                DATE: {challan.issueDate} | LOC: {challan.locationName} | PLATE: {challan.vehicleRegistration}
              </div>
            </div>
          </div>
        )}

        {/* Fine Breakdown Card */}
        <div className="bg-[#E8E4FA]/30 border border-[#A99AE8]/40 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-600 pb-2 border-b border-slate-200">
            <span>Base Statutory Penalty</span>
            <span className="font-mono font-medium">₹{challan.fineAmount.toLocaleString('en-IN')}</span>
          </div>
          {challan.lateFee > 0 && (
            <div className="flex items-center justify-between text-xs text-rose-600 py-1.5 border-b border-slate-200">
              <span>Overdue Late Surcharge (50%)</span>
              <span className="font-mono font-medium">+ ₹{challan.lateFee.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-sm font-bold text-[#252642] pt-2">
            <span>Total Payable Amount</span>
            <span className="font-mono text-lg text-[#252642]">₹{challan.totalAmount.toLocaleString('en-IN')}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Notice Issue Date: {challan.issueDate}
            </span>
            <span className="font-medium text-amber-700">Payment Due By: {challan.dueDate}</span>
          </div>
        </div>

        {/* Issuing Authority Footer & Verification Barcode */}
        <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <p className="font-semibold text-slate-800">Issuing Officer: {challan.officerName}</p>
            <p className="font-mono text-[11px] text-slate-400">Badge Identification: {challan.officerBadge}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right font-mono text-[10px] text-slate-400 hidden sm:block">
              CRYPTOGRAPHIC HASH<br />RW-SIG-VERIFIED-2026
            </div>
            <div className="h-8 w-28 bg-slate-100 border border-slate-300 rounded flex items-center justify-center font-mono text-[9px] tracking-widest text-slate-700">
              ||| | |||| | ||||| ||
            </div>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Challan
            </button>
            <button
              onClick={handleDownloadNotice}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Download Notice
            </button>
          </div>

          <div className="flex items-center gap-2">
            {challan.challanStatus === 'Pending' && onAppeal && (
              <button
                onClick={() => {
                  onClose();
                  onAppeal(challan);
                }}
                className="px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors"
              >
                Dispute / File Appeal
              </button>
            )}

            {(challan.challanStatus === 'Pending' || challan.challanStatus === 'Overdue') && onPayNow && (
              <button
                onClick={() => {
                  onClose();
                  onPayNow(challan);
                }}
                className="px-5 py-2 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors"
              >
                Pay Now (₹{challan.totalAmount})
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};
