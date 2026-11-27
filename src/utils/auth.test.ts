import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeHttpsUrl, verifyAdminCredentials } from './auth';

test('verifyAdminCredentials prioritizes configured environment variables', async () => {
  const valid = await verifyAdminCredentials(
    'directora@educaciondigital.cl',
    'ClaveSegura2026!',
    'directora@educaciondigital.cl',
    'ClaveSegura2026!'
  );
  assert.equal(valid, true);

  const invalid = await verifyAdminCredentials(
    'admin@eduinclusion.cl',
    'edu2026',
    'directora@educaciondigital.cl',
    'ClaveSegura2026!'
  );
  assert.equal(invalid, false);
});

test('verifyAdminCredentials rejects empty or incorrect inputs', async () => {
  assert.equal(await verifyAdminCredentials('', ''), false);
  assert.equal(
    await verifyAdminCredentials('otro@dominio.cl', 'incorrecta', '', ''),
    false
  );
});

test('sanitizeHttpsUrl allows https links and rejects unsafe schemes', () => {
  assert.equal(
    sanitizeHttpsUrl('https://meet.google.com/abc-defg-hij'),
    'https://meet.google.com/abc-defg-hij'
  );
  assert.equal(sanitizeHttpsUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeHttpsUrl('http://insecure.example.com'), '');
  assert.equal(sanitizeHttpsUrl(''), '');
});
