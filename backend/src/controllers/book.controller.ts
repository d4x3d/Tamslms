import { Request, Response } from 'express';
import prisma from '../db';

// Get all books (available to all authenticated users)
export const getAllBooks = async (req: Request, res: Response) => {
  try {
    const books = await prisma.book.findMany({
      select: {
        id: true,
        title: true,
        imageUrl: true,
        rating: true,
        categories: true,
        totalCopies: true,
        availableCopies: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ books, count: books.length });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching books' });
  }
};

// Get book by ID
export const getBookById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const book = await prisma.book.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        title: true,
        imageUrl: true,
        rating: true,
        categories: true,
        totalCopies: true,
        availableCopies: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    res.json(book);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching book' });
  }
};

// Create new book (Librarian only)
export const createBook = async (req: Request, res: Response) => {
  try {
    const { title, imageUrl, rating, categories, totalCopies = 1 } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const book = await prisma.book.create({
      data: {
        title,
        imageUrl: imageUrl || '',
        rating: rating || 0,
        categories: categories || '',
        totalCopies,
        availableCopies: totalCopies,
      },
    });

    res.status(201).json({ message: 'Book created', book });
  } catch (error) {
    res.status(500).json({ error: 'Error creating book' });
  }
};

// Update book (Librarian only)
export const updateBook = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, imageUrl, rating, categories, totalCopies } = req.body;

    const existingBook = await prisma.book.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingBook) {
      return res.status(404).json({ error: 'Book not found' });
    }

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    if (rating !== undefined) updateData.rating = rating;
    if (categories !== undefined) updateData.categories = categories;
    if (totalCopies !== undefined) {
      updateData.totalCopies = totalCopies;
      // Adjust available copies if increasing total copies
      if (totalCopies > existingBook.totalCopies) {
        updateData.availableCopies = existingBook.availableCopies + (totalCopies - existingBook.totalCopies);
      }
    }

    const book = await prisma.book.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    res.json({ message: 'Book updated', book });
  } catch (error) {
    res.status(500).json({ error: 'Error updating book' });
  }
};

// Delete book (Librarian only)
export const deleteBook = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const book = await prisma.book.findUnique({
      where: { id: parseInt(id) },
    });

    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    // Check if book has active borrows
    const activeBorrows = await prisma.borrow.count({
      where: {
        bookId: parseInt(id),
        isReturned: false,
      },
    });

    if (activeBorrows > 0) {
      return res.status(400).json({ error: 'Cannot delete book with active borrows' });
    }

    await prisma.book.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Book deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting book' });
  }
};