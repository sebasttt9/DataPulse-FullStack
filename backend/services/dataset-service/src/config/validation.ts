import { plainToInstance } from 'class-transformer';
import {
    IsBooleanString,
    IsIn,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    validateSync,
} from 'class-validator';

class EnvironmentVariables {
    @IsOptional()
    @IsNumber()
    PORT?: number;

    @IsOptional()
    @IsString()
    API_PREFIX?: string;

    @IsString()
    @IsNotEmpty()
    MONGODB_URI!: string;

    @IsString()
    @IsNotEmpty()
    JWT_SECRET!: string;

    @IsOptional()
    @IsString()
    JWT_EXPIRATION?: string;

    @IsOptional()
    @IsBooleanString()
    CORS_ENABLED?: string;

    @IsOptional()
    @IsString()
    CORS_ORIGIN?: string;

    @IsOptional()
    @IsNumber()
    FILE_MAX_SIZE?: number;

    @IsOptional()
    @IsNumber()
    FILE_PREVIEW_LIMIT?: number;

    @IsOptional()
    @IsIn(['memory', 'disk'])
    STORAGE_TYPE?: string;

    @IsOptional()
    @IsString()
    SERVICE_NAME?: string;

    @IsOptional()
    @IsString()
    SERVICE_HOST?: string;

    @IsOptional()
    @IsString()
    SERVICE_IP?: string;

    @IsOptional()
    @IsString()
    EUREKA_HOST?: string;

    @IsOptional()
    @IsNumber()
    EUREKA_PORT?: number;

    @IsOptional()
    @IsString()
    EUREKA_BASE_PATH?: string;
}

export function validate(configuration: Record<string, unknown>) {
    const validatedConfig = plainToInstance(EnvironmentVariables, configuration, {
        enableImplicitConversion: true,
    });

    const errors = validateSync(validatedConfig, {
        skipMissingProperties: false,
    });

    if (errors.length) {
        throw new Error(errors.toString());
    }

    return validatedConfig;
}
