import { Router } from 'express';
import { getApiRoot } from '../controllers/root.controller';

const rootRouter = Router();

rootRouter.get('/', getApiRoot);

export default rootRouter;
