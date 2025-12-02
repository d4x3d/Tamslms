import { prisma } from '../../lib/prisma';
import { Request, Response } from 'express';

export const getHealthStatus = async (req: Request, res: Response) => {
  try {
    const startTime = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const duration = Date.now() - startTime;

    const dbInfo = {
      host: process.env.DATABASE_HOST,
      database: process.env.DATABASE_NAME,
      user: process.env.DATABASE_USER,
      port: process.env.DATABASE_PORT,
      adapter: 'mariadb (mysql)'
    };

    const record = await prisma.healthCheck.create({
      data: { status: 'ok' }
    });

    res.json({
      status: 'healthy',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database: {
        status: 'connected',
        latency: `${duration}ms`,
        info: dbInfo,
        testRecord: record
      }
    });
  } catch (error: any) {
    console.error('Health check failed:', error);
    res.status(500).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      database: {
        status: 'disconnected',
        error: error.message
      }
    });
  }
};
