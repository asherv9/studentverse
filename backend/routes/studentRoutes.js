const express = require('express');
const { body, param } = require('express-validator');
const {
  getStudents,
  getStudentStats,
  getStudentById,
  createStudent,
  replaceStudent,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const router = express.Router();

const studentBodyRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Student name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('rollNumber')
    .trim()
    .notEmpty()
    .withMessage('Roll number is required')
    .isLength({ min: 2, max: 30 })
    .withMessage('Roll number must be between 2 and 30 characters'),
  body('email').trim().isEmail().withMessage('Please enter a valid student email').normalizeEmail(),
  body('marks')
    .isArray({ min: 1 })
    .withMessage('Marks must be a non-empty array of subject and score'),
  body('marks.*.subject')
    .trim()
    .notEmpty()
    .withMessage('Each mark entry must include a subject name'),
  body('marks.*.score')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Each mark score must be a number between 0 and 100'),
  body('enrolledAt').optional().isISO8601().withMessage('Invalid enrollment date format'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

const partialStudentRules = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('rollNumber')
    .optional()
    .trim()
    .isLength({ min: 2, max: 30 })
    .withMessage('Roll number must be between 2 and 30 characters'),
  body('email').optional().trim().isEmail().withMessage('Please enter a valid student email').normalizeEmail(),
  body('marks')
    .optional()
    .isArray({ min: 1 })
    .withMessage('Marks must be a non-empty array of subject and score'),
  body('marks.*.subject')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Each mark entry must include a subject name'),
  body('marks.*.score')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Each mark score must be a number between 0 and 100'),
  body('enrolledAt').optional().isISO8601().withMessage('Invalid enrollment date format'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

const idParamRule = [param('id').isMongoId().withMessage('Invalid student ID format')];

router.use(protect);

router.get('/stats', getStudentStats);
router.get('/', getStudents);
router.get('/:id', idParamRule, handleValidationErrors, getStudentById);
router.post('/', studentBodyRules, handleValidationErrors, createStudent);
router.put('/:id', [...idParamRule, ...studentBodyRules], handleValidationErrors, replaceStudent);
router.patch('/:id', [...idParamRule, ...partialStudentRules], handleValidationErrors, updateStudent);
router.delete('/:id', idParamRule, handleValidationErrors, deleteStudent);

module.exports = router;
