import { Request, Response } from 'express';

export const getApiRoot = (req: Request, res: Response) => {
  res.json({
    message: 'Welcome to the Tamslms Backend API',
    endpoints: {
      health: '/api/health'
    }
  });
};
