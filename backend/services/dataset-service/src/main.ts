import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { Eureka } from 'eureka-js-client';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const configService = app.get(ConfigService);
    const logger = new Logger('DatasetServiceBootstrap');

    const apiPrefix = configService.get<string>('API_PREFIX', 'api');
    const port = configService.get<number>('PORT') ?? 3002;
    const corsEnabled = configService.get<boolean>('CORS_ENABLED', true);
    const corsOrigin = configService.get<string>('CORS_ORIGIN', '*');

    if (corsEnabled) {
        const allowedOrigin = corsOrigin === '*' ? true : corsOrigin.split(',').map((value) => value.trim());
        app.enableCors({ origin: allowedOrigin, credentials: true });
    }

    app.setGlobalPrefix(apiPrefix);
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            transform: true,
            forbidNonWhitelisted: true,
            transformOptions: { enableImplicitConversion: true },
        }),
    );

    app.enableShutdownHooks();

    const serviceName = configService.get<string>('SERVICE_NAME', 'dataset-service');
    const serviceHost = configService.get<string>('SERVICE_HOST', 'dataset-service');
    const serviceIp = configService.get<string>('SERVICE_IP', '127.0.0.1');
    const eurekaHost = configService.get<string>('EUREKA_HOST', 'eureka-server');
    const eurekaPort = configService.get<number>('EUREKA_PORT', 8761);
    const eurekaBasePath = configService.get<string>('EUREKA_BASE_PATH', '/eureka');

    const normalizedBasePath = eurekaBasePath.endsWith('/') ? eurekaBasePath : `${eurekaBasePath}/`;
    const uppercaseServiceName = serviceName.toUpperCase();

    const eurekaClient = new Eureka({
        instance: {
            app: uppercaseServiceName,
            instanceId: `${serviceHost}:${port}`,
            hostName: serviceHost,
            ipAddr: serviceIp,
            port: {
                $: port,
                '@enabled': true,
            },
            vipAddress: serviceName,
            dataCenterInfo: {
                name: 'MyOwn',
                '@class': 'com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo',
            },
            statusPageUrl: `http://${serviceHost}:${port}/health`,
            healthCheckUrl: `http://${serviceHost}:${port}/health`,
        },
        eureka: {
            host: eurekaHost,
            port: eurekaPort,
            servicePath: `${normalizedBasePath}apps/`,
            maxRetries: 10,
            requestRetryDelay: 5000,
        },
    });

    await new Promise<void>((resolve, reject) => {
        eurekaClient.start((error) => {
            if (error) {
                logger.error('Failed to register with Eureka', error);
                reject(error);
                return;
            }
            logger.log('Registered dataset service with Eureka');
            resolve();
        });
    });

    app.getHttpAdapter().getInstance().set('trust proxy', true);

    await app.listen(port, '0.0.0.0');
    logger.log(`Dataset service listening on http://localhost:${port}/${apiPrefix}`);

    const shutdown = async () => {
        logger.log('Shutting down dataset service');
        await app.close();
        await new Promise<void>((resolve) => {
            eurekaClient.stop(() => resolve());
        });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}

bootstrap().catch((error) => {
    const logger = new Logger('DatasetServiceBootstrap');
    logger.error('Fatal error during bootstrap', error);
    process.exit(1);
});
