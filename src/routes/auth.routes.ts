import { Router } from 'express';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import * as controller from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });
const schema = (body: z.ZodRawShape) => z.object({ body: z.object(body), query: z.any(), params: z.any() });

router.post('/register', authLimiter, validate(schema({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
})), controller.register);
router.post('/login', authLimiter, validate(schema({
  email: z.string().email(),
  password: z.string().min(1),
})), controller.login);
router.post('/refresh', controller.refresh);
router.post('/logout', authenticate, controller.logout);
router.post('/forgot-password', authLimiter, validate(schema({ email: z.string().email() })), controller.forgotPassword);
router.post('/reset-password', authLimiter, validate(schema({
  token: z.string().min(32),
  password: z.string().min(8).max(128),
})), controller.resetPassword);
router.get('/google', controller.googleStart);
router.get('/google/callback', controller.googleCallback);

export default router;