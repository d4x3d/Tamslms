import { Router } from 'express';
import { authenticate, authorizeLibrarian } from '../middleware/auth.middleware';
import {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} from '../controllers/book.controller';

const router = Router();

// Public routes (require authentication)
router.get('/', authenticate, getAllBooks);
router.get('/:id', authenticate, getBookById);

// Librarian only routes
router.post('/', authenticate, authorizeLibrarian, createBook);
router.put('/:id', authenticate, authorizeLibrarian, updateBook);
router.delete('/:id', authenticate, authorizeLibrarian, deleteBook);

export default router;