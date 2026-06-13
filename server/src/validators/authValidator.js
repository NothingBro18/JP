const { body } = require('express-validator');

const registerRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .notEmpty()
    .withMessage('Role is required')
    .isIn(['student', 'company'])
    .withMessage('Role must be student or company'),

  // Student fields
  body('profileData.rollNumber')
    .if(body('role').equals('student'))
    .trim()
    .notEmpty()
    .withMessage('Roll number is required'),
  body('profileData.department')
    .if(body('role').equals('student'))
    .trim()
    .notEmpty()
    .withMessage('Department is required'),
  body('profileData.semester')
    .if(body('role').equals('student'))
    .notEmpty()
    .withMessage('Semester is required')
    .isInt({ min: 1, max: 8 })
    .withMessage('Semester must be between 1 and 8'),
  body('profileData.cgpa')
    .if(body('role').equals('student'))
    .notEmpty()
    .withMessage('CGPA is required')
    .isFloat({ min: 0, max: 10 })
    .withMessage('CGPA must be between 0 and 10'),

  // Company fields
  body('profileData.companyName')
    .if(body('role').equals('company'))
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ min: 2 })
    .withMessage('Company name must be at least 2 characters'),
];

const loginRules = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

module.exports = { registerRules, loginRules };
