import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { Eureka } from 'eureka-js-client';
import { AppModule } from './app.module';

function sanitizeBasePath(basePath: string) {
    if (!basePath.startsWith('/')) {
        return `/${basePath}`;
    }
    return basePath.endsWith('/') ? basePath : `${basePath}/`;
}

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const configService = app.get(ConfigService);
    const logger = new Logger('ApiGatewayBootstrap');

    const port = configService.get<number>('PORT') ?? 3000;
    const corsEnabled = configService.get<boolean>('CORS_ENABLED', true);
    const corsOrigin = configService.get<string>('CORS_ORIGIN', '*');

    if (corsEnabled) {
        const allowedOrigin = corsOrigin === '*' ? true : corsOrigin.split(',').map((value) => value.trim());
        app.enableCors({ origin: allowedOrigin, credentials: true });
    }

    const serviceName = configService.get<string>('SERVICE_NAME', 'api-gateway');
    const serviceHost = configService.get<string>('SERVICE_HOST', 'api-gateway');
    const serviceIp = configService.get<string>('SERVICE_IP', '127.0.0.1');
    const eurekaHost = configService.get<string>('EUREKA_HOST', 'eureka-server');
    const eurekaPort = configService.get<number>('EUREKA_PORT', 8761);
    const eurekaBasePath = sanitizeBasePath(configService.get<string>('EUREKA_BASE_PATH', '/eureka'));

    const eurekaClient = new Eureka({
        instance: {
            app: serviceName.toUpperCase(),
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
            servicePath: `${eurekaBasePath}apps/`,
            maxRetries: 10,
            requestRetryDelay: 5000,
        },
    });

    await new Promise<void>((resolve, reject) => {
        eurekaClient.start((error) => {
            if (error) {
                logger.error('Failed to register API gateway with Eureka', error);
                reject(error);
                return;
            }
            logger.log('API gateway registered with Eureka');
            resolve();
        });
    });

    const getServiceBaseUrl = (serviceId: string) => {
        const instances = eurekaClient.getInstancesByAppId(serviceId.toUpperCase());
        if (!instances?.length) {
            throw new Error(`Service ${serviceId} has no available instances`);
        }
        const instance = instances[Math.floor(Math.random() * instances.length)];
        const instancePort = instance.port?.$ ?? instance.port;
        const scheme = instance.securePort?.['@enabled'] ? 'https' : 'http';
        return `${scheme}://${instance.hostName}:${instancePort}`;
    };

    const createProxy = (serviceId: string) =>
        createProxyMiddleware({
            changeOrigin: true,
            router: () => {
                try {
                    return getServiceBaseUrl(serviceId);
                } catch (error) {
                    logger.error(String(error));
                    return 'http://127.0.0.1:65535';
                }
            },
            on: {
                error: (_error, req, res) => {
                    const requestPath = (req as { originalUrl?: string; url?: string }).originalUrl ?? req.url ?? '';
                    if ('writeHead' in res) {
                        res.writeHead(502, { 'Content-Type': 'application/json' });
                        res.end(
                            JSON.stringify({
                                success: false,
                                message: `Unable to reach ${serviceId}`,
                                path: requestPath,
                            }),
                        );
                    } else {
                        res.end();
                    }
                },
            },
        });

    const server = app.getHttpAdapter().getInstance();
    server.disable('x-powered-by');
    server.set('trust proxy', true);

    server.use('/api/auth', createProxy('auth-service'));
    server.use('/api/users', createProxy('auth-service'));
    server.use('/api/datasets', createProxy('dataset-service'));
    server.use('/api/dashboards', createProxy('dataset-service'));

    await app.listen(port, '0.0.0.0');
    logger.log(`API gateway listening on http://localhost:${port}`);

    const shutdown = async () => {
        logger.log('Shutting down API gateway');
        await app.close();
        await new Promise<void>((resolve) => {
            eurekaClient.stop(() => resolve());
        });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}

bootstrap().catch((error) => {
    const logger = new Logger('ApiGatewayBootstrap');
    logger.error('Fatal error during bootstrap', error);
    process.exit(1);
});
