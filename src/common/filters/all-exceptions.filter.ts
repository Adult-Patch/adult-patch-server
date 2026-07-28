import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import type { ApiErrorResponse } from '../responses/api-response.js';

interface ErrorDetails {
  code?: unknown;
  message?: unknown;
}

function isErrorDetails(value: unknown): value is ErrorDetails {
  return typeof value === 'object' && value !== null;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const details =
      exception instanceof HttpException ? exception.getResponse() : undefined;

    const errorResponse: ApiErrorResponse = {
      success: false,
      code: this.resolveCode(status, details),
      message: this.resolveMessage(status, details),
      data: null,
      timestamp: new Date().toISOString(),
      path: request.originalUrl,
    };

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      const stack = exception instanceof Error ? exception.stack : undefined;
      this.logger.error(errorResponse.message, stack);
    }

    response.status(status).json(errorResponse);
  }

  private resolveCode(status: number, details: unknown): string {
    if (isErrorDetails(details) && typeof details.code === 'string') {
      return details.code;
    }

    if (
      status === HttpStatus.BAD_REQUEST &&
      isErrorDetails(details) &&
      (details.message === '지원하지 않는 패치입니다.' ||
        (Array.isArray(details.message) &&
          details.message.includes('지원하지 않는 패치입니다.')))
    ) {
      return 'INVALID_PATCH_ID';
    }

    if (status === HttpStatus.BAD_REQUEST) {
      return 'VALIDATION_ERROR';
    }

    return HttpStatus[status] ?? 'INTERNAL_SERVER_ERROR';
  }

  private resolveMessage(status: number, details: unknown): string {
    if (typeof details === 'string') {
      return details;
    }

    if (isErrorDetails(details)) {
      if (typeof details.message === 'string') {
        return details.message;
      }

      if (
        Array.isArray(details.message) &&
        details.message.every((item) => typeof item === 'string')
      ) {
        return details.message.join(', ');
      }
    }

    if (status === HttpStatus.INTERNAL_SERVER_ERROR) {
      return '서버 내부 오류가 발생했습니다.';
    }

    return '요청을 처리하지 못했습니다.';
  }
}
