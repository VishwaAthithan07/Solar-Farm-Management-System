const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const app = require('../server');
const { pool } = require('../src/config/db');

test('Express app routes and route protection', async (t) => {
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(async () => {
    server.close();
    // Close the database pool so open socket handles do not keep the test runner process alive
    await pool.end().catch(() => {});
  });

  // 1. Health check is accessible publicly
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  const healthJson = await healthRes.json();
  assert.ok(healthJson.status);
  assert.ok(healthJson.database);

  // 2. All 7 domain collections and dashboard require authentication (401)
  const protectedPaths = [
    '/api/substations',
    '/api/arrays',
    '/api/feeds',
    '/api/panels',
    '/api/inverters',
    '/api/maintenance',
    '/api/energy',
    '/api/dashboard/summary',
    '/api/dashboard/energy',
    '/api/dashboard/maintenance'
  ];

  for (const path of protectedPaths) {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, 401, `Expected 401 for unauthenticated ${path}`);
    const body = await res.json();
    assert.ok(body.error.includes('Authentication required'));

    // Also verify mutating methods are blocked without auth
    const postRes = await fetch(`${baseUrl}${path}`, { method: 'POST' });
    assert.equal(postRes.status, 401, `Expected 401 for POST ${path}`);

    const putRes = await fetch(`${baseUrl}${path}/test-id`, { method: 'PUT' });
    assert.equal(putRes.status, 401, `Expected 401 for PUT ${path}/test-id`);

    const delRes = await fetch(`${baseUrl}${path}/test-id`, { method: 'DELETE' });
    assert.equal(delRes.status, 401, `Expected 401 for DELETE ${path}/test-id`);
  }

  // 3. GET /api/auth/me returns authenticated: false when logged out
  const meRes = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(meRes.status, 200);
  const meJson = await meRes.json();
  assert.equal(meJson.authenticated, false);

  // 4. Undefined API route returns 404
  const notFoundRes = await fetch(`${baseUrl}/api/unknown_route`);
  assert.equal(notFoundRes.status, 404);
  const notFoundJson = await notFoundRes.json();
  assert.ok(notFoundJson.error.includes('not found'));
});
