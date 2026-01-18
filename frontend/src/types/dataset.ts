export interface DatasetSummary {
    [x: string]: any;
    analysis: any;
    analysis(analysis: any): unknown;
    id: string;
    name: string;
    description?: string;
    rows: number;
    columns: number;
    updatedAt: string;
}

export interface DatasetPreview {
    preview: Record<string, unknown>[];
    analysis: {
        rows: number;
        columns: number;
        summary: string;
        columnAnalysis: Array<{
            name: string;
            detectedType: string;
            statistics: Record<string, number | undefined>;
            suggestions: Array<{ type: string; field: string; description: string }>;
        }>;
    } | null;
    fileMetadata: {
        originalName: string;
        mimeType: string;
        size: number;
        uploadedAt: string;
    } | null;
}
