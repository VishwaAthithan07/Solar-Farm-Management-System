const express = require('express');
const session = require('express-session');
const path = require('path');
const config = require('./src/config/env');
const errorHandler = require('./src/middleware/errorHandler');

// Route handlers
const healthRoutes = require('./src/routes/health');
const authRoutes = require('./src/routes/auth');
const dashboardRoutes = require('./src/routes/dashboard');
const substationRoutes = require('./src/routes/substations');
const arrayRoutes = require('./src/routes/arrays');
const feedRoutes = require('./src/routes/feeds');
const panelRoutes = require('./src/routes/panels');
const inverterRoutes = require('./src/routes/inverters');
const maintenanceRoutes = require('./src/routes/maintenance');
const energyRoutes = require('./src/routes/energy');

const app = express();

// Parse JSON and URL-encoded request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
  name: 'solarfarm.sid',
  secret: config.session.secret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false, // Set to false for local development at http://localhost:3000
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000 // 24-hour session
  }
}));

// Serve static frontend assets from public/
app.use(express.static(path.join(__dirname, 'public')));

// Public health and authentication routes
app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);

// Protected domain and dashboard API routes
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/substations', substationRoutes);
app.use('/api/arrays', arrayRoutes);
app.use('/api/feeds', feedRoutes);
app.use('/api/panels', panelRoutes);
app.use('/api/inverters', inverterRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/energy', energyRoutes);

// Catch-all 404 handler for undefined API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: `Endpoint '${req.method} ${req.originalUrl}' not found.` });
});

// Central error handler
app.use(errorHandler);

// Start server when run directly
if (require.main === module) {
  const PORT = config.port;
  const server = app.listen(PORT, 'localhost', () => {
    console.log(`========================================================`);
    console.log(` Renewable Solar Farm Management System Backend`);
    console.log(` Server running locally at: http://localhost:${PORT}`);
    console.log(` Health check: http://localhost:${PORT}/api/health`);
    console.log(`========================================================`);
  });

  // Graceful shutdown handling
  process.on('SIGINT', () => {
    console.log('\nGracefully shutting down...');
    server.close(() => {
      console.log('Server closed.');
      process.exit(0);
    });
  });
}

module.exports = app;
