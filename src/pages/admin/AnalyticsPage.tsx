import React, { useState } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { MonthlyTrendChart, ChallanStatusBarChart, ViolationCategoryDonut } from '../../components/common/Charts';
import { BarChart3, TrendingUp, AlertTriangle, ShieldCheck, Filter, Download } from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const { violations, challans, payments, appeals, locations } = useRoadWise();

  const [timeframe, setTimeframe] = useState<'6m' | '1y' | 'all'>('6m');
  const [selectedZone, setSelectedZone] = useState('ALL');

  const paidCount = challans.filter(c => c.challanStatus === 'Paid').length;
  const pendingCount = challans.filter(c => c.challanStatus === 'Pending' || c.challanStatus === 'Overdue').length;
  const totalFines = challans.reduce((acc, c) => acc + c.fineAmount, 0);
  const collectedFines = payments.reduce((acc, p) => acc + p.amount, 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#A99AE8] font-mono">
            MUNICIPAL STATISTICAL INTELLIGENCE
          </span>
          <h2 className="text-2xl font-extrabold text-[#252642] tracking-tight mt-0.5">
            Traffic Compliance & Fine Analytics
          </h2>
          <p className="text-xs text-slate-500">
            Interactive statistical summaries, repeat offender matrices, and geographical corridor analysis.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={timeframe}
            onChange={e => setTimeframe(e.target.value as any)}
            className="text-xs font-semibold bg-[#F8F7FC] border border-slate-200 rounded-xl px-3 py-2 text-slate-700"
          >
            <option value="6m">Last 6 Months</option>
            <option value="1y">Last 12 Months</option>
            <option value="all">Lifetime History</option>
          </select>

          <button
            onClick={() => {
              const rows = [
                ['ChallanNumber', 'VehiclePlate', 'ViolationType', 'TotalAmount', 'Status', 'IssueDate'],
                ...challans.map(c => [
                  c.challanNumber,
                  c.vehicleRegistration,
                  c.violationType,
                  String(c.totalAmount),
                  c.challanStatus,
                  c.issueDate
                ])
              ];
              const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `roadwise_analytics_${Date.now()}.csv`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs text-slate-400 font-semibold uppercase">Total Penalty Imposed</span>
          <div className="text-2xl font-bold font-mono text-[#252642] mt-1">
            ₹{totalFines.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Across {challans.length} issued notices</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs text-slate-400 font-semibold uppercase">Realized Revenue</span>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-1">
            ₹{collectedFines.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-emerald-600 mt-1 font-semibold">
            {Math.round((collectedFines / (totalFines || 1)) * 100)}% Collection Efficiency
          </p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs text-slate-400 font-semibold uppercase">Settlement Ratio</span>
          <div className="text-2xl font-bold font-mono text-[#252642] mt-1">
            {paidCount} : {pendingCount}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Paid vs Pending Challans</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs text-slate-400 font-semibold uppercase">Dispute Rate</span>
          <div className="text-2xl font-bold font-mono text-[#A99AE8] mt-1">
            {Math.round((appeals.length / (challans.length || 1)) * 100)}%
          </div>
          <p className="text-[11px] text-slate-500 mt-1">{appeals.length} appeals submitted</p>
        </div>
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-[#252642]">Monthly Infringement Influx vs Settlements</h3>
          <MonthlyTrendChart />
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-[#252642]">Violation Category Split</h3>
          <ViolationCategoryDonut />
        </div>
      </div>

      {/* Corridor Breakdown & Repeat Offender Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-[#252642]">Settlement Status by Camera Zone</h3>
          <ChallanStatusBarChart />
        </div>

        {/* Repeat Offender Analysis */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#252642]">Repeat Offender Analytical Projection</h3>
              <p className="text-xs text-slate-500">Vehicles with multiple infractions in the past 6 months</p>
            </div>
            <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-200">
              DBMS CORRELATED QUERY
            </span>
          </div>

          <div className="space-y-3">
            {[
              { plate: 'DL-01-AB-1234', owner: 'Rajesh Kumar Sharma', count: 2, total: '₹2,500', offenses: 'Over Speeding, Wrong Parking' },
              { plate: 'UP-16-JK-7890', owner: 'Komal Verma', count: 2, total: '₹3,000', offenses: 'Over Speeding, No Helmet' },
              { plate: 'TS-08-VW-5432', owner: 'Vikramaditya Rao', count: 1, total: '₹1,500', offenses: 'Using Mobile' }
            ].map((ro, i) => (
              <div key={i} className="p-3.5 rounded-2xl bg-[#F8F7FC] border border-slate-200/80 flex items-center justify-between text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#252642] text-sm">{ro.plate}</span>
                    <span className="text-[10px] bg-rose-100 text-rose-700 font-bold px-1.5 py-0.2 rounded font-mono">
                      {ro.count} Violations
                    </span>
                  </div>
                  <p className="text-slate-600 mt-0.5">{ro.owner}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{ro.offenses}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">Total Fine</span>
                  <span className="font-mono font-bold text-slate-800 text-sm">{ro.total}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
