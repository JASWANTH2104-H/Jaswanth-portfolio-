import { useState, useEffect, useCallback, FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  FileText,
  Plus,
  RefreshCw,
  Search,
  ExternalLink,
  Trash2,
  LogOut,
  Save,
  AlertCircle,
  Loader2,
  FilePlus2,
  CheckCircle2,
  Download,
} from 'lucide-react';
import { initAuth, googleSignIn, logout, clearAccessToken } from '../lib/googleAuth';
import {
  listGoogleDocs,
  getGoogleDoc,
  createGoogleDoc,
  appendToGoogleDoc,
  replaceGoogleDocBody,
  trashGoogleDoc,
  exportGoogleDocFile,
  GoogleWorkspaceApiError,
} from '../lib/googleDocsApi';
import {
  parseGoogleDocBlocks,
  extractGoogleDocPlainText,
  formatResumeForGoogleDoc,
  formatLinkedInPostDraft,
  type DriveDocItem,
  type GoogleDocResource,
} from '../utils/googleDocsParser';
import {
  DRIVE_EXPORT_FORMATS,
  buildLinkedInDraftText,
  buildResumeDocxBlob,
  downloadTextFile,
  sanitizeFilename,
  triggerBlobDownload,
  type DocExportFormat,
} from '../utils/fileExport';
import { CONTACT_INFO, CORE_COURSEWORK, EDUCATION, PROJECTS } from '../data/portfolioData';
import { ConfirmActionModal } from './ConfirmActionModal';

type PendingMutation =
  | { kind: 'append'; doc: GoogleDocResource; text: string }
  | { kind: 'replace'; doc: GoogleDocResource; text: string }
  | { kind: 'trash'; file: DriveDocItem };

function GoogleIcon() {
  return (
    <svg
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      style={{ display: 'block', width: '18px', height: '18px' }}
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
      <path fill="none" d="M0 0h48v48H0z" />
    </svg>
  );
}

export function GoogleDocsSection() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [docs, setDocs] = useState<DriveDocItem[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [activeDoc, setActiveDoc] = useState<GoogleDocResource | null>(null);
  const [isLoadingDoc, setIsLoadingDoc] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const [editorTab, setEditorTab] = useState<'read' | 'append' | 'replace'>('read');
  const [appendText, setAppendText] = useState('');
  const [replaceText, setReplaceText] = useState('');

  const [pendingMutation, setPendingMutation] = useState<PendingMutation | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<DocExportFormat | null>(null);
  const [localExportBusy, setLocalExportBusy] = useState(false);

  const [apiError, setApiError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const handleUnauthorized = useCallback(() => {
    clearAccessToken();
    setAccessToken(null);
    setUser(null);
    setNeedsAuth(true);
    setDocs([]);
    setActiveDoc(null);
    setSelectedDocId(null);
    setAuthNotice('Your Google session expired. Please sign in again to continue.');
  }, []);

  const fetchDocsList = useCallback(
    async (token: string, query = '') => {
      setIsLoadingList(true);
      setApiError(null);
      try {
        const items = await listGoogleDocs(token, query);
        setDocs(items);
      } catch (err) {
        if (err instanceof GoogleWorkspaceApiError && err.isUnauthorized) {
          handleUnauthorized();
          return;
        }
        setApiError(err instanceof Error ? err.message : 'Unable to load Google Docs.');
      } finally {
        setIsLoadingList(false);
      }
    },
    [handleUnauthorized]
  );

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, token) => {
        setUser(signedInUser);
        setAccessToken(token);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
        void fetchDocsList(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, [fetchDocsList]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    setApiError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        setNeedsAuth(false);
        await fetchDocsList(result.accessToken);
      }
    } catch {
      setAuthNotice('Sign-in was cancelled or blocked. Please allow pop-ups and try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    setNeedsAuth(true);
    setDocs([]);
    setActiveDoc(null);
    setSelectedDocId(null);
    setApiError(null);
    setSuccessNotice(null);
  };

  const handleOpenDoc = async (docItem: DriveDocItem) => {
    if (!accessToken) return;
    setSelectedDocId(docItem.id);
    setIsLoadingDoc(true);
    setApiError(null);
    setSuccessNotice(null);
    setEditorTab('read');
    try {
      const doc = await getGoogleDoc(accessToken, docItem.id);
      setActiveDoc(doc);
      setReplaceText(extractGoogleDocPlainText(doc));
      setAppendText('');
    } catch (err) {
      if (err instanceof GoogleWorkspaceApiError && err.isUnauthorized) {
        handleUnauthorized();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'Unable to open this Google Doc.');
    } finally {
      setIsLoadingDoc(false);
    }
  };

  const handleCreateDoc = async (title: string, body: string, label: string) => {
    if (!accessToken) return;
    const finalTitle = title.trim();
    if (!finalTitle) {
      setApiError('Enter a document title before creating.');
      return;
    }

    setIsCreating(true);
    setApiError(null);
    setSuccessNotice(null);
    try {
      const created = await createGoogleDoc(accessToken, finalTitle, body);
      setActiveDoc(created);
      setSelectedDocId(created.documentId);
      setReplaceText(extractGoogleDocPlainText(created));
      setEditorTab('read');
      setShowCreateForm(false);
      setNewTitle('');
      setNewBody('');
      setSuccessNotice(`${label} created in your Google Drive.`);
      await fetchDocsList(accessToken, searchTerm);
    } catch (err) {
      if (err instanceof GoogleWorkspaceApiError && err.isUnauthorized) {
        handleUnauthorized();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'Failed to create Google Doc.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleCreateDoc(newTitle, newBody, `"${newTitle.trim()}"`);
  };

  const handleExportResume = () => {
    const body = formatResumeForGoogleDoc({
      name: 'Jaswanth Seemala',
      email: CONTACT_INFO.email,
      phone: CONTACT_INFO.phoneDisplay,
      projects: PROJECTS,
      education: EDUCATION,
      coursework: CORE_COURSEWORK,
    });
    void handleCreateDoc('Jaswanth Seemala — Software Engineer Resume', body, 'Portfolio resume');
  };

  const handleCreateLinkedInDraft = () => {
    const url = typeof window !== 'undefined' ? window.location.origin : '';
    const body = formatLinkedInPostDraft(url);
    void handleCreateDoc('Jaswanth Seemala — LinkedIn Launch Post', body, 'LinkedIn post draft');
  };

  const handleDownloadResumeFile = async () => {
    setLocalExportBusy(true);
    try {
      const blob = await buildResumeDocxBlob();
      triggerBlobDownload(blob, 'Jaswanth_Seemala_Resume.docx');
    } finally {
      setLocalExportBusy(false);
    }
  };

  const handleDownloadLinkedInFile = () => {
    const url = typeof window !== 'undefined' ? window.location.origin : '';
    downloadTextFile(
      buildLinkedInDraftText(url),
      'Jaswanth_Seemala_LinkedIn_Post.txt',
      'text/plain;charset=utf-8'
    );
  };

  const handleExportActiveDoc = async (format: DocExportFormat) => {
    if (!accessToken || !activeDoc) return;
    setExportingFormat(format);
    setApiError(null);
    setSuccessNotice(null);
    try {
      const blob = await exportGoogleDocFile(accessToken, activeDoc.documentId, format);
      const spec = DRIVE_EXPORT_FORMATS.find((f) => f.id === format);
      const ext = spec?.extension ?? format;
      const filename = `${sanitizeFilename(activeDoc.title, 'Google_Doc')}.${ext}`;
      triggerBlobDownload(blob, filename);
      setSuccessNotice(`Downloaded "${filename}".`);
    } catch (err) {
      if (err instanceof GoogleWorkspaceApiError && err.isUnauthorized) {
        handleUnauthorized();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'Could not export this document.');
    } finally {
      setExportingFormat(null);
    }
  };

  const handleConfirmMutation = async () => {
    if (!pendingMutation || !accessToken) return;
    setIsMutating(true);
    setApiError(null);
    setSuccessNotice(null);
    try {
      if (pendingMutation.kind === 'append') {
        const updated = await appendToGoogleDoc(
          accessToken,
          pendingMutation.doc,
          pendingMutation.text
        );
        setActiveDoc(updated);
        setReplaceText(extractGoogleDocPlainText(updated));
        setAppendText('');
        setEditorTab('read');
        setSuccessNotice(`Appended text to "${updated.title}".`);
      } else if (pendingMutation.kind === 'replace') {
        const updated = await replaceGoogleDocBody(
          accessToken,
          pendingMutation.doc,
          pendingMutation.text
        );
        setActiveDoc(updated);
        setReplaceText(extractGoogleDocPlainText(updated));
        setEditorTab('read');
        setSuccessNotice(`Updated contents of "${updated.title}".`);
      } else if (pendingMutation.kind === 'trash') {
        await trashGoogleDoc(accessToken, pendingMutation.file.id);
        if (selectedDocId === pendingMutation.file.id) {
          setActiveDoc(null);
          setSelectedDocId(null);
        }
        setSuccessNotice(`Moved "${pendingMutation.file.name}" to Trash.`);
        await fetchDocsList(accessToken, searchTerm);
      }
    } catch (err) {
      if (err instanceof GoogleWorkspaceApiError && err.isUnauthorized) {
        handleUnauthorized();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'The operation could not be completed.');
    } finally {
      setIsMutating(false);
      setPendingMutation(null);
    }
  };

  const selectedDriveItem = docs.find((d) => d.id === selectedDocId) ?? null;
  const parsedBlocks = activeDoc ? parseGoogleDocBlocks(activeDoc) : [];

  return (
    <section
      id="docs"
      aria-labelledby="google-docs-heading"
      className="w-full bg-white border-t border-zinc-200 scroll-mt-16"
    >
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-zinc-200">
          <div>
            <p className="text-sm text-zinc-500 mb-2">Google Workspace</p>
            <h2
              id="google-docs-heading"
              className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-zinc-950"
            >
              Google Docs Studio
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-600 max-w-[46ch]">
            Connect your Google account to browse, read, create, and update Google Docs—or export
            your resume and LinkedIn post draft directly to Drive.
          </p>
        </div>

        <div className="mt-8">
          {isCheckingAuth ? (
            <div className="rounded-2xl border border-zinc-200 bg-[#F7F7F8] p-12 flex flex-col items-center justify-center text-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-zinc-500" aria-hidden="true" />
              <p className="text-sm text-zinc-600">Checking Google connection…</p>
            </div>
          ) : needsAuth ? (
            <div className="rounded-2xl border border-zinc-200 bg-[#F7F7F8] p-8 sm:p-12 flex flex-col items-center text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white border border-zinc-200 text-[#2563EB] mb-5">
                <FileText className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-zinc-950">
                Connect Google Docs &amp; Drive
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-zinc-600 max-w-[54ch]">
                Sign in with Google to view your documents, export Jaswanth&apos;s resume as a new
                Google Doc, draft a LinkedIn launch post, and edit or organize docs with explicit
                confirmation before every change.
              </p>

              <p className="mt-3 text-xs font-mono text-zinc-500">
                Accesses Google Docs &amp; Google Drive only while signed in · Token stays in memory
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  className="gsi-material-button"
                >
                  <div className="gsi-material-button-state" />
                  <div className="gsi-material-button-content-wrapper">
                    <div className="gsi-material-button-icon">
                      <GoogleIcon />
                    </div>
                    <span className="gsi-material-button-contents">
                      {isLoggingIn ? 'Connecting to Google…' : 'Sign in with Google'}
                    </span>
                    <span className="sr-only">Sign in with Google</span>
                  </div>
                </button>
              </div>

              <div className="mt-6 pt-5 border-t border-zinc-200 flex flex-wrap items-center justify-center gap-3">
                <span className="text-xs text-zinc-500">Or download files directly:</span>
                <button
                  type="button"
                  disabled={localExportBusy}
                  onClick={() => void handleDownloadResumeFile()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-800 bg-white border border-zinc-200 rounded-lg hover:border-zinc-400 disabled:opacity-60 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                  Resume (.docx)
                </button>
                <button
                  type="button"
                  onClick={handleDownloadLinkedInFile}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-800 bg-white border border-zinc-200 rounded-lg hover:border-zinc-400 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                  LinkedIn Post (.txt)
                </button>
              </div>

              {authNotice && (
                <p
                  role="alert"
                  className="mt-5 inline-flex items-center gap-2 text-xs sm:text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {authNotice}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Authenticated toolbar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 rounded-xl bg-[#F7F7F8] border border-zinc-200">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-zinc-900">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
                    {user?.displayName || user?.email || 'Connected to Google'}
                  </span>
                  {user?.email && user?.displayName && (
                    <span className="text-xs font-mono text-zinc-500">{user.email}</span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isCreating}
                    onClick={handleExportResume}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-900 bg-white border border-zinc-200 rounded-lg hover:border-zinc-400 disabled:opacity-60 transition-colors"
                  >
                    <FilePlus2 className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                    Save Resume to Doc
                  </button>
                  <button
                    type="button"
                    disabled={isCreating}
                    onClick={handleCreateLinkedInDraft}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-900 bg-white border border-zinc-200 rounded-lg hover:border-zinc-400 disabled:opacity-60 transition-colors"
                  >
                    <FilePlus2 className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                    Draft LinkedIn Post
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-zinc-950 rounded-lg hover:bg-[#2563EB] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    New Doc
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-950 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              </div>

              {showCreateForm && (
                <form
                  onSubmit={handleCreateSubmit}
                  className="p-5 rounded-xl bg-white border border-zinc-200 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-semibold text-zinc-950">
                      Create a new Google Doc
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="text-xs text-zinc-500 hover:text-zinc-900"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    <input
                      type="text"
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Document title (e.g., Interview Prep Notes)"
                      aria-label="New document title"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:border-[#2563EB] focus:outline-none"
                    />
                    <textarea
                      rows={4}
                      value={newBody}
                      onChange={(e) => setNewBody(e.target.value)}
                      placeholder="Optional starting content..."
                      aria-label="New document content"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:border-[#2563EB] focus:outline-none resize-y"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isCreating}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors"
                    >
                      {isCreating ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      )}
                      Create Document
                    </button>
                  </div>
                </form>
              )}

              {apiError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800"
                >
                  <span className="inline-flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {apiError}
                  </span>
                  {accessToken && (
                    <button
                      type="button"
                      onClick={() => void fetchDocsList(accessToken, searchTerm)}
                      className="px-3 py-1 text-xs font-medium bg-white border border-red-200 rounded-md hover:bg-red-100 transition-colors"
                    >
                      Retry
                    </button>
                  )}
                </div>
              )}

              {successNotice && (
                <div
                  role="status"
                  className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{successNotice}</span>
                </div>
              )}

              {/* Docs Workspace Split View */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Document list column */}
                <div className="lg:col-span-4 rounded-2xl border border-zinc-200 bg-white overflow-hidden">
                  <div className="p-3.5 border-b border-zinc-200 flex items-center gap-2">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (accessToken) void fetchDocsList(accessToken, searchTerm);
                      }}
                      className="flex-1 flex items-center gap-2 bg-[#F7F7F8] border border-zinc-200 rounded-lg px-2.5"
                    >
                      <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search Docs…"
                        aria-label="Search Google Docs"
                        className="w-full py-1.5 text-xs bg-transparent text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
                      />
                    </form>
                    <button
                      type="button"
                      onClick={() => accessToken && void fetchDocsList(accessToken, searchTerm)}
                      aria-label="Refresh Google Docs list"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 shrink-0"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${isLoadingList ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="max-h-[460px] overflow-y-auto divide-y divide-zinc-100">
                    {isLoadingList ? (
                      <div className="p-4 space-y-3" aria-label="Loading documents">
                        {[0, 1, 2, 3].map((i) => (
                          <div key={i} className="animate-pulse space-y-2">
                            <div className="h-3.5 bg-zinc-200 rounded w-3/4" />
                            <div className="h-2.5 bg-zinc-100 rounded w-1/3" />
                          </div>
                        ))}
                      </div>
                    ) : docs.length === 0 ? (
                      <div className="p-8 text-center text-xs text-zinc-500">
                        <FileText className="w-6 h-6 text-zinc-300 mx-auto mb-2" aria-hidden="true" />
                        <p className="font-medium text-zinc-700">No Google Docs found</p>
                        <p className="mt-1">
                          {searchTerm.trim()
                            ? 'Try a different search term or create a new document above.'
                            : 'Create a new Google Doc or export your resume to get started.'}
                        </p>
                      </div>
                    ) : (
                      docs.map((doc) => {
                        const isSelected = doc.id === selectedDocId;
                        return (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => void handleOpenDoc(doc)}
                            className={`w-full text-left px-4 py-3.5 transition-colors flex items-start gap-2.5 ${
                              isSelected ? 'bg-blue-50/70' : 'hover:bg-zinc-50'
                            }`}
                          >
                            <FileText
                              className={`w-4 h-4 mt-0.5 shrink-0 ${
                                isSelected ? 'text-[#2563EB]' : 'text-zinc-400'
                              }`}
                              aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-zinc-900 truncate">
                                {doc.name}
                              </p>
                              {doc.modifiedTime && (
                                <p className="text-[11px] font-mono text-zinc-500 mt-0.5 tabular-nums">
                                  {new Date(doc.modifiedTime).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Active Document Reader & Editor */}
                <div className="lg:col-span-8 rounded-2xl border border-zinc-200 bg-white min-h-[380px] flex flex-col">
                  {isLoadingDoc ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-12 text-sm text-zinc-500 gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-zinc-400" aria-hidden="true" />
                      Opening Google Doc…
                    </div>
                  ) : !activeDoc ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                      <FileText className="w-7 h-7 text-zinc-300 mb-3" aria-hidden="true" />
                      <h3 className="font-display text-lg font-semibold text-zinc-900">
                        Select a document to view or edit
                      </h3>
                      <p className="mt-1.5 text-sm text-zinc-500 max-w-[40ch]">
                        Choose any Google Doc from the list on the left, or click{' '}
                        <strong className="font-medium text-zinc-700">Save Resume to Doc</strong> to
                        create one instantly.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="px-5 py-4 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-3">
                        <h3 className="font-display text-lg font-semibold text-zinc-950 truncate max-w-md">
                          {activeDoc.title}
                        </h3>

                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={
                              selectedDriveItem?.webViewLink ||
                              `https://docs.google.com/document/d/${activeDoc.documentId}/edit`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            Open in Docs
                          </a>
                          {selectedDriveItem && (
                            <button
                              type="button"
                              onClick={() =>
                                setPendingMutation({ kind: 'trash', file: selectedDriveItem })
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 border border-red-200 rounded-lg hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Trash
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="px-5 py-2.5 bg-[#F7F7F8] border-b border-zinc-200 flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-medium text-zinc-500 mr-1">
                          Download file:
                        </span>
                        {DRIVE_EXPORT_FORMATS.map((fmt) => (
                          <button
                            key={fmt.id}
                            type="button"
                            disabled={exportingFormat !== null}
                            onClick={() => void handleExportActiveDoc(fmt.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-zinc-800 bg-white border border-zinc-200 rounded-md hover:border-zinc-400 disabled:opacity-60 transition-colors"
                          >
                            {exportingFormat === fmt.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                            ) : (
                              <Download className="w-3 h-3 text-[#2563EB]" aria-hidden="true" />
                            )}
                            {fmt.label}
                          </button>
                        ))}
                      </div>

                      <div className="px-5 pt-3 border-b border-zinc-100 flex items-center gap-1">
                        {(['read', 'append', 'replace'] as const).map((tab) => (
                          <button
                            key={tab}
                            type="button"
                            onClick={() => setEditorTab(tab)}
                            className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors ${
                              editorTab === tab
                                ? 'border-[#2563EB] text-[#2563EB]'
                                : 'border-transparent text-zinc-500 hover:text-zinc-900'
                            }`}
                          >
                            {tab === 'read'
                              ? 'Reader View'
                              : tab === 'append'
                                ? 'Append Note'
                                : 'Replace Body'}
                          </button>
                        ))}
                      </div>

                      <div className="p-5 sm:p-6 flex-1 overflow-y-auto max-h-[420px]">
                        {editorTab === 'read' && (
                          <div className="space-y-3 text-sm leading-relaxed text-zinc-700">
                            {parsedBlocks.length === 0 ? (
                              <p className="text-zinc-400 italic">This document is empty.</p>
                            ) : (
                              parsedBlocks.map((block, idx) => {
                                if (block.kind === 'title') {
                                  return (
                                    <h4
                                      key={idx}
                                      className="font-display text-2xl font-semibold text-zinc-950"
                                    >
                                      {block.text}
                                    </h4>
                                  );
                                }
                                if (block.kind === 'heading') {
                                  return (
                                    <h5
                                      key={idx}
                                      className="font-display text-lg font-semibold text-zinc-950 pt-2"
                                    >
                                      {block.text}
                                    </h5>
                                  );
                                }
                                if (block.kind === 'subheading') {
                                  return (
                                    <h6 key={idx} className="text-sm font-semibold text-zinc-900">
                                      {block.text}
                                    </h6>
                                  );
                                }
                                if (block.kind === 'bullet') {
                                  return (
                                    <p key={idx} className="pl-4 relative">
                                      <span
                                        aria-hidden="true"
                                        className="absolute left-0 text-zinc-400"
                                      >
                                        •
                                      </span>
                                      {block.text}
                                    </p>
                                  );
                                }
                                return <p key={idx}>{block.text}</p>;
                              })
                            )}
                          </div>
                        )}

                        {editorTab === 'append' && (
                          <div className="space-y-3">
                            <p className="text-xs text-zinc-500">
                              Adds new text to the end of{' '}
                              <strong className="text-zinc-800">{activeDoc.title}</strong>. You will
                              be asked to confirm before saving.
                            </p>
                            <textarea
                              rows={6}
                              value={appendText}
                              onChange={(e) => setAppendText(e.target.value)}
                              placeholder="Type a note or paragraph to append…"
                              aria-label="Text to append"
                              className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg focus:border-[#2563EB] focus:outline-none"
                            />
                            <div className="flex justify-end">
                              <button
                                type="button"
                                disabled={!appendText.trim()}
                                onClick={() =>
                                  setPendingMutation({
                                    kind: 'append',
                                    doc: activeDoc,
                                    text: appendText,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] disabled:opacity-50"
                              >
                                <Save className="w-4 h-4" aria-hidden="true" />
                                Review &amp; Append
                              </button>
                            </div>
                          </div>
                        )}

                        {editorTab === 'replace' && (
                          <div className="space-y-3">
                            <p className="text-xs text-zinc-500">
                              Overwrites the entire body text of{' '}
                              <strong className="text-zinc-800">{activeDoc.title}</strong>. Explicit
                              confirmation is required before applying changes.
                            </p>
                            <textarea
                              rows={10}
                              value={replaceText}
                              onChange={(e) => setReplaceText(e.target.value)}
                              aria-label="Replacement document body"
                              className="w-full px-3.5 py-2.5 text-sm font-mono border border-zinc-200 rounded-lg focus:border-[#2563EB] focus:outline-none"
                            />
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingMutation({
                                    kind: 'replace',
                                    doc: activeDoc,
                                    text: replaceText,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-zinc-950 rounded-lg hover:bg-[#2563EB]"
                              >
                                <Save className="w-4 h-4" aria-hidden="true" />
                                Review &amp; Update Document
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmActionModal
        open={pendingMutation !== null}
        busy={isMutating}
        tone={pendingMutation?.kind === 'trash' ? 'danger' : 'primary'}
        title={
          pendingMutation?.kind === 'trash'
            ? `Move "${pendingMutation.file.name}" to Trash?`
            : pendingMutation?.kind === 'replace'
              ? `Update contents of "${pendingMutation.doc.title}"?`
              : pendingMutation?.kind === 'append'
                ? `Append text to "${pendingMutation.doc.title}"?`
                : ''
        }
        description={
          pendingMutation?.kind === 'trash'
            ? 'This will move the document to your Google Drive Trash. You can restore it from Trash in Google Drive later.'
            : pendingMutation?.kind === 'replace'
              ? 'This will overwrite the existing body text of this Google Doc with your updated text.'
              : 'This will add your new text to the end of this Google Doc.'
        }
        confirmLabel={
          pendingMutation?.kind === 'trash'
            ? 'Move to Trash'
            : pendingMutation?.kind === 'replace'
              ? 'Confirm Update'
              : 'Confirm Append'
        }
        onCancel={() => setPendingMutation(null)}
        onConfirm={() => void handleConfirmMutation()}
      />
    </section>
  );
}
