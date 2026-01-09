import { ChartConfigDto } from './chart-config.dto';
export declare class CreateDashboardDto {
    name: string;
    description?: string;
    dataset?: string;
    datasetIds?: string[];
    charts?: ChartConfigDto[];
}
