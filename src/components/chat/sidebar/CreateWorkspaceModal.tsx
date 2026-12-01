"use client";

import { useEffect, useState, type FormEvent } from "react";
import { FolderPlus, Star, X } from "lucide-react";
import {
  useCreateWorkspaceMutation,
  useSetDefaultWorkspaceMutation,
} from "@/lib/api/apiSlice";

function extractErrorMessage(err: unknown, fallback: string): string {
  const data = (err as { data?: unknown } | undefined)?.data as { detail?: string } | undefined;
  return typeof data?.detail === "string" ? data.detail : fallback;
}

export default function CreateWorkspaceModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (workspaceId: string) => void;
}) {
  const [name, setName] = useState("");
  const [setAsDefault, setSetAsDefault] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createWorkspace, { isLoading: creating }] = useCreateWorkspaceMutation();
  const [setDefaultWorkspace, { isLoading: settingDefault }] = useSetDefaultWorkspaceMutation();

  const busy = creating || settingDefault;

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !busy) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onClose]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || busy) return;
    setError(null);
    try {
      const workspace = await createWorkspace(trimmed).unwrap();
      if (setAsDefault) {
        try {
          await setDefaultWorkspace(workspace.id).unwrap();
        } catch (err) {
          onCreated(workspace.id);
          setError(
            extractErrorMessage(
              err,
              "Workspace created, but couldn't set it as default."
            )
          );
          return;
        }
      }
      onCreated(workspace.id);
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err, "Couldn't create workspace."));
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
        role="dialog"
        aria-modal="true"
        aria-label="Create workspace"
        className="w-full max-w-md rounded-2xl border border-accent/20 bg-card p-6 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
              <FolderPlus className="size-4" />
            </span>
            <h2 className="text-base font-semibold text-text">Create workspace</h2>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-bg hover:text-text disabled:opacity-40"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rust/25 bg-rust/10 px-3 py-2 text-xs text-rust">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="create-workspace-name"
              className="block text-xs font-semibold text-text"
            >
              Workspace name
            </label>
            <input
              id="create-workspace-name"
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={busy}
              placeholder="e.g. Sales Analytics"
              className="mt-1.5 w-full rounded-xl border border-border bg-bg/70 px-3.5 py-2.5 text-sm text-text placeholder:text-muted outline-none transition-colors focus:border-accent focus:bg-card focus:ring-1 focus:ring-accent disabled:opacity-60"
            />
          </div>

          <button
            type="button"
            disabled={busy}
            aria-pressed={setAsDefault}
            onClick={() => setSetAsDefault((v) => !v)}
            className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all disabled:opacity-60 ${
              setAsDefault
                ? "border-accent bg-accent text-white shadow-[0_6px_20px_-4px_rgba(201,100,66,0.65)]"
                : "border-border bg-bg/60 text-muted opacity-75 hover:opacity-100 hover:text-text"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Star
                className={`size-4 shrink-0 transition-transform ${
                  setAsDefault ? "fill-current text-white scale-110" : "text-muted"
                }`}
              />
              <div>
                <div>Set as default workspace</div>
                <div
                  className={`text-[11px] font-normal ${
                    setAsDefault ? "text-white/85" : "text-muted"
                  }`}
                >
                  Open this workspace automatically when opening TraceRow
                </div>
              </div>
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                setAsDefault
                  ? "bg-white/20 text-white"
                  : "bg-border/70 text-muted"
              }`}
            >
              {setAsDefault ? "Default" : "Off"}
            </span>
          </button>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="rounded-full border border-border px-4 py-2 text-xs font-medium text-muted transition-colors hover:text-text disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy || !name.trim()}
              className="rounded-full bg-accent px-5 py-2 text-xs font-semibold text-white shadow-card transition-colors hover:bg-accent-dark disabled:opacity-45"
            >
              {busy ? "Creating..." : "Create workspace"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
