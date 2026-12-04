import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildCanonicalQrUrl,
  checkSourceQrEligibility,
  generatePublicCode,
  renderQrPngBuffer,
  renderQrSvg,
} from '../../src/services/qrService.js';

test('generatePublicCode produces unique 128-bit hex codes', () => {
  const a = generatePublicCode();
  const b = generatePublicCode();
  assert.match(a, /^[a-f0-9]{32}$/);
  assert.match(b, /^[a-f0-9]{32}$/);
  assert.notEqual(a, b);
});

test('buildCanonicalQrUrl enforces valid URL and HTTPS in production', () => {
  const code = generatePublicCode();
  const devUrl = buildCanonicalQrUrl(code, 'http://localhost:5173', false);
  assert.equal(devUrl, `http://localhost:5173/s/${code}`);

  const prodUrl = buildCanonicalQrUrl(code, 'https://watersafe.example.org', true);
  assert.equal(prodUrl, `https://watersafe.example.org/s/${code}`);

  assert.throws(() => buildCanonicalQrUrl(code, 'http://watersafe.example.org', true));
  assert.throws(() => buildCanonicalQrUrl(code, 'not-a-url', false));
  assert.throws(() => buildCanonicalQrUrl('bad-short-id', 'https://watersafe.example.org', true));
});

test('renderQrSvg and renderQrPngBuffer generate valid high-contrast QR images', async () => {
  const code = generatePublicCode();
  const url = buildCanonicalQrUrl(code, 'https://watersafe.example.org', true);

  const svg = await renderQrSvg(url);
  assert.ok(svg.includes('<svg'));

  const png = await renderQrPngBuffer(url);
  assert.ok(Buffer.isBuffer(png));
  assert.equal(png.subarray(0, 4).toString('hex'), '89504e47'); // PNG magic bytes
});

test('checkSourceQrEligibility rejects unverified, hidden, and missing sources', () => {
  assert.equal(checkSourceQrEligibility(null).eligible, false);
  assert.equal(
    checkSourceQrEligibility({
      sourceId: 'WSC-1',
      sourceName: 'Test',
      district: 'Nadia',
      sourceType: 'public_tube_well',
      identityVerificationStatus: 'pending',
      locationVisibility: 'exact',
    }).eligible,
    false
  );
  assert.equal(
    checkSourceQrEligibility({
      sourceId: 'WSC-1',
      sourceName: 'Test',
      district: 'Nadia',
      sourceType: 'public_tube_well',
      identityVerificationStatus: 'verified',
      locationVisibility: 'hidden',
    }).eligible,
    false
  );
  assert.equal(
    checkSourceQrEligibility({
      sourceId: 'WSC-1',
      sourceName: 'Test',
      district: 'Nadia',
      sourceType: 'public_tube_well',
      identityVerificationStatus: 'verified',
      locationVisibility: 'approximate',
    }).eligible,
    true
  );
});
