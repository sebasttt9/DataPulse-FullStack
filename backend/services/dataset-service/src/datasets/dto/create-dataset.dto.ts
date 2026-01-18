import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateDatasetDto {
    @IsString()
    @MinLength(3)
    @MaxLength(120)
    name!: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    description?: string;
}
