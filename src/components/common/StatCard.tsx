import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  accentColor?: 'navy' | 'lavender' | 'emerald' | 'amber' | 'rose';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  accentColor = 'navy',
  onClick
}) => {
  const colorMap = {
    navy: {
      bg: 'bg-[#252642]/5 text-[#252642]',
      border: 'hover:border-[#252642]/30',
      iconBg: 'bg-[#252642] text-white',
      badge: 'text-[#252642] bg-[#E8E4FA]'
    },
    lavender: {
      bg: 'bg-[#A99AE8]/10 text-[#252642]',
      border: 'hover:border-[#A99AE8]/50',
      iconBg: 'bg-[#A99AE8] text-white',
      badge: 'text-[#252642] bg-[#E8E4FA]'
    },
    emerald: {
      bg: 'bg-emerald-50/50 text-emerald-900',
      border: 'hover:border-emerald-300',
      iconBg: 'bg-emerald-600 text-white',
      badge: 'text-emerald-700 bg-emerald-100'
    },
    amber: {
      bg: 'bg-amber-50/50 text-amber-900',
      border: 'hover:border-amber-300',
      iconBg: 'bg-amber-500 text-white',
      badge: 'text-amber-700 bg-amber-100'
    },
    rose: {
      bg: 'bg-rose-50/50 text-rose-900',
      border: 'hover:border-rose-300',
      iconBg: 'bg-rose-500 text-white',
      badge: 'text-rose-700 bg-rose-100'
    }
  };

  const scheme = colorMap[accentColor];

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:shadow-md' : ''
      } ${scheme.border}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</span>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-xs ${scheme.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <h3 className="text-2xl font-bold text-[#252642] tracking-tight">{value}</h3>
        {trend && (
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
              trend.isPositive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
            }`}
          >
            {trend.value}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
          {subtitle}
        </p>
      )}
    </div>
  );
};
