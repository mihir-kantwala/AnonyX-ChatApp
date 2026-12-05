import { Router } from 'express';

const router = Router();

import { authMidleware } from '../middlewares/authMiddleware.js';
import { getMessage } from '../controllers/message.Controller.js';

router.get('/:conversationId', authMidleware, getMessage);

export default router;
