import { useMemo, useState } from 'react';
import { DocumentArrowUpIcon, FunnelIcon } from '@heroicons/react/24/outline';
import AppShell from '../components/layout/AppShell';
import DatasetCard from '../components/analytics/DatasetCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import useDatasets from '../hooks/useDatasets';
import { formatDate } from '../lib/format';

const FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'auto-analysis', label: 'Con análisis' },
  { id: 'without-analysis', label: 'Sin análisis' },
];

export default function Datasets() {
  const { datasets, loading, error, refresh, previewDataset } = useDatasets();
  const [filter, setFilter] = useState(FILTERS[0].id);

  const filteredDatasets = useMemo(() => {
    if (filter === 'auto-analysis') {
      return datasets.filter((dataset) => Boolean(dataset.analysis));
    }
    if (filter === 'without-analysis') {
      return datasets.filter((dataset) => !dataset.analysis);
    }
    return datasets;
  }, [datasets, filter]);

  return (
    <AppShell>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-primary-300">Datasets</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">Gestiona tus fuentes de datos</h1>
          <p className="mt-2 text-sm text-slate-400">
            Sube nuevos archivos y consulta los análisis generados automáticamente por DataPulse.
          </p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-400">
          <DocumentArrowUpIcon className="h-5 w-5" />
          Subir dataset
        </button>
      </header>

      <section className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {FILTERS.map(({ id, label }) => (
            <button
              key={id}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ${
                filter === id ? 'bg-primary-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={refresh}
          className="inline-flex items-center gap-2 rounded-md border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-primary-500 hover:text-primary-200"
        >
          <FunnelIcon className="h-4 w-4" />
          Actualizar lista
        </button>
      </section>

      {loading && <LoadingSpinner />}
      {error && <ErrorMessage message={error} onRetry={refresh} />}

      <section className="mt-8 grid gap-5 md:grid-cols-2">
        {filteredDatasets.map((dataset) => (
          <DatasetCard key={dataset.id} dataset={{ ...dataset, updatedAt: formatDate(dataset.updatedAt) }} onPreview={previewDataset} />
        ))}
        {!loading && filteredDatasets.length === 0 && (
          <div className="col-span-full rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
            No se encontraron datasets con el filtro seleccionado.
          </div>
        )}
      </section>
    </AppShell>
  );
}
