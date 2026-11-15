import { Response } from 'express';

export interface ApiResponsePayload<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    [key: string]: unknown;
  };
  errors?: Array<{ field?: string; message: string }>;
  errorCode?: string;
}

export class ApiResponse {
  static success<T>(
    res: Response,
    message: string = 'Operation successful',
    data?: T,
    statusCode: number = 200,
    meta?: ApiResponsePayload['meta']
  ): Response {
    const payload: ApiResponsePayload<T> = {
      success: true,
      message,
      ...(data !== undefined ? { data } : {}),
      ...(meta ? { meta } : {}),
    };
    return res.status(statusCode).json(payload);
  }

  static created<T>(res: Response, message: string = 'Resource created successfully', data?: T): Response {
    return this.success(res, message, data, 201);
  }

  static error(
    res: Response,
    message: string = 'Internal server error',
    statusCode: number = 500,
    errors?: Array<{ field?: string; message: string }>,
    errorCode?: string
  ): Response {
    const payload: ApiResponsePayload = {
      success: false,
      message,
      ...(errors ? { errors } : {}),
      ...(errorCode ? { errorCode } : {}),
    };
    return res.status(statusCode).json(payload);
  }

  static badRequest(
    res: Response,
    message: string = 'Bad request',
    errors?: Array<{ field?: string; message: string }>,
    errorCode: string = 'BAD_REQUEST'
  ): Response {
    return this.error(res, message, 400, errors, errorCode);
  }

  static unauthorized(
    res: Response,
    message: string = 'Unauthorized access',
    errorCode: string = 'UNAUTHORIZED'
  ): Response {
    return this.error(res, message, 401, undefined, errorCode);
  }

  static forbidden(
    res: Response,
    message: string = 'Forbidden - Insufficient permissions',
    errorCode: string = 'FORBIDDEN'
  ): Response {
    return this.error(res, message, 403, undefined, errorCode);
  }

  static notFound(
    res: Response,
    message: string = 'Requested resource not found',
    errorCode: string = 'NOT_FOUND'
  ): Response {
    return this.error(res, message, 404, undefined, errorCode);
  }
}
