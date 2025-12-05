import { Router } from 'express';
import {
    registerLibrarian,
    loginLibrarian,
    registerStudent,
    loginStudent,
    refreshToken,
    logout,
} from '../controllers/auth.controller';

const router = Router();

// Librarian Routes
router.post('/librarian/register', registerLibrarian);
router.post('/librarian/login', loginLibrarian);

// Student Routes
router.post('/student/register', registerStudent);
router.post('/student/login', loginStudent);

// Common Routes
router.post('/refresh-token', refreshToken);
router.post('/logout', logout);

export default router;
