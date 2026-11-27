import React, { useState } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { Modal } from '../../components/common/Modal';
import { Officer } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Plus, Edit2, MapPin, AlertCircle, Eye, EyeOff } from 'lucide-react';

export const OfficersPage: React.FC = () => {
  const { officers, locations, addOfficer, updateOfficer } = useRoadWise();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingOfficer, setEditingOfficer] = useState<Officer | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [badgeNumber, setBadgeNumber] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [locationId, setLocationId] = useState(locations[0]?.locationId || 'LOC-501');
  const [designation, setDesignation] = useState<Officer['designation']>('Traffic Sub-Inspector');
  const [status, setStatus] = useState<Officer['status']>('On Duty');
  const [portalPassword, setPortalPassword] = useState('');
  const [showPortalPassword, setShowPortalPassword] = useState(false);

  const openAddModal = () => {
    setEditingOfficer(null);
    setErrorMsg(null);
    setName('');
    setBadgeNumber(`TRF-DL-${Math.floor(1000 + Math.random() * 9000)}`);
    setEmail('new.officer@traffic.gov.in');
    setPhone('+91 98100 00000');
    setLocationId(locations[0]?.locationId || 'LOC-501');
    setDesignation('Traffic Sub-Inspector');
    setStatus('On Duty');
    setPortalPassword('');
    setShowPortalPassword(false);
    setModalOpen(true);
  };

  const openEditModal = (o: Officer) => {
    setEditingOfficer(o);
    setErrorMsg(null);
    setName(o.name);
    setBadgeNumber(o.badgeNumber);
    setEmail(o.email);
    setPhone(o.phone);
    setLocationId(o.assignedLocationId);
    setDesignation(o.designation);
    setStatus(o.status);
    setPortalPassword('');
    setShowPortalPassword(false);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const loc = locations.find(l => l.locationId === locationId) || locations[0];
    if (!loc) {
      setErrorMsg('No corridor location is available to assign.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingOfficer) {
        await updateOfficer(editingOfficer.officerId, {
          name: name.trim(),
          badgeNumber: badgeNumber.trim().toUpperCase(),
          email: email.trim(),
          phone: phone.trim(),
          assignedLocationId: loc.locationId,
          assignedZone: `${loc.areaZone} - ${loc.locationName}`,
          designation,
          status,
          ...(portalPassword.trim() ? { password: portalPassword } : {}),
        });
      } else {
        await addOfficer({
          name: name.trim(),
          badgeNumber: badgeNumber.trim().toUpperCase(),
          email: email.trim(),
          phone: phone.trim(),
          assignedLocationId: loc.locationId,
          assignedZone: `${loc.areaZone} - ${loc.locationName}`,
          designation,
          status,
          violationsRecordedCount: 0,
          ...(portalPassword.trim() ? { password: portalPassword } : {}),
        });
      }
      setModalOpen(false);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save officer record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column<Officer>[] = [
    {
      key: 'badgeNumber',
      header: 'Badge Identification',
      sortable: true,
      render: o => (
        <span className="font-mono font-bold text-xs bg-[#252642] text-white px-2.5 py-1 rounded-md">
          {o.badgeNumber}
        </span>
      )
    },
    {
      key: 'name',
      header: 'Officer Name & Rank',
      sortable: true,
      render: o => (
        <div>
          <span className="font-bold text-[#252642] text-xs block">{o.name}</span>
          <span className="text-[11px] text-slate-500">{o.designation}</span>
        </div>
      )
    },
    {
      key: 'zone',
      header: 'Assigned Patrol Zone',
      render: o => (
        <span className="flex items-center gap-1.5 text-xs text-slate-700">
          <MapPin className="w-3.5 h-3.5 text-[#A99AE8]" />
          {o.assignedZone}
        </span>
      )
    },
    {
      key: 'contact',
      header: 'Contact',
      render: o => (
        <div className="text-[11px] text-slate-500 space-y-0.5">
          <p>{o.email}</p>
          <p className="font-mono">{o.phone}</p>
        </div>
      )
    },
    {
      key: 'violationsRecordedCount',
      header: 'Violations Issued',
      sortable: true,
      render: o => (
        <span className="font-mono font-bold text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
          {o.violationsRecordedCount} Notices
        </span>
      )
    },
    {
      key: 'status',
      header: 'Shift Status',
      sortable: true,
      render: o => <StatusBadge status={o.status} size="sm" />
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#252642] tracking-tight">
            Traffic Police Roster (OFFICER Entity)
          </h2>
          <p className="text-xs text-slate-500">
            Enforcement officer directory, zone deployments, electronic signature badges, and issuance analytics.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Induct New Officer</span>
        </button>
      </div>

      <DataTable
        data={officers}
        columns={columns}
        searchPlaceholder="Search officer name, badge, zone..."
        searchKeys={['name', 'badgeNumber', 'assignedZone', 'designation', 'email']}
        filterOptions={{
          label: 'Duty Status',
          key: 'status',
          values: [
            { label: 'On Duty', value: 'On Duty' },
            { label: 'Off Duty', value: 'Off Duty' },
            { label: 'On Leave', value: 'On Leave' }
          ]
        }}
        actions={officer => (
          <button
            onClick={() => openEditModal(officer)}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
            title="Edit Duty Assignment"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        )}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingOfficer ? 'Edit Officer Assignment' : 'Induct Traffic Enforcement Officer'}
        subtitle="Configures OFFICER entity with foreign key mapping to LOCATION table"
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
            <label className="block font-semibold text-slate-700 mb-1">Officer Full Legal Name</label>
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
              <label className="block font-semibold text-slate-700 mb-1">Badge Identification</label>
              <input
                type="text"
                value={badgeNumber}
                onChange={e => setBadgeNumber(e.target.value.toUpperCase())}
                required
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono uppercase font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Designation / Rank</label>
              <select
                value={designation}
                onChange={e => setDesignation(e.target.value as any)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              >
                <option value="Traffic Sub-Inspector">Traffic Sub-Inspector</option>
                <option value="Traffic Inspector">Traffic Inspector</option>
                <option value="Head Constable">Head Constable</option>
                <option value="Assistant Commissioner">Assistant Commissioner</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Govt Official Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Mobile Contact</label>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Assigned Corridor (Location FK)</label>
              <select
                value={locationId}
                onChange={e => setLocationId(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              >
                {locations.map(l => (
                  <option key={l.locationId} value={l.locationId}>
                    {l.locationName} ({l.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Shift Duty Status</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as any)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              >
                <option value="On Duty">On Duty</option>
                <option value="Off Duty">Off Duty</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {editingOfficer ? 'Reset / Set Officer Portal Password (optional)' : 'Officer Portal Password (min 6 chars)'}
            </label>
            <div className="relative">
              <input
                type={showPortalPassword ? 'text' : 'password'}
                value={portalPassword}
                onChange={e => setPortalPassword(e.target.value)}
                minLength={portalPassword ? 6 : undefined}
                placeholder={editingOfficer ? 'Leave blank to keep existing password' : 'Set initial login password'}
                className="w-full pl-3 pr-10 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              />
              <button
                type="button"
                onClick={() => setShowPortalPassword(!showPortalPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={showPortalPassword ? 'Hide password' : 'Show password'}
              >
                {showPortalPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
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
              {isSubmitting ? 'Saving...' : editingOfficer ? 'Update Officer' : 'Induct Officer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
