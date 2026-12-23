import type { EducationItem, ProjectItem } from '../data/portfolioData';

export interface DriveDocItem {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface DocTextRun {
  textRun?: {
    content?: string;
  };
}

export interface DocParagraph {
  paragraphStyle?: {
    namedStyleType?: string;
  };
  bullet?: Record<string, unknown>;
  elements?: DocTextRun[];
}

export interface DocStructuralElement {
  startIndex?: number;
  endIndex?: number;
  paragraph?: DocParagraph;
  table?: {
    tableRows?: Array<{
      tableCells?: Array<{
        content?: DocStructuralElement[];
      }>;
    }>;
  };
}

export interface GoogleDocResource {
  documentId: string;
  title: string;
  body?: {
    content?: DocStructuralElement[];
  };
}

export interface ParsedDocBlock {
  kind: 'title' | 'heading' | 'subheading' | 'bullet' | 'paragraph';
  text: string;
}

/**
 * Escapes single quotes and backslashes for Google Drive `q` queries.
 */
export function escapeDriveQueryValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

/**
 * Builds the Drive API v3 `q` parameter to list non-trashed Google Docs.
 */
export function buildDocsListQuery(searchTerm: string): string {
  const base = "mimeType = 'application/vnd.google-apps.document' and trashed = false";
  const trimmed = searchTerm.trim();
  if (!trimmed) return base;
  return `${base} and name contains '${escapeDriveQueryValue(trimmed)}'`;
}

function extractParagraphText(paragraph: DocParagraph | undefined): string {
  if (!paragraph?.elements) return '';
  return paragraph.elements
    .map((el) => el.textRun?.content ?? '')
    .join('')
    .replace(/\r?\n$/, '');
}

/**
 * Converts Google Docs structural elements into renderable typed blocks.
 */
export function parseGoogleDocBlocks(doc: GoogleDocResource): ParsedDocBlock[] {
  const content = doc.body?.content ?? [];
  const blocks: ParsedDocBlock[] = [];

  for (const el of content) {
    if (el.paragraph) {
      const text = extractParagraphText(el.paragraph).trim();
      if (!text) continue;
      const styleType = el.paragraph.paragraphStyle?.namedStyleType ?? 'NORMAL_TEXT';

      if (styleType === 'TITLE') {
        blocks.push({ kind: 'title', text });
      } else if (styleType === 'HEADING_1' || styleType === 'HEADING_2') {
        blocks.push({ kind: 'heading', text });
      } else if (styleType === 'HEADING_3' || styleType === 'HEADING_4' || styleType === 'SUBTITLE') {
        blocks.push({ kind: 'subheading', text });
      } else if (el.paragraph.bullet) {
        blocks.push({ kind: 'bullet', text });
      } else {
        blocks.push({ kind: 'paragraph', text });
      }
    } else if (el.table?.tableRows) {
      for (const row of el.table.tableRows) {
        const cellTexts = (row.tableCells ?? []).map((cell) =>
          (cell.content ?? [])
            .map((c) => extractParagraphText(c.paragraph).trim())
            .filter(Boolean)
            .join(' ')
        );
        const line = cellTexts.filter(Boolean).join(' | ');
        if (line) {
          blocks.push({ kind: 'paragraph', text: line });
        }
      }
    }
  }

  return blocks;
}

/**
 * Returns plain text body of a Google Doc suitable for editing in a textarea.
 */
export function extractGoogleDocPlainText(doc: GoogleDocResource): string {
  const content = doc.body?.content ?? [];
  const chunks: string[] = [];

  for (const el of content) {
    if (el.paragraph) {
      chunks.push(extractParagraphText(el.paragraph));
    }
  }

  return chunks.join('\n').trimEnd();
}

/**
 * Computes the last valid insertion index in a Google Doc body.
 * Google Docs forbids inserting at or after the final trailing newline index.
 */
export function getDocumentEndIndex(doc: GoogleDocResource): number {
  const content = doc.body?.content ?? [];
  if (content.length === 0) return 1;
  const last = content[content.length - 1];
  const endIndex = last.endIndex ?? 2;
  return Math.max(1, endIndex - 1);
}

/**
 * Builds Docs API batchUpdate requests to append text at the end of a document.
 */
export function buildAppendRequests(
  doc: GoogleDocResource,
  textToAppend: string
): Array<Record<string, unknown>> {
  const trimmed = textToAppend.trim();
  if (!trimmed) {
    throw new Error('Enter text to append to the document.');
  }
  const endIndex = getDocumentEndIndex(doc);
  const existing = extractGoogleDocPlainText(doc);
  const prefix = existing.length > 0 ? '\n\n' : '';
  return [
    {
      insertText: {
        location: { index: endIndex },
        text: `${prefix}${trimmed}\n`,
      },
    },
  ];
}

/**
 * Builds Docs API batchUpdate requests to replace the entire body content of a doc.
 */
export function buildReplaceBodyRequests(
  doc: GoogleDocResource,
  newBodyText: string
): Array<Record<string, unknown>> {
  const requests: Array<Record<string, unknown>> = [];
  const endIndex = getDocumentEndIndex(doc);

  if (endIndex > 1) {
    requests.push({
      deleteContentRange: {
        range: {
          startIndex: 1,
          endIndex,
        },
      },
    });
  }

  if (newBodyText.length > 0) {
    requests.push({
      insertText: {
        location: { index: 1 },
        text: newBodyText,
      },
    });
  }

  return requests;
}

export function formatResumeForGoogleDoc(params: {
  name: string;
  email: string;
  phone: string;
  projects: ProjectItem[];
  education: EducationItem[];
  coursework: string[];
}): string {
  const projectLines = params.projects.map(
    (p) =>
      `${p.title} (${p.year})\nTech: ${p.technologies.join(', ')}\n${p.shortDescription}\nHighlights: ${p.learnings.join('; ')}`
  );
  const eduLines = params.education.map(
    (e) => `${e.degree} — ${e.institution}, ${e.location} (${e.period})\n${e.highlights}`
  );

  return [
    params.name,
    `Postgraduate (2026–2029) | Fresher | ${params.phone} | ${params.email}`,
    '',
    'CAREER OBJECTIVE',
    'Entry-level software engineer seeking a full-time developer role to apply strong foundations in Python, JavaScript, React, and application security while learning from an experienced engineering team.',
    '',
    'PROJECTS',
    projectLines.join('\n\n'),
    '',
    'EDUCATION',
    eduLines.join('\n\n'),
    '',
    'TECHNICAL SKILLS',
    'Python, JavaScript (ES6+), TypeScript, Java, SQL, HTML5, CSS3, Tailwind CSS, React, Node.js, Express, AES Encryption, LSB Steganography, Git & GitHub',
    '',
    'RELEVANT COURSEWORK',
    params.coursework.join(', '),
  ].join('\n');
}

export function formatLinkedInPostDraft(portfolioUrl: string): string {
  const url = portfolioUrl || 'https://your-portfolio-link.com';
  return [
    'Excited to share my software engineering portfolio!',
    '',
    'As a postgraduate candidate (2026–2029) preparing for entry-level Software Engineer, Full-Stack Developer, and Application Security roles, I built interactive live demos right inside my portfolio so you can try my work directly:',
    '',
    '1. Cryptography & Steganography Suite — Encrypt messages with AES-256-GCM and hide them inside lossless PNG pixels (LSB).',
    '2. URL Analyzer — Safely inspect links for phishing heuristics, IP hosts, punycode traps, and suspicious structure.',
    '3. Petis Care — A responsive pet wellness tracker for daily routines and vaccination logs.',
    '',
    `Explore it live: ${url}`,
    '',
    'Feedback, referrals, and opportunities are always welcome!',
    '',
    '#SoftwareEngineering #Fresher #WebDevelopment #Cybersecurity #Python #JavaScript #React',
  ].join('\n');
}
