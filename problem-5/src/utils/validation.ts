import { validate, ValidationError } from 'class-validator';
import { Request, Response, NextFunction } from 'express';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export const validateEntity = async (
  entity: object
): Promise<ValidationResult> => {
  const errors: ValidationError[] = await validate(entity);

  if (errors.length > 0) {
    const errorMessages: string[] = errors.flatMap((error: ValidationError) =>
      Object.values(error.constraints || {})
    );

    return {
      isValid: false,
      errors: errorMessages,
    };
  }

  return {
    isValid: true,
    errors: [],
  };
};

export const validationMiddleware = (entityClass: new () => object) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<any> => {
    const entity = Object.assign(new entityClass(), req.body);
    const validationResult = await validateEntity(entity);

    if (!validationResult.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationResult.errors,
      });
    }

    next();
  };
};
