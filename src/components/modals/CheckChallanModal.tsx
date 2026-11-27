import React from 'react';
import { Challan } from '../../types';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { ShieldCheck, Calendar, ArrowRight } from 'lucide-react';

interface CheckChallanModalProps {
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
  results: Challan[];
  onSelectChallan: (challan: Challan) => void;
}

export const CheckChallanModal: React.FC<CheckChallanModalProps> = ({
  isOpen,
  onClose,
  searchQuery,
  results,
  onSelectChallan
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Electronic Challan Query Result"
      subtitle={`Search query: "${searchQuery}"`}
      maxWidth="lg"
    >
      <div className="space-y-4">
        {results.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 pb-1 border-b border-slate-100">
              <span>Found {results.length} record(s) matching your inquiry:</span>
              <span className="text-[11px] font-mono">LIVE CIVIC SEARCH</span>
            </div>

            {results.map(ch => (
              <div
                key={ch.challanId}
                onClick={() => onSelectChallan(ch)}
                className="p-4 rounded-xl border border-slate-200 hover:border-[#A99AE8] hover:shadow-xs transition-all bg-white cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#252642] font-mono">{ch.challanNumber}</span>
                    <StatusBadge status={ch.challanStatus} size="sm" />
                  </div>
                  <p className="text-xs font-semibold text-rose-600">{ch.violationType} ({ch.sectionCode})</p>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <span className="font-mono text-slate-700">{ch.vehicleRegistration}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      Issued: {ch.issueDate}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Penalty Amount</span>
                    <span className="text-base font-black font-mono text-[#252642]">
                      ₹{ch.totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-[#252642] group-hover:text-white flex items-center justify-center text-slate-600 transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-base font-bold text-[#252642]">No Pending Violations Found</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                Vehicle or Notice <span className="font-mono font-semibold text-slate-700">{searchQuery}</span> currently has zero outstanding challans registered under the RoadWise portal.
              </p>
            </div>
          </div>
        )}

        <div className="pt-2 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};
