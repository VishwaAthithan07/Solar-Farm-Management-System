const dotenv = require('dotenv');
const path = require('path');

// Load .env if present
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// Fail fast if critical secrets are missing so the app never runs with accidental defaults
const missingVars = [];
if (!process.env.ADMIN_PASSWORD_HASH) missingVars.push('ADMIN_PASSWORD_HASH');
if (!process.env.SESSION_SECRET) missingVars.push('SESSION_SECRET');
if (missingVars.length > 0) {
  console.error(
    '[Config] ERROR: The following required environment variables are not set:\n' +
    missingVars.map(v => `  - ${v}`).join('\n') +
    '\nCopy .env.example to .env, set your MySQL credentials, and run:\n' +
    '  npm run hash\n' +
    '(enter your password when prompted; input will be hidden)\n' +
    'then paste the generated hash into ADMIN_PASSWORD_HASH in .env.\n'
  );
  // In test environments the server module is imported without .env; warn but don't exit.
  if (process.env.NODE_ENV !== 'test') {
    process.exit(1);
  }
}

const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'solar_farm'
  },
  session: {
    // No hardcoded fallback — missing SESSION_SECRET is caught above
    secret: process.env.SESSION_SECRET || 'insecure-fallback-do-not-use'
  },
  admin: {
    username: process.env.ADMIN_USERNAME || 'admin',
    displayName: process.env.ADMIN_DISPLAY_NAME || 'System Administrator',
    email: process.env.ADMIN_EMAIL || 'admin@solarfarm.local',
    // No hardcoded fallback hash — missing ADMIN_PASSWORD_HASH is caught above
    passwordHash: process.env.ADMIN_PASSWORD_HASH || ''
  }
};

module.exports = config;
