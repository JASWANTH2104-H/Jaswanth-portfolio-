import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDocsListQuery,
  escapeDriveQueryValue,
  parseGoogleDocBlocks,
  extractGoogleDocPlainText,
  getDocumentEndIndex,
  buildAppendRequests,
  buildReplaceBodyRequests,
  formatResumeForGoogleDoc,
  formatLinkedInPostDraft,
  type GoogleDocResource,
} from './googleDocsParser';
import { PROJECTS, EDUCATION, CORE_COURSEWORK, CONTACT_INFO } from '../data/portfolioData';

const SAMPLE_DOC: GoogleDocResource = {
  documentId: 'doc-123',
  title: 'Sample Portfolio Doc',
  body: {
    content: [
      {
        startIndex: 1,
        endIndex: 14,
        paragraph: {
          paragraphStyle: { namedStyleType: 'TITLE' },
          elements: [{ textRun: { content: 'Hello World!\n' } }],
        },
      },
      {
        startIndex: 14,
        endIndex: 25,
        paragraph: {
          paragraphStyle: { namedStyleType: 'HEADING_1' },
          elements: [{ textRun: { content: 'Section 1\n' } }],
        },
      },
      {
        startIndex: 25,
        endIndex: 37,
        paragraph: {
          bullet: {},
          elements: [{ textRun: { content: 'First item\n' } }],
        },
      },
    ],
  },
};

test('escapeDriveQueryValue and buildDocsListQuery handle quotes and empty search', () => {
  assert.equal(escapeDriveQueryValue("Jaswanth's CV"), "Jaswanth\\'s CV");
  assert.equal(
    buildDocsListQuery(''),
    "mimeType = 'application/vnd.google-apps.document' and trashed = false"
  );
  assert.equal(
    buildDocsListQuery("O'Brien"),
    "mimeType = 'application/vnd.google-apps.document' and trashed = false and name contains 'O\\'Brien'"
  );
});

test('parseGoogleDocBlocks maps styles and bullets accurately', () => {
  const blocks = parseGoogleDocBlocks(SAMPLE_DOC);
  assert.deepEqual(blocks, [
    { kind: 'title', text: 'Hello World!' },
    { kind: 'heading', text: 'Section 1' },
    { kind: 'bullet', text: 'First item' },
  ]);
});

test('extractGoogleDocPlainText and getDocumentEndIndex compute valid indices', () => {
  assert.equal(
    extractGoogleDocPlainText(SAMPLE_DOC),
    'Hello World!\nSection 1\nFirst item'
  );
  assert.equal(getDocumentEndIndex(SAMPLE_DOC), 36);
  assert.equal(getDocumentEndIndex({ documentId: 'empty', title: 'Empty' }), 1);
});

test('buildAppendRequests inserts cleanly before final newline and rejects blanks', () => {
  const reqs = buildAppendRequests(SAMPLE_DOC, 'Appended line');
  assert.deepEqual(reqs, [
    {
      insertText: {
        location: { index: 36 },
        text: '\n\nAppended line\n',
      },
    },
  ]);

  assert.throws(() => buildAppendRequests(SAMPLE_DOC, '   '), /Enter text to append/);
});

test('buildReplaceBodyRequests clears existing range and inserts new text', () => {
  const reqs = buildReplaceBodyRequests(SAMPLE_DOC, 'Fresh content');
  assert.deepEqual(reqs, [
    {
      deleteContentRange: {
        range: { startIndex: 1, endIndex: 36 },
      },
    },
    {
      insertText: {
        location: { index: 1 },
        text: 'Fresh content',
      },
    },
  ]);
});

test('formatResumeForGoogleDoc and formatLinkedInPostDraft include portfolio details', () => {
  const resume = formatResumeForGoogleDoc({
    name: 'Jaswanth Seemala',
    email: CONTACT_INFO.email,
    phone: CONTACT_INFO.phoneDisplay,
    projects: PROJECTS,
    education: EDUCATION,
    coursework: CORE_COURSEWORK,
  });
  assert.ok(resume.includes('Jaswanth Seemala'));
  assert.ok(resume.includes('URL Analyzer'));
  assert.ok(resume.includes('Petis Care'));

  const post = formatLinkedInPostDraft('https://example.com');
  assert.ok(post.includes('https://example.com'));
  assert.ok(post.includes('Cryptography & Steganography Suite'));
});
