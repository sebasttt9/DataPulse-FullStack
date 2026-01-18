interface Props {
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
}

export default function ErrorMessage({ message, retryLabel = 'Reintentar', onRetry }: Props) {
  return (
    <div className="rounded-lg border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm text-red-200">
      <div className="flex items-center justify-between gap-4">
        <p>{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-md border border-red-400/40 px-3 py-1 text-xs font-medium text-red-100 transition hover:border-red-300 hover:bg-red-500/10"
          >
            {retryLabel}
          </button>
        )}
      </div>
    </div>
  );
}
