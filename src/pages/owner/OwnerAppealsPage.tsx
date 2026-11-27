import React from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Scale, CheckCircle2, Clock, XCircle, Camera, FileText } from 'lucide-react';

export const OwnerAppealsPage: React.FC = () => {
  const { user } = useAuth();
  const { appeals, owners, vehicles, challans } = useRoadWise();

  const myOwner =
    owners.find(
      o => o.ownerId === user?.ownerId || o.email.toLowerCase() === user?.email?.toLowerCase()
    ) || owners[0];
  const myAppeals = myOwner
    ? appeals.filter(a => a.ownerId === myOwner.ownerId || a.ownerName === myOwner.ownerName)
    : appeals;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#A99AE8] font-mono">
          INNOVATIVE FEATURE • FAIR DISPUTE DUE PROCESS
        </span>
        <h2 className="text-xl sm:text-2xl font-bold text-[#252642] tracking-tight mt-0.5">
          Fair Appeal Center & Dispute Tracker
        </h2>
        <p className="text-xs text-slate-500">
          Track the live judicial review timeline of your contested electronic traffic notices.
        </p>
      </div>

      {myAppeals.length > 0 ? (
        <div className="space-y-4">
          {myAppeals.map(appeal => (
            <div
              key={appeal.appealId}
              className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5"
            >
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-[#252642]">{appeal.appealId}</span>
                    <StatusBadge status={appeal.appealStatus} size="sm" />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Contesting Challan <span className="font-mono font-semibold text-slate-800">{appeal.challanNumber}</span> for vehicle <span className="font-mono font-bold text-[#252642]">{appeal.vehicleRegistration}</span>
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-400">Filed: {appeal.appealDate}</span>
              </div>

              {/* Status Progress Timeline */}
              <div className="py-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-3 font-mono">
                  ADJUDICATION TIMELINE
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {/* Step 1: Submitted */}
                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>1. Submitted</span>
                    </div>
                    <p className="text-[10px] text-emerald-700">Dispute statement & proof logged</p>
                  </div>

                  {/* Step 2: Under Review */}
                  <div
                    className={`p-3 rounded-2xl border text-xs space-y-1 ${
                      appeal.appealStatus === 'Under Review' || appeal.appealStatus === 'Approved' || appeal.appealStatus === 'Rejected'
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-900'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <Clock className="w-4 h-4 text-indigo-600" />
                      <span>2. Under Review</span>
                    </div>
                    <p className="text-[10px] text-slate-500">Zonal Magistrate verifying dashcam proof</p>
                  </div>

                  {/* Step 3: Decision */}
                  <div
                    className={`p-3 rounded-2xl border text-xs space-y-1 ${
                      appeal.appealStatus === 'Approved'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : appeal.appealStatus === 'Rejected'
                        ? 'bg-rose-50 border-rose-200 text-rose-900'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      {appeal.appealStatus === 'Approved' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : appeal.appealStatus === 'Rejected' ? (
                        <XCircle className="w-4 h-4 text-rose-600" />
                      ) : (
                        <Scale className="w-4 h-4 text-slate-400" />
                      )}
                      <span>3. Final Decision</span>
                    </div>
                    <p className="text-[10px] text-slate-500">
                      {appeal.appealStatus === 'Approved'
                        ? 'Fine Cancelled'
                        : appeal.appealStatus === 'Rejected'
                        ? 'Violation Upheld'
                        : 'Awaiting Ruling'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Justification & Proof */}
              <div className="bg-[#F8F7FC] rounded-2xl p-4 border border-slate-200/70 text-xs space-y-3">
                <div>
                  <span className="font-bold text-slate-700 block mb-1">Your Dispute Statement:</span>
                  <p className="text-slate-600 leading-relaxed">{appeal.appealReason}</p>
                </div>

                {appeal.supportingEvidenceUrl && (
                  <div className="pt-2 border-t border-slate-200">
                    <span className="font-semibold text-slate-600 text-[11px] block mb-1">Attached Supporting Image:</span>
                    <a
                      href={appeal.supportingEvidenceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] text-indigo-600 hover:underline"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>View Attached Forensic Photo</span>
                    </a>
                  </div>
                )}

                {appeal.remarks && (
                  <div className="p-3 bg-white rounded-xl border border-slate-200 text-[11px] text-slate-700">
                    <span className="font-bold text-[#252642] block">Judicial Officer Note:</span>
                    <p className="mt-0.5">{appeal.remarks}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs space-y-3">
          <Scale className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-[#252642]">No Active Appeals Filed</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            If you receive an incorrect violation notice (e.g. sensor camera glare or medical emergency), you can file an appeal directly from the "My Challans" page.
          </p>
        </div>
      )}
    </div>
  );
};
