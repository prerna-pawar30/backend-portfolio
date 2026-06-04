const express = require('express');

// Auth routes
const authRouter = express.Router();
const { login, setup } = require('../controllers/authController');
authRouter.post('/login', login);
authRouter.post('/setup', setup);

// Analytics routes
const analyticsRouter = express.Router();
const { trackPageView, getAnalytics } = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');
analyticsRouter.post('/pageview', trackPageView);
analyticsRouter.get('/', protect, getAnalytics);

module.exports = { authRouter, analyticsRouter };
