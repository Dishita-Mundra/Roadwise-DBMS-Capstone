import React from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Payment } from '../../types';
import { CreditCard, QrCode, Building2, Wallet, CheckCircle2, IndianRupee } from 'lucide-react';

export const PaymentsPage: React.FC = () => {
  const { payments } = useRoadWise();

  const totalCollected = payments.reduce((acc, p) => acc + p.amount, 0);
  const upiCount = payments.filter(p => p.paymentMethod === 'UPI').length;
  const cardCount = payments.filter(p => p.paymentMethod === 'Debit/Credit Card').length;

  const columns: Column<Payment>[] = [
    {
      key: 'transactionReference',
      header: 'Transaction Reference',
      sortable: true,
      render: p => (
        <div>
          <span className="font-mono font-bold text-xs text-slate-800 block">{p.transactionReference}</span>
          <span className="text-[10px] text-slate-400 font-mono">Receipt: {p.receiptNumber}</span>
        </div>
      )
    },
    {
      key: 'challanNumber',
      header: 'Settled Challan & Plate',
      sortable: true,
      render: p => (
        <div>
          <span className="font-mono font-bold text-xs text-[#252642] block">{p.challanNumber}</span>
          <span className="font-mono text-[11px] text-slate-500">{p.vehicleRegistration}</span>
        </div>
      )
    },
    {
      key: 'payerName',
      header: 'Payer Identity',
      sortable: true,
      render: p => <span className="font-medium text-slate-800 text-xs">{p.payerName}</span>
    },
    {
      key: 'paymentMethod',
      header: 'Payment Channel',
      sortable: true,
      render: p => (
        <span className="inline-flex items-center gap-1.5 font-medium text-xs text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
          {p.paymentMethod === 'UPI' ? <QrCode className="w-3.5 h-3.5 text-indigo-600" /> : <CreditCard className="w-3.5 h-3.5 text-emerald-600" />}
          {p.paymentMethod}
        </span>
      )
    },
    {
      key: 'amount',
      header: 'Amount Paid',
      sortable: true,
      render: p => (
        <span className="font-mono font-bold text-emerald-700 text-sm">
          ₹{p.amount.toLocaleString('en-IN')}
        </span>
      )
    },
    {
      key: 'paymentDate',
      header: 'Settlement Timestamp',
      sortable: true,
      render: p => <span className="font-mono text-[11px] text-slate-600">{p.paymentDate}</span>
    },
    {
      key: 'paymentStatus',
      header: 'ACID Status',
      sortable: true,
      render: p => <StatusBadge status={p.paymentStatus} size="sm" />
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#252642] tracking-tight">
            Penalty Settlements & Revenue Audit (PAYMENT Entity)
          </h2>
          <p className="text-xs text-slate-500">
            Relational audit table capturing transaction identifiers, payment gateway references, and electronic receipts.
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Fine Collections</span>
            <div className="text-2xl font-black font-mono text-emerald-600 mt-1">
              ₹{totalCollected.toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">{payments.length} transactions audited</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">UPI Collections</span>
            <div className="text-2xl font-bold font-mono text-[#252642] mt-1">
              {upiCount} Transactions
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Instant settlement</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <QrCode className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Card & NetBank</span>
            <div className="text-2xl font-bold font-mono text-[#252642] mt-1">
              {cardCount} Transactions
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Debit/Credit channels</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>
      </div>

      <DataTable
        data={payments}
        columns={columns}
        searchPlaceholder="Search transaction ref, challan, vehicle plate, payer..."
        searchKeys={['transactionReference', 'challanNumber', 'vehicleRegistration', 'payerName', 'receiptNumber']}
        filterOptions={{
          label: 'Payment Method',
          key: 'paymentMethod',
          values: [
            { label: 'UPI', value: 'UPI' },
            { label: 'Debit/Credit Card', value: 'Debit/Credit Card' },
            { label: 'Net Banking', value: 'Net Banking' },
            { label: 'RoadWise Digital Wallet', value: 'RoadWise Digital Wallet' }
          ]
        }}
      />
    </div>
  );
};
