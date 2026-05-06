import { Router } from 'express';
import userRoutes from './userRoutes';
import { configureRoutes, RouteConfig } from '../utils/routeConfig';

const mainRoutes: RouteConfig[] = [
  {
    method: 'get',
    path: '/health',
    handler: (req, res) => {
      res.status(200).json({
        success: true,
        message: 'API is running successfully',
        timestamp: new Date().toISOString(),
      });
    },
  },
];

const router = Router();

router.use('/users', userRoutes);

const healthRouter = configureRoutes(mainRoutes);
router.use('/', healthRouter);

export default router;
