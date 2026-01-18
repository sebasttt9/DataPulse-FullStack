import { useMemo } from 'react';
import { ArrowTopRightOnSquareIcon, InboxStackIcon, SparklesIcon } from '@heroicons/react/24/outline';
import AppShell from '../components/layout/AppShell';
import MetricCard from '../components/analytics/MetricCard';
import DatasetCard from '../components/analytics/DatasetCard';
import DashboardCard from '../components/analytics/DashboardCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import useDatasets from '../hooks/useDatasets';
import useDashboards from '../hooks/useDashboards';
import { formatDate, formatNumber } from '../lib/format';

export default function Home() {
  const {
    datasets,
    loading: loadingDatasets,
    error: datasetsError,
    refresh: refreshDatasets,
    previewDataset,
    selectedDataset,
  } = useDatasets();
  const { dashboards, loading: loadingDashboards, error: dashboardsError, refresh: refreshDashboards } = useDashboards();

  const metrics = useMemo(
    () => [
      {
        label: 'Datasets activos',
        value: formatNumber(datasets.length),
        trend: '+3 esta semana',
        icon: <InboxStackIcon className="h-5 w-5" />,
      },
      {
        label: 'Dashboards publicados',
        value: formatNumber(dashboards.length),
        trend: '+1 hoy',
        icon: <SparklesIcon className="h-5 w-5" />,
      },
      {
        label: 'Última carga',
        value: datasets[0]?.updatedAt ? formatDate(datasets[0].updatedAt) : '—',
        icon: <ArrowTopRightOnSquareIcon className="h-5 w-5" />,
      },
    ],
    [datasets, dashboards]
  );

  return (
    <AppShell>
      <section className="rounded-2xl border border-primary-500/10 bg-gradient-to-br from-primary-500/20 via-slate-900 to-slate-950 p-10 text-slate-100 shadow-lg shadow-primary-900/30">
        <p className="text-sm uppercase tracking-[0.3em] text-primary-200">DataPulse Platform</p>
        <h1 className="mt-3 text-4xl font-bold leading-tight md:text-5xl">
          Explora insights inteligentes desde tus datasets corporativos
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-200">
          Sube archivos CSV o XLSX, detecta patrones automáticamente y construye dashboards interactivos con un solo clic.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <button className="rounded-lg bg-primary-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-400">
            Subir dataset
          </button>
          <button className="rounded-lg border border-primary-500/40 px-5 py-3 text-sm font-semibold text-primary-200 transition hover:border-primary-400 hover:bg-primary-500/10">
            Ver documentación
          </button>
        </div>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </section>

      <section className="mt-16">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-slate-100">Datasets recientes</h2>
          <button
            type="button"
            className="text-sm text-primary-300 transition hover:text-primary-200"
            onClick={refreshDatasets}
          >
            Actualizar
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-400">Gestiona tus fuentes de datos y revisa los análisis automáticos.</p>

        {loadingDatasets && <LoadingSpinner />}
        {datasetsError && <ErrorMessage message={datasetsError} onRetry={refreshDatasets} />}

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {datasets.map((dataset) => (
            <DatasetCard key={dataset.id} dataset={{ ...dataset, updatedAt: formatDate(dataset.updatedAt) }} onPreview={previewDataset} />
          ))}
        </div>

        {selectedDataset && (
          <div className="mt-8 rounded-xl border border-primary-500/20 bg-slate-900/40 p-6">
            <h3 className="text-lg font-semibold text-primary-200">Vista previa</h3>
            {selectedDataset.analysis ? (
              <p className="mt-3 text-sm text-slate-300">{selectedDataset.analysis.summary}</p>
            ) : (
              <p className="mt-3 text-sm text-slate-400">No hay análisis disponible todavía.</p>
            )}
          </div>
        )}
      </section>

      <section className="mt-16">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-slate-100">Dashboards destacados</h2>
          <button
            type="button"
            className="text-sm text-primary-300 transition hover:text-primary-200"
            onClick={refreshDashboards}
          >
            Actualizar
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-400">Explora visualizaciones guardadas y métricas calculadas automáticamente.</p>

        {loadingDashboards && <LoadingSpinner />}
        {dashboardsError && <ErrorMessage message={dashboardsError} onRetry={refreshDashboards} />}

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {dashboards.map((dashboard) => (
            <DashboardCard key={dashboard.id} dashboard={{ ...dashboard, updatedAt: formatDate(dashboard.updatedAt) }} />
          ))}
        </div>
      </section>
    </AppShell>
  );
}
