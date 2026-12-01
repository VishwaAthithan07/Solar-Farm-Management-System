const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');

test('Bcrypt password verification matches correct password', async () => {
  const plainPassword = 'secureAdminPassword2026';
  const hash = await bcrypt.hash(plainPassword, 10);

  const isMatch = await bcrypt.compare(plainPassword, hash);
  assert.equal(isMatch, true);
});

test('Bcrypt password verification rejects incorrect password', async () => {
  const plainPassword = 'correctPassword';
  const hash = await bcrypt.hash(plainPassword, 10);

  const isMatch = await bcrypt.compare('wrongPassword', hash);
  assert.equal(isMatch, false);
});
