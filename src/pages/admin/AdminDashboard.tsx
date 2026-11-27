import React from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { StatCard } from '../../components/common/StatCard';
import { MonthlyTrendChart, ChallanStatusBarChart, ViolationCategoryDonut } from '../../components/common/Charts';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  Car,
  Users,
  ShieldAlert,
  FileText,
  CheckCircle2,
  Clock,
  IndianRupee,
  Scale,
  ArrowRight,
  PlusCircle,
  MapPin,
  ExternalLink
} from 'lucide-react';
import { Challan } from '../../types';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
  onInspectChallan: (challan: Challan) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate, onInspectChallan }) => {
  const { vehicles, owners, violations, challans, payments, appeals, locations } = useRoadWise();

  const paidChallans = challans.filter(c => c.challanStatus === 'Paid');
  const unpaidChallans = challans.filter(c => c.challanStatus === 'Pending' || c.challanStatus === 'Overdue');
  const totalFineCollection = payments.reduce((acc, p) => acc + p.amount, 0);
  const pendingAppeals = appeals.filter(a => a.appealStatus === 'Submitted' || a.appealStatus === 'Under Review');

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner & Quick Actions */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#A99AE8] font-mono">
            COMMAND & ENFORCEMENT INTELLIGENCE
          </span>
          <h2 className="text-2xl font-extrabold text-[#252642] tracking-tight mt-0.5">
            Citywide Traffic Operations Dashboard
          </h2>
          <p className="text-xs text-slate-500">
            Real-time monitoring across 6 metropolitan enforcement corridors and camera nodes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onNavigate('register-violation')}
            className="px-4 py-2 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Record Violation</span>
          </button>
          <button
            onClick={() => onNavigate('vehicles')}
            className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Car className="w-3.5 h-3.5 text-slate-500" />
            <span>Add Vehicle</span>
          </button>
          <button
            onClick={() => onNavigate('dbms-hub')}
            className="px-3.5 py-2 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>DBMS Architecture</span>
          </button>
        </div>
      </div>

      {/* 8 Primary DBMS KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="Registered Vehicles"
          value={vehicles.length}
          subtitle="Motor vehicle registry"
          icon={Car}
          accentColor="navy"
          trend={{ value: '+12%', isPositive: true }}
          onClick={() => onNavigate('vehicles')}
        />
        <StatCard
          title="Vehicle Owners"
          value={owners.length}
          subtitle="Aadhar/KYC verified"
          icon={Users}
          accentColor="lavender"
          onClick={() => onNavigate('owners')}
        />
        <StatCard
          title="Violations Logged"
          value={violations.length}
          subtitle="ANPR & officer reports"
          icon={ShieldAlert}
          accentColor="rose"
          trend={{ value: '+8%', isPositive: false }}
          onClick={() => onNavigate('violations')}
        />
        <StatCard
          title="Total Challans"
          value={challans.length}
          subtitle="Generated notices"
          icon={FileText}
          accentColor="amber"
          onClick={() => onNavigate('challans')}
        />
        <StatCard
          title="Paid Challans"
          value={paidChallans.length}
          subtitle={`${Math.round((paidChallans.length / (challans.length || 1)) * 100)}% recovery rate`}
          icon={CheckCircle2}
          accentColor="emerald"
          onClick={() => onNavigate('challans')}
        />
        <StatCard
          title="Unpaid Challans"
          value={unpaidChallans.length}
          subtitle="Pending settlement"
          icon={Clock}
          accentColor="amber"
          onClick={() => onNavigate('challans')}
        />
        <StatCard
          title="Fine Recoveries"
          value={`₹${totalFineCollection.toLocaleString('en-IN')}`}
          subtitle="Total revenue collected"
          icon={IndianRupee}
          accentColor="emerald"
          trend={{ value: '+24%', isPositive: true }}
          onClick={() => onNavigate('payments')}
        />
        <StatCard
          title="Pending Appeals"
          value={pendingAppeals.length}
          subtitle="Awaiting review"
          icon={Scale}
          accentColor="lavender"
          onClick={() => onNavigate('appeals')}
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart (Span 2) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#252642]">Monthly Violation & Collection Curve</h3>
              <p className="text-xs text-slate-500">6-month trend analysis across municipal camera zones</p>
            </div>
            <button
              onClick={() => onNavigate('analytics')}
              className="text-xs font-bold text-[#A99AE8] hover:text-[#252642] flex items-center gap-1"
            >
              <span>Full Analytics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <MonthlyTrendChart />
        </div>

        {/* Category Donut */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#252642]">Infringement Split</h3>
            <p className="text-xs text-slate-500">Breakdown by statutory violation category</p>
          </div>
          <ViolationCategoryDonut />
          <div className="pt-2 border-t border-slate-100 text-center">
            <button
              onClick={() => onNavigate('rules')}
              className="text-xs font-semibold text-[#252642] hover:text-[#A99AE8]"
            >
              View Statutory Penalties Guide →
            </button>
          </div>
        </div>
      </div>

      {/* Bar Chart & Top Hotspots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#252642]">Corridor Challan Settlement Ratios</h3>
            <p className="text-xs text-slate-500">Comparison of Paid, Pending, and Overdue fines by sector</p>
          </div>
          <ChallanStatusBarChart />
        </div>

        {/* Top Hotspots List */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#252642]">Top Violation Hotspots</h3>
              <p className="text-xs text-slate-500">Ranked by camera sensor violation frequency</p>
            </div>
            <span className="text-[10px] font-mono font-bold bg-rose-50 text-rose-700 px-2 py-0.5 rounded-full border border-rose-200">
              HIGH RISK
            </span>
          </div>

          <div className="space-y-2.5">
            {locations.slice(0, 4).map((loc, idx) => (
              <div
                key={loc.locationId}
                className="p-3 rounded-2xl bg-[#F8F7FC] border border-slate-200/60 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#252642] text-white flex items-center justify-center font-bold text-xs">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-bold text-[#252642]">{loc.locationName}</p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {loc.city} • Limit: {loc.speedLimitKmph} km/h
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-bold text-rose-600 block">Hotspot Zone</span>
                  <span className="text-[10px] text-slate-400 font-mono">ANPR Active</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Violations Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#252642]">Recent Challans Issued</h3>
            <p className="text-xs text-slate-500">Latest electronic penalty notices generated by the system</p>
          </div>
          <button
            onClick={() => onNavigate('challans')}
            className="text-xs font-bold text-[#A99AE8] hover:text-[#252642] flex items-center gap-1"
          >
            <span>View All Challans ({challans.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F7FC] text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-4 py-3">Challan Ref</th>
                <th className="px-4 py-3">Vehicle Plate</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Infringement</th>
                <th className="px-4 py-3">Penalty</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {challans.slice(0, 5).map(c => (
                <tr key={c.challanId} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-slate-800">{c.challanNumber}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-[#252642]">{c.vehicleRegistration}</td>
                  <td className="px-4 py-3 text-slate-700">{c.ownerName}</td>
                  <td className="px-4 py-3 text-slate-600">{c.violationType}</td>
                  <td className="px-4 py-3 font-mono font-bold text-slate-800">₹{c.totalAmount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.challanStatus} size="sm" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => onInspectChallan(c)}
                      className="px-2.5 py-1 text-xs font-semibold text-[#252642] hover:bg-slate-200/60 rounded-lg transition-colors"
                    >
                      Inspect Notice
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
