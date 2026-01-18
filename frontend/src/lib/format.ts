export function formatDate(value: string | Date) {
    const date = typeof value === 'string' ? new Date(value) : value;
    return date.toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

export function formatNumber(value: number, maximumFractionDigits = 0) {
    return new Intl.NumberFormat('es-MX', { maximumFractionDigits }).format(value);
}
