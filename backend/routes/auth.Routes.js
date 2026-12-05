import { Router } from 'express';

const router = Router();

import {
  register,
  login,
  getMe,
  changePassword,
  logout,
} from '../controllers/auth.Controller.js';
import { authMidleware } from '../middlewares/authMiddleware.js';

router.post('/register', register);
router.post('/login', login);
router.post('/logout', authMidleware, logout);

router.get('/me', authMidleware, getMe);
router.put('/change-password', authMidleware, changePassword);

export default router;
