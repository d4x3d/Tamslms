import { Router } from 'express';
import healthRoutes from './health.routes';
import rootRoutes from './root.routes';

const apiRouter = Router();

apiRouter.use('/', rootRoutes);
apiRouter.use('/health', healthRoutes);

export default apiRouter;
