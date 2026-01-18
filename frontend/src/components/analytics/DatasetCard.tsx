import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { DatasetSummary } from '../../types/dataset';

interface Props {
  dataset: DatasetSummary;
  onPreview?: (id: string) => void;
}

export default function DatasetCard({ dataset, onPreview }: Props) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-5 transition hover:border-primary-500/60">
      <header>
        <h3 className="text-lg font-semibold text-slate-100">{dataset.name}</h3>
        {dataset.description && <p className="mt-1 text-sm text-slate-400">{dataset.description}</p>}
      </header>
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
        <span>{dataset.rows} filas</span>
        <span>{dataset.columns} columnas</span>
        <span>Actualizado {dataset.updatedAt}</span>
      </div>
      <button
        type="button"
        onClick={() => onPreview?.(dataset.id)}
        className="mt-auto inline-flex items-center gap-2 self-start rounded-lg border border-primary-500/30 px-3 py-2 text-sm text-primary-200 transition hover:border-primary-400 hover:bg-primary-500/10"
      >
        Ver resumen
        <ArrowRightIcon className="h-4 w-4" />
      </button>
    </article>
  );
}
