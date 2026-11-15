import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';
import { ENV } from '../config/env.js';

export interface AppError extends Error {
  statusCode?: number;
  errorCode?: string;
  isOperational?: boolean;
}

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode = err.statusCode || 500;
  let errorCode = err.errorCode || 'INTERNAL_SERVER_ERROR';
  let message = err.message || 'An unexpected error occurred';

  // Handle MongoDB Duplicate Key Constraints (E11000)
  if (err.code === 11000 || err.name === 'MongoServerError' && err.message?.includes('E11000')) {
    statusCode = 409;
    errorCode = 'DUPLICATE_ENTRY';
    if (err.keyPattern?.studentId || err.message?.includes('studentId')) {
      errorCode = 'ACTIVE_PROPOSAL_EXISTS';
      message = 'An active FYP proposal already exists for this student. Only one proposal in PENDING or ACCEPTED status is allowed.';
    } else {
      message = 'A record with duplicate unique fields already exists in the system.';
    }
  }

  logger.error(`[Unhandled Error] ${req.method} ${req.originalUrl} - ${message}`, {
    stack: ENV.NODE_ENV === 'development' ? err.stack : undefined,
    errorCode,
    statusCode,
  });

  const responseErrors = ENV.NODE_ENV === 'development' && err.stack
    ? [{ message: err.stack }]
    : undefined;

  ApiResponse.error(res, message, statusCode, responseErrors, errorCode);
};

export const notFoundHandler = (req: Request, res: Response): void => {
  ApiResponse.notFound(
    res,
    `Route not found: [${req.method}] ${req.originalUrl}`,
    'ROUTE_NOT_FOUND'
  );
};
