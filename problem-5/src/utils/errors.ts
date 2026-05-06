import { StatusCodes } from 'http-status-codes';

export class CustomError extends Error {
  public statusCode: number;
  public errors?: string[];

  constructor(message: string, statusCode: number, errors?: string[]) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export class ValidationError extends CustomError {
  constructor(errors: string[]) {
    super('Validation failed', StatusCodes.BAD_REQUEST, errors);
  }
}

export class ConflictError extends CustomError {
  constructor(message: string) {
    super(message, StatusCodes.CONFLICT);
  }
}

export class NotFoundError extends CustomError {
  constructor(message: string) {
    super(message, StatusCodes.NOT_FOUND);
  }
}
