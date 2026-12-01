/**
 * Authentication Middleware
 * 
 * Verifies that an active administrator session exists.
 * Does not use database tables: checks express-session data set during login.
 */

function requireAuth(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.status(401).json({
    error: 'Authentication required. Please log in to access this resource.'
  });
}

module.exports = {
  requireAuth
};
