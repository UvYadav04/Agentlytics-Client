"use client";

import { useEffect, useRef, useState } from "react";
import { Check, MoreVertical, Pencil, Plus, Star, Trash2 } from "lucide-react";
import MoreMenu, { type MoreMenuItem } from "@/components/ui/MoreMenu";
import Skeleton from "@/components/ui/Skeleton";
import {
  useCreateWorkspaceMutation,
  useDeleteWorkspaceMutation,
  useGetWorkspacesQuery,
  useRenameWorkspaceMutation,
  useSetDefaultWorkspaceMutation,
} from "@/lib/api/apiSlice";
import type { Workspace } from "@/lib/types";

function extractErrorMessage(err: unknown, fallback: string): string {
  const data = (err as { data?: unknown } | undefined)?.data as { detail?: string } | undefined;
  return typeof data?.detail === "string" ? data.detail : fallback;
}

export default function SettingsDrawer({
  selectedId,
  onSelect,
}: {
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClose?: () => void;
}) {
  const { data: workspaces = [], isLoading, isFetching } = useGetWorkspacesQuery();
  const workspacesLoading = isLoading || (isFetching && workspaces.length === 0);
  const [createWorkspace, { isLoading: creatingWorkspace }] = useCreateWorkspaceMutation();
  const [renameWorkspace] = useRenameWorkspaceMutation();
  const [setDefaultWorkspace, { isLoading: settingDefault }] = useSetDefaultWorkspaceMutation();
  const [deleteWorkspace, { isLoading: deletingWorkspace }] = useDeleteWorkspaceMutation();

  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const renameInputRef = useRef<HTMLInputElement>(null);
  const activeEditIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!editingId) return;
    renameInputRef.current?.focus();
    renameInputRef.current?.select();
  }, [editingId]);

  const hasExplicitDefault = workspaces.some((w) => w.is_default);
  const canDelete = workspaces.length > 1;

  function startRename(w: Workspace) {
    setConfirmingDeleteId(null);
    setErrorMessage(null);
    activeEditIdRef.current = w.id;
    setEditingId(w.id);
    setDraftName(w.name);
  }

  function cancelRename() {
    activeEditIdRef.current = null;
    setEditingId(null);
  }

  async function commitRename(w: Workspace) {
    if (activeEditIdRef.current !== w.id) return;
    activeEditIdRef.current = null;
    const trimmed = draftName.trim();
    setEditingId(null);
    if (!trimmed || trimmed === w.name) return;
    try {
      await renameWorkspace({ id: w.id, name: trimmed }).unwrap();
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, "Couldn't rename workspace."));
    }
  }

  async function handleSetDefault(w: Workspace) {
    setErrorMessage(null);
    try {
      await setDefaultWorkspace(w.id).unwrap();
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, "Couldn't set default workspace."));
    }
  }

  async function handleDelete(w: Workspace) {
    if (!canDelete) return;
    setErrorMessage(null);
    try {
      const res = await deleteWorkspace(w.id).unwrap();
      setConfirmingDeleteId(null);
      if (w.id === selectedId) {
        const remaining = workspaces.filter((ws) => ws.id !== w.id);
        const nextId = res.default_workspace_id ?? remaining[0]?.id;
        if (nextId) onSelect(nextId);
      }
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, "Couldn't delete workspace."));
    }
  }

  return (
    <div className="flex h-full flex-col bg-card text-text">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
        <span className="text-sm font-bold tracking-tight text-text">Settings & Workspaces</span>
      </div>

      {/* Content */}
      <div className="flex-1 space-y-4 overflow-y-auto p-3">
        {errorMessage && (
          <div className="rounded-xl border border-rust/20 bg-rust/10 p-2.5 text-xs text-rust">
            {errorMessage}
          </div>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-muted">
            <span>SWITCH WORKSPACE</span>
            {workspacesLoading ? <Skeleton className="h-3.5 w-5" /> : <span>{workspaces.length}</span>}
          </div>

          <div className="space-y-1.5">
            {workspacesLoading &&
              [0, 1, 2].map((idx) => <Skeleton key={idx} className="block h-12 w-full rounded-xl" />)}
            {!workspacesLoading && workspaces.map((w: Workspace, index: number) => {
              const isSelected = w.id === selectedId;
              const isDefault = Boolean(w.is_default || (!hasExplicitDefault && index === 0));
              const isEditing = editingId === w.id;
              const isConfirmingDelete = confirmingDeleteId === w.id;

              const menuItems: MoreMenuItem[] = [
                ...(!isDefault
                  ? [
                      {
                        key: "set-default",
                        label: "Set as default",
                        icon: Star,
                        disabled: settingDefault,
                        onSelect: () => handleSetDefault(w),
                      } as MoreMenuItem,
                    ]
                  : []),
                {
                  key: "rename",
                  label: "Rename",
                  icon: Pencil,
                  onSelect: () => startRename(w),
                },
                "separator",
                {
                  key: "delete",
                  label: "Delete",
                  icon: Trash2,
                  danger: true,
                  disabled: !canDelete || deletingWorkspace,
                  hint: canDelete ? undefined : "Cannot delete your only workspace",
                  onSelect: () => {
                    cancelRename();
                    setErrorMessage(null);
                    setConfirmingDeleteId(w.id);
                  },
                },
              ];

              return (
                <div
                  key={w.id}
                  className={`rounded-xl p-2.5 transition-all ${
                    isSelected
                      ? "bg-accent-soft font-semibold text-accent-dark shadow-sm ring-1 ring-accent/25"
                      : "border border-border bg-card text-text hover:border-accent/40 hover:bg-bg"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    {isEditing ? (
                      <input
                        ref={renameInputRef}
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        onBlur={() => commitRename(w)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            commitRename(w);
                          }
                          if (e.key === "Escape") {
                            e.preventDefault();
                            cancelRename();
                          }
                        }}
                        className="min-w-0 flex-1 rounded-lg border border-accent bg-card px-2 py-1 text-xs font-normal text-text outline-none focus:ring-1 focus:ring-accent"
                      />
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onSelect(w.id)}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                        >
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                              isSelected
                                ? "bg-accent text-white"
                                : "bg-border/60 text-muted"
                            }`}
                          >
                            {w.name.slice(0, 1).toUpperCase()}
                          </span>
                          <div className="flex min-w-0 flex-1 items-center gap-1.5">
                            <span className="truncate text-xs">{w.name}</span>
                            {isDefault && (
                              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-accent/15 px-1.5 py-0.5 text-[10px] font-semibold text-accent-dark">
                                <Star className="size-2.5 fill-current" />
                                Default
                              </span>
                            )}
                          </div>
                        </button>

                        <div className="flex shrink-0 items-center gap-1">
                          {isSelected && <Check className="size-4 shrink-0 text-accent" />}
                          <MoreMenu
                            items={menuItems}
                            label={`More options for ${w.name}`}
                            icon={MoreVertical}
                            align="end"
                          />
                        </div>
                      </>
                    )}
                  </div>

                  {isConfirmingDelete && (
                    <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-rust/20 bg-rust/10 px-2.5 py-1.5 text-[11px] font-normal text-rust">
                      <span className="truncate">Delete workspace &amp; all data?</span>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          disabled={deletingWorkspace}
                          onClick={() => setConfirmingDeleteId(null)}
                          className="text-muted hover:text-text disabled:opacity-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={deletingWorkspace}
                          onClick={() => handleDelete(w)}
                          className="font-bold text-rust hover:underline disabled:opacity-50"
                        >
                          {deletingWorkspace ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Create workspace form */}
        <div className="border-t border-border/70 pt-3">
          {creating ? (
            <form
              className="flex flex-col gap-2 rounded-xl border border-accent/40 bg-bg p-3"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!name.trim()) return;
                setErrorMessage(null);
                try {
                  const ws = await createWorkspace(name.trim()).unwrap();
                  onSelect(ws.id);
                  setName("");
                  setCreating(false);
                } catch (err) {
                  setErrorMessage(extractErrorMessage(err, "Couldn't create workspace."));
                }
              }}
            >
              <span className="text-xs font-semibold text-text">Create New Workspace</span>
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Workspace name..."
                className="w-full rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-text outline-none focus:border-accent"
              />
              <div className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCreating(false);
                    setName("");
                  }}
                  className="rounded-lg px-2.5 py-1 text-xs text-muted hover:text-text"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingWorkspace || !name.trim()}
                  className="rounded-lg bg-accent px-3 py-1 text-xs font-semibold text-white hover:bg-accent-dark disabled:opacity-50"
                >
                  {creatingWorkspace ? "Creating..." : "Create"}
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => {
                setErrorMessage(null);
                setCreating(true);
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2.5 text-xs font-semibold text-muted transition-colors hover:border-accent hover:bg-accent-soft/40 hover:text-accent-dark"
            >
              <Plus className="size-3.5" />
              <span>Create new workspace</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
