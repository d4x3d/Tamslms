import { Request, Response } from 'express';
import prisma from '../db';

// Get current user profile (works for both librarian and student)
export const getProfile = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        const { id, role } = req.user;

        if (role === 'librarian') {
            const librarian = await prisma.librarian.findUnique({
                where: { id },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });

            if (!librarian) {
                return res.status(404).json({ error: 'Librarian not found' });
            }

            return res.json({ role: 'librarian', ...librarian });
        } else {
            const student = await prisma.student.findUnique({
                where: { id },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });

            if (!student) {
                return res.status(404).json({ error: 'Student not found' });
            }

            return res.json({ role: 'student', ...student });
        }
    } catch (error) {
        res.status(500).json({ error: 'Error fetching profile' });
    }
};

// Update user profile
export const updateProfile = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        const { id, role } = req.user;
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Name is required' });
        }

        if (role === 'librarian') {
            const updated = await prisma.librarian.update({
                where: { id },
                data: { name },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    updatedAt: true,
                },
            });

            return res.json({ message: 'Profile updated', librarian: updated });
        } else {
            const updated = await prisma.student.update({
                where: { id },
                data: { name },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    updatedAt: true,
                },
            });

            return res.json({ message: 'Profile updated', student: updated });
        }
    } catch (error) {
        res.status(500).json({ error: 'Error updating profile' });
    }
};

// Librarian only: Get all students
export const getAllStudents = async (req: Request, res: Response) => {
    try {
        const students = await prisma.student.findMany({
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        res.json({ students, count: students.length });
    } catch (error) {
        res.status(500).json({ error: 'Error fetching students' });
    }
};

// Librarian only: Get all librarians
export const getAllLibrarians = async (req: Request, res: Response) => {
    try {
        const librarians = await prisma.librarian.findMany({
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        res.json({ librarians, count: librarians.length });
    } catch (error) {
        res.status(500).json({ error: 'Error fetching librarians' });
    }
};
