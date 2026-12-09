"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  FileJson,
  FileSpreadsheet,
  FileText,
  FolderInput,
  Link2,
  Loader2,
  Search,
  Upload,
} from "lucide-react";
import {
  useConnectGoogleSheetMutation,
  useGetImportableFilesQuery,
  useImportWorkspaceFilesMutation,
} from "@/lib/api/apiSlice";
import type { ImportableFileItem } from "@/lib/types";
import Skeleton from "@/components/ui/Skeleton";

function formatBytes(bytes: number) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

const SUPPORTED_EXTENSIONS = new Set(["csv", "xlsx", "json", "pdf", "txt"]);
const LIMITED_TYPE_MB: Record<string, number> = { pdf: 25, txt: 25 };

const MAX_PDF_PAGES = 30;

function fileKey(f: File) {
  return `${f.name}-${f.size}-${f.lastModified}`;
}

function extensionOf(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() ?? "";
}

function sizeReason(file: File): string | null {
  const ext = extensionOf(file.name);
  const limitMb = ext ? LIMITED_TYPE_MB[ext] : undefined;
  if (!limitMb) return null;
  const limitBytes = limitMb * 1024 * 1024;
  if (file.size <= limitBytes) return null;
  return `Exceeds the ${limitMb}MB limit for .${ext} files`;
}

function extractApiError(err: unknown, fallback: string): string {
  const data = (err as { data?: { detail?: unknown } } | undefined)?.data;
  if (typeof data?.detail === "string" && data.detail.trim()) return data.detail;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

function isLikelyGoogleSheetUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    const host = parsed.hostname.toLowerCase();
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      (host === "docs.google.com" || host === "www.docs.google.com") &&
      parsed.pathname.includes("/spreadsheets/")
    );
  } catch {
    return false;
  }
}

type UploadTab = "upload" | "google-sheet" | "workspace";
type WorkspaceSourceFilter = "all" | "files" | "sheets";

function fileIconFor(item: ImportableFileItem) {
  if (item.source_type === "google_sheet") return FileSpreadsheet;
  if (item.file_type === "json" || item.filename.toLowerCase().endsWith(".json")) return FileJson;
  if (item.file_type === "csv" || item.file_type === "xlsx") return FileSpreadsheet;
  return FileText;
}

export default function UploadModal({
  workspaceId,
  initialTab = "upload",
  onClose,
  onConfirm,
}: {
  workspaceId?: string;
  initialTab?: UploadTab;
  onClose: () => void;
  onConfirm: (files: File[]) => void;
}) {
  const canUseWorkspaceFeatures = Boolean(workspaceId);
  const [tab, setTab] = useState<UploadTab>(canUseWorkspaceFeatures ? initialTab : "upload");

  // Local file upload state
  const [selected, setSelected] = useState<File[]>([]);
  const [pdfPageCounts, setPdfPageCounts] = useState<Record<string, number | "checking" | "error">>({});
  const inputRef = useRef<HTMLInputElement>(null);

  // Google Sheet connection state
  const [sheetUrl, setSheetUrl] = useState("");
  const [sheetName, setSheetName] = useState("");
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [connectGoogleSheet, { isLoading: connectingSheet }] = useConnectGoogleSheetMutation();

  // Workspace import state
  const [importSearch, setImportSearch] = useState("");
  const [workspaceFilter, setWorkspaceFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<WorkspaceSourceFilter>("all");
  const [selectedImportIds, setSelectedImportIds] = useState<Set<string>>(() => new Set());
  const [importError, setImportError] = useState<string | null>(null);
  const {
    data: importableFiles = [],
    isLoading: loadingImportable,
    isFetching: fetchingImportable,
  } = useGetImportableFilesQuery(workspaceId ?? "", {
    skip: !workspaceId || tab !== "workspace",
  });
  const [importWorkspaceFiles, { isLoading: importingFiles }] = useImportWorkspaceFilesMutation();

  const busy = connectingSheet || importingFiles;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !busy) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const sourceWorkspaces = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of importableFiles) {
      if (!map.has(item.workspace_id)) {
        map.set(item.workspace_id, item.workspace_name);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [importableFiles]);

  const filteredImportable = useMemo(() => {
    const q = importSearch.trim().toLowerCase();
    return importableFiles.filter((item) => {
      if (workspaceFilter !== "all" && item.workspace_id !== workspaceFilter) return false;
      const isSheet = item.source_type === "google_sheet";
      if (sourceFilter === "sheets" && !isSheet) return false;
      if (sourceFilter === "files" && isSheet) return false;
      if (q && !item.filename.toLowerCase().includes(q) && !item.workspace_name.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [importableFiles, workspaceFilter, sourceFilter, importSearch]);

  const allFilteredSelected =
    filteredImportable.length > 0 && filteredImportable.every((f) => selectedImportIds.has(f.id));

  function toggleImportItem(id: string) {
    setImportError(null);
    setSelectedImportIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAllFiltered() {
    setImportError(null);
    setSelectedImportIds((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) {
        for (const item of filteredImportable) next.delete(item.id);
      } else {
        for (const item of filteredImportable) next.add(item.id);
      }
      return next;
    });
  }

  async function handleImportFromWorkspace() {
    if (!workspaceId || selectedImportIds.size === 0 || importingFiles) return;
    setImportError(null);
    try {
      await importWorkspaceFiles({
        workspaceId,
        fileIds: Array.from(selectedImportIds),
      }).unwrap();
      onClose();
    } catch (err) {
      setImportError(extractApiError(err, "Couldn't import the selected items."));
    }
  }

  function addFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setSelected((prev) => [...prev, ...files]);

    files.forEach((f) => {
      const ext = extensionOf(f.name);
      if (ext !== "pdf") return;
      const key = fileKey(f);
      setPdfPageCounts((prev) => ({ ...prev, [key]: "checking" }));
      f.arrayBuffer()
        .then(async (buf) => {
          const { PDFDocument } = await import("pdf-lib");
          const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
          setPdfPageCounts((prev) => ({ ...prev, [key]: doc.getPageCount() }));
        })
        .catch(() => {
          setPdfPageCounts((prev) => ({ ...prev, [key]: "error" }));
        });
    });
  }

  function removeFile(idx: number) {
    setSelected((prev) => prev.filter((_, i) => i !== idx));
  }

  function blockingReason(file: File): string | null {
    const ext = extensionOf(file.name);
    if (!ext || !SUPPORTED_EXTENSIONS.has(ext)) {
      return "Unsupported file type - use CSV, XLSX, JSON, PDF, or TXT";
    }

    const sizeIssue = sizeReason(file);
    if (sizeIssue) return sizeIssue;

    if (ext !== "pdf") return null;

    const count = pdfPageCounts[fileKey(file)];
    if (count === "checking") return "Checking page count...";
    if (count === "error") return "Couldn't read this PDF";
    if (typeof count === "number" && count > MAX_PDF_PAGES) {
      return `Too large - ${count} pages exceeds the ${MAX_PDF_PAGES}-page limit for PDFs`;
    }
    return null;
  }

  const hasBlocking = selected.some((f) => blockingReason(f) !== null);

  function confirm() {
    if (selected.length === 0 || hasBlocking) return;
    onConfirm(selected);
    onClose();
  }

  async function handleConnectSheet(e: React.FormEvent) {
    e.preventDefault();
    if (!workspaceId || connectingSheet) return;
    const trimmedUrl = sheetUrl.trim();
    if (!trimmedUrl) {
      setSheetError("Please paste a Google Sheets URL.");
      return;
    }
    if (!isLikelyGoogleSheetUrl(trimmedUrl)) {
      setSheetError("Please provide a valid Google Sheets link (docs.google.com/spreadsheets/...).");
      return;
    }

    setSheetError(null);
    try {
      await connectGoogleSheet({
        workspaceId,
        url: trimmedUrl,
        filename: sheetName.trim() || null,
      }).unwrap();
      onClose();
    } catch (err) {
      setSheetError(extractApiError(err, "Couldn't connect that Google Sheet."));
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-accent/20 bg-card p-6 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">
            {tab === "google-sheet"
              ? "Connect Google Sheet"
              : tab === "workspace"
                ? "Import from workspace"
                : "Upload files"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="flex h-6 w-6 items-center justify-center rounded-full text-muted hover:bg-bg hover:text-text disabled:opacity-40"
          >
            &times;
          </button>
        </div>

        {canUseWorkspaceFeatures && (
          <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl border border-border bg-bg/70 p-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => setTab("upload")}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                tab === "upload"
                  ? "bg-card text-text shadow-sm"
                  : "text-muted hover:text-text"
              }`}
            >
              <Upload className="size-3.5" />
              <span>Upload</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setTab("google-sheet")}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                tab === "google-sheet"
                  ? "bg-card text-text shadow-sm"
                  : "text-muted hover:text-text"
              }`}
            >
              <FileSpreadsheet className="size-3.5" />
              <span>Google Sheet</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setTab("workspace")}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                tab === "workspace"
                  ? "bg-card text-text shadow-sm"
                  : "text-muted hover:text-text"
              }`}
            >
              <FolderInput className="size-3.5" />
              <span>From workspace</span>
            </button>
          </div>
        )}

        {tab === "upload" ? (
          <>
            <div
              className="cursor-pointer rounded-card border-2 border-dashed border-border bg-bg/50 p-8 text-center text-sm text-muted transition-colors hover:border-accent hover:bg-accent-soft/30 hover:text-accent-dark"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                addFiles(e.dataTransfer.files);
              }}
            >
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft">
                <span className="h-2.5 w-2.5 rounded-full bg-accent" />
              </div>
              <span className="font-medium text-text">Drag &amp; drop files here</span>, or click to
              browse
              <div className="mt-1 text-xs">.csv, .xlsx, .json, .pdf, .txt</div>
              <input
                ref={inputRef}
                type="file"
                multiple
                className="hidden"
                accept=".csv,.xlsx,.json,.pdf,.txt"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>

            {selected.length > 0 && (
              <ul className="mt-4 max-h-56 space-y-2 overflow-y-auto">
                {selected.map((f, i) => {
                  const reason = blockingReason(f);
                  const isChecking = reason === "Checking page count...";
                  return (
                    <li
                      key={`${f.name}-${f.size}-${i}`}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
                        reason && !isChecking
                          ? "border-rust/40 bg-rust/5"
                          : "border-border bg-bg/60"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium">{f.name}</div>
                        <div className={`text-xs ${reason && !isChecking ? "text-rust" : "text-muted"}`}>
                          {reason ?? formatBytes(f.size)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-muted hover:bg-rust/15 hover:text-rust"
                        title="Remove"
                      >
                        &times;
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-4 py-1.5 text-xs font-medium text-muted hover:bg-bg hover:text-text"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirm}
                disabled={selected.length === 0 || hasBlocking}
                title={hasBlocking ? "Remove or wait on flagged files before uploading" : undefined}
                className="rounded-full bg-accent px-4 py-1.5 text-xs font-medium text-white transition-all hover:bg-accent-dark hover:shadow-[0_0_20px_-6px_rgba(204,120,92,0.7)] disabled:opacity-40 disabled:hover:shadow-none"
              >
                {selected.length > 0
                  ? `Upload ${selected.length} file${selected.length > 1 ? "s" : ""}`
                  : "Upload"}
              </button>
            </div>
          </>
        ) : tab === "google-sheet" ? (
          <form onSubmit={handleConnectSheet} className="space-y-4">
            <div className="rounded-xl border border-border bg-bg/60 p-3 text-xs leading-relaxed text-muted">
              <p className="font-medium text-text">Public link required</p>
              <p className="mt-1">
                In Google Sheets, click <span className="font-medium text-text">Share</span> and set access to{" "}
                <span className="font-medium text-text">Anyone with the link can view</span> (or use a published sheet link). Connected sheets sync automatically every 24 hours and can be refreshed anytime.
              </p>
            </div>

            <div>
              <label htmlFor="google-sheet-url" className="mb-1.5 block text-xs font-medium text-text">
                Google Sheets URL
              </label>
              <div className="relative">
                <Link2 className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
                <input
                  id="google-sheet-url"
                  type="url"
                  autoFocus
                  required
                  value={sheetUrl}
                  onChange={(e) => {
                    setSheetUrl(e.target.value);
                    if (sheetError) setSheetError(null);
                  }}
                  disabled={connectingSheet}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="w-full rounded-xl border border-border bg-bg/70 py-2 pl-8 pr-3 text-sm text-text placeholder:text-muted outline-none transition-colors focus:border-accent focus:bg-card focus:ring-1 focus:ring-accent disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <label htmlFor="google-sheet-name" className="mb-1.5 block text-xs font-medium text-text">
                Display name <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="google-sheet-name"
                type="text"
                maxLength={190}
                value={sheetName}
                onChange={(e) => setSheetName(e.target.value)}
                disabled={connectingSheet}
                placeholder="e.g. Q4 Sales Tracker"
                className="w-full rounded-xl border border-border bg-bg/70 px-3 py-2 text-sm text-text placeholder:text-muted outline-none transition-colors focus:border-accent focus:bg-card focus:ring-1 focus:ring-accent disabled:opacity-60"
              />
            </div>

            {sheetError && (
              <div className="rounded-xl border border-rust/30 bg-rust/10 px-3 py-2 text-xs text-rust">
                {sheetError}
              </div>
            )}

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={connectingSheet}
                className="rounded-full px-4 py-1.5 text-xs font-medium text-muted hover:bg-bg hover:text-text disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!sheetUrl.trim() || connectingSheet}
                className="flex items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-xs font-medium text-white transition-all hover:bg-accent-dark hover:shadow-[0_0_20px_-6px_rgba(204,120,92,0.7)] disabled:opacity-40 disabled:hover:shadow-none"
              >
                {connectingSheet && <Loader2 className="size-3.5 animate-spin" />}
                <span>{connectingSheet ? "Connecting..." : "Connect Sheet"}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-muted">
              Import files or connected Google Sheets from your other workspaces into this workspace without re-uploading.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[160px] flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
                <input
                  value={importSearch}
                  onChange={(e) => setImportSearch(e.target.value)}
                  placeholder="Search files or sheets..."
                  disabled={importingFiles}
                  className="w-full rounded-xl border border-border bg-bg/70 py-1.5 pl-8 pr-3 text-xs text-text placeholder:text-muted outline-none focus:border-accent focus:bg-card"
                />
              </div>

              {sourceWorkspaces.length > 1 && (
                <select
                  aria-label="Filter by source workspace"
                  value={workspaceFilter}
                  onChange={(e) => setWorkspaceFilter(e.target.value)}
                  disabled={importingFiles}
                  className="rounded-xl border border-border bg-bg/70 px-2.5 py-1.5 text-xs text-text outline-none focus:border-accent"
                >
                  <option value="all">All workspaces</option>
                  {sourceWorkspaces.map((ws) => (
                    <option key={ws.id} value={ws.id}>
                      {ws.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {(
                  [
                    { key: "all", label: "All" },
                    { key: "files", label: "Files" },
                    { key: "sheets", label: "Google Sheets" },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.key}
                    type="button"
                    disabled={importingFiles}
                    onClick={() => setSourceFilter(pill.key)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      sourceFilter === pill.key
                        ? "bg-accent-soft text-accent-dark"
                        : "bg-bg text-muted hover:text-text"
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {filteredImportable.length > 0 && (
                <button
                  type="button"
                  disabled={importingFiles}
                  onClick={toggleSelectAllFiltered}
                  className="text-[11px] font-medium text-accent-dark hover:underline disabled:opacity-40"
                >
                  {allFilteredSelected ? "Clear visible" : "Select all"}
                </button>
              )}
            </div>

            <div className="max-h-64 overflow-y-auto rounded-xl border border-border bg-bg/40 p-2">
              {loadingImportable || (fetchingImportable && importableFiles.length === 0) ? (
                <div className="space-y-2">
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="block h-12 w-full rounded-lg" />
                  ))}
                </div>
              ) : importableFiles.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-muted">
                  No ready files or Google Sheets found in your other workspaces.
                </div>
              ) : filteredImportable.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-muted">
                  No matching files or spreadsheets found.
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {filteredImportable.map((item) => {
                    const checked = selectedImportIds.has(item.id);
                    const Icon = fileIconFor(item);
                    const isSheet = item.source_type === "google_sheet";
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          disabled={importingFiles}
                          onClick={() => toggleImportItem(item.id)}
                          className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors ${
                            checked
                              ? "border-accent/40 bg-accent-soft/40"
                              : "border-border bg-card hover:border-accent/30"
                          }`}
                        >
                          <span
                            className={`flex size-4 shrink-0 items-center justify-center rounded border ${
                              checked
                                ? "border-accent bg-accent text-white"
                                : "border-border bg-bg"
                            }`}
                          >
                            {checked && <Check className="size-3" />}
                          </span>
                          <Icon className="size-4 shrink-0 text-muted" />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-medium text-text">
                              {item.filename}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-muted">
                              <span className="rounded bg-bg px-1.5 py-0.5 font-medium text-text">
                                {item.workspace_name}
                              </span>
                              <span>{item.file_type.toUpperCase()}</span>
                              {item.size_bytes ? (
                                <>
                                  <span>·</span>
                                  <span>{formatBytes(item.size_bytes)}</span>
                                </>
                              ) : null}
                              {isSheet && (
                                <span className="rounded bg-teal/15 px-1.5 py-0.5 font-medium text-teal">
                                  Sheet
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {importError && (
              <div className="rounded-xl border border-rust/30 bg-rust/10 px-3 py-2 text-xs text-rust">
                {importError}
              </div>
            )}

            <div className="mt-4 flex items-center justify-between gap-2">
              <span className="text-[11px] text-muted">
                {selectedImportIds.size > 0
                  ? `${selectedImportIds.size} selected`
                  : "Select items to copy into this workspace"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={importingFiles}
                  className="rounded-full px-4 py-1.5 text-xs font-medium text-muted hover:bg-bg hover:text-text disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportFromWorkspace}
                  disabled={selectedImportIds.size === 0 || importingFiles}
                  className="flex items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-xs font-medium text-white transition-all hover:bg-accent-dark hover:shadow-[0_0_20px_-6px_rgba(204,120,92,0.7)] disabled:opacity-40 disabled:hover:shadow-none"
                >
                  {importingFiles && <Loader2 className="size-3.5 animate-spin" />}
                  <span>
                    {importingFiles
                      ? "Importing..."
                      : selectedImportIds.size > 0
                        ? `Import ${selectedImportIds.size} item${selectedImportIds.size > 1 ? "s" : ""}`
                        : "Import"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
