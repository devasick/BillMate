import express from 'express';
import proposalController from '../controllers/proposalController.js';
import authMiddleware from '../middleware/auth.js';
import { checkSubscription, checkProFeature } from '../middleware/subscription.js';
import { proposalValidation } from '../middleware/validation.js';

const router = express.Router();

// All routes require authentication and Pro subscription
router.use(authMiddleware);
router.use(checkSubscription);
router.use(checkProFeature);

router.post('/generate', proposalValidation.create, proposalController.generate);
router.get('/', proposalController.getAll);
router.get('/:id', proposalController.getById);
router.put('/:id', proposalController.update);
router.delete('/:id', proposalController.delete);

export default router;
