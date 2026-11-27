import React, { useState } from 'react';

// 1. Monthly Line Area Trend Chart
interface TrendPoint {
  month: string;
  violations: number;
  collection: number; // in thousands (₹)
}

export const MonthlyTrendChart: React.FC<{ data?: TrendPoint[] }> = ({
  data = [
    { month: 'Jun', violations: 42, collection: 84 },
    { month: 'Jul', violations: 65, collection: 130 },
    { month: 'Aug', violations: 58, collection: 116 },
    { month: 'Sep', violations: 89, collection: 178 },
    { month: 'Oct', violations: 112, collection: 224 },
    { month: 'Nov', violations: 138, collection: 276 }
  ]
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxVal = Math.max(...data.map(d => d.violations)) * 1.25 || 150;
  const width = 600;
  const height = 220;
  const paddingX = 40;
  const paddingY = 30;

  const points = data.map((d, i) => {
    const x = paddingX + (i * (width - 2 * paddingX)) / (data.length - 1);
    const y = height - paddingY - (d.violations / maxVal) * (height - 2 * paddingY);
    return { x, y, ...d };
  });

  const pathD = points.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const prev = points[i - 1];
    const cpX = (prev.x + p.x) / 2;
    return `${acc} C ${cpX} ${prev.y}, ${cpX} ${p.y}, ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;

  return (
    <div className="w-full relative">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#252642]" />
            Monthly Violations Logged
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#A99AE8]" />
            Fine Collection (₹k)
          </span>
        </div>
        {hoveredIdx !== null && (
          <div className="text-xs bg-[#252642] text-white px-2.5 py-1 rounded-md shadow-xs animate-fade-in">
            {data[hoveredIdx].month}: {data[hoveredIdx].violations} Violations (₹{(data[hoveredIdx].collection * 1000).toLocaleString('en-IN')})
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 select-none overflow-visible">
          <defs>
            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#A99AE8" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#A99AE8" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
            const y = height - paddingY - ratio * (height - 2 * paddingY);
            return (
              <g key={idx}>
                <line x1={paddingX} y1={y} x2={width - paddingX} y2={y} stroke="#E2E8F0" strokeDasharray="4 4" strokeWidth="1" />
                <text x={paddingX - 10} y={y + 3} textAnchor="end" className="text-[10px] fill-slate-400 font-mono">
                  {Math.round(ratio * maxVal)}
                </text>
              </g>
            );
          })}

          {/* Area fill */}
          <path d={areaD} fill="url(#areaGradient)" />

          {/* Line stroke */}
          <path d={pathD} fill="none" stroke="#252642" strokeWidth="3" strokeLinecap="round" />

          {/* Data points */}
          {points.map((p, i) => (
            <g
              key={i}
              className="cursor-pointer group"
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <circle
                cx={p.x}
                cy={p.y}
                r={hoveredIdx === i ? 6 : 4.5}
                className={`transition-all duration-150 ${
                  hoveredIdx === i ? 'fill-[#A99AE8] stroke-[#252642] stroke-[3]' : 'fill-[#252642] stroke-white stroke-[2]'
                }`}
              />
              <text
                x={p.x}
                y={height - paddingY + 18}
                textAnchor="middle"
                className={`text-[11px] font-medium transition-colors ${
                  hoveredIdx === i ? 'fill-[#252642] font-bold' : 'fill-slate-500'
                }`}
              >
                {p.month}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};

// 2. Challan Settlement Bar Chart (Paid vs Pending vs Overdue)
export const ChallanStatusBarChart: React.FC = () => {
  const bars = [
    { label: 'Connaught Pl', paid: 42, pending: 18, overdue: 5 },
    { label: 'Sea Link', paid: 64, pending: 22, overdue: 7 },
    { label: 'Noida Exp', paid: 55, pending: 30, overdue: 12 },
    { label: 'Silk Board', paid: 38, pending: 28, overdue: 9 },
    { label: 'Cyber City', paid: 49, pending: 15, overdue: 4 }
  ];

  const maxBar = 90;

  return (
    <div className="w-full">
      <div className="flex items-center gap-4 text-xs font-medium text-slate-500 mb-4">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-emerald-500" /> Paid</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-amber-400" /> Pending</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-rose-500" /> Overdue</span>
      </div>

      <div className="space-y-3.5">
        {bars.map((b, idx) => {
          const total = b.paid + b.pending + b.overdue;
          return (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#252642]">{b.label}</span>
                <span className="text-slate-500 font-mono text-[11px]">{total} Challans</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                <div
                  style={{ width: `${(b.paid / total) * 100}%` }}
                  className="bg-emerald-500 h-full transition-all duration-500"
                  title={`Paid: ${b.paid}`}
                />
                <div
                  style={{ width: `${(b.pending / total) * 100}%` }}
                  className="bg-amber-400 h-full transition-all duration-500"
                  title={`Pending: ${b.pending}`}
                />
                <div
                  style={{ width: `${(b.overdue / total) * 100}%` }}
                  className="bg-rose-500 h-full transition-all duration-500"
                  title={`Overdue: ${b.overdue}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 3. Violation Category Donut Chart
export const ViolationCategoryDonut: React.FC = () => {
  const categories = [
    { name: 'Over Speeding', count: 42, color: '#252642', percent: 34 },
    { name: 'Red Light Jump', count: 28, color: '#A99AE8', percent: 23 },
    { name: 'No Helmet / Seatbelt', count: 24, color: '#38BDF8', percent: 20 },
    { name: 'Wrong Parking', count: 16, color: '#F59E0B', percent: 13 },
    { name: 'Others / Mobile', count: 12, color: '#F43F5E', percent: 10 }
  ];

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r="38" fill="none" stroke="#F1F5F9" strokeWidth="16" />
          {(() => {
            let cumulative = 0;
            const circumference = 2 * Math.PI * 38; // ~238.76
            return categories.map((cat, i) => {
              const strokeDasharray = `${(cat.percent / 100) * circumference} ${circumference}`;
              const strokeDashoffset = -((cumulative / 100) * circumference);
              cumulative += cat.percent;
              return (
                <circle
                  key={i}
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke={cat.color}
                  strokeWidth="16"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500 hover:stroke-width-18"
                />
              );
            });
          })()}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xl font-bold text-[#252642]">122</span>
          <span className="text-[10px] text-slate-500 font-medium">Violations</span>
        </div>
      </div>

      <div className="flex-1 space-y-2 w-full">
        {categories.map((cat, i) => (
          <div key={i} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
              <span className="text-slate-700 font-medium">{cat.name}</span>
            </div>
            <span className="font-semibold text-[#252642] font-mono">{cat.percent}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};
