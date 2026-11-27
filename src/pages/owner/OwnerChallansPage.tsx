import React from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { useAuth } from '../../context/AuthContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Challan } from '../../types';
import { FileText, Eye, CreditCard, Scale, AlertCircle } from 'lucide-react';

interface OwnerChallansPageProps {
  onInspectChallan: (challan: Challan) => void;
  onPayChallan: (challan: Challan) => void;
  onAppealChallan: (challan: Challan) => void;
}

export const OwnerChallansPage: React.FC<OwnerChallansPageProps> = ({
  onInspectChallan,
  onPayChallan,
  onAppealChallan
}) => {
  const { user } = useAuth();
  const { challans, vehicles, owners } = useRoadWise();

  const myOwner =
    owners.find(
      o => o.ownerId === user?.ownerId || o.email.toLowerCase() === user?.email?.toLowerCase()
    ) || owners[0];
  const myVehicles = myOwner
    ? vehicles.filter(v => v.ownerId === myOwner.ownerId || v.ownerName === myOwner.ownerName)
    : vehicles;

  const myChallans = challans.filter(c =>
    myVehicles.some(v => v.registrationNumber === c.vehicleRegistration) ||
    (myOwner && c.ownerName === myOwner.ownerName)
  );

  const columns: Column<Challan>[] = [
    {
      key: 'challanNumber',
      header: 'Notice Reference',
      sortable: true,
      render: c => (
        <div>
          <span className="font-mono font-bold text-sm text-[#252642] block">{c.challanNumber}</span>
          <span className="text-[10px] text-slate-400 font-mono">Issued: {c.issueDate}</span>
        </div>
      )
    },
    {
      key: 'vehicleRegistration',
      header: 'Vehicle Plate',
      sortable: true,
      render: c => <span className="font-mono font-bold text-xs text-slate-800">{c.vehicleRegistration}</span>
    },
    {
      key: 'violationType',
      header: 'Violation Type',
      sortable: true,
      render: c => (
        <div>
          <span className="font-semibold text-rose-600 block">{c.violationType}</span>
          <span className="text-[10px] text-slate-400 font-mono">{c.sectionCode}</span>
        </div>
      )
    },
    {
      key: 'locationName',
      header: 'Location',
      render: c => <span className="text-xs text-slate-600 truncate max-w-xs block">{c.locationName}</span>
    },
    {
      key: 'totalAmount',
      header: 'Payable Amount',
      sortable: true,
      render: c => (
        <div>
          <span className="font-mono font-bold text-slate-900 text-sm">
            ₹{c.totalAmount.toLocaleString('en-IN')}
          </span>
          {c.lateFee > 0 && <span className="text-[10px] text-rose-600 font-mono block">Late Fee Added</span>}
        </div>
      )
    },
    {
      key: 'dueDate',
      header: 'Payment Deadline',
      sortable: true,
      render: c => (
        <span className={`font-mono text-xs ${c.challanStatus === 'Overdue' ? 'text-rose-600 font-bold' : 'text-slate-700'}`}>
          {c.dueDate}
        </span>
      )
    },
    {
      key: 'challanStatus',
      header: 'Status',
      sortable: true,
      render: c => <StatusBadge status={c.challanStatus} size="sm" />
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#252642] tracking-tight">
          My Traffic Challans & Fines
        </h2>
        <p className="text-xs text-slate-500">
          Electronic penalty notices issued to your motor vehicles with instant UPI settlement and fair appeal due process.
        </p>
      </div>

      <DataTable
        data={myChallans}
        columns={columns}
        searchPlaceholder="Search notice number, vehicle plate, violation..."
        searchKeys={['challanNumber', 'vehicleRegistration', 'violationType', 'locationName']}
        filterOptions={{
          label: 'Status',
          key: 'challanStatus',
          values: [
            { label: 'Pending', value: 'Pending' },
            { label: 'Paid', value: 'Paid' },
            { label: 'Overdue', value: 'Overdue' },
            { label: 'Under Appeal', value: 'Under Appeal' },
            { label: 'Cancelled', value: 'Cancelled' }
          ]
        }}
        actions={challan => (
          <div className="flex items-center justify-end gap-1.5">
            <button
              onClick={() => onInspectChallan(challan)}
              className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Notice</span>
            </button>

            {(challan.challanStatus === 'Pending' || challan.challanStatus === 'Overdue') && (
              <button
                onClick={() => onPayChallan(challan)}
                className="px-3 py-1.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-lg shadow-xs transition-colors flex items-center gap-1"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Pay</span>
              </button>
            )}

            {challan.challanStatus === 'Pending' && (
              <button
                onClick={() => onAppealChallan(challan)}
                className="px-2 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                title="Dispute Notice"
              >
                <Scale className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      />
    </div>
  );
};
