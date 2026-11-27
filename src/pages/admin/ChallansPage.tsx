import React from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Challan } from '../../types';
import { FileText, Eye, CreditCard, Scale, AlertCircle } from 'lucide-react';

interface ChallansPageProps {
  onInspectChallan: (challan: Challan) => void;
  onPayChallan: (challan: Challan) => void;
  onAppealChallan: (challan: Challan) => void;
}

export const ChallansPage: React.FC<ChallansPageProps> = ({
  onInspectChallan,
  onPayChallan,
  onAppealChallan
}) => {
  const { challans, updateChallanStatus } = useRoadWise();

  const columns: Column<Challan>[] = [
    {
      key: 'challanNumber',
      header: 'Notice Reference',
      sortable: true,
      render: c => (
        <div>
          <span className="font-mono font-bold text-sm text-[#252642] block">{c.challanNumber}</span>
          <span className="text-[10px] text-slate-400 font-mono">ID: {c.challanId}</span>
        </div>
      )
    },
    {
      key: 'vehicleRegistration',
      header: 'Vehicle & Owner',
      sortable: true,
      render: c => (
        <div>
          <span className="font-mono font-bold text-slate-800 text-xs block">{c.vehicleRegistration}</span>
          <span className="text-[11px] text-slate-500">{c.ownerName}</span>
        </div>
      )
    },
    {
      key: 'violationType',
      header: 'Infringement Charge',
      sortable: true,
      render: c => (
        <div>
          <span className="font-semibold text-rose-600 block">{c.violationType}</span>
          <span className="text-[10px] text-slate-400 font-mono">{c.sectionCode}</span>
        </div>
      )
    },
    {
      key: 'totalAmount',
      header: 'Payable Fine',
      sortable: true,
      render: c => (
        <div>
          <span className="font-mono font-bold text-slate-900 text-sm">
            ₹{c.totalAmount.toLocaleString('en-IN')}
          </span>
          {c.lateFee > 0 && (
            <span className="text-[10px] text-rose-600 font-mono block">+₹{c.lateFee} Late Surcharge</span>
          )}
        </div>
      )
    },
    {
      key: 'dates',
      header: 'Notice Timeline',
      render: c => (
        <div className="text-[11px] space-y-0.5">
          <p className="text-slate-500">Issued: {c.issueDate}</p>
          <p className={c.challanStatus === 'Overdue' ? 'text-rose-600 font-bold' : 'text-slate-700'}>
            Due: {c.dueDate}
          </p>
        </div>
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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#252642] tracking-tight">
            Digital Challans Registry (CHALLAN Entity)
          </h2>
          <p className="text-xs text-slate-500">
            Relational table tracking legal notices, penalty valuations, due dates, late fees, and settlement status.
          </p>
        </div>
      </div>

      <DataTable
        data={challans}
        columns={columns}
        searchPlaceholder="Search challan number, vehicle plate, owner name..."
        searchKeys={['challanNumber', 'vehicleRegistration', 'ownerName', 'violationType', 'sectionCode']}
        filterOptions={{
          label: 'Challan Status',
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
              title="Inspect Official Notice"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Inspect</span>
            </button>

            {(challan.challanStatus === 'Pending' || challan.challanStatus === 'Overdue') && (
              <button
                onClick={() => onPayChallan(challan)}
                className="px-2.5 py-1.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-lg shadow-xs transition-colors flex items-center gap-1"
                title="Settle Fine"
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
