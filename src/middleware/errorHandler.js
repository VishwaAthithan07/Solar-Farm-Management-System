/**
 * Centralized Error Handling Middleware
 * 
 * Safely formats errors for API clients:
 * - Translates MySQL constraint violations into beginner-friendly messages
 * - Conceals sensitive database details, internal queries, and stack traces
 */

function errorHandler(err, req, res, next) {
  // Always log server-side for developer debugging
  console.error(`[Error] ${req.method} ${req.url}:`, err.message || err);

  // Custom validation or application errors with explicit status
  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }

  // Handle MySQL error codes
  if (err.code) {
    switch (err.code) {
      case 'ER_DUP_ENTRY':
        return res.status(409).json({
          error: 'Conflict: A record with this primary key or unique attribute already exists.'
        });

      case 'ER_ROW_IS_REFERENCED_2':
        return res.status(409).json({
          error: 'Cannot delete or modify record: Other database records depend on it.'
        });

      case 'ER_NO_REFERENCED_ROW_2':
        return res.status(400).json({
          error: 'Invalid reference: The referenced parent entity does not exist in the database.'
        });

      case 'ER_CHECK_CONSTRAINT_VIOLATED':
        return res.status(400).json({
          error: 'Validation failed: The provided data violates a database CHECK constraint.'
        });

      case 'ECONNREFUSED':
      case 'PROTOCOL_CONNECTION_LOST':
        return res.status(503).json({
          error: 'Database connection unavailable. Please check that MySQL is running.'
        });

      default:
        // Mask other database internals
        return res.status(500).json({
          error: 'A database error occurred while processing your request.'
        });
    }
  }

  // Generic internal server error
  return res.status(500).json({
    error: 'Internal server error. Please try again later.'
  });
}

module.exports = errorHandler;
