const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const fs = require('fs');
const path = require('path');
const app = require('../server');

test('Frontend static assets and HTML pages integrity', async (t) => {
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(() => {
    server.close();
  });

  const expectedPages = [
    'login.html',
    'index.html',
    'profile.html',
    'substations.html',
    'arrays.html',
    'feeds.html',
    'panels.html',
    'inverters.html',
    'maintenance.html',
    'energy.html'
  ];

  // 1. Verify all 10 HTML files exist on disk
  for (const page of expectedPages) {
    const filePath = path.join(__dirname, '../public', page);
    assert.equal(fs.existsSync(filePath), true, `File missing: public/${page}`);

    const content = fs.readFileSync(filePath, 'utf8');
    assert.ok(content.includes('/css/styles.css'), `${page} must include styles.css`);
    assert.ok(content.includes('/js/api.js'), `${page} must include api.js`);
    if (page !== 'login.html') {
      assert.ok(content.includes('/js/ui.js'), `${page} must include ui.js`);
    }
  }

  // 2. Verify all 10 pages are served over HTTP with 200 OK
  for (const page of expectedPages) {
    const res = await fetch(`${baseUrl}/${page}`);
    assert.equal(res.status, 200, `Failed to serve /${page}`);
    const contentType = res.headers.get('content-type');
    assert.ok(contentType.includes('text/html'), `Expected text/html for /${page}`);
  }

  // 3. Verify root / serves index.html
  const rootRes = await fetch(`${baseUrl}/`);
  assert.equal(rootRes.status, 200);

  // 4. Verify CSS and JS assets are served over HTTP with 200 OK
  const assets = [
    '/css/styles.css',
    '/js/api.js',
    '/js/ui.js',
    '/js/chart.js'
  ];

  for (const asset of assets) {
    const res = await fetch(`${baseUrl}${asset}`);
    assert.equal(res.status, 200, `Failed to serve asset ${asset}`);
  }

  // 5. Verify database scripts align with schema & seed specifications
  const schemaSql = fs.readFileSync(path.join(__dirname, '../database/01_schema.sql'), 'utf8');
  assert.ok(schemaSql.includes('location VARCHAR(100)'), 'SUBSTATION.location must be VARCHAR(100)');
  assert.ok(schemaSql.includes('UNIQUE (array_id)'), 'POWER_GRID_FEED must have UNIQUE (array_id)');
  assert.ok(schemaSql.includes('feed_id VARCHAR(20) NOT NULL'), 'MAINTENANCE_RECORD must reference feed_id');

  const seedSql = fs.readFileSync(path.join(__dirname, '../database/02_seed_data.sql'), 'utf8');
  assert.ok(seedSql.includes("'MNT-004', 'FED-904', '2026-04-11'"), 'MNT-004 date must be 2026-04-11');
  assert.ok(seedSql.includes("'FED-905', 'Apex Nexus Link', 230, 24.80, 7205"), 'FED-905 must link to array 7205');
});
