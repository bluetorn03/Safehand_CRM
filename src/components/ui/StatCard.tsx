import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  subValue?: string;
  icon?: LucideIcon;
  trendText?: string;
  trendType?: 'positive' | 'negative' | 'neutral';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subValue,
  icon: Icon,
  trendText,
  trendType = 'neutral',
  onClick
}) => {
  return (
    <div
      onClick={onClick}
      className={`p-5 bg-white border border-slate-200/90 rounded-xl transition-all ${
        onClick ? 'cursor-pointer hover:border-slate-300 hover:shadow-sm' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-3 mb-2">
        <span className="text-xs font-medium text-slate-500 tracking-tight">{label}</span>
        {Icon && (
          <div className="p-1.5 rounded-lg bg-slate-50 text-slate-600">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
          {value}
        </span>
      </div>

      {(subValue || trendText) && (
        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
          {trendText && (
            <span
              className={
                trendType === 'positive'
                  ? 'text-emerald-700 font-medium'
                  : trendType === 'negative'
                  ? 'text-rose-700 font-medium'
                  : 'text-slate-600'
              }
            >
              {trendText}
            </span>
          )}
          {trendText && subValue && <span aria-hidden="true">·</span>}
          {subValue && <span>{subValue}</span>}
        </div>
      )}
    </div>
  );
};
