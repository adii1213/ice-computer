import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export interface ApiError extends Error {
  status?: number;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
}

// Error handling middleware
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);

  if (err instanceof ZodError) {
    const formattedErrors = err.issues.reduce((acc: Record<string, string[]>, issue) => {
      const path = issue.path.join('.');
      if (!acc[path]) acc[path] = [];
      acc[path].push(issue.message);
      return acc;
    }, {});

    return res.status(400).json({
      success: false,
      error: 'Validation error',
      errors: formattedErrors,
    } as ApiResponse<null>);
  }

  if (err.message?.includes('UNIQUE constraint failed')) {
    return res.status(409).json({
      success: false,
      error: 'Resource already exists with this unique field',
    } as ApiResponse<null>);
  }

  if (err.message?.includes('FOREIGN KEY constraint failed')) {
    return res.status(400).json({
      success: false,
      error: 'Referenced resource does not exist',
    } as ApiResponse<null>);
  }

  const status = err.status || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({
    success: false,
    error: message,
  } as ApiResponse<null>);
};

// Request validation middleware
export const validateRequest = (schema: ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };
};

// Success response helper
export const sendSuccess = <T>(res: Response, data: T, status = 200) => {
  res.status(status).json({
    success: true,
    data,
  } as ApiResponse<T>);
};

// Error response helper
export const sendError = (res: Response, error: string, status = 500) => {
  res.status(status).json({
    success: false,
    error,
  } as ApiResponse<null>);
};

// Not found middleware
export const notFound = (req: Request, res: Response) => {
  sendError(res, `Route ${req.method} ${req.path} not found`, 404);
};

// Logger middleware
export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    console.log(
      `${req.method} ${req.path} - Status: ${res.statusCode} - Duration: ${duration}ms`
    );
  });

  next();
};
