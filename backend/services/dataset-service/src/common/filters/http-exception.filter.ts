import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(HttpExceptionFilter.name);

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();

        const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
        const errorResponse =
            exception instanceof HttpException
                ? exception.getResponse()
                : {
                    statusCode: status,
                    message: 'Internal server error',
                };

        const payload = {
            success: false,
            path: request.url,
            timestamp: new Date().toISOString(),
            statusCode: status,
            error: errorResponse,
        };

        if (status === HttpStatus.INTERNAL_SERVER_ERROR) {
            this.logger.error('Unhandled exception', exception instanceof Error ? exception.stack : String(exception));
        }

        response.status(status).json(payload);
    }
}
