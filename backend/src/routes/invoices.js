import express from 'express';
import invoiceController from '../controllers/invoiceController.js';
import authMiddleware from '../middleware/auth.js';
import { checkSubscription, checkInvoiceLimit } from '../middleware/subscription.js';
import { invoiceValidation } from '../middleware/validation.js';

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);
router.use(checkSubscription);

router.post('/', checkInvoiceLimit, invoiceValidation.create, invoiceController.create);
router.get('/', invoiceController.getAll);
router.get('/:id', invoiceController.getById);
router.get('/:id/pdf', invoiceController.generatePdf);
router.patch('/:id', invoiceController.update);
router.patch('/:id/status', invoiceController.updateStatus);
router.delete('/:id', invoiceController.delete);

// Preview calculation endpoint (optional, for real-time VAT preview)
router.post('/preview', invoiceController.previewCalculation);

export default router;
