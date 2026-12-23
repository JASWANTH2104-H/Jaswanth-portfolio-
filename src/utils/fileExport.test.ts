import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeFilename,
  buildDriveExportUrl,
  buildResumeText,
  buildResumeHtml,
  buildResumeDocxBlob,
  buildLinkedInDraftText,
} from './fileExport';

test('sanitizeFilename strips invalid path characters and handles empty names', () => {
  assert.equal(sanitizeFilename('Jaswanth / Resume: 2026?*'), 'Jaswanth_Resume_2026');
  assert.equal(sanitizeFilename('   '), 'document');
});

test('buildDriveExportUrl produces valid Drive v3 export URLs for every format', () => {
  const pdfUrl = buildDriveExportUrl('abc123', 'pdf');
  assert.ok(pdfUrl.includes('/files/abc123/export?'));
  assert.ok(pdfUrl.includes('application%2Fpdf'));

  const docxUrl = buildDriveExportUrl('abc123', 'docx');
  assert.ok(docxUrl.includes('wordprocessingml.document'));

  const txtUrl = buildDriveExportUrl('abc123', 'txt');
  assert.ok(txtUrl.includes('text%2Fplain'));
});

test('buildResumeText, buildResumeHtml, and buildLinkedInDraftText contain key details', () => {
  const txt = buildResumeText();
  assert.ok(txt.includes('Jaswanth Seemala'));
  assert.ok(txt.includes('Cryptography & Steganography Suite'));
  assert.ok(txt.includes('URL Analyzer'));
  assert.ok(txt.includes('Petis Care'));

  const html = buildResumeHtml();
  assert.ok(html.includes('<!doctype html>'));
  assert.ok(html.includes('Jaswanth Seemala'));
  assert.ok(html.includes('Cryptography &amp; Steganography Suite'));

  const post = buildLinkedInDraftText('https://portfolio.example.com');
  assert.ok(post.includes('https://portfolio.example.com'));
});

test('buildResumeDocxBlob returns a real non-empty DOCX ZIP binary', async () => {
  const blob = await buildResumeDocxBlob();
  assert.ok(blob.size > 1500, `Expected real DOCX size > 1500 bytes, got ${blob.size}`);
  const header = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  // Valid .docx files are ZIP archives starting with magic bytes "PK" (0x50 0x4B)
  assert.equal(header[0], 0x50);
  assert.equal(header[1], 0x4b);
});
