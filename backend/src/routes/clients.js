import express from 'express';
import clientController from '../controllers/clientController.js';
import authMiddleware from '../middleware/auth.js';
import { clientValidation } from '../middleware/validation.js';

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

router.post('/', clientValidation.create, clientController.create);
router.get('/', clientController.getAll);
router.get('/:id', clientController.getById);
router.put('/:id', clientValidation.update, clientController.update);
router.delete('/:id', clientController.delete);

export default router;
