import React, { useState } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { Modal } from '../../components/common/Modal';
import { Owner } from '../../types';
import { Plus, Edit2, Trash2, Car, Phone, Mail, MapPin, AlertCircle } from 'lucide-react';

export const OwnersPage: React.FC = () => {
  const { owners, vehicles, addOwner, updateOwner, deleteOwner } = useRoadWise();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingOwner, setEditingOwner] = useState<Owner | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('New Delhi');
  const [state, setState] = useState('Delhi');

  const openAddModal = () => {
    setEditingOwner(null);
    setErrorMsg(null);
    setName('');
    setEmail('');
    setPhone('+91 ');
    setAddress('');
    setCity('New Delhi');
    setState('Delhi');
    setModalOpen(true);
  };

  const openEditModal = (owner: Owner) => {
    setEditingOwner(owner);
    setErrorMsg(null);
    setName(owner.ownerName);
    setEmail(owner.email);
    setPhone(owner.phone);
    setAddress(owner.address);
    setCity(owner.city);
    setState(owner.state);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name.trim() || !email.trim()) {
      setErrorMsg('Please fill out name and email.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingOwner) {
        await updateOwner(editingOwner.ownerId, {
          ownerName: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          state: state.trim()
        });
      } else {
        await addOwner({
          ownerName: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          state: state.trim(),
          registrationDate: new Date().toISOString().split('T')[0]
        });
      }
      setModalOpen(false);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save owner record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (ownerId: string) => {
    setPageError(null);
    try {
      await deleteOwner(ownerId);
      setConfirmDeleteId(null);
    } catch (err: unknown) {
      setPageError(err instanceof Error ? err.message : 'Unable to delete owner record.');
      setConfirmDeleteId(null);
    }
  };

  const columns: Column<Owner>[] = [
    {
      key: 'ownerId',
      header: 'Owner ID',
      sortable: true,
      render: o => <span className="font-mono font-bold text-slate-800">{o.ownerId}</span>
    },
    {
      key: 'ownerName',
      header: 'Full Name',
      sortable: true,
      render: o => (
        <div>
          <span className="font-bold text-[#252642] block">{o.ownerName}</span>
          <span className="text-[11px] text-slate-400 font-mono">{o.aadharNumber || 'KYC Verified'}</span>
        </div>
      )
    },
    {
      key: 'contact',
      header: 'Contact Info',
      render: o => (
        <div className="space-y-0.5 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <Mail className="w-3 h-3 text-slate-400" />
            <span>{o.email}</span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <Phone className="w-3 h-3 text-slate-400" />
            <span>{o.phone}</span>
          </div>
        </div>
      )
    },
    {
      key: 'city',
      header: 'Jurisdiction',
      sortable: true,
      render: o => (
        <span className="flex items-center gap-1 text-slate-700">
          <MapPin className="w-3.5 h-3.5 text-slate-400" />
          {o.city}, {o.state}
        </span>
      )
    },
    {
      key: 'vehicles',
      header: 'Linked Vehicles',
      render: o => {
        const linked = vehicles.filter(v => v.ownerId === o.ownerId);
        return (
          <span className="inline-flex items-center gap-1 font-mono font-semibold text-xs text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
            <Car className="w-3 h-3 text-[#A99AE8]" />
            {linked.length} Vehicle(s)
          </span>
        );
      }
    },
    {
      key: 'registrationDate',
      header: 'Registered',
      sortable: true
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#252642] tracking-tight">
            Vehicle Owner Registry (OWNER Entity)
          </h2>
          <p className="text-xs text-slate-500">
            Primary relational entity managing citizen identity records, contact details, and registered assets.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Owner</span>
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

      {/* Data Table */}
      <DataTable
        data={owners}
        columns={columns}
        searchPlaceholder="Search by name, email, phone, city..."
        searchKeys={['ownerName', 'email', 'phone', 'city', 'ownerId']}
        filterOptions={{
          label: 'City',
          key: 'city',
          values: [
            { label: 'New Delhi', value: 'New Delhi' },
            { label: 'Mumbai', value: 'Mumbai' },
            { label: 'Bengaluru', value: 'Bengaluru' },
            { label: 'Noida', value: 'Noida' },
            { label: 'Hyderabad', value: 'Hyderabad' },
            { label: 'Kolkata', value: 'Kolkata' },
            { label: 'Chandigarh', value: 'Chandigarh' },
            { label: 'Pune', value: 'Pune' }
          ]
        }}
        actions={owner => (
          <div className="flex items-center justify-end gap-1.5">
            <button
              onClick={() => openEditModal(owner)}
              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              title="Edit Owner"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            {confirmDeleteId === owner.ownerId ? (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleDelete(owner.ownerId)}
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
                onClick={() => setConfirmDeleteId(owner.ownerId)}
                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                title="Delete Owner"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      />

      {/* Add / Edit Owner Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingOwner ? 'Edit Owner Profile' : 'Register New Vehicle Owner'}
        subtitle="Enforces 3NF entity integrity under OWNER table"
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
            <label className="block font-semibold text-slate-700 mb-1">Full Legal Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Vikramaditya Sharma"
              required
              className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="name@email.com"
                required
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                required
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Permanent Residential Address</label>
            <input
              type="text"
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="House, Street, Sector"
              className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={e => setCity(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">State</label>
              <input
                type="text"
                value={state}
                onChange={e => setState(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              />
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
              {isSubmitting ? 'Saving...' : editingOwner ? 'Save Changes' : 'Register Owner'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
