import { Router } from 'express';
import authRoutes from './auth.routes';
import matchRoutes from './match.routes';
import userRoutes from './user.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/matches', matchRoutes);
router.use('/users', userRoutes);

export default router;