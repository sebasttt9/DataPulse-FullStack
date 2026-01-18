export default () => ({
    app: {
        port: Number(process.env.PORT ?? 3000),
        nodeEnv: process.env.NODE_ENV ?? 'development',
    },
    security: {
        corsEnabled: (process.env.CORS_ENABLED ?? 'true') === 'true',
        corsOrigin: process.env.CORS_ORIGIN ?? '*',
    },
    eureka: {
        serviceName: process.env.SERVICE_NAME ?? 'api-gateway',
        instanceHost: process.env.SERVICE_HOST ?? 'api-gateway',
        instanceIp: process.env.SERVICE_IP ?? '127.0.0.1',
        host: process.env.EUREKA_HOST ?? 'eureka-server',
        port: Number(process.env.EUREKA_PORT ?? 8761),
        basePath: process.env.EUREKA_BASE_PATH ?? '/eureka',
    },
});
