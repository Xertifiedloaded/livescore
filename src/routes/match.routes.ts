import { Router } from 'express';
import * as controller from '../controllers/match.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';

const router = Router();

router.get('/', controller.getMatches);
router.get('/:providerId', controller.getMatch);
router.post('/sync', authenticate, authorize('ADMIN', 'EDITOR'), controller.syncMatches);

export default router;