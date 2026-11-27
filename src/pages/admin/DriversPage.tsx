import React, { useState } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { Modal } from '../../components/common/Modal';
import { Driver } from '../../types';
import { Plus, Edit2, Trash2, Phone, AlertCircle } from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';

export const DriversPage: React.FC = () => {
  const { drivers, owners, vehicles, addDriver, updateDriver, deleteDriver } = useRoadWise();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [dob, setDob] = useState('1990-01-01');
  const [phone, setPhone] = useState('+91 ');
  const [address, setAddress] = useState('');
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId || 'OWN-101');
  const [vehicleId, setVehicleId] = useState(vehicles[0]?.vehicleId || 'VEH-201');
  const [bloodGroup, setBloodGroup] = useState('B+');

  const openAddModal = () => {
    setEditingDriver(null);
    setErrorMsg(null);
    setName('');
    setDob('1992-05-15');
    setPhone('+91 ');
    setAddress('');
    setOwnerId(owners[0]?.ownerId || 'OWN-101');
    setVehicleId(vehicles[0]?.vehicleId || 'VEH-201');
    setBloodGroup('B+');
    setModalOpen(true);
  };

  const openEditModal = (d: Driver) => {
    setEditingDriver(d);
    setErrorMsg(null);
    setName(d.driverName);
    setDob(d.dateOfBirth);
    setPhone(d.phone);
    setAddress(d.address);
    setOwnerId(d.ownerId);
    setVehicleId(d.primaryVehicleId || vehicles[0]?.vehicleId || 'VEH-201');
    setBloodGroup(d.bloodGroup || 'O+');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name.trim()) {
      setErrorMsg('Driver name is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingDriver) {
        await updateDriver(editingDriver.driverId, {
          driverName: name.trim(),
          dateOfBirth: dob,
          phone: phone.trim(),
          address: address.trim(),
          ownerId,
          primaryVehicleId: vehicleId,
          bloodGroup
        });
      } else {
        await addDriver({
          driverName: name.trim(),
          dateOfBirth: dob,
          phone: phone.trim(),
          address: address.trim(),
          ownerId,
          primaryVehicleId: vehicleId,
          bloodGroup,
          status: 'Active'
        });
      }
      setModalOpen(false);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save driver profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (driverId: string) => {
    setPageError(null);
    try {
      await deleteDriver(driverId);
      setConfirmDeleteId(null);
    } catch (err: unknown) {
      setPageError(err instanceof Error ? err.message : 'Unable to delete driver.');
      setConfirmDeleteId(null);
    }
  };

  const columns: Column<Driver>[] = [
    {
      key: 'driverId',
      header: 'Driver ID',
      sortable: true,
      render: d => <span className="font-mono font-bold text-slate-800">{d.driverId}</span>
    },
    {
      key: 'driverName',
      header: 'Driver Name',
      sortable: true,
      render: d => (
        <div>
          <span className="font-bold text-[#252642] block">{d.driverName}</span>
          <span className="text-[11px] text-slate-400 font-mono">DOB: {d.dateOfBirth}</span>
        </div>
      )
    },
    {
      key: 'phone',
      header: 'Contact',
      render: d => (
        <span className="font-mono text-xs text-slate-700 flex items-center gap-1.5">
          <Phone className="w-3 h-3 text-slate-400" />
          {d.phone}
        </span>
      )
    },
    {
      key: 'bloodGroup',
      header: 'Blood Group',
      render: d => (
        <span className="font-mono font-bold text-xs bg-rose-50 text-rose-700 px-2 py-0.5 rounded border border-rose-200">
          {d.bloodGroup || 'O+'}
        </span>
      )
    },
    {
      key: 'relationship',
      header: 'Assigned Owner / Vehicle',
      render: d => {
        const owner = owners.find(o => o.ownerId === d.ownerId);
        const vehicle = vehicles.find(v => v.vehicleId === d.primaryVehicleId);
        return (
          <div className="text-xs">
            <span className="font-semibold text-slate-800 block">{owner?.ownerName || 'Self / Direct'}</span>
            <span className="font-mono text-[10px] text-slate-400">{vehicle?.registrationNumber || 'Fleet Float'}</span>
          </div>
        );
      }
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: d => <StatusBadge status={d.status} size="sm" />
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#252642] tracking-tight">
            Authorized Drivers (DRIVER Entity)
          </h2>
          <p className="text-xs text-slate-500">
            Relational table storing driver profiles, date of birth, blood group, and vehicle linkages.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Driver</span>
        </button>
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

      <DataTable
        data={drivers}
        columns={columns}
        searchPlaceholder="Search drivers by name, phone, blood group..."
        searchKeys={['driverName', 'phone', 'driverId', 'bloodGroup']}
        actions={driver => (
          <div className="flex items-center justify-end gap-1.5">
            <button
              onClick={() => openEditModal(driver)}
              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              title="Edit Driver"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            {confirmDeleteId === driver.driverId ? (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleDelete(driver.driverId)}
                  className="px-2 py-1 text-[10px] font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-md"
                >
                  Confirm
                </button>
                <button
                  onClick={() => setConfirmDeleteId(null)}
                  className="px-2 py-1 text-[10px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDeleteId(driver.driverId)}
                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                title="Delete Driver"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingDriver ? 'Edit Driver Information' : 'Add New Driver Profile'}
        subtitle="Enforces foreign key relationships with OWNER and VEHICLE"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Driver Legal Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Date of Birth</label>
              <input
                type="date"
                value={dob}
                onChange={e => setDob(e.target.value)}
                required
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Blood Group</label>
              <select
                value={bloodGroup}
                onChange={e => setBloodGroup(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              >
                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Associated Owner</label>
              <select
                value={ownerId}
                onChange={e => setOwnerId(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              >
                {owners.map(o => (
                  <option key={o.ownerId} value={o.ownerId}>{o.ownerName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Primary Assigned Vehicle</label>
              <select
                value={vehicleId}
                onChange={e => setVehicleId(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono"
              >
                {vehicles.map(v => (
                  <option key={v.vehicleId} value={v.vehicleId}>{v.registrationNumber} ({v.model})</option>
                ))}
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
              {isSubmitting ? 'Saving...' : editingDriver ? 'Save Changes' : 'Register Driver'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
