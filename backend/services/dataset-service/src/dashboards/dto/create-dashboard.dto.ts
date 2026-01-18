import {
    IsArray,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { DashboardWidgetDto } from './dashboard-widget.dto';

export class CreateDashboardDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    title!: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    description?: string;

    @IsString()
    @IsNotEmpty()
    datasetId!: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => DashboardWidgetDto)
    widgets!: DashboardWidgetDto[];
}
