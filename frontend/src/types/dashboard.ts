export interface DashboardSummary {
    id: string;
    title: string;
    description?: string;
    datasetId: string;
    datasetName: string;
    widgets: number;
    updatedAt: string;
}
