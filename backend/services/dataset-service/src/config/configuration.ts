export default () => ({
    app: {
        port: Number(process.env.PORT ?? 3002),
        apiPrefix: process.env.API_PREFIX ?? 'api',
        nodeEnv: process.env.NODE_ENV ?? 'development',
    },
    database: {
        uri: process.env.MONGODB_URI ?? 'mongodb://mongo:27017/datapulse-datasets',
    },
    security: {
        jwtSecret: process.env.JWT_SECRET ?? 'superchangeme',
        jwtExpiration: process.env.JWT_EXPIRATION ?? '24h',
        corsEnabled: (process.env.CORS_ENABLED ?? 'true') === 'true',
        corsOrigin: process.env.CORS_ORIGIN ?? '*',
    },
    eureka: {
        serviceName: process.env.SERVICE_NAME ?? 'dataset-service',
        instanceHost: process.env.SERVICE_HOST ?? 'dataset-service',
        instanceIp: process.env.SERVICE_IP ?? '127.0.0.1',
        host: process.env.EUREKA_HOST ?? 'eureka-server',
        port: Number(process.env.EUREKA_PORT ?? 8761),
        basePath: process.env.EUREKA_BASE_PATH ?? '/eureka',
    },
    files: {
        maxSize: Number(process.env.FILE_MAX_SIZE ?? 5_242_880),
        previewLimit: Number(process.env.FILE_PREVIEW_LIMIT ?? 50),
    },
});
