import { Request, Response } from 'express';

export const getApiRoot = (req: Request, res: Response) => {
  res.json({
    message: 'Welcome to Tamslms Backend API',
    version: '1.0.0',
    description: 'Complete Library Management System with Books, Borrowing, and Student History Tracking',
    routes: {
      public: {
        root: {
          method: 'GET',
          path: '/',
          description: 'API information and available routes'
        },
        health: {
          method: 'GET',
          path: '/health',
          description: 'Health check endpoint'
        }
      },
      authentication: {
        librarianRegister: {
          method: 'POST',
          path: '/auth/librarian/register',
          description: 'Register a new librarian',
          body: { email: 'string', password: 'string', name: 'string (optional)' }
        },
        librarianLogin: {
          method: 'POST',
          path: '/auth/librarian/login',
          description: 'Login as librarian',
          body: { email: 'string', password: 'string' }
        },
        studentRegister: {
          method: 'POST',
          path: '/auth/student/register',
          description: 'Register a new student',
          body: { email: 'string', password: 'string', name: 'string (optional)' }
        },
        studentLogin: {
          method: 'POST',
          path: '/auth/student/login',
          description: 'Login as student',
          body: { email: 'string', password: 'string' }
        },
        refreshToken: {
          method: 'POST',
          path: '/auth/refresh-token',
          description: 'Refresh access token using refresh token cookie',
          requiresCookie: 'refreshToken'
        },
        logout: {
          method: 'POST',
          path: '/auth/logout',
          description: 'Logout and clear refresh token'
        }
      },
      protected: {
        note: 'All protected routes require Authorization header: Bearer <accessToken>',
        userProfile: {
          method: 'GET',
          path: '/user/profile',
          description: 'Get current user profile',
          requiresAuth: true,
          roles: ['student', 'librarian']
        },
        updateProfile: {
          method: 'PUT',
          path: '/user/profile',
          description: 'Update current user profile',
          requiresAuth: true,
          roles: ['student', 'librarian'],
          body: { name: 'string' }
        },
        getAllStudents: {
          method: 'GET',
          path: '/user/students',
          description: 'Get all students (Librarian only)',
          requiresAuth: true,
          roles: ['librarian']
        },
        getAllLibrarians: {
          method: 'GET',
          path: '/user/librarians',
          description: 'Get all librarians (Librarian only)',
          requiresAuth: true,
          roles: ['librarian']
        },
        books: {
          getAllBooks: {
            method: 'GET',
            path: '/books',
            description: 'Get all books with availability information',
            requiresAuth: true,
            roles: ['student', 'librarian']
          },
          getBookById: {
            method: 'GET',
            path: '/books/:id',
            description: 'Get specific book details',
            requiresAuth: true,
            roles: ['student', 'librarian']
          },
          createBook: {
            method: 'POST',
            path: '/books',
            description: 'Create new book (Librarian only)',
            requiresAuth: true,
            roles: ['librarian'],
            body: { 
              title: 'string (required)', 
              imageUrl: 'string', 
              rating: 'number', 
              categories: 'string', 
              totalCopies: 'number' 
            }
          },
          updateBook: {
            method: 'PUT',
            path: '/books/:id',
            description: 'Update book information (Librarian only)',
            requiresAuth: true,
            roles: ['librarian'],
            body: { 
              title: 'string', 
              imageUrl: 'string', 
              rating: 'number', 
              categories: 'string', 
              totalCopies: 'number' 
            }
          },
          deleteBook: {
            method: 'DELETE',
            path: '/books/:id',
            description: 'Delete book (Librarian only)',
            requiresAuth: true,
            roles: ['librarian']
          }
        },
        borrowing: {
          borrowBook: {
            method: 'POST',
            path: '/borrows/borrow',
            description: 'Borrow a book with custom due period (Student only)',
            requiresAuth: true,
            roles: ['student'],
            body: { 
              bookId: 'number (required)', 
              dueDays: 'number (default: 7)' 
            }
          },
          returnBook: {
            method: 'POST',
            path: '/borrows/return',
            description: 'Return a borrowed book (Student only)',
            requiresAuth: true,
            roles: ['student'],
            body: { borrowId: 'number (required)' }
          },
          getCurrentBorrows: {
            method: 'GET',
            path: '/borrows/current',
            description: 'Get current borrows (own for students, all for librarians)',
            requiresAuth: true,
            roles: ['student', 'librarian'],
            query: { studentId: 'number (librarian only - filter by student)' }
          },
          getBorrowHistory: {
            method: 'GET',
            path: '/borrows/history',
            description: 'Get borrow history (own for students, all for librarians)',
            requiresAuth: true,
            roles: ['student', 'librarian'],
            query: { studentId: 'number (librarian only - filter by student)' }
          },
          getOverdueBooks: {
            method: 'GET',
            path: '/borrows/overdue',
            description: 'Get all overdue books (Librarian only)',
            requiresAuth: true,
            roles: ['librarian']
          }
        }
      }
    }
  });
};

