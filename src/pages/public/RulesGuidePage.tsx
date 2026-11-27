import React, { useState } from 'react';
import { useRoadWise } from '../../context/RoadWiseContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { BookOpen, Search, ShieldCheck, AlertTriangle } from 'lucide-react';

export const RulesGuidePage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { violationTypes } = useRoadWise();
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');

  const filtered = violationTypes.filter(vt => {
    if (severityFilter !== 'ALL' && vt.severity !== severityFilter) return false;
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      vt.categoryName.toLowerCase().includes(term) ||
      vt.sectionCode.toLowerCase().includes(term) ||
      vt.description.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-[#252642] text-white rounded-3xl p-6 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8E4FA]/20 text-[#A99AE8] text-xs font-bold font-mono">
            <BookOpen className="w-3.5 h-3.5" />
            MOTOR VEHICLES ACT SCHEDULE
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Traffic Violations & Statutory Penalty Schedule
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Standard statutory fines, legal section references, and severity categories configured under the RoadWise Enforcement Engine.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by section (e.g. Sec 183) or violation..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-[#F8F7FC] border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#A99AE8]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-500 font-semibold">Severity:</span>
          <select
            value={severityFilter}
            onChange={e => setSeverityFilter(e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:ring-2 focus:ring-[#A99AE8]"
          >
            <option value="ALL">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Grid of Rules */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(vt => (
          <div
            key={vt.violationTypeId}
            className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-[#A99AE8] transition-all space-y-3 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                  {vt.violationTypeId}
                </span>
                <StatusBadge status={vt.severity} size="sm" />
              </div>

              <h4 className="font-bold text-[#252642] text-base">{vt.categoryName}</h4>
              <p className="text-xs font-mono font-semibold text-rose-600 mt-0.5">{vt.sectionCode}</p>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{vt.description}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Statutory Fine</span>
                <span className="text-lg font-bold font-mono text-[#252642]">
                  ₹{vt.defaultPenalty.toLocaleString('en-IN')}
                </span>
              </div>
              <button
                onClick={() => onNavigate('register-violation')}
                className="text-xs font-bold text-[#252642] hover:text-[#A99AE8] transition-colors"
              >
                Test in Demo →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
