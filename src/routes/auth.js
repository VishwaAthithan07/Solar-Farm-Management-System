const express = require('express');
const bcrypt = require('bcryptjs');
const config = require('../config/env');

const router = express.Router();

/**
 * POST /api/auth/login
 * Public endpoint for administrator login
 */
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    // Verify username against configured administrator
    if (username !== config.admin.username) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    // Verify password against configured bcrypt hash
    const isMatch = await bcrypt.compare(password, config.admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    // Regenerate session to prevent session fixation attacks
    req.session.regenerate((err) => {
      if (err) return next(err);

      req.session.user = {
        username: config.admin.username,
        displayName: config.admin.displayName,
        email: config.admin.email
      };

      req.session.save((saveErr) => {
        if (saveErr) return next(saveErr);
        return res.json({
          success: true,
          message: 'Login successful.',
          user: req.session.user
        });
      });
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/logout
 * Destroys administrator session
 */
router.post('/logout', (req, res, next) => {
  if (req.session) {
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie('solarfarm.sid');
      return res.json({ success: true, message: 'Logged out successfully.' });
    });
  } else {
    return res.json({ success: true, message: 'Already logged out.' });
  }
});

/**
 * GET /api/auth/me
 * Retrieves currently logged-in administrator profile
 */
router.get('/me', (req, res) => {
  if (req.session && req.session.user) {
    return res.json({
      authenticated: true,
      user: req.session.user
    });
  }
  return res.json({
    authenticated: false,
    user: null
  });
});

module.exports = router;
