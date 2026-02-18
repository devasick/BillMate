import { body, param, validationResult } from 'express-validator';

const validate = (validations) => {
  return async (req, res, next) => {
    await Promise.all(validations.map(validation => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    return res.status(400).json({ 
      error: 'Validation error',
      details: errors.array() 
    });
  };
};

const authValidation = {
  register: validate([
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('fullName').trim().notEmpty()
  ]),
  login: validate([
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
  ])
};

const clientValidation = {
  create: validate([
    body('name').trim().notEmpty(),
    body('email').optional().isEmail().normalizeEmail()
  ]),
  update: validate([
    param('id').isInt(),
    body('name').optional().trim().notEmpty(),
    body('email').optional().isEmail().normalizeEmail()
  ])
};

const invoiceValidation = {
  create: validate([
    body('invoiceNumber').optional().trim().notEmpty(),
    body('issueDate').optional().isDate(),
    body('clientId').optional().isInt({ gt: 0 }),
    body('client_id').optional().isInt({ gt: 0 }),
    body('dueDate').isDate(),
    body('items').isArray({ min: 1 }),
    body('items.*.description').trim().notEmpty(),
    body('items.*.quantity').isFloat({ gt: 0 }),
    body('items.*.unitPrice').isFloat({ gt: 0 })
  ])
};

const proposalValidation = {
  create: validate([
    body('title').trim().notEmpty(),
    body('projectDescription').trim().isLength({ min: 20 })
  ])
};

export {
  authValidation,
  clientValidation,
  invoiceValidation,
  proposalValidation
};
