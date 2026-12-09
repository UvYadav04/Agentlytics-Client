"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Download,
  ExternalLink,
  Eye,
  FileJson,
  FileSpreadsheet,
  FileText,
  FolderInput,
  Minus,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { FileItem } from "@/lib/types";
import {
  useDeleteFileMutation,
  useGetFileDownloadUrlMutation,
  useGetFilesQuery,
  useRefreshGoogleSheetMutation,
  useRenameFileMutation,
  useRetryFileMutation,
} from "@/lib/api/apiSlice";
import { useFileUploads } from "@/hooks/use-file-uploads";
import { replacementAccept, useFileReplace, type ReplaceState } from "@/hooks/use-file-replace";
import MoreMenu, { type MoreMenuItem } from "@/components/ui/MoreMenu";
import Skeleton from "@/components/ui/Skeleton";
import { useFileViewer } from "@/components/files/FileViewerProvider";
import UploadModal from "../UploadModal";

const STATUS_LABEL: Record<FileItem["status"], string> = {
  pending_upload: "Uploading",
  processing: "Processing",
  ready: "Ready",
  failed: "Failed",
  cancelled: "Cancelled",
};

const STATUS_COLOR: Record<FileItem["status"], string> = {
  pending_upload: "bg-gold/20 text-gold",
  processing: "bg-gold/20 text-gold",
  ready: "bg-accent-soft text-accent-dark",
  failed: "bg-rust/15 text-rust",
  cancelled: "bg-border text-muted",
};

const PROCESSING_STATUSES = new Set<FileItem["status"]>(["pending_upload", "processing"]);

type SortOption = "date" | "az" | "za";

const SORT_LABEL: Record<SortOption, string> = {
  date: "Newest",
  az: "Name (A-Z)",
  za: "Name (Z-A)",
};

function sortFiles(files: FileItem[], sortBy: SortOption): FileItem[] {
  const sorted = [...files];
  if (sortBy === "az") {
    sorted.sort((a, b) => a.filename.localeCompare(b.filename));
  } else if (sortBy === "za") {
    sorted.sort((a, b) => b.filename.localeCompare(a.filename));
  } else {
    sorted.sort((a, b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime());
  }
  return sorted;
}

function formatBytes(bytes: number) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatSyncAgo(iso: string) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function errorMessage(err: unknown, fallback: string) {
  const data = (err as { data?: { detail?: unknown } } | undefined)?.data;
  return typeof data?.detail === "string" ? data.detail : fallback;
}

function splitName(filename: string) {
  const dot = filename.lastIndexOf(".");
  return dot > 0 ? { stem: filename.slice(0, dot), ext: filename.slice(dot) } : { stem: filename, ext: "" };
}

function FileRow({
  file,
  workspaceId,
  checked,
  bulkBusy,
  onToggleCheck,
  onActionStart,
  replaceState,
  onReplace,
  onAbortReplace,
  onDismissReplace,
}: {
  file: FileItem;
  workspaceId: string;
  checked: boolean;
  bulkBusy: boolean;
  onToggleCheck: () => void;
  onActionStart: () => void;
  replaceState?: ReplaceState;
  onReplace: (next: File) => void;
  onAbortReplace: () => void;
  onDismissReplace: () => void;
}) {
  const { openFile } = useFileViewer();
  const [renaming, setRenaming] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [rowError, setRowError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const renameRef = useRef<HTMLInputElement>(null);
  const [renameFile, { isLoading: renamingBusy }] = useRenameFileMutation();
  const [deleteFile, { isLoading: deleting }] = useDeleteFileMutation();
  const [retryFile, { isLoading: retrying }] = useRetryFileMutation();
  const [refreshSheet, { isLoading: refreshingSheet }] = useRefreshGoogleSheetMutation();
  const [getDownloadUrl] = useGetFileDownloadUrlMutation();

  const isGoogleSheet = file.source_type === "google_sheet";
  const isSyncing = isGoogleSheet && (file.sync_status === "syncing" || refreshingSheet) && file.status !== "processing";
  const syncFailed = isGoogleSheet && file.sync_status === "failed" && !replaceState;
  const busy = PROCESSING_STATUSES.has(file.status) || isSyncing || !!replaceState;
  const isFailed = file.status === "failed" && !replaceState;
  const isJson = file.file_type === "json" || file.filename.toLowerCase().endsWith(".json");
  const isSheet =
    file.file_type === "csv" ||
    file.file_type === "xlsx" ||
    file.filename.endsWith(".csv") ||
    file.filename.endsWith(".xlsx") ||
    file.filename.endsWith(".xls");
  const FileIcon = isJson ? FileJson : isSheet ? FileSpreadsheet : FileText;

  const showPageProgress = file.status === "processing" && !!file.pages_total && !replaceState;
  const statusLabel = replaceState
    ? replaceState.status === "error"
      ? "Replace failed"
      : replaceState.status === "confirming"
        ? "Processing"
        : `Replacing ${replaceState.progress}%`
    : isSyncing
      ? "Syncing"
      : showPageProgress
        ? `${file.pages_done ?? 0}/${file.pages_total} pages`
        : STATUS_LABEL[file.status];
  const statusColor = replaceState
    ? replaceState.status === "error"
      ? STATUS_COLOR.failed
      : STATUS_COLOR.processing
    : isSyncing
      ? STATUS_COLOR.processing
      : STATUS_COLOR[file.status];

  useEffect(() => {
    if (renaming) {
      renameRef.current?.focus();
      renameRef.current?.select();
    }
  }, [renaming]);

  function startRename() {
    setDraftName(splitName(file.filename).stem);
    setRowError(null);
    setRenaming(true);
  }

  async function submitRename() {
    const trimmed = draftName.trim();
    if (!trimmed || trimmed === splitName(file.filename).stem) {
      setRenaming(false);
      return;
    }
    try {
      await renameFile({ fileId: file.id, workspaceId, filename: `${trimmed}${splitName(file.filename).ext}` }).unwrap();
      setRenaming(false);
    } catch {
      setRowError("Couldn't rename file.");
    }
  }

  async function download() {
    setRowError(null);
    try {
      const { url } = await getDownloadUrl(file.id).unwrap();
      const link = document.createElement("a");
      link.href = url;
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setRowError("Couldn't download file.");
    }
  }

  async function retry() {
    setRowError(null);
    try {
      await retryFile({ fileId: file.id, workspaceId }).unwrap();
    } catch {
      setRowError("Couldn't retry processing.");
    }
  }

  async function refreshGoogleSheet() {
    setRowError(null);
    try {
      await refreshSheet({ fileId: file.id, workspaceId }).unwrap();
    } catch (err) {
      setRowError(errorMessage(err, "Couldn't refresh this Google Sheet."));
    }
  }

  const viewable = !replaceState && file.status !== "pending_upload" && file.status !== "cancelled";

  const menuItems: MoreMenuItem[] = isFailed
    ? [
        ...(isGoogleSheet && file.source_url
          ? [
              {
                key: "open-sheet",
                label: "Open in Sheets",
                icon: ExternalLink,
                onSelect: () => {
                  onActionStart();
                  window.open(file.source_url!, "_blank", "noopener,noreferrer");
                },
              } as MoreMenuItem,
            ]
          : []),
        {
          key: "retry",
          label: "Retry",
          icon: RefreshCw,
          disabled: busy || retrying,
          onSelect: () => {
            onActionStart();
            retry();
          },
        },
        {
          key: "delete",
          label: "Delete",
          icon: Trash2,
          danger: true,
          disabled: deleting,
          onSelect: () => {
            onActionStart();
            setConfirmingDelete(true);
          },
        },
      ]
    : [
        {
          key: "view",
          label: "Preview",
          icon: Eye,
          onSelect: () => {
            onActionStart();
            openFile(file.id);
          },
          disabled: !viewable,
        },
        ...(isGoogleSheet
          ? [
              {
                key: "refresh-sheet",
                label: isSyncing ? "Syncing..." : "Sync now",
                icon: RefreshCw,
                disabled: busy,
                onSelect: () => {
                  onActionStart();
                  refreshGoogleSheet();
                },
              } as MoreMenuItem,
              ...(file.source_url
                ? [
                    {
                      key: "open-sheet",
                      label: "Open in Sheets",
                      icon: ExternalLink,
                      onSelect: () => {
                        onActionStart();
                        window.open(file.source_url!, "_blank", "noopener,noreferrer");
                      },
                    } as MoreMenuItem,
                  ]
                : []),
            ]
          : []),
        {
          key: "download",
          label: "Download",
          icon: Download,
          onSelect: () => {
            onActionStart();
            download();
          },
          disabled: file.status === "pending_upload" || file.status === "cancelled",
        },
        ...(!isGoogleSheet
          ? [
              {
                key: "replace",
                label: "Replace",
                icon: RotateCcw,
                disabled: busy,
                onSelect: () => {
                  onActionStart();
                  setRowError(null);
                  onDismissReplace();
                  inputRef.current?.click();
                },
              } as MoreMenuItem,
            ]
          : []),
        {
          key: "rename",
          label: "Rename",
          icon: Pencil,
          disabled: busy || renamingBusy,
          onSelect: () => {
            onActionStart();
            startRename();
          },
        },
        {
          key: "delete",
          label: "Delete",
          icon: Trash2,
          danger: true,
          disabled: deleting,
          onSelect: () => {
            onActionStart();
            setConfirmingDelete(true);
          },
        },
      ];

  return (
    <li
      className={`group rounded-xl border p-2.5 shadow-sm transition-all ${
        checked
          ? "border-accent/40 bg-accent-soft/50 ring-1 ring-accent/30"
          : "border-border bg-card hover:border-accent/40 hover:bg-bg/40"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          <button
            type="button"
            role="checkbox"
            aria-checked={checked}
            aria-label={`Select ${file.filename}`}
            disabled={bulkBusy}
            onClick={(e) => {
              e.stopPropagation();
              onToggleCheck();
            }}
            className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border transition-colors disabled:opacity-60 ${
              checked
                ? "border-accent bg-accent text-white"
                : "border-border bg-card group-hover:border-accent/60"
            }`}
          >
            {checked && <Check className="size-3" />}
          </button>

          <FileIcon className="mt-0.5 size-4 shrink-0 text-muted group-hover:text-accent" />
          <div className="min-w-0 flex-1">
            {renaming ? (
              <input
                ref={renameRef}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onBlur={submitRename}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submitRename();
                  if (e.key === "Escape") setRenaming(false);
                }}
                className="w-full rounded border border-accent bg-bg px-1.5 py-0.5 text-xs text-text outline-none"
              />
            ) : (
              <div
                className={`truncate text-xs font-medium text-text ${
                  file.status === "ready" ? "cursor-pointer hover:text-accent" : ""
                }`}
                title={file.filename}
                onClick={() => {
                  if (file.status === "ready") {
                    onActionStart();
                    openFile(file.id);
                  }
                }}
              >
                {file.filename}
              </div>
            )}
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-muted">
              <span>{formatBytes(file.size_bytes ?? 0)}</span>
              <span>·</span>
              <span className={`rounded px-1.5 py-0.2 font-medium ${statusColor}`}>
                {statusLabel}
              </span>
              {isGoogleSheet && (
                <>
                  <span>·</span>
                  <span
                    className="rounded bg-teal/15 px-1.5 py-0.2 font-medium text-teal"
                    title={
                      file.last_synced_at
                        ? `Google Sheet · Synced ${formatSyncAgo(file.last_synced_at)}`
                        : "Connected Google Sheet"
                    }
                  >
                    Sheet
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {isGoogleSheet && !isFailed && file.status !== "pending_upload" && file.status !== "cancelled" && (
            <button
              type="button"
              onClick={() => {
                onActionStart();
                refreshGoogleSheet();
              }}
              disabled={busy}
              title={
                file.last_synced_at
                  ? `Sync Google Sheet (last synced ${formatSyncAgo(file.last_synced_at)})`
                  : "Sync Google Sheet"
              }
              aria-label="Sync Google Sheet"
              className="rounded p-1 text-muted hover:bg-bg hover:text-text disabled:opacity-50"
            >
              <RefreshCw className={`size-3.5 ${isSyncing ? "animate-spin text-gold" : ""}`} />
            </button>
          )}
          {file.status === "ready" && !replaceState && (
            <button
              type="button"
              onClick={() => {
                onActionStart();
                openFile(file.id);
              }}
              title="Preview"
              aria-label="Preview"
              className="rounded p-1 text-muted hover:bg-bg hover:text-text"
            >
              <Eye className="size-3.5" />
            </button>
          )}
          {isFailed && (
            <button
              type="button"
              onClick={() => {
                onActionStart();
                retry();
              }}
              disabled={busy || retrying}
              title="Retry processing"
              aria-label="Retry processing"
              className="rounded p-1 text-muted hover:bg-bg hover:text-text disabled:opacity-50"
            >
              <RefreshCw className={`size-3.5 ${retrying ? "animate-spin" : ""}`} />
            </button>
          )}
          <MoreMenu items={menuItems} />
        </div>
      </div>

      {(rowError || (syncFailed && file.sync_error)) && (
        <p className="mt-1 text-[10px] leading-snug text-rust">
          {rowError || `Sync failed: ${file.sync_error}`}
        </p>
      )}

      {confirmingDelete && (
        <div className="mt-2 flex items-center justify-between rounded-lg bg-rust/10 border border-rust/20 p-2 text-xs text-rust">
          <span>Delete file?</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setConfirmingDelete(false)}
              className="text-muted hover:text-text"
            >
              Cancel
            </button>
            <button
              onClick={async () => {
                await deleteFile({ fileId: file.id, workspaceId }).unwrap().catch(() => {});
                setConfirmingDelete(false);
              }}
              className="font-bold text-rust hover:underline"
            >
              Confirm
            </button>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={replacementAccept(file.file_type)}
        className="hidden"
        onChange={(e) => {
          const next = e.target.files?.[0];
          e.target.value = "";
          if (next) onReplace(next);
        }}
      />
    </li>
  );
}

const EMPTY_FILES: FileItem[] = [];

export default function FilesDrawer({
  workspaceId,
  onClose,
}: {
  workspaceId: string;
  onClose?: () => void;
}) {
  const [uploadTab, setUploadTab] = useState<"upload" | "google-sheet" | "workspace" | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("date");
  const [poll, setPoll] = useState(true);
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set());
  const [confirmingBulkDelete, setConfirmingBulkDelete] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [bulkRetrying, setBulkRetrying] = useState(false);
  const [bulkError, setBulkError] = useState<string | null>(null);

  const { data: files = EMPTY_FILES, isLoading: filesLoading } = useGetFilesQuery(workspaceId, {
    pollingInterval: poll ? 3000 : 0,
  });
  const [deleteFile] = useDeleteFileMutation();
  const [retryFile] = useRetryFileMutation();
  const { uploads, startUploads, cancelUpload } = useFileUploads(workspaceId);
  const { replaceStates, startReplace, abortReplace, dismissReplace } = useFileReplace(workspaceId);

  const bulkBusy = bulkDeleting || bulkRetrying;

  useEffect(() => {
    setCheckedIds(new Set());
    setConfirmingBulkDelete(false);
    setBulkDeleting(false);
    setBulkRetrying(false);
    setBulkError(null);
  }, [workspaceId]);

  useEffect(() => {
    setPoll(
      files.some((f) => PROCESSING_STATUSES.has(f.status) || f.sync_status === "syncing") ||
        Object.keys(replaceStates).length > 0
    );
  }, [files, replaceStates]);

  const activeUploadFileIds = useMemo(
    () => new Set(uploads.map((u) => u.fileId).filter((id): id is string => !!id)),
    [uploads]
  );

  const visibleFiles = useMemo(() => {
    const unuploaded = files.filter((f) => !activeUploadFileIds.has(f.id));
    const sorted = sortFiles(unuploaded, sortBy);
    if (!searchQuery.trim()) return sorted;
    const q = searchQuery.toLowerCase();
    return sorted.filter((f) => f.filename.toLowerCase().includes(q));
  }, [files, activeUploadFileIds, sortBy, searchQuery]);

  useEffect(() => {
    if (visibleFiles.length === 0) {
      setCheckedIds((prev) => (prev.size === 0 ? prev : new Set()));
      setConfirmingBulkDelete(false);
      return;
    }
    const visibleIdSet = new Set(visibleFiles.map((f) => f.id));
    setCheckedIds((prev) => {
      let changed = false;
      for (const id of prev) {
        if (!visibleIdSet.has(id)) {
          changed = true;
          break;
        }
      }
      if (!changed) return prev;
      return new Set(Array.from(prev).filter((id) => visibleIdSet.has(id)));
    });
  }, [visibleFiles]);

  useEffect(() => {
    if (checkedIds.size === 0) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape" || bulkBusy) return;
      if (confirmingBulkDelete) {
        setConfirmingBulkDelete(false);
      } else {
        setCheckedIds(new Set());
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [checkedIds.size, confirmingBulkDelete, bulkBusy]);

  const selectedCount = checkedIds.size;
  const allVisibleSelected =
    visibleFiles.length > 0 && visibleFiles.every((f) => checkedIds.has(f.id));
  const someVisibleSelected =
    !allVisibleSelected && visibleFiles.some((f) => checkedIds.has(f.id));
  const selectedFailedIds = useMemo(
    () =>
      visibleFiles
        .filter((f) => checkedIds.has(f.id) && f.status === "failed" && !replaceStates[f.id])
        .map((f) => f.id),
    [visibleFiles, checkedIds, replaceStates]
  );

  function clearSelection() {
    setCheckedIds(new Set());
    setConfirmingBulkDelete(false);
  }

  function toggleChecked(fileId: string) {
    setConfirmingBulkDelete(false);
    setBulkError(null);
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(fileId)) {
        next.delete(fileId);
      } else {
        next.add(fileId);
      }
      return next;
    });
  }

  function toggleSelectAllVisible() {
    setConfirmingBulkDelete(false);
    setBulkError(null);
    if (allVisibleSelected) {
      setCheckedIds((prev) => {
        const next = new Set(prev);
        for (const f of visibleFiles) next.delete(f.id);
        return next;
      });
    } else {
      setCheckedIds((prev) => {
        const next = new Set(prev);
        for (const f of visibleFiles) next.add(f.id);
        return next;
      });
    }
  }

  async function handleBulkRetry() {
    if (selectedFailedIds.length === 0) return;
    setBulkRetrying(true);
    setBulkError(null);
    const results = await Promise.allSettled(
      selectedFailedIds.map((fileId) => retryFile({ fileId, workspaceId }).unwrap())
    );
    const failedCount = results.filter((r) => r.status === "rejected").length;
    setBulkRetrying(false);
    clearSelection();
    if (failedCount > 0) {
      setBulkError(
        `Couldn't retry ${failedCount} ${failedCount === 1 ? "file" : "files"}.`
      );
    }
  }

  async function handleBulkDelete() {
    const idsToDelete = Array.from(checkedIds);
    if (idsToDelete.length === 0) return;

    setBulkDeleting(true);
    setBulkError(null);
    const results = await Promise.allSettled(
      idsToDelete.map((fileId) => deleteFile({ fileId, workspaceId }).unwrap())
    );

    const succeeded = new Set<string>();
    let failedCount = 0;
    results.forEach((res, idx) => {
      if (res.status === "fulfilled") {
        succeeded.add(idsToDelete[idx]);
      } else {
        failedCount += 1;
      }
    });

    setBulkDeleting(false);
    setConfirmingBulkDelete(false);

    if (failedCount > 0) {
      setCheckedIds((prev) => new Set(Array.from(prev).filter((id) => !succeeded.has(id))));
      setBulkError(
        `Couldn't delete ${failedCount} ${failedCount === 1 ? "file" : "files"}.`
      );
    } else {
      clearSelection();
    }
  }

  return (
    <div className="flex h-full flex-col bg-card text-text">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold tracking-tight text-text">Files & Data</span>
          {filesLoading ? (
            <Skeleton className="h-5 w-7 rounded-full" />
          ) : (
            <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-dark">
              {files.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              clearSelection();
              setUploadTab("workspace");
            }}
            title="Import files or sheets from another workspace"
            aria-label="Import from workspace"
            className="flex h-7 items-center gap-1 rounded-lg border border-border bg-bg px-2 text-xs font-medium text-text transition-colors hover:border-accent hover:text-accent-dark"
          >
            <FolderInput className="size-3.5" />
            <span className="hidden sm:inline">Import</span>
          </button>
          <button
            type="button"
            onClick={() => {
              clearSelection();
              setUploadTab("google-sheet");
            }}
            title="Connect Google Sheet"
            aria-label="Connect Google Sheet"
            className="flex h-7 items-center gap-1 rounded-lg border border-border bg-bg px-2 text-xs font-medium text-text transition-colors hover:border-accent hover:text-accent-dark"
          >
            <FileSpreadsheet className="size-3.5" />
            <span className="hidden sm:inline">Sheet</span>
          </button>
          <button
            type="button"
            onClick={() => {
              clearSelection();
              setUploadTab("upload");
            }}
            aria-label="Upload files"
            className="flex h-7 items-center gap-1.5 rounded-lg bg-accent px-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-accent-dark"
          >
            <Upload className="size-3.5" />
            <span>Upload</span>
          </button>
        </div>
      </div>

      {/* Search and Sort Toolbar */}
      <div className="flex items-center gap-2 border-b border-border/70 p-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter files..."
            className="w-full rounded-xl border border-border bg-bg/70 py-1.5 pl-7 pr-6 text-xs text-text placeholder-muted outline-none transition-colors focus:border-accent focus:bg-card focus:ring-1 focus:ring-accent"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted hover:text-text"
            >
              <X className="size-3" />
            </button>
          )}
        </div>

        <select
          aria-label="Sort files"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="rounded-xl border border-border bg-bg/70 px-2 py-1.5 text-xs text-muted outline-none hover:text-text focus:border-accent"
        >
          {(Object.keys(SORT_LABEL) as SortOption[]).map((option) => (
            <option key={option} value={option}>
              {SORT_LABEL[option]}
            </option>
          ))}
        </select>
      </div>

      {/* Multi-select Toolbar */}
      {selectedCount > 0 && (
        <div className="border-b border-border/70 bg-bg/60 px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={toggleSelectAllVisible}
              disabled={visibleFiles.length === 0 || bulkBusy}
              className="flex items-center gap-2 text-xs font-medium text-text hover:text-accent-dark disabled:opacity-40"
            >
              <span
                className={`flex size-4 shrink-0 items-center justify-center rounded border transition-colors ${
                  allVisibleSelected || someVisibleSelected
                    ? "border-accent bg-accent text-white"
                    : "border-border bg-card"
                }`}
              >
                {allVisibleSelected ? (
                  <Check className="size-3" />
                ) : someVisibleSelected ? (
                  <Minus className="size-3" />
                ) : null}
              </span>
              <span>{selectedCount} selected</span>
            </button>

            <div className="flex items-center gap-1">
              {selectedFailedIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleBulkRetry}
                  disabled={bulkBusy}
                  title="Retry failed files"
                  className="flex h-7 items-center gap-1 rounded-lg border border-border bg-card px-2 text-[11px] font-medium text-text transition-colors hover:border-accent/50 hover:text-accent-dark disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RefreshCw className={`size-3 ${bulkRetrying ? "animate-spin" : ""}`} />
                  <span>Retry</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setBulkError(null);
                  setConfirmingBulkDelete(true);
                }}
                disabled={selectedCount === 0 || bulkBusy}
                title="Delete selected"
                className="flex h-7 items-center gap-1 rounded-lg border border-rust/30 bg-rust/10 px-2 text-[11px] font-medium text-rust transition-colors hover:bg-rust/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 className="size-3" />
                <span>Delete</span>
              </button>

              <button
                type="button"
                onClick={clearSelection}
                disabled={bulkBusy}
                title="Cancel selection"
                aria-label="Cancel selection"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-card text-muted transition-colors hover:text-text disabled:opacity-40"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>

          {confirmingBulkDelete && selectedCount > 0 && (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-rust/20 bg-rust/10 px-2.5 py-1.5 text-[11px] text-rust">
              <span className="truncate">
                Delete {selectedCount} {selectedCount === 1 ? "file" : "files"}?
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  disabled={bulkBusy}
                  onClick={clearSelection}
                  className="text-muted hover:text-text disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={bulkBusy}
                  onClick={handleBulkDelete}
                  className="font-bold text-rust hover:underline disabled:opacity-50"
                >
                  {bulkDeleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {bulkError && (
        <div className="mx-3 mt-2 rounded-xl border border-rust/20 bg-rust/10 p-2 text-xs text-rust">
          {bulkError}
        </div>
      )}

      {/* Files List */}
      <div className="flex-1 overflow-y-auto p-2">
        {/* Upload in progress bars */}
        {uploads.length > 0 && (
          <div className="mb-2 space-y-1.5">
            {uploads.map((u) => (
              <div
                key={u.id}
                className="rounded-xl border border-accent/20 bg-accent-soft/20 p-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="truncate font-medium text-text">{u.file.name}</span>
                  {u.status === "uploading" && (
                    <button
                      onClick={() => cancelUpload(u.id)}
                      className="text-[10px] text-muted hover:text-rust"
                    >
                      Cancel
                    </button>
                  )}
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full bg-accent transition-all duration-300"
                    style={{ width: `${u.status === "done" ? 100 : u.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {filesLoading ? (
          <div className="space-y-1.5">
            {[0, 1, 2, 3, 4].map((idx) => (
              <Skeleton key={idx} className="block h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : visibleFiles.length === 0 && uploads.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center text-xs text-muted">
            {searchQuery ? (
              <p>No files matching &quot;{searchQuery}&quot;</p>
            ) : (
              <>
                <p className="font-medium text-text">No files uploaded</p>
                <p className="mt-1 text-[11px] text-muted">
                  Upload CSV, Excel, JSON, PDF, or text files, connect a Google Sheet, or import from another workspace.
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setUploadTab("upload")}
                    className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-accent-dark"
                  >
                    <Plus className="size-3.5" />
                    <span>Upload File</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadTab("google-sheet")}
                    className="flex items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs font-semibold text-text transition-colors hover:border-accent hover:text-accent-dark"
                  >
                    <FileSpreadsheet className="size-3.5" />
                    <span>Google Sheet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadTab("workspace")}
                    className="flex items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs font-semibold text-text transition-colors hover:border-accent hover:text-accent-dark"
                  >
                    <FolderInput className="size-3.5" />
                    <span>Import from workspace</span>
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <ul className="space-y-1.5">
            {visibleFiles.map((f) => (
              <FileRow
                key={f.id}
                file={f}
                workspaceId={workspaceId}
                checked={checkedIds.has(f.id)}
                bulkBusy={bulkBusy}
                onToggleCheck={() => toggleChecked(f.id)}
                onActionStart={clearSelection}
                replaceState={replaceStates[f.id]}
                onReplace={(next) => startReplace(f, next)}
                onAbortReplace={() => abortReplace(f.id)}
                onDismissReplace={() => dismissReplace(f.id)}
              />
            ))}
          </ul>
        )}
      </div>

      {uploadTab && (
        <UploadModal
          workspaceId={workspaceId}
          initialTab={uploadTab}
          onClose={() => setUploadTab(null)}
          onConfirm={(fs) => startUploads(fs)}
        />
      )}
    </div>
  );
}
