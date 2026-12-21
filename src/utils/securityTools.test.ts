import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeUrl,
  embedPayloadInRgba,
  extractPayloadFromRgba,
  encryptMessageAes,
  decryptMessageAes,
} from './securityTools';

test('analyzeUrl rejects empty and malformed input', () => {
  const empty = analyzeUrl('   ');
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  const bad = analyzeUrl('http://[::1');
  assert.equal(bad.valid, false);
});

test('analyzeUrl marks clean HTTPS URL as Low Risk', () => {
  const res = analyzeUrl('https://github.com/jaswanthseemala');
  assert.equal(res.valid, true);
  assert.equal(res.protocol, 'https:');
  assert.equal(res.hostname, 'github.com');
  assert.equal(res.verdict, 'Low Risk');
  assert.equal(res.riskScore, 0);
});

test('analyzeUrl flags phishing heuristics (HTTP + IP + @ + keywords)', () => {
  const res = analyzeUrl('http://secure-login@192.168.1.10/verify-account/password?next=reset');
  assert.equal(res.valid, true);
  assert.equal(res.verdict, 'High Risk');
  assert.ok(res.riskScore >= 50);
  const ids = res.findings.map((f) => f.id);
  assert.ok(ids.includes('http-insecure'));
  assert.ok(ids.includes('ip-host'));
  assert.ok(ids.includes('at-symbol'));
});

test('analyzeUrl flags punycode and URL shorteners', () => {
  const puny = analyzeUrl('https://xn--pypal-4ve.com/signin');
  assert.ok(puny.findings.some((f) => f.id === 'punycode'));

  const short = analyzeUrl('https://bit.ly/3xAbCdE');
  assert.ok(short.findings.some((f) => f.id === 'shortener'));
});

test('LSB steganography embeds and extracts payload cleanly while ignoring alpha', () => {
  // 200 pixels * 3 RGB bits = 600 bits = 75 bytes capacity
  const rgba = new Uint8ClampedArray(200 * 4);
  for (let i = 0; i < rgba.length; i++) {
    rgba[i] = i % 4 === 3 ? 255 : (i * 17) % 256;
  }

  const secret = new TextEncoder().encode('Hello Jaswanth!');
  const stego = embedPayloadInRgba(rgba, secret);

  // Alpha channel must remain completely untouched
  for (let i = 3; i < stego.length; i += 4) {
    assert.equal(stego[i], 255);
  }

  const extracted = extractPayloadFromRgba(stego);
  assert.deepEqual(extracted, secret);
});

test('LSB steganography rejects non-stego image and oversized payload', () => {
  const tinyRgba = new Uint8ClampedArray(10 * 4);
  assert.throws(() => extractPayloadFromRgba(tinyRgba), /too small/);

  const blankRgba = new Uint8ClampedArray(40 * 4);
  assert.throws(() => extractPayloadFromRgba(blankRgba), /No encrypted hidden message/);
  assert.throws(
    () => embedPayloadInRgba(blankRgba, new Uint8Array(50)),
    /too large for this image/
  );
});

test('AES-256-GCM encrypts, decrypts, and rejects wrong password', async () => {
  const plaintext = 'Confidential security note for interview demo.';
  const encrypted = await encryptMessageAes(plaintext, 's3cr3tPass!');
  const decrypted = await decryptMessageAes(encrypted, 's3cr3tPass!');
  assert.equal(decrypted, plaintext);

  await assert.rejects(
    () => decryptMessageAes(encrypted, 'wrongPassword'),
    /incorrect password/i
  );
});

test('AES-256-GCM + LSB round-trip preserves dual-layer security message', async () => {
  const rgba = new Uint8ClampedArray(800 * 4);
  rgba.fill(180);
  const cipher = await encryptMessageAes('Dual layer payload test', 'myKey2026');
  const stego = embedPayloadInRgba(rgba, cipher);
  const extracted = extractPayloadFromRgba(stego);
  const result = await decryptMessageAes(extracted, 'myKey2026');
  assert.equal(result, 'Dual layer payload test');
});
