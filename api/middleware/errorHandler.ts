import { type Request, type Response, type NextFunction } from 'express';

interface ErrorResponse {
  success: false;
  error: {
    message: string;
    code?: number;
    details?: unknown;
  };
}

export function errorHandler(
  error: Error & { statusCode?: number; code?: number; details?: unknown },
  req: Request,
  res: Response,
  next: NextFunction
): void {
  void next;
  console.error(`[${new Date().toISOString()}] Error on ${req.method} ${req.path}:`, error);

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  const response: ErrorResponse = {
    success: false,
    error: {
      message,
      code: error.code,
      details: error.details,
    },
  };

  if (process.env.NODE_ENV === 'development') {
    response.error.details = error.stack;
  }

  res.status(statusCode).json(response);
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: {
      message: `API not found: ${req.method} ${req.path}`,
      code: 404,
    },
  });
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
