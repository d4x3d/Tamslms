import { Request, Response } from 'express';
import prisma from '../db';
import { hashPassword, comparePassword, generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/auth';

// Helper to set refresh token cookie
const setRefreshTokenCookie = (res: Response, token: string) => {
    res.cookie('refreshToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', // true in production
        sameSite: 'strict', // or 'lax'
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
};

export const registerLibrarian = async (req: Request, res: Response) => {
    try {
        const { email, password, name } = req.body;
        // Check if exists
        const existing = await prisma.librarian.findUnique({ where: { email } });
        if (existing) return res.status(400).json({ error: 'Email already exists' });

        const hashedPassword = await hashPassword(password);
        const librarian = await prisma.librarian.create({
            data: { email, password: hashedPassword, name },
        });
        res.status(201).json({ message: 'Librarian created', librarian: { id: librarian.id, email: librarian.email } });
    } catch (error) {
        res.status(500).json({ error: 'Error creating librarian' });
    }
};

export const loginLibrarian = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const librarian = await prisma.librarian.findUnique({ where: { email } });
        if (!librarian || !(await comparePassword(password, librarian.password))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const accessToken = generateAccessToken({ id: librarian.id, role: 'librarian' });
        const refreshToken = generateRefreshToken({ id: librarian.id, role: 'librarian' });

        await prisma.refreshToken.create({
            data: {
                token: refreshToken,
                expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                librarianId: librarian.id,
            },
        });

        setRefreshTokenCookie(res, refreshToken);
        res.json({ accessToken });
    } catch (error) {
        res.status(500).json({ error: 'Login failed' });
    }
};

export const registerStudent = async (req: Request, res: Response) => {
    try {
        const { email, password, name } = req.body;
        // Check if exists
        const existing = await prisma.student.findUnique({ where: { email } });
        if (existing) return res.status(400).json({ error: 'Email already exists' });

        const hashedPassword = await hashPassword(password);
        const student = await prisma.student.create({
            data: { email, password: hashedPassword, name },
        });
        res.status(201).json({ message: 'Student created', student: { id: student.id, email: student.email } });
    } catch (error) {
        res.status(500).json({ error: 'Error creating student' });
    }
};

export const loginStudent = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const student = await prisma.student.findUnique({ where: { email } });
        if (!student || !(await comparePassword(password, student.password))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const accessToken = generateAccessToken({ id: student.id, role: 'student' });
        const refreshToken = generateRefreshToken({ id: student.id, role: 'student' });

        await prisma.refreshToken.create({
            data: {
                token: refreshToken,
                expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                studentId: student.id,
            },
        });

        setRefreshTokenCookie(res, refreshToken);
        res.json({ accessToken });
    } catch (error) {
        res.status(500).json({ error: 'Login failed' });
    }
};

export const refreshToken = async (req: Request, res: Response) => {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ error: 'No refresh token provided' });

    try {
        const payload = verifyRefreshToken(token);
        const storedToken = await prisma.refreshToken.findUnique({
            where: { token },
            include: { librarian: true, student: true },
        });

        if (!storedToken) return res.status(403).json({ error: 'Invalid refresh token' });
        if (storedToken.expiryDate < new Date()) {
            await prisma.refreshToken.delete({ where: { id: storedToken.id } });
            return res.status(403).json({ error: 'Refresh token expired' });
        }

        // Determine user and role
        let newAccessToken;
        if (storedToken.librarian) {
            newAccessToken = generateAccessToken({ id: storedToken.librarian.id, role: 'librarian' });
        } else if (storedToken.student) {
            newAccessToken = generateAccessToken({ id: storedToken.student.id, role: 'student' });
        } else {
            return res.status(403).json({ error: 'Invalid token association' });
        }

        res.json({ accessToken: newAccessToken });
    } catch (error) {
        res.status(403).json({ error: 'Invalid refresh token' });
    }
};

export const logout = async (req: Request, res: Response) => {
    const token = req.cookies.refreshToken;
    if (token) {
        await prisma.refreshToken.delete({ where: { token } }).catch(() => { }); // Ignore if not found
    }
    res.clearCookie('refreshToken');
    res.json({ message: 'Logged out' });
};
