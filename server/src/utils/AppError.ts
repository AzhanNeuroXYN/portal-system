export class AppError extends Error {
  public statusCode: number;
  public errorCode: string;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500, errorCode: string = 'ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ApiError extends AppError {
  constructor(statusCode: number, message: string, errorCode: string = 'API_ERROR') {
    super(message, statusCode, errorCode);
  }
}
