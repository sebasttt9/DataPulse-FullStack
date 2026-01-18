export type DashboardWidgetType = 'chart' | 'kpi' | 'table' | 'text';

export interface DashboardWidget {
    id: string;
    type: DashboardWidgetType;
    title: string;
    config?: Record<string, unknown>;
    position?: {
        x: number;
        y: number;
        w: number;
        h: number;
    };
}
