import { Router } from 'express';

const router = Router();

import {
  getConversation,
  createOrFindConversation,
  createGroupConversation,
} from '../controllers/conversation.Controller.js';
import { authMidleware } from '../middlewares/authMiddleware.js';

router.get('', authMidleware, getConversation);
router.post('', authMidleware, createOrFindConversation);
router.post('/group', authMidleware, createGroupConversation);

export default router;
