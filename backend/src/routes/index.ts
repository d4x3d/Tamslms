import { Router } from 'express';
import healthRoutes from './health.routes';
import rootRoutes from './root.routes';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import bookRoutes from './book.routes';
import borrowRoutes from './borrow.routes';

const apiRouter = Router();

apiRouter.use('/', rootRoutes);
apiRouter.use('/health', healthRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use('/user', userRoutes);
apiRouter.use('/books', bookRoutes);
apiRouter.use('/borrows', borrowRoutes);

export default apiRouter;
