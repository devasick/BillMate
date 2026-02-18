import express from 'express';
import subscriptionController from '../controllers/subscriptionController.js';
import authMiddleware from '../middleware/auth.js';
import { checkSubscription } from '../middleware/subscription.js';

const router = express.Router();

// Webhook (no auth required, verified by Stripe signature)
router.post('/webhook', express.raw({ type: 'application/json' }), subscriptionController.webhook);

// Authenticated routes
router.post('/checkout', authMiddleware, subscriptionController.createCheckoutSession);
router.post('/portal', authMiddleware, checkSubscription, subscriptionController.createPortalSession);

export default router;
