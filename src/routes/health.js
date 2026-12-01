const express = require('express');
const { testConnection } = require('../config/db');

const router = express.Router();

/**
 * GET /api/health
 * Harmless health check endpoint
 */
router.get('/health', async (req, res) => {
  const dbStatus = await testConnection();

  res.json({
    status: dbStatus.ok ? 'healthy' : 'degraded',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: {
      connected: dbStatus.ok,
      message: dbStatus.ok ? 'Connected to MySQL' : 'Database connection unavailable'
    }
  });
});

module.exports = router;
