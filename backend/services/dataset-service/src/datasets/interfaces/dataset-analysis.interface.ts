export type ColumnDataType = 'number' | 'string' | 'date' | 'boolean' | 'unknown';

export interface ColumnStatistics {
    count: number;
    empty: number;
    min?: number;
    max?: number;
    mean?: number;
    unique?: number;
}

export interface VisualizationSuggestion {
    type: 'bar' | 'line' | 'pie' | 'table' | 'scatter';
    field: string;
    description: string;
}

export interface ColumnAnalysis {
    name: string;
    detectedType: ColumnDataType;
    sampleValues: unknown[];
    statistics: ColumnStatistics;
    suggestions: VisualizationSuggestion[];
}

export interface DatasetAnalysis {
    rows: number;
    columns: number;
    summary: string;
    columnAnalysis: ColumnAnalysis[];
}

export interface FileMetadata {
    originalName: string;
    mimeType: string;
    size: number;
    uploadedAt: Date;
}
