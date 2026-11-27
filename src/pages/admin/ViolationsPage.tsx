import React, { useState } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Violation, Challan } from '../../types';
import { ShieldAlert, Plus, Camera, Eye, MapPin, Calendar } from 'lucide-react';

interface ViolationsPageProps {
  onNavigate: (page: string) => void;
  onInspectChallan?: (challan: Challan) => void;
}

export const ViolationsPage: React.FC<ViolationsPageProps> = ({ onNavigate, onInspectChallan }) => {
  const { violations, challans } = useRoadWise();

  const columns: Column<Violation>[] = [
    {
      key: 'violationId',
      header: 'Violation ID',
      sortable: true,
      render: v => <span className="font-mono font-bold text-slate-800 text-xs">{v.violationId}</span>
    },
    {
      key: 'vehicleRegistration',
      header: 'Vehicle & Owner',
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
      header: 'Infringement Category',
      sortable: true,
      render: v => (
        <div>
          <span className="font-bold text-rose-600 block">{v.violationType}</span>
          <span className="text-[10px] font-mono text-slate-500">{v.sectionCode}</span>
        </div>
      )
    },
    {
      key: 'locationName',
      header: 'Incident Location',
      sortable: true,
      render: v => (
        <span className="flex items-center gap-1 text-slate-700 text-xs">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          {v.locationName}
        </span>
      )
    },
    {
      key: 'penaltyAmount',
      header: 'Penalty',
      sortable: true,
      render: v => (
        <span className="font-mono font-bold text-slate-900 text-sm">
          ₹{v.penaltyAmount.toLocaleString('en-IN')}
        </span>
      )
    },
    {
      key: 'evidenceUrl',
      header: 'Optical Sensor Proof',
      render: v => v.evidenceUrl ? (
        <div className="flex items-center gap-2">
          <img
            src={v.evidenceUrl}
            alt="Violation proof"
            className="w-10 h-7 rounded-md object-cover border border-slate-200"
          />
          <span className="text-[10px] text-emerald-600 font-mono font-bold flex items-center gap-0.5">
            <Camera className="w-3 h-3" />
            Verified
          </span>
        </div>
      ) : (
        <span className="text-slate-400 text-xs italic">Officer Observation</span>
      )
    },
    {
      key: 'violationDateTime',
      header: 'Timestamp',
      sortable: true,
      render: v => (
        <span className="font-mono text-[11px] text-slate-600">
          {v.violationDateTime}
        </span>
      )
    },
    {
      key: 'violationStatus',
      header: 'Status',
      sortable: true,
      render: v => <StatusBadge status={v.violationStatus} size="sm" />
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#252642] tracking-tight">
            Traffic Infringements (VIOLATION Entity)
          </h2>
          <p className="text-xs text-slate-500">
            Relational table centralizing violation events, fine penalties, section mappings, and photographic evidence.
          </p>
        </div>

        <button
          onClick={() => onNavigate('register-violation')}
          className="px-4 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Violation</span>
        </button>
      </div>

      <DataTable
        data={violations}
        columns={columns}
        searchPlaceholder="Search plate, violation, owner, location..."
        searchKeys={['vehicleRegistration', 'violationType', 'ownerName', 'locationName', 'sectionCode']}
        filterOptions={{
          label: 'Status',
          key: 'violationStatus',
          values: [
            { label: 'Challan Generated', value: 'Challan Generated' },
            { label: 'Paid', value: 'Paid' },
            { label: 'Under Appeal', value: 'Under Appeal' },
            { label: 'Dismissed', value: 'Dismissed' }
          ]
        }}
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
