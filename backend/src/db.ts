import { PrismaClient } from './generated/client/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

const adapter = new PrismaMariaDb({
    host: process.env.DATABASE_HOST || 'localhost',
    user: process.env.DATABASE_USER || 'root',
    password: process.env.DATABASE_PASSWORD || '',
    database: process.env.DATABASE_NAME || 'tamslms',
    port: Number(process.env.DATABASE_PORT) || 3306,
});

const prisma = new PrismaClient({ adapter });

export default prisma;
