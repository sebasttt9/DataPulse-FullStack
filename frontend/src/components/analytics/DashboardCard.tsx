import { Link } from 'react-router-dom';
import { DashboardSummary } from '../../types/dashboard';

interface Props {
  dashboard: DashboardSummary;
}

export default function DashboardCard({ dashboard }: Props) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/40 p-5 transition hover:border-primary-500/50">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-100">{dashboard.title}</h3>
          {dashboard.description && <p className="mt-1 text-sm text-slate-400">{dashboard.description}</p>}
        </div>
        <span className="rounded-full bg-primary-500/10 px-3 py-1 text-xs text-primary-300">
          {dashboard.widgets} widgets
        </span>
      </header>
      <div className="mt-auto flex items-center justify-between text-xs text-slate-400">
        <span>Dataset: {dashboard.datasetName}</span>
        <Link
          to={`/dashboards/${dashboard.id}`}
          className="text-primary-300 transition hover:text-primary-200"
        >
          Abrir
        </Link>
      </div>
    </article>
  );
}
