import { IsIn, IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { DashboardWidgetType } from '../interfaces/dashboard-widget.interface';

const widgetTypes: DashboardWidgetType[] = ['chart', 'kpi', 'table', 'text'];

class WidgetPositionDto {
    @Type(() => Number)
    x!: number;

    @Type(() => Number)
    y!: number;

    @Type(() => Number)
    w!: number;

    @Type(() => Number)
    h!: number;
}

export class DashboardWidgetDto {
    @IsString()
    @IsNotEmpty()
    id!: string;

    @IsString()
    @IsIn(widgetTypes)
    type!: DashboardWidgetType;

    @IsString()
    @IsNotEmpty()
    title!: string;

    @IsOptional()
    config?: Record<string, unknown>;

    @IsOptional()
    @ValidateNested()
    @Type(() => WidgetPositionDto)
    position?: WidgetPositionDto;
}
