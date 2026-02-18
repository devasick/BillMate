import express from 'express';
import authController from '../controllers/authController.js';
import authMiddleware from '../middleware/auth.js';
import { authValidation } from '../middleware/validation.js';

const router = express.Router();

router.post('/register', authValidation.register, authController.register);
router.post('/login', authValidation.login, authController.login);
router.get('/me', authMiddleware, authController.getMe);

export default router;
