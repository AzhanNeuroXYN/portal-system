import { Request, Response, NextFunction } from 'express';
import { ZodTypeAny, ZodError } from 'zod';
import { ApiResponse } from '../utils/apiResponse.js';

export const validateRequest = (
  schema:
    | ZodTypeAny
    | {
        body?: ZodTypeAny;
        query?: ZodTypeAny;
        params?: ZodTypeAny;
      }
) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if ('parseAsync' in schema) {
        req.body = await (schema as ZodTypeAny).parseAsync(req.body);
      } else {
        if (schema.body) {
          req.body = await schema.body.parseAsync(req.body);
        }
        if (schema.query) {
          req.query = await schema.query.parseAsync(req.query);
        }
        if (schema.params) {
          req.params = await schema.params.parseAsync(req.params);
        }
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const formattedErrors = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        ApiResponse.badRequest(res, 'Validation failed for request parameters', formattedErrors, 'VALIDATION_ERROR');
        return;
      }
      next(error);
    }
  };
};
