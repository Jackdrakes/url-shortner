import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

export const validateRequest = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // Parse the schema with the request data
      const parsedData = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params
      });
      
      // Update the request body with the validated data
      // Type assertion since we know the structure based on the schema
      req.body = (parsedData as any).body;
      
      next();
    } catch (error: any) {
      // Format error messages properly
      if (error.errors && Array.isArray(error.errors)) {
        const errorMessage = error.errors.map((err: any) => `${err.path.join('.')}: ${err.message}`).join('; ');
        res.status(400).json({ message: errorMessage });
      } else {
        res.status(400).json({ message: 'Validation error' });
      }
      return; // Explicitly return to satisfy TypeScript
    }
  };
};