import { ReactNode } from 'react';

interface Props {
  label: string;
  value: string;
  trend?: string;
  icon?: ReactNode;
}

export default function MetricCard({ label, value, trend, icon }: Props) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 shadow-sm shadow-slate-950">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-400">{label}</span>
        {icon && <span className="text-primary-300">{icon}</span>}
      </div>
      <p className="mt-3 text-3xl font-semibold text-slate-100">{value}</p>
      {trend && <p className="mt-1 text-xs text-emerald-400">{trend}</p>}
    </div>
  );
}
