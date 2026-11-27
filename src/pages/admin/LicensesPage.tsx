import React, { useState } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { Modal } from '../../components/common/Modal';
import { License } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Plus, Edit2, Trash2, AlertTriangle, AlertCircle } from 'lucide-react';

export const LicensesPage: React.FC = () => {
  const { licenses, drivers, addLicense, updateLicense, deleteLicense } = useRoadWise();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLicense, setEditingLicense] = useState<License | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);

  const [licenseNumber, setLicenseNumber] = useState('');
  const [driverId, setDriverId] = useState(drivers[0]?.driverId || 'DRV-301');
  const [licenseType, setLicenseType] = useState<License['licenseType']>('LMV-NT');
  const [issueDate, setIssueDate] = useState('2015-01-01');
  const [expiryDate, setExpiryDate] = useState('2035-01-01');
  const [authority, setAuthority] = useState('RTO Sheikh Sarai, Delhi');
  const [status, setStatus] = useState<License['licenseStatus']>('Valid');

  const expiredCount = licenses.filter(l => l.licenseStatus === 'Expired').length;

  const openAddModal = () => {
    setEditingLicense(null);
    setErrorMsg(null);
    setLicenseNumber(`DL-14${new Date().getFullYear()}00${Math.floor(10000 + Math.random() * 90000)}`);
    setDriverId(drivers[0]?.driverId || 'DRV-301');
    setLicenseType('LMV-NT');
    setIssueDate('2018-05-10');
    setExpiryDate('2038-05-09');
    setAuthority('RTO Central Delhi');
    setStatus('Valid');
    setModalOpen(true);
  };

  const openEditModal = (l: License) => {
    setEditingLicense(l);
    setErrorMsg(null);
    setLicenseNumber(l.licenseNumber);
    setDriverId(l.driverId);
    setLicenseType(l.licenseType);
    setIssueDate(l.issueDate);
    setExpiryDate(l.expiryDate);
    setAuthority(l.issuingAuthority);
    setStatus(l.licenseStatus);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const drv = drivers.find(d => d.driverId === driverId) || drivers[0];
    if (!drv) {
      setErrorMsg('No driver record available to bind this license.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingLicense) {
        await updateLicense(editingLicense.licenseId, {
          licenseNumber: licenseNumber.trim().toUpperCase(),
          driverId: drv.driverId,
          driverName: drv.driverName,
          licenseType,
          issueDate,
          expiryDate,
          issuingAuthority: authority.trim(),
          licenseStatus: status
        });
      } else {
        await addLicense({
          licenseNumber: licenseNumber.trim().toUpperCase(),
          driverId: drv.driverId,
          driverName: drv.driverName,
          licenseType,
          issueDate,
          expiryDate,
          issuingAuthority: authority.trim(),
          licenseStatus: status
        });
      }
      setModalOpen(false);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save license record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (licenseId: string) => {
    setPageError(null);
    try {
      await deleteLicense(licenseId);
      setConfirmDeleteId(null);
    } catch (err: unknown) {
      setPageError(err instanceof Error ? err.message : 'Unable to delete license.');
      setConfirmDeleteId(null);
    }
  };

  const columns: Column<License>[] = [
    {
      key: 'licenseNumber',
      header: 'License Number',
      sortable: true,
      render: l => (
        <div>
          <span className="font-mono font-bold text-slate-800 text-xs block">{l.licenseNumber}</span>
          <span className="text-[10px] text-slate-400 font-mono">ID: {l.licenseId}</span>
        </div>
      )
    },
    {
      key: 'driverName',
      header: 'Licensed Driver',
      sortable: true,
      render: l => (
        <div>
          <span className="font-bold text-[#252642] block">{l.driverName}</span>
          <span className="text-[10px] text-slate-400 font-mono">FK: {l.driverId}</span>
        </div>
      )
    },
    {
      key: 'licenseType',
      header: 'Category',
      sortable: true,
      render: l => (
        <span className="font-mono font-bold text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
          {l.licenseType}
        </span>
      )
    },
    {
      key: 'period',
      header: 'Validity Period',
      render: l => (
        <div className="text-xs space-y-0.5">
          <span className="text-slate-500 text-[11px] block">Issued: {l.issueDate}</span>
          <span className={`font-mono font-semibold ${l.licenseStatus === 'Expired' ? 'text-rose-600' : 'text-slate-800'}`}>
            Expires: {l.expiryDate}
          </span>
        </div>
      )
    },
    {
      key: 'issuingAuthority',
      header: 'Issuing Authority',
      sortable: true
    },
    {
      key: 'licenseStatus',
      header: 'Status',
      sortable: true,
      render: l => <StatusBadge status={l.licenseStatus} size="sm" />
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#252642] tracking-tight">
            Driving Licenses (LICENSE Entity)
          </h2>
          <p className="text-xs text-slate-500">
            Relational table maintaining driving license credential records, category authorizations, and automated expiry tracking.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add New License</span>
        </button>
      </div>

      {/* Expiry Warning Callout */}
      {expiredCount > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between text-xs text-rose-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center font-bold">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold">Compliance Warning: {expiredCount} License(s) Expired</p>
              <p className="text-[11px] text-rose-600">
                Operating a motor vehicle on public roads with an expired license invokes Section 3 / 181 with a ₹5,000 fine.
              </p>
            </div>
          </div>
          <span className="font-mono text-xs font-bold bg-white px-3 py-1 rounded-lg border border-rose-200">
            ACTION REQUIRED
          </span>
        </div>
      )}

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
        data={licenses}
        columns={columns}
        searchPlaceholder="Search license number, driver name, authority..."
        searchKeys={['licenseNumber', 'driverName', 'issuingAuthority', 'licenseId']}
        filterOptions={{
          label: 'Status',
          key: 'licenseStatus',
          values: [
            { label: 'Valid', value: 'Valid' },
            { label: 'Expired', value: 'Expired' },
            { label: 'Suspended', value: 'Suspended' }
          ]
        }}
        actions={license => (
          <div className="flex items-center justify-end gap-1.5">
            <button
              onClick={() => openEditModal(license)}
              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              title="Edit License"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            {confirmDeleteId === license.licenseId ? (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleDelete(license.licenseId)}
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
                onClick={() => setConfirmDeleteId(license.licenseId)}
                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                title="Delete License"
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
        title={editingLicense ? 'Edit License Details' : 'Issue Driving License Record'}
        subtitle="Enforces 1:N foreign key integrity with DRIVER entity"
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
            <label className="block font-semibold text-slate-700 mb-1">License Identification Number</label>
            <input
              type="text"
              value={licenseNumber}
              onChange={e => setLicenseNumber(e.target.value.toUpperCase())}
              required
              className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono uppercase font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Driver (Foreign Key)</label>
              <select
                value={driverId}
                onChange={e => setDriverId(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              >
                {drivers.map(d => (
                  <option key={d.driverId} value={d.driverId}>{d.driverName} ({d.driverId})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">License Class</label>
              <select
                value={licenseType}
                onChange={e => setLicenseType(e.target.value as any)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono"
              >
                <option value="LMV-NT">LMV-NT (Light Motor Vehicle - Non Transport)</option>
                <option value="MCWG">MCWG (Motor Cycle With Gear)</option>
                <option value="LMV-TR">LMV-TR (Transport Commercial)</option>
                <option value="HMV">HMV (Heavy Motor Vehicle)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Issue Date</label>
              <input
                type="date"
                value={issueDate}
                onChange={e => setIssueDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Expiry Date</label>
              <input
                type="date"
                value={expiryDate}
                onChange={e => setExpiryDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">RTO Issuing Authority</label>
              <input
                type="text"
                value={authority}
                onChange={e => setAuthority(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as any)}
                className="w-full px-3 py-2 bg-[#F8F7FC] border border-slate-200 rounded-xl"
              >
                <option value="Valid">Valid</option>
                <option value="Expired">Expired</option>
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
              {isSubmitting ? 'Saving...' : editingLicense ? 'Save Changes' : 'Issue License'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
