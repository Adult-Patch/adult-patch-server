import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

import type { Request, Response } from 'express';

interface HttpExceptionBody {
  code?: string;
  error?: string;
  message?: string | string[];
}

interface ApiErrorResponse {
  success: false;
  code: string;
  message: string;
  data: null;
  timestamp: string;
  path: string;
}

function isHttpExceptionBody(value: unknown): value is HttpExceptionBody {
  return typeof value === 'object' && value !== null;
}

function resolveMessage(exception: unknown): string {
  if (!(exception instanceof HttpException)) {
    return '서버 내부 오류가 발생했습니다.';
  }

  const response = exception.getResponse();

  if (typeof response === 'string') {
    return response;
  }

  if (!isHttpExceptionBody(response)) {
    return exception.message;
  }

  if (Array.isArray(response.message)) {
    return response.message.join(', ');
  }

  if (typeof response.message === 'string') {
    return response.message;
  }

  return exception.message;
}

function resolveCode(exception: unknown, status: number): string {
  if (!(exception instanceof HttpException)) {
    return 'INTERNAL_SERVER_ERROR';
  }

  const response = exception.getResponse();

  if (isHttpExceptionBody(response) && typeof response.code === 'string') {
    return response.code;
  }

  return `HTTP_${status}`;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();

    const response = context.getResponse<Response>();

    const request = context.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message = resolveMessage(exception);

    const code = resolveCode(exception, status);

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      const stack = exception instanceof Error ? exception.stack : undefined;

      this.logger.error(message, stack);
    }

    const responseBody: ApiErrorResponse = {
      success: false,
      code,
      message,
      data: null,
      timestamp: new Date().toISOString(),
      path: request.originalUrl,
    };

    response.status(status).json(responseBody);
  }
}
