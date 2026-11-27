import React, { useState } from 'react';
import { Challan } from '../../types';
import { Modal } from '../common/Modal';
import { useRoadWise } from '../../context/RoadWiseContext';
import { Scale, Upload, AlertCircle } from 'lucide-react';

interface AppealModalProps {
  challan: Challan | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AppealModal: React.FC<AppealModalProps> = ({
  challan,
  isOpen,
  onClose,
  onSuccess
}) => {
  const { submitAppeal } = useRoadWise();

  const [categoryReason, setCategoryReason] = useState('Medical Emergency');
  const [details, setDetails] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  React.useEffect(() => {
    if (challan) {
      setErrorMsg(null);
      setSubmittedSuccess(false);
      setDetails('');
    }
  }, [challan?.challanId]);

  if (!challan) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!details.trim()) {
      setErrorMsg('Please describe your dispute justification.');
      return;
    }

    setIsSubmitting(true);
    try {
      const fullReason = `${categoryReason}: ${details.trim()}`;
      await submitAppeal(challan.challanId, fullReason, evidenceUrl);
      setSubmittedSuccess(true);
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit appeal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setSubmittedSuccess(false);
        setErrorMsg(null);
        onClose();
      }}
      title={submittedSuccess ? 'Appeal Logged Successfully' : 'File Challan Dispute / Appeal'}
      subtitle={`Contesting Notice Ref: ${challan.challanNumber}`}
      maxWidth="lg"
    >
      {submittedSuccess ? (
        <div className="py-6 text-center space-y-4 text-xs">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <Scale className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-[#252642]">Dispute Submitted for Review</h3>
          <p className="text-slate-600 max-w-md mx-auto">
            Your appeal for challan <span className="font-mono font-bold text-[#252642]">{challan.challanNumber}</span> has been recorded. Overdue penalties are paused pending magistrate review.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmittedSuccess(false);
              onClose();
            }}
            className="px-6 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl transition-colors"
          >
            Done
          </button>
        </div>
      ) : (
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}
        {/* Notice Info Pill */}
        <div className="bg-[#F8F7FC] border border-slate-200 rounded-xl p-3 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Target Vehicle</span>
            <p className="font-mono font-bold text-[#252642] text-sm">{challan.vehicleRegistration}</p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Violation</span>
            <p className="font-medium text-rose-600">{challan.violationType}</p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Penalty</span>
            <p className="font-mono font-bold text-slate-800">₹{challan.totalAmount.toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* Reason Category Selection */}
        <div>
          <label className="block text-slate-700 font-semibold mb-1">
            Grounds for Dispute
          </label>
          <select
            value={categoryReason}
            onChange={e => setCategoryReason(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#A99AE8]"
          >
            <option value="Medical Emergency">Medical Emergency / Urgent Care Exemption</option>
            <option value="Camera Glare & Sensor Ambiguity">Camera Sensor Ambiguity (e.g. seatbelt color matched clothing)</option>
            <option value="Vehicle Stolen or Cloned License Plate">Vehicle Stolen / Fraudulent Clone License Plate</option>
            <option value="Vehicle Sold Before Date of Violation">Vehicle Disposed / Sold Prior to Violation Date</option>
            <option value="Wrong Lane Direction Directive by Traffic Police">Traffic Officer on-ground manual redirection</option>
            <option value="Incorrect Speed Limit Signage">Missing or Obscured Statutory Speed Signage</option>
          </select>
        </div>

        {/* Detailed Explanation */}
        <div>
          <label className="block text-slate-700 font-semibold mb-1">
            Detailed Statement of Facts
          </label>
          <textarea
            rows={4}
            value={details}
            onChange={e => setDetails(e.target.value)}
            placeholder="Please detail exact timestamps, circumstantial evidence, hospital receipt references, or dashcam notes..."
            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#A99AE8] placeholder:text-slate-400"
            required
          />
        </div>

        {/* Supporting Evidence URL / Upload preview */}
        <div>
          <label className="block text-slate-700 font-semibold mb-1 flex items-center justify-between">
            <span>Supporting Photographic Proof URL / File Preview</span>
            <span className="text-[10px] text-slate-400">Dashcam or Medical Slip</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={evidenceUrl}
              onChange={e => setEvidenceUrl(e.target.value)}
              className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono"
              placeholder="https://..."
            />
            <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer text-slate-600 flex items-center gap-1 font-medium transition-colors">
              <Upload className="w-3.5 h-3.5" />
              <span>Browse</span>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={e => {
                  if (e.target.files?.[0]) {
                    setEvidenceUrl(URL.createObjectURL(e.target.files[0]));
                  }
                }}
              />
            </label>
          </div>
          {evidenceUrl && (
            <div className="mt-2 h-24 rounded-lg overflow-hidden border border-slate-200 relative bg-slate-100">
              <img src={evidenceUrl} alt="Dispute evidence preview" className="w-full h-full object-cover" />
              <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-1.5 py-0.5 rounded">
                Attached Proof
              </span>
            </div>
          )}
        </div>

        <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 flex items-start gap-2 text-[11px] text-indigo-900">
          <Scale className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <span>
            <strong>Statutory Fair Hearing:</strong> Filing an appeal pauses overdue penalties. An assigned Zonal Traffic Magistrate reviews your photographic proof and either dismisses the challan or confirms the charge within 7 working days.
          </span>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors"
          >
            {isSubmitting ? 'Submitting Appeal...' : 'Submit Formal Appeal'}
          </button>
        </div>
      </form>
      )}
    </Modal>
  );
};
