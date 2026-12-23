import {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  BorderStyle,
} from 'docx';
import {
  CONTACT_INFO,
  CORE_COURSEWORK,
  EDUCATION,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/portfolioData';
import { formatLinkedInPostDraft, formatResumeForGoogleDoc } from './googleDocsParser';

export type DocExportFormat = 'pdf' | 'docx' | 'txt' | 'html';

export interface ExportFormatSpec {
  id: DocExportFormat;
  label: string;
  extension: string;
  mimeType: string;
}

export const DRIVE_EXPORT_FORMATS: ExportFormatSpec[] = [
  {
    id: 'pdf',
    label: 'PDF',
    extension: 'pdf',
    mimeType: 'application/pdf',
  },
  {
    id: 'docx',
    label: 'Word (.docx)',
    extension: 'docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
  {
    id: 'txt',
    label: 'Plain Text (.txt)',
    extension: 'txt',
    mimeType: 'text/plain',
  },
  {
    id: 'html',
    label: 'HTML (.html)',
    extension: 'html',
    mimeType: 'text/html',
  },
];

export function sanitizeFilename(rawName: string, fallback = 'document'): string {
  const cleaned = rawName
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^[._]+|[._]+$/g, '');
  return cleaned ? cleaned.slice(0, 80) : fallback;
}

export function buildDriveExportUrl(fileId: string, format: DocExportFormat): string {
  const spec = DRIVE_EXPORT_FORMATS.find((f) => f.id === format);
  if (!spec) {
    throw new Error(`Unsupported export format: ${format}`);
  }
  const params = new URLSearchParams({ mimeType: spec.mimeType });
  return `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/export?${params.toString()}`;
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildResumeText(): string {
  return formatResumeForGoogleDoc({
    name: 'Jaswanth Seemala',
    email: CONTACT_INFO.email,
    phone: CONTACT_INFO.phoneDisplay,
    projects: PROJECTS,
    education: EDUCATION,
    coursework: CORE_COURSEWORK,
  });
}

export function buildLinkedInDraftText(portfolioUrl = ''): string {
  return formatLinkedInPostDraft(portfolioUrl);
}

export function buildResumeHtml(): string {
  const projectsHtml = PROJECTS.map(
    (p) => `
      <div class="item">
        <div class="row">
          <strong>${escapeHtml(p.title)}</strong>
          <span class="mono">${escapeHtml(p.year)}</span>
        </div>
        <div class="tech">${escapeHtml(p.technologies.join(' · '))}</div>
        <p>${escapeHtml(p.shortDescription)}</p>
        <ul>${p.learnings.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>
      </div>`
  ).join('');

  const eduHtml = EDUCATION.map(
    (e) => `
      <div class="item">
        <div class="row">
          <strong>${escapeHtml(e.degree)}</strong>
          <span class="mono">${escapeHtml(e.period)}</span>
        </div>
        <div class="tech">${escapeHtml(e.institution)} · ${escapeHtml(e.location)}</div>
        <p>${escapeHtml(e.highlights)}</p>
      </div>`
  ).join('');

  const skillsHtml = SKILL_GROUPS.map(
    (s) =>
      `<p><strong>${escapeHtml(s.title)}:</strong> ${escapeHtml(s.items.join(', '))}</p>`
  ).join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Jaswanth Seemala — Resume</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #111113; max-width: 780px; margin: 32px auto; padding: 0 24px; line-height: 1.5; }
    header { border-bottom: 2px solid #111113; padding-bottom: 12px; margin-bottom: 20px; }
    h1 { margin: 0; font-size: 26px; }
    .meta { margin-top: 6px; font-size: 13px; color: #52525b; }
    h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.06em; color: #2563EB; border-bottom: 1px solid #e4e4e7; padding-bottom: 4px; margin: 22px 0 10px; }
    .item { margin-bottom: 14px; }
    .row { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
    .mono { font-family: monospace; font-size: 12px; color: #52525b; }
    .tech { font-size: 12px; color: #52525b; margin: 2px 0 4px; }
    p, li { font-size: 13px; margin: 4px 0; }
    ul { margin: 4px 0 0 18px; padding: 0; }
  </style>
</head>
<body>
  <header>
    <h1>Jaswanth Seemala</h1>
    <div class="meta">Postgraduate (2026–2029) · Fresher · ${escapeHtml(CONTACT_INFO.phoneDisplay)} · ${escapeHtml(CONTACT_INFO.email)}</div>
  </header>
  <section>
    <h2>Career Objective</h2>
    <p>Entry-level software engineer seeking a full-time developer role to apply strong foundations in Python, JavaScript, React, and application security while learning from an experienced engineering team.</p>
  </section>
  <section>
    <h2>Projects</h2>
    ${projectsHtml}
  </section>
  <section>
    <h2>Education</h2>
    ${eduHtml}
  </section>
  <section>
    <h2>Technical Skills</h2>
    ${skillsHtml}
  </section>
  <section>
    <h2>Relevant Coursework</h2>
    <p>${escapeHtml(CORE_COURSEWORK.join(' · '))}</p>
  </section>
</body>
</html>`;
}

function buildSectionHeading(title: string): Paragraph {
  return new Paragraph({
    text: title.toUpperCase(),
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 100 },
    border: {
      bottom: {
        color: '2563EB',
        space: 4,
        style: BorderStyle.SINGLE,
        size: 6,
      },
    },
  });
}

export function buildResumeDocxDocument(): Document {
  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: 'Jaswanth Seemala',
          bold: true,
          size: 36,
          color: '111113',
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 160 },
      children: [
        new TextRun({
          text: `Postgraduate (2026–2029)  |  Fresher  |  ${CONTACT_INFO.phoneDisplay}  |  ${CONTACT_INFO.email}`,
          size: 20,
          color: '52525B',
        }),
      ],
    }),
    buildSectionHeading('Career Objective'),
    new Paragraph({
      spacing: { after: 100 },
      children: [
        new TextRun({
          text: 'Entry-level software engineer seeking a full-time developer role to apply strong foundations in Python, JavaScript, React, and application security while learning from an experienced engineering team.',
          size: 21,
        }),
      ],
    }),
    buildSectionHeading('Projects'),
  ];

  for (const project of PROJECTS) {
    children.push(
      new Paragraph({
        spacing: { before: 120, after: 30 },
        children: [
          new TextRun({ text: project.title, bold: true, size: 22 }),
          new TextRun({ text: `  (${project.year})`, size: 20, color: '52525B' }),
        ],
      }),
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: project.technologies.join(' · '),
            italics: true,
            size: 19,
            color: '52525B',
          }),
        ],
      }),
      new Paragraph({
        spacing: { after: 40 },
        children: [new TextRun({ text: project.shortDescription, size: 20 })],
      })
    );

    for (const learning of project.learnings) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 20 },
          children: [new TextRun({ text: learning, size: 19 })],
        })
      );
    }
  }

  children.push(buildSectionHeading('Education'));
  for (const edu of EDUCATION) {
    children.push(
      new Paragraph({
        spacing: { before: 80, after: 20 },
        children: [
          new TextRun({ text: edu.degree, bold: true, size: 21 }),
          new TextRun({ text: `  (${edu.period})`, size: 19, color: '52525B' }),
        ],
      }),
      new Paragraph({
        spacing: { after: 30 },
        children: [
          new TextRun({
            text: `${edu.institution} · ${edu.location}`,
            italics: true,
            size: 19,
            color: '52525B',
          }),
        ],
      }),
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: edu.highlights, size: 20 })],
      })
    );
  }

  children.push(buildSectionHeading('Technical Skills'));
  for (const group of SKILL_GROUPS) {
    children.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({ text: `${group.title}: `, bold: true, size: 20 }),
          new TextRun({ text: group.items.join(', '), size: 20 }),
        ],
      })
    );
  }

  children.push(
    buildSectionHeading('Relevant Coursework'),
    new Paragraph({
      children: [new TextRun({ text: CORE_COURSEWORK.join(' · '), size: 20 })],
    })
  );

  return new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, right: 720, bottom: 720, left: 720 },
          },
        },
        children,
      },
    ],
  });
}

export async function buildResumeDocxBlob(): Promise<Blob> {
  const doc = buildResumeDocxDocument();
  return Packer.toBlob(doc);
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadTextFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  triggerBlobDownload(blob, filename);
}
