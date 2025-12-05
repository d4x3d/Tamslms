import { Router } from 'express';
import { authenticate, authorizeLibrarian, authorizeStudent } from '../middleware/auth.middleware';
import {
  borrowBook,
  returnBook,
  getCurrentBorrows,
  getBorrowHistory,
  getOverdueBooks,
} from '../controllers/borrow.controller';

const router = Router();

// Student only routes
router.post('/borrow', authenticate, authorizeStudent, borrowBook);
router.post('/return', authenticate, authorizeStudent, returnBook);

// Both students and librarians can view borrows and history
router.get('/current', authenticate, getCurrentBorrows);
router.get('/history', authenticate, getBorrowHistory);

// Librarian only routes
router.get('/overdue', authenticate, authorizeLibrarian, getOverdueBooks);

export default router;