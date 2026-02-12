import { Router } from 'express';
import dropletsRouter from './droplets';
import webhooksRouter from './webhooks';
import healthRouter from './health';

const router = Router();

router.use('/health', healthRouter);
router.use('/api/droplets', dropletsRouter);
router.use('/webhooks', webhooksRouter);

export default router;
