import React, { useState } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { useAuth } from '../../context/AuthContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Vehicle, Challan, Evidence } from '../../types';
import {
  Plus,
  Edit2,
  Trash2,
  AlertCircle,
  FileText,
  ShieldAlert,
  Camera,
  CheckCircle2,
  ArrowRight,
  Eye,
  Car,
  UserCheck,
} from 'lucide-react';

interface VehiclesPageProps {
  onNavigate?: (page: string) => void;
  onInspectChallan?: (challan: Challan) => void;
}

const EVIDENCE_PRESETS = [
  {
    label: 'Speed Radar',
    url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Signal Jump',
    url: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Street Patrol',
    url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
  },
];

function getDefaultLocalDateTime(): string {
  const now = new Date();
  const tzOffsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - tzOffsetMs).toISOString().slice(0, 16);
}

export const VehiclesPage: React.FC<VehiclesPageProps> = ({ onNavigate, onInspectChallan }) => {
  const { role, user } = useAuth();
  const {
    vehicles,
    owners,
    violationTypes,
    locations,
    officers,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    recordViolation,
  } = useRoadWise();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);

  // Generate E-Challan Modal State
  const [challanTargetVehicle, setChallanTargetVehicle] = useState<Vehicle | null>(null);
  const [violationTypeId, setViolationTypeId] = useState('');
  const [locationId, setLocationId] = useState('');
  const [violationDateTime, setViolationDateTime] = useState(getDefaultLocalDateTime);
  const [fineAmount, setFineAmount] = useState<string>('1000');
  const [evidenceType, setEvidenceType] = useState<Evidence['evidenceType']>('ANPR Snapshot');
  const [evidenceUrl, setEvidenceUrl] = useState(EVIDENCE_PRESETS[0].url);
  const [remarks, setRemarks] = useState('');
  const [challanError, setChallanError] = useState<string | null>(null);
  const [isGeneratingChallan, setIsGeneratingChallan] = useState(false);
  const [generatedChallan, setGeneratedChallan] = useState<Challan | null>(null);

  // Form State
  const [regNum, setRegNum] = useState('');
  const [vehicleType, setVehicleType] = useState<Vehicle['vehicleType']>('Car / Sedan');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [color, setColor] = useState('Polar White');
  const [fuelType, setFuelType] = useState<Vehicle['fuelType']>('Petrol');
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId || 'OWN-101');
  const [insuranceDate, setInsuranceDate] = useState('2027-12-31');
  const [pucDate, setPucDate] = useState('2027-06-30');
  const [status, setStatus] = useState<Vehicle['vehicleStatus']>('Active');

  const canManage = role === 'admin' || role === 'owner';
  const canIssueChallan = role === 'officer' || role === 'admin';

  const currentOfficer =
    officers.find(
      (o) =>
        (user?.officerId && o.officerId === user.officerId) ||
        o.email.toLowerCase() === user?.email?.toLowerCase()
    ) || officers[0];

  const openIssueChallanModal = (vehicle: Vehicle) => {
    const defaultVt = violationTypes[0];
    const defaultLoc =
      locations.find((l) => l.locationId === currentOfficer?.assignedLocationId) || locations[0];
    setChallanTargetVehicle(vehicle);
    setViolationTypeId(defaultVt?.violationTypeId || '');
    setLocationId(defaultLoc?.locationId || '');
    setViolationDateTime(getDefaultLocalDateTime());
    setFineAmount(String(defaultVt?.defaultPenalty ?? 1000));
    setEvidenceType('ANPR Snapshot');
    setEvidenceUrl(EVIDENCE_PRESETS[0].url);
    setRemarks(
      defaultVt
        ? `Field enforcement notice for ${defaultVt.categoryName} (${defaultVt.sectionCode}).`
        : ''
    );
    setChallanError(null);
    setGeneratedChallan(null);
  };

  const handleChallanViolationTypeChange = (nextVtId: string) => {
    setViolationTypeId(nextVtId);
    const matched = violationTypes.find((vt) => vt.violationTypeId === nextVtId);
    if (matched) {
      setFineAmount(String(matched.defaultPenalty));
      setRemarks(`Field enforcement notice for ${matched.categoryName} (${matched.sectionCode}).`);
    }
  };

  const handleGenerateChallanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challanTargetVehicle) return;
    setChallanError(null);

    if (!violationTypeId) {
      setChallanError('Please select a traffic violation type.');
      return;
    }
    if (!locationId) {
      setChallanError('Please select the violation location.');
      return;
    }
    if (!violationDateTime) {
      setChallanError('Please specify the violation date and time.');
      return;
    }

    const parsedFine = Number(fineAmount);
    if (!Number.isFinite(parsedFine) || parsedFine < 100 || parsedFine > 500000) {
      setChallanError('Fine amount must be between ₹100 and ₹5,00,000.');
      return;
    }
    if (!remarks.trim() || remarks.trim().length < 4) {
      setChallanError('Please provide brief enforcement remarks (at least 4 characters).');
      return;
    }

    setIsGeneratingChallan(true);
    try {
      const formattedDateTime = violationDateTime.replace('T', ' ');
      const res = await recordViolation({
        vehicleId: challanTargetVehicle.vehicleId,
        vehicleRegistration: challanTargetVehicle.registrationNumber,
        violationTypeId,
        locationId,
        officerId: currentOfficer?.officerId || '',
        violationDateTime: formattedDateTime,
        description: remarks.trim(),
        fineAmount: Math.round(parsedFine),
        evidenceFileUrl: evidenceUrl.trim() || undefined,
        evidenceType,
      });
      setGeneratedChallan(res.challan);
    } catch (err: unknown) {
      setChallanError(
        err instanceof Error ? err.message : 'Unable to generate e-challan. Please try again.'
      );
    } finally {
      setIsGeneratingChallan(false);
    }
  };

  const openAddModal = () => {
    setEditingVehicle(null);
    setErrorMsg(null);
    setRegNum('');
    setVehicleType('Car / Sedan');
    setBrand('');
    setModel('');
    setColor('Metallic Silver');
    setFuelType('Petrol');
    setOwnerId(owners[0]?.ownerId || 'OWN-101');
    setInsuranceDate('2027-12-31');
    setPucDate('2027-06-30');
    setStatus('Active');
    setModalOpen(true);
  };

  const openEditModal = (v: Vehicle) => {
    setEditingVehicle(v);
    setErrorMsg(null);
    setRegNum(v.registrationNumber);
    setVehicleType(v.vehicleType);
    setBrand(v.brand);
    setModel(v.model);
    setColor(v.color);
    setFuelType(v.fuelType);
    setOwnerId(v.ownerId);
    setInsuranceDate(v.insuranceValidTill);
    setPucDate(v.pucValidTill);
    setStatus(v.vehicleStatus);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!regNum.trim() || !brand.trim() || !model.trim()) {
      setErrorMsg('Please fill out registration plate, brand, and model.');
      return;
    }

    const cleanPlate = regNum.trim().toUpperCase();

    if (!editingVehicle) {
      const exists = vehicles.some(
        v => v.registrationNumber.replace(/\s+/g, '') === cleanPlate.replace(/\s+/g, '')
      );
      if (exists) {
        setErrorMsg(`Registration Plate ${cleanPlate} already exists in VEHICLE table.`);
        return;
      }
    }

    const owner = owners.find(o => o.ownerId === ownerId) || owners[0];
    if (!owner) {
      setErrorMsg('No owner profile available to link this vehicle.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingVehicle) {
        await updateVehicle(editingVehicle.vehicleId, {
          registrationNumber: cleanPlate,
          vehicleType,
          brand: brand.trim(),
          model: model.trim(),
          color: color.trim(),
          fuelType,
          ownerId: owner.ownerId,
          ownerName: owner.ownerName,
          insuranceValidTill: insuranceDate,
          pucValidTill: pucDate,
          vehicleStatus: status
        });
      } else {
        await addVehicle({
          registrationNumber: cleanPlate,
          vehicleType,
          brand: brand.trim(),
          model: model.trim(),
          color: color.trim(),
          fuelType,
          chassisNumber: `MAK${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
          engineNumber: `ENG${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
          registrationDate: new Date().toISOString().split('T')[0],
          ownerId: owner.ownerId,
          ownerName: owner.ownerName,
          insuranceValidTill: insuranceDate,
          pucValidTill: pucDate,
          vehicleStatus: status
        });
      }
      setModalOpen(false);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save vehicle.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (vehicleId: string) => {
    setPageError(null);
    try {
      await deleteVehicle(vehicleId);
      setConfirmDeleteId(null);
    } catch (err: unknown) {
      setPageError(err instanceof Error ? err.message : 'Unable to delete vehicle.');
      setConfirmDeleteId(null);
    }
  };

  const columns: Column<Vehicle>[] = [
    {
      key: 'registrationNumber',
      header: 'License Plate',
      sortable: true,
      render: v => (
        <div>
          <span className="font-mono font-bold text-sm text-[#252642] block">{v.registrationNumber}</span>
          <span className="text-[10px] text-slate-400 font-mono">{v.vehicleId}</span>
        </div>
      )
    },
    {
      key: 'model',
      header: 'Vehicle Model',
      sortable: true,
      render: v => (
        <div>
          <span className="font-bold text-slate-800">{v.brand} {v.model}</span>
          <span className="text-xs text-slate-400 block">{v.color} • {v.fuelType}</span>
        </div>
      )
    },
    {
      key: 'vehicleType',
      header: 'Class',
      sortable: true,
      render: v => (
        <span className="font-semibold text-xs text-slate-700 bg-[#F8F7FC] px-2 py-1 rounded-md border border-slate-200">
          {v.vehicleType}
        </span>
      )
    },
    {
      key: 'ownerName',
      header: 'Registered Owner',
      sortable: true,
      render: v => (
        <div>
          <span className="font-medium text-slate-800 block">{v.ownerName}</span>
          <span className="text-[10px] text-slate-400 font-mono">FK: {v.ownerId}</span>
        </div>
      )
    },
    {
      key: 'compliance',
      header: 'Compliance Expiry',
      render: v => (
        <div className="space-y-0.5 text-[11px]">
          <div className="flex items-center gap-1 text-slate-600">
            <span className="text-slate-400">Ins:</span>
            <span className="font-mono">{v.insuranceValidTill}</span>
          </div>
          <div className="flex items-center gap-1 text-slate-600">
            <span className="text-slate-400">PUC:</span>
            <span className="font-mono">{v.pucValidTill}</span>
          </div>
        </div>
      )
    },
    {
      key: 'vehicleStatus',
      header: 'Status',
      sortable: true,
      render: v => <StatusBadge status={v.vehicleStatus} size="sm" />
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#252642] tracking-tight">
            Motor Vehicle Registry (VEHICLE Entity)
          </h2>
          <p className="text-xs text-slate-500">
            Relational table storing vehicle profiles, engine numbers, and relational foreign keys to OWNER.
          </p>
        </div>

        {canManage && (
          <button
            onClick={openAddModal}
            className="px-4 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Register New Vehicle</span>
          </button>
        )}
      </div>

      {pageError && (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{pageError}</span>
          </div>
          <button type="button" onClick={() => setPageError(null)} className="font-bold hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Data Table */}
      <DataTable
        data={vehicles}
        columns={columns}
        searchPlaceholder="Search license plate, brand, model, owner..."
        searchKeys={['registrationNumber', 'brand', 'model', 'ownerName', 'vehicleId']}
        filterOptions={{
          label: 'Vehicle Class',
          key: 'vehicleType',
          values: [
            { label: 'Car / Sedan', value: 'Car / Sedan' },
            { label: 'SUV', value: 'SUV' },
            { label: 'Two-Wheeler', value: 'Two-Wheeler' },
            { label: 'Commercial Truck', value: 'Commercial Truck' }
          ]
        }}
        actions={
          canIssueChallan || canManage
            ? (vehicle) => (
                <div className="flex items-center justify-end gap-1.5">
                  {canIssueChallan && (
                    <button
                      type="button"
                      onClick={() => openIssueChallanModal(vehicle)}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-white bg-blue-700 hover:bg-blue-800 shadow-2xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      title={`Issue Challan for ${vehicle.registrationNumber}`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Issue Challan</span>
                    </button>
                  )}

                  {canManage && (
                    <button
                      type="button"
                      onClick={() => openEditModal(vehicle)}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                      title="Edit Vehicle"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}

                  {role === 'admin' &&
                    (confirmDeleteId === vehicle.vehicleId ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(vehicle.vehicleId)}
                          className="px-2 py-1 text-[10px] font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-md"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 text-[10px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(vehicle.vehicleId)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                        title="Delete Vehicle"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ))}
                </div>
              )
            : undefined
        }
      />

      {/* Add / Edit Vehicle Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingVehicle ? 'Edit Vehicle Profile' : 'Register Motor Vehicle'}
        subtitle="Enforces foreign key reference to OWNER table and unique registration plate"
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Registration Plate (Unique Key)
              </label>
              <input
                type="text"
                value={regNum}
                onChange={e => setRegNum(e.target.value.toUpperCase())}
                placeholder="e.g. DL-01-AB-1234"
                required
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono uppercase text-sm font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Vehicle Classification</label>
              <select
                value={vehicleType}
                onChange={e => setVehicleType(e.target.value as any)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-medium"
              >
                <option value="Car / Sedan">Car / Sedan</option>
                <option value="SUV">SUV</option>
                <option value="Two-Wheeler">Two-Wheeler</option>
                <option value="Commercial Truck">Commercial Truck</option>
                <option value="Electric Bus">Electric Bus</option>
                <option value="Auto Rickshaw">Auto Rickshaw</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Brand / Make</label>
              <input
                type="text"
                value={brand}
                onChange={e => setBrand(e.target.value)}
                placeholder="e.g. Honda / Tata"
                required
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Model Variant</label>
              <input
                type="text"
                value={model}
                onChange={e => setModel(e.target.value)}
                placeholder="e.g. City ZX"
                required
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Body Color</label>
              <input
                type="text"
                value={color}
                onChange={e => setColor(e.target.value)}
                placeholder="e.g. Lunar Silver"
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Fuel Type</label>
              <select
                value={fuelType}
                onChange={e => setFuelType(e.target.value as any)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Electric">Electric</option>
                <option value="CNG">CNG</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Link Owner (Foreign Key: owner_id)
              </label>
              <select
                value={ownerId}
                onChange={e => setOwnerId(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-medium"
              >
                {owners.map(o => (
                  <option key={o.ownerId} value={o.ownerId}>
                    {o.ownerName} ({o.ownerId})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Insurance Validity</label>
              <input
                type="date"
                value={insuranceDate}
                onChange={e => setInsuranceDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">PUC Certificate Expiry</label>
              <input
                type="date"
                value={pucDate}
                onChange={e => setPucDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as any)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              >
                <option value="Active">Active</option>
                <option value="Flagged">Flagged</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : editingVehicle ? 'Update Vehicle' : 'Register Vehicle'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Generate E-Challan Modal (Direct Officer Workflow from Vehicle Registry) */}
      <Modal
        isOpen={!!challanTargetVehicle}
        onClose={() => {
          setChallanTargetVehicle(null);
          setGeneratedChallan(null);
          setChallanError(null);
        }}
        title="Generate E-Challan"
        subtitle="Issue an official digital challan linked directly to the existing vehicle and owner record"
        maxWidth="lg"
      >
        {challanTargetVehicle && (
          <div className="space-y-4 text-xs">
            {/* Auto-Populated Linked Vehicle & Owner Summary */}
            <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-blue-200/80 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#0F294A] flex items-center gap-1.5">
                  <Car className="w-4 h-4 text-blue-700" />
                  <span>Linked Registry Record</span>
                </span>
                <span className="text-[10px] font-mono font-semibold text-blue-800 bg-blue-100 px-2 py-0.5 rounded">
                  FK: {challanTargetVehicle.vehicleId} → {challanTargetVehicle.ownerId}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Vehicle Registration Number
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={challanTargetVehicle.registrationNumber}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-mono font-bold text-[#0F294A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Vehicle ID
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={challanTargetVehicle.vehicleId}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-mono font-semibold text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Vehicle Model
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={`${challanTargetVehicle.brand} ${challanTargetVehicle.model} (${challanTargetVehicle.color})`}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Registered Owner Name & ID
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={`${challanTargetVehicle.ownerName} (${challanTargetVehicle.ownerId})`}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold text-slate-800"
                    />
                  </div>
                </div>
              </div>
            </div>

            {generatedChallan ? (
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-emerald-950">
                      E-Challan Generated & Linked Successfully
                    </h4>
                    <p className="text-xs text-emerald-800">
                      Notice <span className="font-mono font-bold">{generatedChallan.challanNumber}</span> (Challan ID:{' '}
                      <span className="font-mono font-bold">{generatedChallan.challanId}</span>) is now visible in{' '}
                      <strong>My Issued Challans</strong> and the owner&apos;s <strong>My Challans</strong> portal.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-white border border-emerald-200 text-[11px]">
                  <div>
                    <span className="text-slate-400 block">Challan ID</span>
                    <span className="font-mono font-bold text-[#0F294A]">{generatedChallan.challanId}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Challan Number</span>
                    <span className="font-mono font-bold text-[#0F294A]">{generatedChallan.challanNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Owner FK</span>
                    <span className="font-mono font-semibold text-slate-700">
                      {challanTargetVehicle.ownerId}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Fine Imposed</span>
                    <span className="font-mono font-bold text-rose-600">
                      ₹{generatedChallan.totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2">
                  {onInspectChallan && (
                    <button
                      type="button"
                      onClick={() => {
                        const ch = generatedChallan;
                        setChallanTargetVehicle(null);
                        setGeneratedChallan(null);
                        onInspectChallan(ch);
                      }}
                      className="px-3.5 py-2 text-xs font-bold text-[#0F294A] bg-white hover:bg-slate-50 border border-slate-300 rounded-xl inline-flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect Receipt</span>
                    </button>
                  )}
                  {onNavigate && role === 'officer' && (
                    <button
                      type="button"
                      onClick={() => {
                        setChallanTargetVehicle(null);
                        setGeneratedChallan(null);
                        onNavigate('officer-history');
                      }}
                      className="px-4 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-xl inline-flex items-center gap-1.5"
                    >
                      <span>My Issued Challans</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setChallanTargetVehicle(null);
                      setGeneratedChallan(null);
                    }}
                    className="px-4 py-2 text-xs font-bold text-emerald-900 bg-emerald-200/70 hover:bg-emerald-200 rounded-xl"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleGenerateChallanSubmit} className="space-y-4">
                {challanError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{challanError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="challan-violation-type"
                      className="block font-semibold text-slate-700 mb-1"
                    >
                      Traffic Violation Type
                    </label>
                    <select
                      id="challan-violation-type"
                      value={violationTypeId}
                      onChange={(e) => handleChallanViolationTypeChange(e.target.value)}
                      required
                      className="w-full px-3 py-2.5 bg-[#F8FAFC] border border-slate-200 rounded-xl font-medium text-[#0F294A]"
                    >
                      {violationTypes.map((vt) => (
                        <option key={vt.violationTypeId} value={vt.violationTypeId}>
                          {vt.categoryName} ({vt.sectionCode}) — ₹{vt.defaultPenalty}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="challan-location"
                      className="block font-semibold text-slate-700 mb-1"
                    >
                      Violation Location
                    </label>
                    <select
                      id="challan-location"
                      value={locationId}
                      onChange={(e) => setLocationId(e.target.value)}
                      required
                      className="w-full px-3 py-2.5 bg-[#F8FAFC] border border-slate-200 rounded-xl font-medium text-[#0F294A]"
                    >
                      {locations.map((loc) => (
                        <option key={loc.locationId} value={loc.locationId}>
                          {loc.locationName} ({loc.areaZone})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="challan-datetime"
                      className="block font-semibold text-slate-700 mb-1"
                    >
                      Violation Date and Time
                    </label>
                    <input
                      id="challan-datetime"
                      type="datetime-local"
                      value={violationDateTime}
                      onChange={(e) => setViolationDateTime(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-xl font-mono text-[#0F294A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="challan-fine-amount"
                      className="block font-semibold text-slate-700 mb-1"
                    >
                      Fine Amount (₹ INR)
                    </label>
                    <input
                      id="challan-fine-amount"
                      type="number"
                      min={100}
                      max={500000}
                      step={50}
                      value={fineAmount}
                      onChange={(e) => setFineAmount(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-xl font-mono font-bold text-[#0F294A]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="font-semibold text-slate-700 flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-blue-700" />
                      <span>Evidence Photograph</span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      {EVIDENCE_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setEvidenceUrl(preset.url)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors ${
                            evidenceUrl === preset.url
                              ? 'bg-blue-700 text-white border-blue-700'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                    <select
                      value={evidenceType}
                      onChange={(e) => setEvidenceType(e.target.value as Evidence['evidenceType'])}
                      aria-label="Evidence capture type"
                      className="px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-xl font-medium text-[#0F294A]"
                    >
                      <option value="ANPR Snapshot">ANPR Snapshot</option>
                      <option value="Handheld Officer Photo">Handheld Officer Photo</option>
                      <option value="High-Speed Camera">High-Speed Camera</option>
                      <option value="Bodycam Video">Bodycam Video</option>
                      <option value="CCTV Footage">CCTV Footage</option>
                    </select>
                    <input
                      type="url"
                      value={evidenceUrl}
                      onChange={(e) => setEvidenceUrl(e.target.value)}
                      placeholder="https://... evidence image URL"
                      className="sm:col-span-2 px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-xl font-mono text-[11px] text-[#0F294A]"
                    />
                  </div>

                  {evidenceUrl && (
                    <div className="h-24 w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                      <img
                        src={evidenceUrl}
                        alt="Evidence preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="challan-remarks"
                    className="block font-semibold text-slate-700 mb-1"
                  >
                    Additional Remarks
                  </label>
                  <textarea
                    id="challan-remarks"
                    rows={2}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Describe observed traffic offense, lane/speed details, or signal state..."
                    required
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-xl text-[#0F294A]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-blue-700" />
                    <span>
                      Issuing Officer: <strong className="text-[#0F294A]">{currentOfficer?.badgeNumber || user?.badgeNumber}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setChallanTargetVehicle(null);
                        setChallanError(null);
                      }}
                      disabled={isGeneratingChallan}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isGeneratingChallan}
                      className="px-5 py-2.5 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow-xs inline-flex items-center gap-1.5 disabled:opacity-60"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>{isGeneratingChallan ? 'Generating...' : 'Generate Challan'}</span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
