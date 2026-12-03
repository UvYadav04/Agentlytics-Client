"use client";

import { useRef, useState } from "react";
import { FileSpreadsheet, Link2, Loader2, Upload } from "lucide-react";
import { useConnectGoogleSheetMutation } from "@/lib/api/apiSlice";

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

export default function UploadModal({
  workspaceId,
  initialTab = "upload",
  onClose,
  onConfirm,
}: {
  workspaceId?: string;
  initialTab?: "upload" | "google-sheet";
  onClose: () => void;
  onConfirm: (files: File[]) => void;
}) {
  const canConnectGoogleSheet = Boolean(workspaceId);
  const [tab, setTab] = useState<"upload" | "google-sheet">(
    canConnectGoogleSheet ? initialTab : "upload"
  );

  // Local file upload state
  const [selected, setSelected] = useState<File[]>([]);
  const [pdfPageCounts, setPdfPageCounts] = useState<Record<string, number | "checking" | "error">>({});
  const inputRef = useRef<HTMLInputElement>(null);

  // Google Sheet connection state
  const [sheetUrl, setSheetUrl] = useState("");
  const [sheetName, setSheetName] = useState("");
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [connectGoogleSheet, { isLoading: connectingSheet }] = useConnectGoogleSheetMutation();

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
        if (!connectingSheet) onClose();
      }}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-accent/20 bg-card p-6 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">
            {tab === "google-sheet" ? "Connect Google Sheet" : "Upload files"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={connectingSheet}
            className="flex h-6 w-6 items-center justify-center rounded-full text-muted hover:bg-bg hover:text-text disabled:opacity-40"
          >
            &times;
          </button>
        </div>

        {canConnectGoogleSheet && (
          <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl border border-border bg-bg/70 p-1">
            <button
              type="button"
              disabled={connectingSheet}
              onClick={() => setTab("upload")}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === "upload"
                  ? "bg-card text-text shadow-sm"
                  : "text-muted hover:text-text"
              }`}
            >
              <Upload className="size-3.5" />
              <span>Upload files</span>
            </button>
            <button
              type="button"
              disabled={connectingSheet}
              onClick={() => setTab("google-sheet")}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === "google-sheet"
                  ? "bg-card text-text shadow-sm"
                  : "text-muted hover:text-text"
              }`}
            >
              <FileSpreadsheet className="size-3.5" />
              <span>Google Sheet</span>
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
        ) : (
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
        )}
      </div>
    </div>
  );
}
