import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { CustomError } from 'src/utils/errors';
import { createErrorResponse } from 'src/utils/response';

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): Response | void => {
  console.error('Error:', error);

  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof CustomError) {
    return res
      .status(error.statusCode)
      .json(createErrorResponse(error.message, error.errors));
  }

  return res
    .status(StatusCodes.INTERNAL_SERVER_ERROR)
    .json(createErrorResponse('Internal server error', [error.message]));
};

export const notFoundHandler = (req: Request, res: Response): Response => {
  return res
    .status(StatusCodes.NOT_FOUND)
    .json(createErrorResponse(`Route ${req.originalUrl} not found`));
};
