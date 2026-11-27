import React, { useState } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { useAuth } from '../../context/AuthContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { Appeal } from '../../types';
import { Scale, Check, X, Eye, Camera, AlertCircle, CheckCircle2 } from 'lucide-react';

export const AppealsPage: React.FC = () => {
  const { appeals, reviewAppeal } = useRoadWise();
  const { user } = useAuth();

  const [selectedAppeal, setSelectedAppeal] = useState<Appeal | null>(null);
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const handleDecision = async (decision: 'Approved' | 'Rejected') => {
    if (!selectedAppeal) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await reviewAppeal(
        selectedAppeal.appealId,
        decision,
        user?.name || 'Zonal Traffic Magistrate',
        remarks || (decision === 'Approved' ? 'Valid supporting evidence accepted.' : 'Traffic camera evidence upheld.')
      );
      setStatusNotice(`Appeal ${selectedAppeal.appealId} has been marked as ${decision.toUpperCase()}.`);
      setSelectedAppeal(null);
      setRemarks('');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to review appeal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column<Appeal>[] = [
    {
      key: 'appealId',
      header: 'Case ID',
      sortable: true,
      render: a => <span className="font-mono font-bold text-slate-800 text-xs">{a.appealId}</span>
    },
    {
      key: 'challanNumber',
      header: 'Contested Challan & Plate',
      sortable: true,
      render: a => (
        <div>
          <span className="font-mono font-bold text-xs text-[#252642] block">{a.challanNumber}</span>
          <span className="font-mono text-[11px] text-slate-500">{a.vehicleRegistration}</span>
        </div>
      )
    },
    {
      key: 'ownerName',
      header: 'Appellant',
      sortable: true,
      render: a => <span className="font-medium text-slate-800 text-xs">{a.ownerName}</span>
    },
    {
      key: 'appealReason',
      header: 'Grounds for Dispute',
      render: a => (
        <p className="text-xs text-slate-600 line-clamp-2 max-w-sm">
          {a.appealReason}
        </p>
      )
    },
    {
      key: 'supportingEvidenceUrl',
      header: 'Attached Evidence',
      render: a => a.supportingEvidenceUrl ? (
        <a
          href={a.supportingEvidenceUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-mono text-[11px] text-indigo-600 hover:underline"
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Proof Image</span>
        </a>
      ) : (
        <span className="text-slate-400 text-xs">No attachment</span>
      )
    },
    {
      key: 'appealDate',
      header: 'Filing Date',
      sortable: true
    },
    {
      key: 'appealStatus',
      header: 'Review Status',
      sortable: true,
      render: a => <StatusBadge status={a.appealStatus} size="sm" />
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#252642] tracking-tight">
            Challan Dispute & Appeals Adjudication (APPEAL Entity)
          </h2>
          <p className="text-xs text-slate-500">
            Relational dispute tracking system allowing citizens to appeal automated fines under fair hearing due process.
          </p>
        </div>
      </div>

      {statusNotice && (
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{statusNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="text-emerald-700 font-bold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <DataTable
        data={appeals}
        columns={columns}
        searchPlaceholder="Search case ID, challan, vehicle plate, appellant..."
        searchKeys={['appealId', 'challanNumber', 'vehicleRegistration', 'ownerName', 'appealReason']}
        filterOptions={{
          label: 'Status',
          key: 'appealStatus',
          values: [
            { label: 'Submitted', value: 'Submitted' },
            { label: 'Under Review', value: 'Under Review' },
            { label: 'Approved', value: 'Approved' },
            { label: 'Rejected', value: 'Rejected' }
          ]
        }}
        actions={appeal => (
          <button
            onClick={() => {
              setSelectedAppeal(appeal);
              setRemarks(appeal.remarks || '');
            }}
            className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-[#E8E4FA] hover:text-[#252642] rounded-lg transition-colors flex items-center gap-1"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Adjudicate</span>
          </button>
        )}
      />

      {/* Adjudication Modal */}
      <Modal
        isOpen={!!selectedAppeal}
        onClose={() => {
          setSelectedAppeal(null);
          setErrorMsg(null);
        }}
        title="Dispute Case Hearing"
        subtitle={`Case ID: ${selectedAppeal?.appealId}`}
        maxWidth="lg"
      >
        {selectedAppeal && (
          <div className="space-y-5 text-xs">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}
            <div className="p-4 bg-[#F8F7FC] rounded-xl border border-slate-200 grid grid-cols-2 gap-3">
              <div>
                <span className="text-slate-400 block">Contested Notice</span>
                <span className="font-mono font-bold text-[#252642] text-sm">{selectedAppeal.challanNumber}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Target Vehicle</span>
                <span className="font-mono font-bold text-slate-800 text-sm">{selectedAppeal.vehicleRegistration}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Appellant Citizen</span>
                <span className="font-semibold text-slate-800">{selectedAppeal.ownerName}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Current Status</span>
                <StatusBadge status={selectedAppeal.appealStatus} size="sm" />
              </div>
            </div>

            <div>
              <h4 className="font-bold text-slate-700 mb-1">Citizen's Statement & Justification:</h4>
              <div className="p-3 bg-white rounded-xl border border-slate-200 text-slate-700 leading-relaxed">
                {selectedAppeal.appealReason}
              </div>
            </div>

            {selectedAppeal.supportingEvidenceUrl && (
              <div>
                <h4 className="font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Camera className="w-3.5 h-3.5 text-slate-400" />
                  Appellant's Attached Photographic Proof:
                </h4>
                <div className="rounded-xl overflow-hidden border border-slate-200 max-h-56 bg-slate-100">
                  <img
                    src={selectedAppeal.supportingEvidenceUrl}
                    alt="Dispute proof"
                    className="w-full h-48 object-cover"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Zonal Magistrate / Reviewing Officer Remarks
              </label>
              <textarea
                rows={3}
                value={remarks}
                onChange={e => setRemarks(e.target.value)}
                placeholder="Enter judicial ruling reason (e.g. Medical emergency verified with hospital records; fine dismissed)..."
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              />
            </div>

            {selectedAppeal.appealStatus === 'Approved' || selectedAppeal.appealStatus === 'Rejected' ? (
              <div className="p-3 bg-slate-100 rounded-xl text-center text-slate-600 font-semibold">
                This appeal has already been decided: <span className="font-bold">{selectedAppeal.appealStatus.toUpperCase()}</span> by {selectedAppeal.reviewedByOfficer || 'Magistrate'}.
              </div>
            ) : (
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedAppeal(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleDecision('Rejected')}
                  className="px-4 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <X className="w-4 h-4" />
                  <span>Reject Appeal (Confirm Fine)</span>
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleDecision('Approved')}
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Approve Appeal (Dismiss Challan)</span>
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
