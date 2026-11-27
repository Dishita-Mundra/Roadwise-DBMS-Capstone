import React, { useState, useEffect } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { useAuth } from '../../context/AuthContext';
import { Camera, ShieldAlert, CheckCircle2, Search, ArrowRight, Upload, Sparkles, AlertCircle } from 'lucide-react';
import { Evidence } from '../../types';

export const RegisterViolationPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const {
    vehicles,
    violationTypes,
    locations,
    officers,
    recordViolation,
    getVehicleByNumber
  } = useRoadWise();

  const currentOfficer =
    officers.find(
      (o) =>
        (user?.officerId && o.officerId === user.officerId) ||
        o.email.toLowerCase() === user?.email?.toLowerCase()
    ) || officers[0];

  // Form State
  const [plate, setPlate] = useState('DL-01-AB-1234');
  const [violationTypeId, setViolationTypeId] = useState(violationTypes[0]?.violationTypeId || 'VT-01');
  const [locationId, setLocationId] = useState(currentOfficer?.assignedLocationId || locations[0]?.locationId || 'LOC-501');
  const [officerId, setOfficerId] = useState(currentOfficer?.officerId || '');
  const [dateTime, setDateTime] = useState(new Date().toISOString().slice(0, 16).replace('T', ' '));
  const [speedKmph, setSpeedKmph] = useState(78);
  const [evidenceType, setEvidenceType] = useState<Evidence['evidenceType']>('High-Speed Camera');
  const [evidenceUrl, setEvidenceUrl] = useState('https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80');
  const [description, setDescription] = useState('Automated radar capture: Vehicle recorded exceeding statutory corridor speed limit.');

  const [generatedNotice, setGeneratedNotice] = useState<{ challanNumber: string; fine: number } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!officerId && currentOfficer?.officerId) {
      setOfficerId(currentOfficer.officerId);
    }
    if (!locationId && (currentOfficer?.assignedLocationId || locations[0]?.locationId)) {
      setLocationId(currentOfficer?.assignedLocationId || locations[0]?.locationId || '');
    }
    if (!violationTypeId && violationTypes[0]?.violationTypeId) {
      setViolationTypeId(violationTypes[0].violationTypeId);
    }
  }, [currentOfficer?.officerId, currentOfficer?.assignedLocationId, locations, violationTypes, officerId, locationId, violationTypeId]);

  // Auto-detect linked vehicle
  const matchedVehicle = getVehicleByNumber(plate);

  const selectedViolationType = violationTypes.find(vt => vt.violationTypeId === violationTypeId) || violationTypes[0];

  const handlePlateChange = (val: string) => {
    setPlate(val.toUpperCase());
  };

  const handleViolationTypeChange = (vtId: string) => {
    setViolationTypeId(vtId);
    const vt = violationTypes.find(v => v.violationTypeId === vtId);
    if (vt) {
      if (vt.categoryName.includes('Speed')) {
        setEvidenceUrl('https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80');
        setDescription('Automated radar capture: Vehicle recorded exceeding statutory corridor speed limit.');
      } else if (vt.categoryName.includes('Red Light')) {
        setEvidenceUrl('https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80');
        setDescription('Breached automated red signal stop line by 3.2 seconds at intersection.');
      } else if (vt.categoryName.includes('Helmet')) {
        setEvidenceUrl('https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80');
        setDescription('Rider/pillion observed operating two-wheeler without protective headgear.');
      } else if (vt.categoryName.includes('Seat Belt')) {
        setEvidenceUrl('https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=800&q=80');
        setDescription('Driver operating motor vehicle without fastening safety seatbelt.');
      } else {
        setEvidenceUrl('https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80');
        setDescription(`Infringement of ${vt.sectionCode} recorded by patrol unit.`);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!plate.trim()) {
      setErrorMsg('Please enter a vehicle registration plate.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await recordViolation({
        vehicleRegistration: plate.trim(),
        violationTypeId,
        locationId,
        officerId: officerId || currentOfficer?.officerId || 'OFF-601',
        violationDateTime: dateTime,
        description,
        evidenceFileUrl: evidenceUrl,
        evidenceType,
        detectedSpeedKmph: selectedViolationType?.categoryName.includes('Speed') ? speedKmph : undefined
      });

      setGeneratedNotice({
        challanNumber: res.challan.challanNumber,
        fine: res.challan.totalAmount
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to register traffic infringement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#A99AE8] font-mono">
          DIGITAL ENFORCEMENT DESK
        </span>
        <h2 className="text-2xl font-extrabold text-[#252642] tracking-tight">
          Register Traffic Infringement & Issue Challan
        </h2>
        <p className="text-xs text-slate-500">
          Enforces ACID transaction: atomically creates VIOLATION, generates CHALLAN notice, and stores photographic EVIDENCE.
        </p>
      </div>

      {generatedNotice ? (
        <div className="bg-white rounded-3xl p-8 border border-slate-200/90 shadow-xl text-center space-y-5 animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <h3 className="text-xl font-bold text-[#252642]">Electronic Challan Generated!</h3>
            <p className="text-xs text-slate-500 mt-1">
              Notice Reference Number: <span className="font-mono font-bold text-slate-800 text-sm">{generatedNotice.challanNumber}</span>
            </p>
          </div>

          <div className="max-w-md mx-auto p-4 bg-[#F8F7FC] rounded-2xl border border-slate-200 text-xs text-left space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Target Vehicle Plate:</span>
              <span className="font-mono font-bold text-[#252642]">{plate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Registered Owner:</span>
              <span className="font-semibold text-slate-800">{matchedVehicle?.ownerName || 'Unregistered Owner'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Statutory Section:</span>
              <span className="font-semibold text-rose-600">{selectedViolationType?.sectionCode || 'MV Act'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Fine Imposed:</span>
              <span className="font-mono font-bold text-slate-900 text-sm">₹{generatedNotice.fine.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setGeneratedNotice(null);
                setPlate('');
              }}
              className="px-5 py-2.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Record Another Infringement
            </button>
            <button
              onClick={() => onNavigate('officer-history')}
              className="px-5 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors"
            >
              View Issued History
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xl space-y-6 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}
          {/* Step 1: Vehicle Lookup */}
          <div className="space-y-3 pb-4 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#252642] flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#252642] text-white flex items-center justify-center text-[10px]">1</span>
                Vehicle License Plate Lookup
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">AUTOMATED OCR LINK</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Enter Vehicle Number</label>
                <div className="relative">
                  <input
                    type="text"
                    value={plate}
                    onChange={e => handlePlateChange(e.target.value)}
                    placeholder="e.g. DL-01-AB-1234"
                    required
                    className="w-full pl-3 pr-20 py-2.5 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono uppercase text-sm font-bold text-[#252642] focus:ring-2 focus:ring-[#A99AE8]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-mono">
                    PLATE
                  </span>
                </div>

                {/* Sample quick picks */}
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[10px] text-slate-400">Quick Test:</span>
                  {['DL-01-AB-1234', 'MH-02-CD-5678', 'KA-03-EF-9012', 'UP-16-AB-3344'].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePlateChange(p)}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-[#E8E4FA] font-mono text-[10px] font-medium text-slate-700"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Matched Vehicle Card */}
              <div className="p-3.5 rounded-2xl bg-[#F8F7FC] border border-slate-200 flex flex-col justify-between">
                {matchedVehicle ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Registry Matched
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">{matchedVehicle.vehicleType}</span>
                    </div>
                    <p className="font-bold text-[#252642] text-sm">{matchedVehicle.brand} {matchedVehicle.model}</p>
                    <p className="text-slate-600">Owner: <span className="font-semibold text-slate-800">{matchedVehicle.ownerName}</span></p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono pt-1">
                      <span>Ins: {matchedVehicle.insuranceValidTill}</span>
                      <span>•</span>
                      <span>PUC: {matchedVehicle.pucValidTill}</span>
                    </div>
                  </div>
                ) : (
                  <div className="py-3 text-center text-slate-400 space-y-1">
                    <p className="font-medium text-slate-600">Outstation / Non-Registered Plate</p>
                    <p className="text-[10px]">A dynamic external vehicle record will be generated automatically.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Step 2: Violation Classification & Penalty Calculator */}
          <div className="space-y-3 pb-4 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#252642] flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#252642] text-white flex items-center justify-center text-[10px]">2</span>
                Infringement Category & Statutory Penalty
              </h3>
              <span className="text-[10px] font-mono text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                MV ACT 1988
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Infringement Category</label>
                <select
                  value={violationTypeId}
                  onChange={e => handleViolationTypeChange(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#F8F7FC] border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-[#A99AE8]"
                >
                  {violationTypes.map(vt => (
                    <option key={vt.violationTypeId} value={vt.violationTypeId}>
                      {vt.categoryName} — {vt.sectionCode} (₹{vt.defaultPenalty.toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

              {/* Penalty Display Box */}
              <div className="p-3.5 rounded-2xl bg-[#E8E4FA]/40 border border-[#A99AE8]/40 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Applicable Statutory Fine</span>
                  <div className="text-2xl font-black font-mono text-[#252642] mt-0.5">
                    ₹{(selectedViolationType?.defaultPenalty ?? 0).toLocaleString('en-IN')}
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">{selectedViolationType?.sectionCode || ''}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#252642] text-white uppercase font-mono">
                    {selectedViolationType?.severity || 'Medium'} Severity
                  </span>
                </div>
              </div>
            </div>

            {selectedViolationType?.categoryName.includes('Speed') && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Radar Calibrated Speed (km/h)</label>
                  <input
                    type="number"
                    value={speedKmph}
                    onChange={e => setSpeedKmph(Number(e.target.value))}
                    min={50}
                    max={200}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Corridor Statutory Limit</label>
                  <input
                    type="text"
                    disabled
                    value="50 km/h (Municipal)"
                    className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg font-mono text-slate-600"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Step 3: Location, Officer & Evidence */}
          <div className="space-y-3 pb-2">
            <h3 className="text-sm font-bold text-[#252642] flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#252642] text-white flex items-center justify-center text-[10px]">3</span>
              Corridor, Issuing Officer & Photographic Proof
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Patrol Corridor / Location</label>
                <select
                  value={locationId}
                  onChange={e => setLocationId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
                >
                  {locations.map(loc => (
                    <option key={loc.locationId} value={loc.locationId}>
                      {loc.locationName} ({loc.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Issuing Officer Identification</label>
                <select
                  value={officerId}
                  onChange={e => setOfficerId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
                >
                  {officers.map(off => (
                    <option key={off.officerId} value={off.officerId}>
                      {off.name} ({off.badgeNumber})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Photographic Sensor Proof URL / Upload Preview</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={evidenceUrl}
                  onChange={e => setEvidenceUrl(e.target.value)}
                  className="flex-1 px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono text-xs"
                />
                <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer text-slate-700 font-semibold flex items-center gap-1 transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Attach</span>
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
                <div className="mt-2 h-28 rounded-xl overflow-hidden border border-slate-200 relative bg-slate-900">
                  <img src={evidenceUrl} alt="Optical evidence preview" className="w-full h-full object-cover" />
                  <span className="absolute bottom-1 right-2 bg-black/80 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded">
                    ANPR OCR SENSOR CALIBRATED
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Officer Description & Context</label>
              <textarea
                rows={2}
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onNavigate('officer-dashboard')}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-md transition-all flex items-center gap-2 disabled:opacity-60"
            >
              <ShieldAlert className="w-4 h-4 text-[#A99AE8]" />
              <span>{isSubmitting ? 'Issuing Notice...' : `Generate Electronic Challan (₹${selectedViolationType?.defaultPenalty ?? 0})`}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
