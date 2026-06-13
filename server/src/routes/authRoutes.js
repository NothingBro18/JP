const express = require('express');
const { registerRules, loginRules } = require('../validators/authValidator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const { register, login, refresh, logout, getMe } = require('../controllers/authController');

const router = express.Router();

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', authenticate, getMe);

module.exports = router;
