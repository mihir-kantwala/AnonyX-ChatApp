import { Router } from 'express';

const router = Router();

import { searchfilter } from '../controllers/user.Controller.js';
import { authMidleware } from '../middlewares/authMiddleware.js';

router.get('/search', authMidleware, searchfilter);

export default router;
