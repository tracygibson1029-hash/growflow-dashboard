import { Request, Response, NextFunction } from 'express';

type ValidationRule = {
  field: string;
  type: 'string' | 'number' | 'boolean';
  required?: boolean;
  minLength?: number;
  maxLength?: number;
};

export function validate(rules: ValidationRule[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: string[] = [];

    for (const rule of rules) {
      const value = req.body[rule.field];

      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push(`"${rule.field}" is required`);
        continue;
      }

      if (value !== undefined && value !== null) {
        if (rule.type === 'string' && typeof value !== 'string') {
          errors.push(`"${rule.field}" must be a string`);
        } else if (rule.type === 'number' && typeof value !== 'number') {
          errors.push(`"${rule.field}" must be a number`);
        } else if (rule.type === 'boolean' && typeof value !== 'boolean') {
          errors.push(`"${rule.field}" must be a boolean`);
        }

        if (rule.type === 'string' && typeof value === 'string') {
          if (rule.minLength !== undefined && value.length < rule.minLength) {
            errors.push(`"${rule.field}" must be at least ${rule.minLength} characters`);
          }
          if (rule.maxLength !== undefined && value.length > rule.maxLength) {
            errors.push(`"${rule.field}" must be at most ${rule.maxLength} characters`);
          }
        }
      }
    }

    if (errors.length > 0) {
      res.status(400).json({ message: 'Validation failed', errors });
      return;
    }

    next();
  };
}