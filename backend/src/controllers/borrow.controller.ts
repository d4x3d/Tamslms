import { Request, Response } from 'express';
import prisma from '../db';

// Borrow a book (Student only)
export const borrowBook = async (req: Request, res: Response) => {
  try {
    const bookId = parseInt(req.body.bookId);
    const dueDays = req.body.dueDays || 7;
    const studentId = req.user!.id;

    if (!bookId || isNaN(bookId)) {
      return res.status(400).json({ error: 'Valid Book ID is required' });
    }

    // Check if book exists and has available copies
    const book = await prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    if (book.availableCopies <= 0) {
      return res.status(400).json({ error: 'No available copies' });
    }

    // Check if student already has this book borrowed
    const existingBorrow = await prisma.borrow.findFirst({
      where: {
        studentId,
        bookId,
        isReturned: false,
      },
    });

    if (existingBorrow) {
      return res.status(400).json({ error: 'You already have this book borrowed' });
    }

    // Calculate due date
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + dueDays);

    // Create borrow record and update available copies
    const [borrow] = await prisma.$transaction([
      prisma.borrow.create({
        data: {
          studentId,
          bookId,
          dueDate,
        },
        include: {
          book: {
            select: {
              id: true,
              title: true,
              imageUrl: true,
            },
          },
        },
      }),
      prisma.book.update({
        where: { id: bookId },
        data: {
          availableCopies: {
            decrement: 1,
          },
        },
      }),
    ]);

    res.status(201).json({ message: 'Book borrowed successfully', borrow });
  } catch (error) {
    res.status(500).json({ error: 'Error borrowing book' });
  }
};

// Return a book (Student only)
export const returnBook = async (req: Request, res: Response) => {
  try {
    const borrowId = parseInt(req.body.borrowId);
    const studentId = req.user!.id;

    if (!borrowId || isNaN(borrowId)) {
      return res.status(400).json({ error: 'Valid Borrow ID is required' });
    }

    // Find the borrow record
    const borrow = await prisma.borrow.findFirst({
      where: {
        id: borrowId,
        studentId,
        isReturned: false,
      },
      include: {
        book: true,
      },
    });

    if (!borrow) {
      return res.status(404).json({ error: 'Borrow record not found' });
    }

    const returnDate = new Date();
    const returnedOnTime = returnDate <= borrow.dueDate;

    // Update borrow record and create history
    const [updatedBorrow] = await prisma.$transaction([
      prisma.borrow.update({
        where: { id: borrowId },
        data: {
          isReturned: true,
          returnDate,
        },
      }),
      prisma.book.update({
        where: { id: borrow.bookId },
        data: {
          availableCopies: {
            increment: 1,
          },
        },
      }),
      prisma.borrowHistory.create({
        data: {
          studentId,
          bookId: borrow.bookId,
          borrowDate: borrow.borrowDate,
          returnDate,
          returnedOnTime,
        },
      }),
    ]);

    res.json({
      message: 'Book returned successfully',
      returnedOnTime,
      dueDate: borrow.dueDate,
      returnDate,
    });
  } catch (error) {
    res.status(500).json({ error: 'Error returning book' });
  }
};

// Get current borrows for a student (Student only - their own, Librarian - all)
export const getCurrentBorrows = async (req: Request, res: Response) => {
  try {
    const { studentId } = req.query;
    const currentUserId = req.user!.id;
    const userRole = req.user!.role;

    let whereClause: any = { isReturned: false };

    // Students can only see their own borrows
    if (userRole === 'student') {
      whereClause.studentId = currentUserId;
    }
    // Librarians can filter by student or see all
    else if (userRole === 'librarian' && studentId) {
      whereClause.studentId = parseInt(studentId as string);
    }

    const borrows = await prisma.borrow.findMany({
      where: whereClause,
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: {
          select: {
            id: true,
            title: true,
            imageUrl: true,
          },
        },
      },
      orderBy: {
        borrowDate: 'desc',
      },
    });

    res.json({ borrows, count: borrows.length });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching current borrows' });
  }
};

// Get borrow history for a student (Student only - their own, Librarian - all)
export const getBorrowHistory = async (req: Request, res: Response) => {
  try {
    const { studentId } = req.query;
    const currentUserId = req.user!.id;
    const userRole = req.user!.role;

    let whereClause: any = {};

    // Students can only see their own history
    if (userRole === 'student') {
      whereClause.studentId = currentUserId;
    }
    // Librarians can filter by student or see all
    else if (userRole === 'librarian' && studentId) {
      whereClause.studentId = parseInt(studentId as string);
    }

    const history = await prisma.borrowHistory.findMany({
      where: whereClause,
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        returnDate: 'desc',
      },
    });

    res.json({ history, count: history.length });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching borrow history' });
  }
};

// Get overdue books (Librarian only)
export const getOverdueBooks = async (req: Request, res: Response) => {
  try {
    const overdue = await prisma.borrow.findMany({
      where: {
        isReturned: false,
        dueDate: {
          lt: new Date(),
        },
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: {
          select: {
            id: true,
            title: true,
            imageUrl: true,
          },
        },
      },
      orderBy: {
        dueDate: 'asc',
      },
    });

    res.json({ overdue, count: overdue.length });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching overdue books' });
  }
};