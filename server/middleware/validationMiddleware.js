const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

const validateRegister = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  handleValidationErrors
];

const validateLogin = [
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

const validateReport = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('abstract').trim().notEmpty().withMessage('Abstract is required').isLength({ max: 2000 }),
  body('author').trim().notEmpty().withMessage('Author is required'),
  body('domain').notEmpty().withMessage('Domain is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('year').isInt({ min: 2000, max: new Date().getFullYear() }).withMessage('Valid year required'),
  handleValidationErrors
];

module.exports = { validateRegister, validateLogin, validateReport, handleValidationErrors };
