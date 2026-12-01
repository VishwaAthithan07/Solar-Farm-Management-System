const test = require('node:test');
const assert = require('node:assert/strict');
const { requireAuth } = require('../src/middleware/auth');
const errorHandler = require('../src/middleware/errorHandler');

test('requireAuth allows authenticated session', () => {
  let calledNext = false;
  const req = { session: { user: { username: 'admin' } } };
  const res = {};
  const next = () => { calledNext = true; };

  requireAuth(req, res, next);
  assert.equal(calledNext, true);
});

test('requireAuth returns 401 when unauthenticated', () => {
  let statusCode = null;
  let jsonResponse = null;
  const req = { session: null };
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      jsonResponse = payload;
      return this;
    }
  };
  const next = () => {};

  requireAuth(req, res, next);
  assert.equal(statusCode, 401);
  assert.ok(jsonResponse.error.includes('Authentication required'));
});

test('errorHandler translates MySQL duplicate entry (ER_DUP_ENTRY)', () => {
  let statusCode = null;
  let jsonResponse = null;
  const err = { code: 'ER_DUP_ENTRY', message: 'Duplicate entry' };
  const req = { method: 'POST', url: '/api/substations' };
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      jsonResponse = payload;
      return this;
    }
  };

  errorHandler(err, req, res, () => {});
  assert.equal(statusCode, 409);
  assert.ok(jsonResponse.error.includes('Conflict'));
});

test('errorHandler translates MySQL foreign key restriction (ER_ROW_IS_REFERENCED_2)', () => {
  let statusCode = null;
  let jsonResponse = null;
  const err = { code: 'ER_ROW_IS_REFERENCED_2', message: 'Row is referenced' };
  const req = { method: 'DELETE', url: '/api/arrays/7201' };
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      jsonResponse = payload;
      return this;
    }
  };

  errorHandler(err, req, res, () => {});
  assert.equal(statusCode, 409);
  assert.ok(jsonResponse.error.includes('Cannot delete'));
});

test('errorHandler translates connection failure (ECONNREFUSED)', () => {
  let statusCode = null;
  let jsonResponse = null;
  const err = { code: 'ECONNREFUSED', message: 'Connection refused' };
  const req = { method: 'GET', url: '/api/health' };
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      jsonResponse = payload;
      return this;
    }
  };

  errorHandler(err, req, res, () => {});
  assert.equal(statusCode, 503);
  assert.ok(jsonResponse.error.includes('Database connection unavailable'));
});
