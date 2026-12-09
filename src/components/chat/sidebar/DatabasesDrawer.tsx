"use client";

import { useState } from "react";
import { Database, FolderInput, Leaf, Plus, RefreshCw } from "lucide-react";
import { useGetDatabasesQuery } from "@/lib/api/apiSlice";
import type { DatabaseConnection } from "@/lib/types";
import DatabaseDetailsModal from "@/components/database/DatabaseDetailsModal";
import { describeExpiry } from "@/components/database/guides";
import Skeleton from "@/components/ui/Skeleton";

const STATUS_DOT: Record<DatabaseConnection["status"], string> = {
  connected: "bg-teal",
  failed: "bg-rust",
  expired: "bg-gold",
};

const STATUS_TEXT: Record<DatabaseConnection["status"], string> = {
  connected: "Connected",
  failed: "Failed",
  expired: "Expired",
};

export default function DatabasesDrawer({
  workspaceId,
  onConnect,
  onClose,
}: {
  workspaceId: string;
  onConnect: (reconnectTarget?: DatabaseConnection, mode?: "new" | "import") => void;
  onClose?: () => void;
}) {
  const { data: connections = [], isLoading, isFetching } = useGetDatabasesQuery(workspaceId);
  const connectionsLoading = isLoading || (isFetching && connections.length === 0);
  const [selected, setSelected] = useState<DatabaseConnection | null>(null);

  return (
    <div className="flex h-full flex-col bg-card text-text">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold tracking-tight text-text">Databases</span>
          {connectionsLoading ? (
            <Skeleton className="h-5 w-7 rounded-full" />
          ) : (
            <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-dark">
              {connections.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onConnect(undefined, "import")}
            title="Import databases from another workspace"
            aria-label="Import database from workspace"
            className="flex h-7 items-center gap-1 rounded-lg border border-border bg-bg px-2 text-xs font-medium text-text transition-colors hover:border-accent hover:text-accent-dark"
          >
            <FolderInput className="size-3.5" />
            <span className="hidden sm:inline">Import</span>
          </button>
          <button
            onClick={() => onConnect(undefined, "new")}
            aria-label="Add database"
            className="flex h-7 items-center gap-1.5 rounded-lg bg-accent px-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-accent-dark"
          >
            <Plus className="size-3.5" />
            <span>Add DB</span>
          </button>
        </div>
      </div>

      {/* Database list */}
      <div className="flex-1 overflow-y-auto p-3">
        {connectionsLoading ? (
          <div className="space-y-2">
            {[0, 1, 2].map((idx) => (
              <Skeleton key={idx} className="block h-[78px] w-full rounded-xl" />
            ))}
          </div>
        ) : connections.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center text-xs text-muted">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold">
              <Database className="size-6" />
            </div>
            <p className="mt-3 font-semibold text-text">No databases connected</p>
            <p className="mt-1 text-[11px] text-muted">
              Connect PostgreSQL or MongoDB with read-only credentials, or import a connection from another workspace.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => onConnect(undefined, "new")}
                className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-accent-dark"
              >
                <Plus className="size-3.5" />
                <span>Connect Database</span>
              </button>
              <button
                type="button"
                onClick={() => onConnect(undefined, "import")}
                className="flex items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs font-semibold text-text transition-colors hover:border-accent hover:text-accent-dark"
              >
                <FolderInput className="size-3.5" />
                <span>Import from workspace</span>
              </button>
            </div>
          </div>
        ) : (
          <ul className="space-y-2">
            {connections.map((connection) => {
              const Icon = connection.db_type === "mongodb" ? Leaf : Database;
              const isConnected = connection.status === "connected";

              return (
                <li
                  key={connection.id}
                  className="group rounded-xl border border-border bg-card p-3 shadow-sm transition-all hover:border-accent/40 hover:bg-bg/40"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelected(connection)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setSelected(connection);
                      }
                    }}
                    className="cursor-pointer outline-none"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-bg text-muted group-hover:text-accent">
                          <Icon className="size-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-text group-hover:text-accent">
                            {connection.name}
                          </div>
                          <div className="truncate text-[10px] text-muted">
                            {connection.db_type.toUpperCase()} · {connection.object_count}{" "}
                            {connection.db_type === "mongodb" ? "collections" : "tables"}
                          </div>
                        </div>
                      </div>

                      {/* Status indicator */}
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span
                          className={`h-2 w-2 rounded-full ${STATUS_DOT[connection.status]}`}
                        />
                        <span className="text-[10px] font-medium text-muted">
                          {STATUS_TEXT[connection.status]}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between border-t border-border/70 pt-2 text-[10px] text-muted">
                      <span>{describeExpiry(connection.expires_at, connection.status)}</span>

                      {!isConnected && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onConnect(connection);
                          }}
                          className="flex items-center gap-1 rounded bg-gold/20 px-2 py-0.5 font-semibold text-accent-dark hover:bg-gold/30"
                        >
                          <RefreshCw className="size-2.5" />
                          <span>Reconnect</span>
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {selected && (
        <DatabaseDetailsModal
          connection={selected}
          onClose={() => setSelected(null)}
          onReconnect={(connection) => {
            setSelected(null);
            onConnect(connection);
          }}
        />
      )}
    </div>
  );
}
