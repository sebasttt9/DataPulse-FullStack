import {
    ColumnAnalysis,
    ColumnDataType,
    ColumnStatistics,
    DatasetAnalysis,
    VisualizationSuggestion,
} from '../interfaces/dataset-analysis.interface';

export function analyzeDataset(rows: Record<string, unknown>[]): DatasetAnalysis {
    if (!rows.length) {
        return {
            rows: 0,
            columns: 0,
            summary: 'Dataset sin filas procesables.',
            columnAnalysis: [],
        };
    }

    const columnNames = Object.keys(rows[0] ?? {});
    const columnAnalysis = columnNames.map((column) => analyseColumn(column, rows));

    return {
        rows: rows.length,
        columns: columnNames.length,
        summary: `Se analizaron ${rows.length} filas y ${columnNames.length} columnas.`,
        columnAnalysis,
    };
}

function analyseColumn(column: string, rows: Record<string, unknown>[]): ColumnAnalysis {
    const values = rows.map((row) => row[column]);
    const detectedType = detectType(values);
    const statistics = computeStatistics(values, detectedType);
    const suggestions = buildSuggestions(column, detectedType, statistics);

    return {
        name: column,
        detectedType,
        sampleValues: values.slice(0, 5),
        statistics,
        suggestions,
    };
}

function detectType(values: unknown[]): ColumnDataType {
    let numberCount = 0;
    let stringCount = 0;
    let dateCount = 0;
    let booleanCount = 0;

    values.forEach((value) => {
        if (value === null || value === undefined || value === '') {
            return;
        }
        if (typeof value === 'number' && !Number.isNaN(value)) {
            numberCount += 1;
            return;
        }
        if (value instanceof Date || (!Number.isNaN(Date.parse(String(value))) && String(value).length >= 4)) {
            dateCount += 1;
            return;
        }
        if (typeof value === 'boolean') {
            booleanCount += 1;
            return;
        }
        if (typeof value === 'string') {
            const trimmed = value.trim();
            if (trimmed === 'true' || trimmed === 'false') {
                booleanCount += 1;
                return;
            }
            if (!Number.isNaN(Number(trimmed))) {
                numberCount += 1;
                return;
            }
            stringCount += 1;
            return;
        }
        stringCount += 1;
    });

    const counts: Record<ColumnDataType, number> = {
        number: numberCount,
        string: stringCount,
        date: dateCount,
        boolean: booleanCount,
        unknown: 0,
    };

    const detected = Object.entries(counts).sort(([, a], [, b]) => b - a)[0];
    if (!detected || detected[1] === 0) {
        return 'unknown';
    }
    return detected[0] as ColumnDataType;
}

function computeStatistics(values: unknown[], detectedType: ColumnDataType): ColumnStatistics {
    const filtered = values.filter((value) => value !== null && value !== undefined && value !== '');
    const empty = values.length - filtered.length;

    if (detectedType === 'number') {
        const numericValues = filtered.map((value) => Number(value)).filter((value) => !Number.isNaN(value));
        if (!numericValues.length) {
            return { count: values.length, empty };
        }
        const min = Math.min(...numericValues);
        const max = Math.max(...numericValues);
        const mean = Number(
            (numericValues.reduce((acc, value) => acc + value, 0) / numericValues.length).toFixed(2),
        );
        return { count: values.length, empty, min, max, mean };
    }

    if (detectedType === 'string' || detectedType === 'boolean') {
        const unique = new Set(filtered.map((value) => String(value).trim())).size;
        return { count: values.length, empty, unique };
    }

    if (detectedType === 'date') {
        const timestamps = filtered
            .map((value) => new Date(value as string).getTime())
            .filter((value) => !Number.isNaN(value));
        if (!timestamps.length) {
            return { count: values.length, empty };
        }
        const min = new Date(Math.min(...timestamps)).getTime();
        const max = new Date(Math.max(...timestamps)).getTime();
        return { count: values.length, empty, min, max };
    }

    return { count: values.length, empty };
}

function buildSuggestions(
    column: string,
    detectedType: ColumnDataType,
    statistics: ColumnStatistics,
): VisualizationSuggestion[] {
    if (detectedType === 'number') {
        return [
            {
                type: 'line',
                field: column,
                description: 'Serie temporal o evolución de valores numéricos.',
            },
            {
                type: 'bar',
                field: column,
                description: 'Comparativa de valores numéricos por categoría.',
            },
        ];
    }

    if (detectedType === 'string') {
        if ((statistics.unique ?? 0) <= 15) {
            return [
                {
                    type: 'pie',
                    field: column,
                    description: 'Distribución de categorías.',
                },
                {
                    type: 'bar',
                    field: column,
                    description: 'Comparativa entre categorías.',
                },
            ];
        }
        return [
            {
                type: 'bar',
                field: column,
                description: 'Agrupar categorías para comparar frecuencias.',
            },
        ];
    }

    if (detectedType === 'date') {
        return [
            {
                type: 'line',
                field: column,
                description: 'Series temporales basadas en fechas.',
            },
        ];
    }

    return [
        {
            type: 'table',
            field: column,
            description: 'Visualización tabular de valores heterogéneos.',
        },
    ];
}
