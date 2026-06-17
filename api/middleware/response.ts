import type { Request, Response, NextFunction } from 'express';
import type { ApiResponse } from '../types/index.js';

declare global {
  namespace Express {
    interface Response {
      jsonOk: <T>(data: T, message?: string) => void;
      jsonErr: (message: string, code?: number) => void;
    }
  }
}

export const responseMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  res.jsonOk = <T>(data: T, message?: string): void => {
    const response: ApiResponse<T> = {
      success: true,
      data,
      message,
    };
    res.status(200).json(response);
  };

  res.jsonErr = (message: string, code: number = 400): void => {
    const response: ApiResponse = {
      success: false,
      message,
      code,
    };
    res.status(code).json(response);
  };

  next();
};

export const jsonOk = <T>(data: T, message?: string): ApiResponse<T> => ({
  success: true,
  data,
  message,
});

export const jsonErr = (message: string, code: number = 400): ApiResponse => ({
  success: false,
  message,
  code,
});
