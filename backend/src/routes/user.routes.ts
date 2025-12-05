import { Router } from 'express';
import { authenticate, authorizeLibrarian } from '../middleware/auth.middleware';
import {
    getProfile,
    updateProfile,
    getAllStudents,
    getAllLibrarians,
} from '../controllers/user.controller';

const router = Router();

// Protected routes - require authentication
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);

// Librarian only routes
router.get('/students', authenticate, authorizeLibrarian, getAllStudents);
router.get('/librarians', authenticate, authorizeLibrarian, getAllLibrarians);

export default router;
