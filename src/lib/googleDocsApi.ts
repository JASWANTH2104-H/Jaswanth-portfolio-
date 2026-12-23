import {
  buildDocsListQuery,
  buildAppendRequests,
  buildReplaceBodyRequests,
  type DriveDocItem,
  type GoogleDocResource,
} from '../utils/googleDocsParser';
import { buildDriveExportUrl, type DocExportFormat } from '../utils/fileExport';

export class GoogleWorkspaceApiError extends Error {
  status: number;
  isUnauthorized: boolean;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'GoogleWorkspaceApiError';
    this.status = status;
    this.isUnauthorized = status === 401;
  }
}

async function parseErrorResponse(res: Response, fallback: string): Promise<GoogleWorkspaceApiError> {
  try {
    const data = await res.json();
    const message = data?.error?.message || fallback;
    return new GoogleWorkspaceApiError(message, res.status);
  } catch {
    return new GoogleWorkspaceApiError(fallback, res.status);
  }
}

export async function listGoogleDocs(
  accessToken: string,
  searchTerm = ''
): Promise<DriveDocItem[]> {
  const params = new URLSearchParams({
    q: buildDocsListQuery(searchTerm),
    fields: 'files(id,name,modifiedTime,webViewLink)',
    orderBy: 'modifiedTime desc',
    pageSize: '25',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw await parseErrorResponse(res, 'Could not load Google Docs from Drive.');
  }

  const data = (await res.json()) as { files?: DriveDocItem[] };
  return data.files ?? [];
}

export async function getGoogleDoc(
  accessToken: string,
  documentId: string
): Promise<GoogleDocResource> {
  const res = await fetch(
    `https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    throw await parseErrorResponse(res, 'Could not open this Google Doc.');
  }

  return (await res.json()) as GoogleDocResource;
}

export async function createGoogleDoc(
  accessToken: string,
  title: string,
  initialBody = ''
): Promise<GoogleDocResource> {
  const trimmedTitle = title.trim() || 'Untitled Document';

  const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: trimmedTitle }),
  });

  if (!createRes.ok) {
    throw await parseErrorResponse(createRes, 'Could not create the Google Doc.');
  }

  const created = (await createRes.json()) as GoogleDocResource;

  if (initialBody.trim()) {
    const updateRes = await fetch(
      `https://docs.googleapis.com/v1/documents/${encodeURIComponent(created.documentId)}:batchUpdate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [
            {
              insertText: {
                location: { index: 1 },
                text: initialBody,
              },
            },
          ],
        }),
      }
    );

    if (!updateRes.ok) {
      throw await parseErrorResponse(updateRes, 'Document created, but initial text could not be inserted.');
    }

    return getGoogleDoc(accessToken, created.documentId);
  }

  return created;
}

export async function appendToGoogleDoc(
  accessToken: string,
  doc: GoogleDocResource,
  textToAppend: string
): Promise<GoogleDocResource> {
  const requests = buildAppendRequests(doc, textToAppend);
  const res = await fetch(
    `https://docs.googleapis.com/v1/documents/${encodeURIComponent(doc.documentId)}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requests }),
    }
  );

  if (!res.ok) {
    throw await parseErrorResponse(res, 'Could not append text to this Google Doc.');
  }

  return getGoogleDoc(accessToken, doc.documentId);
}

export async function replaceGoogleDocBody(
  accessToken: string,
  doc: GoogleDocResource,
  newBodyText: string
): Promise<GoogleDocResource> {
  const requests = buildReplaceBodyRequests(doc, newBodyText);
  if (requests.length === 0) return doc;

  const res = await fetch(
    `https://docs.googleapis.com/v1/documents/${encodeURIComponent(doc.documentId)}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requests }),
    }
  );

  if (!res.ok) {
    throw await parseErrorResponse(res, 'Could not update this Google Doc.');
  }

  return getGoogleDoc(accessToken, doc.documentId);
}

export async function trashGoogleDoc(accessToken: string, fileId: string): Promise<void> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?supportsAllDrives=true`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ trashed: true }),
    }
  );

  if (!res.ok) {
    throw await parseErrorResponse(res, 'Could not move this Google Doc to Trash.');
  }
}

export async function exportGoogleDocFile(
  accessToken: string,
  fileId: string,
  format: DocExportFormat
): Promise<Blob> {
  const exportUrl = buildDriveExportUrl(fileId, format);
  const res = await fetch(exportUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw await parseErrorResponse(res, `Could not export this Google Doc as ${format.toUpperCase()}.`);
  }

  return res.blob();
}
