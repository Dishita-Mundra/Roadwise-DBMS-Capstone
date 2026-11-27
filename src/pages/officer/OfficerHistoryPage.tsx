import React from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { useAuth } from '../../context/AuthContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Violation, Challan } from '../../types';
import { History, Eye, MapPin, Calendar, FileText, Download } from 'lucide-react';

interface OfficerHistoryPageProps {
  onInspectChallan?: (challan: Challan) => void;
}

export const OfficerHistoryPage: React.FC<OfficerHistoryPageProps> = ({ onInspectChallan }) => {
  const { user } = useAuth();
  const { violations, challans, officers } = useRoadWise();

  const currentOfficer =
    officers.find(
      (o) =>
        (user?.officerId && o.officerId === user.officerId) ||
        o.email.toLowerCase() === user?.email?.toLowerCase()
    ) || officers[0];
  const officerBadge = currentOfficer?.badgeNumber || user?.badgeNumber || 'TRF-PATROL';
  const myViolations = currentOfficer
    ? violations.filter(v => v.officerBadge === currentOfficer.badgeNumber || v.officerId === currentOfficer.officerId)
    : [];

  const handleExportReport = () => {
    const escapeCsv = (val: string | number | undefined) => {
      const str = String(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };
    const headers = [
      'Violation ID',
      'Challan Number',
      'Vehicle Plate',
      'Owner Name',
      'Violation Type',
      'Section',
      'Location',
      'Fine (INR)',
      'Timestamp',
      'Status',
      'Officer Badge',
    ];
    const rows = myViolations.map((v) => {
      const ch = challans.find((c) => c.violationId === v.violationId);
      return [
        escapeCsv(v.violationId),
        escapeCsv(ch?.challanNumber || ''),
        escapeCsv(v.vehicleRegistration),
        escapeCsv(v.ownerName),
        escapeCsv(v.violationType),
        escapeCsv(v.sectionCode),
        escapeCsv(v.locationName),
        escapeCsv(v.penaltyAmount),
        escapeCsv(v.violationDateTime),
        escapeCsv(ch?.challanStatus || v.violationStatus),
        escapeCsv(officerBadge),
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `roadwise-officer-report-${officerBadge}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const columns: Column<Violation>[] = [
    {
      key: 'violationId',
      header: 'Challan & Notice ID',
      sortable: true,
      render: v => {
        const matched = challans.find(c => c.violationId === v.violationId);
        return (
          <div>
            <span className="font-mono font-bold text-slate-900 text-xs block">
              {matched?.challanNumber || v.violationId}
            </span>
            <span className="font-mono text-[10px] text-slate-500 block">
              {matched ? `${matched.challanId} · ${v.violationId}` : v.violationId}
            </span>
          </div>
        );
      }
    },
    {
      key: 'vehicleRegistration',
      header: 'Target Vehicle',
      sortable: true,
      render: v => (
        <div>
          <span className="font-mono font-bold text-sm text-[#252642] block">{v.vehicleRegistration}</span>
          <span className="text-[11px] text-slate-500">{v.ownerName}</span>
        </div>
      )
    },
    {
      key: 'violationType',
      header: 'Charge Description',
      sortable: true,
      render: v => (
        <div>
          <span className="font-semibold text-rose-600 block">{v.violationType}</span>
          <span className="text-[10px] text-slate-400 font-mono">{v.sectionCode}</span>
        </div>
      )
    },
    {
      key: 'locationName',
      header: 'Location',
      sortable: true,
      render: v => (
        <span className="flex items-center gap-1 text-xs text-slate-700">
          <MapPin className="w-3.5 h-3.5 text-slate-400" />
          {v.locationName}
        </span>
      )
    },
    {
      key: 'penaltyAmount',
      header: 'Fine Imposed',
      sortable: true,
      render: v => (
        <span className="font-mono font-bold text-slate-900 text-sm">
          ₹{v.penaltyAmount.toLocaleString('en-IN')}
        </span>
      )
    },
    {
      key: 'violationDateTime',
      header: 'Timestamp',
      sortable: true,
      render: v => <span className="font-mono text-[11px] text-slate-600">{v.violationDateTime}</span>
    },
    {
      key: 'violationStatus',
      header: 'Outcome',
      sortable: true,
      render: v => <StatusBadge status={v.violationStatus} size="sm" />
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-[#252642] tracking-tight">
              Your Enforcement History (Officer Log)
            </h2>
            {user?.isDemo && (
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 uppercase">
                DEMO OFFICER
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Complete log of all violation notices and e-challans issued under Badge {officerBadge}.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportReport}
          className="px-4 py-2 text-xs font-bold text-[#0F294A] bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-xs transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-blue-700" />
          <span>Export Officer Report (CSV)</span>
        </button>
      </div>

      <DataTable
        data={myViolations}
        columns={columns}
        searchPlaceholder="Search your issued notices by plate, violation, location..."
        searchKeys={['vehicleRegistration', 'violationType', 'ownerName', 'locationName']}
        actions={v => {
          const matchedChallan = challans.find(c => c.violationId === v.violationId);
          return matchedChallan && onInspectChallan ? (
            <button
              onClick={() => onInspectChallan(matchedChallan)}
              className="px-2.5 py-1 text-xs font-semibold text-[#252642] hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Challan</span>
            </button>
          ) : null;
        }}
      />
    </div>
  );
};
