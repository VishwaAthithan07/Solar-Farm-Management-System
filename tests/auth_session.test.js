const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const bcrypt = require('bcryptjs');
const app = require('../server');
const config = require('../src/config/env');

test('Authentication flow: login, me, and logout', async (t) => {
  // Use isolated test credentials so the test passes regardless of custom .env passwords
  const originalHash = config.admin.passwordHash;
  const testPassword = 'testAdminPassword2026';
  config.admin.passwordHash = await bcrypt.hash(testPassword, 10);

  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(() => {
    config.admin.passwordHash = originalHash;
    server.close();
  });

  // 1. Wrong credentials fail with 401
  const failRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: config.admin.username, password: 'wrongPassword' })
  });
  assert.equal(failRes.status, 401);
  const failJson = await failRes.json();
  assert.equal(failJson.error, 'Invalid username or password.');

  // 2. Correct credentials succeed
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: config.admin.username, password: testPassword })
  });
  assert.equal(loginRes.status, 200);
  const loginJson = await loginRes.json();
  assert.equal(loginJson.success, true);
  assert.equal(loginJson.user.username, config.admin.username);

  // Extract session cookie
  const cookieHeader = loginRes.headers.get('set-cookie');
  assert.ok(cookieHeader, 'Expected set-cookie header');
  const sessionCookie = cookieHeader.split(';')[0];
  assert.ok(sessionCookie.startsWith('solarfarm.sid='));

  // 3. /api/auth/me returns authenticated admin profile with cookie
  const meRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { 'Cookie': sessionCookie }
  });
  assert.equal(meRes.status, 200);
  const meJson = await meRes.json();
  assert.equal(meJson.authenticated, true);
  assert.equal(meJson.user.username, config.admin.username);

  // 4. Logout invalidates session
  const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { 'Cookie': sessionCookie }
  });
  assert.equal(logoutRes.status, 200);
  const logoutJson = await logoutRes.json();
  assert.equal(logoutJson.success, true);

  // 5. /api/auth/me returns unauthenticated after logout
  const postLogoutMe = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { 'Cookie': sessionCookie }
  });
  assert.equal(postLogoutMe.status, 200);
  const postLogoutJson = await postLogoutMe.json();
  assert.equal(postLogoutJson.authenticated, false);
});
