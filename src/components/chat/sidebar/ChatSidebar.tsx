"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronsUpDown } from "lucide-react";
import type { DatabaseConnection, Workspace } from "@/lib/types";
import {
  useGetChatsQuery,
  useGetDatabasesQuery,
  useGetDashboardsQuery,
  useGetFilesQuery,
  useGetWorkspaceChartsQuery,
  useGetWorkspaceReportsQuery,
} from "@/lib/api/apiSlice";
import SideNavPanel from "./SideNavPanel";
import WorkspaceMenu from "./WorkspaceMenu";
import CreateWorkspaceModal from "./CreateWorkspaceModal";
import ChatsDrawer from "./ChatsDrawer";
import FilesDrawer from "./FilesDrawer";
import DatabasesDrawer from "./DatabasesDrawer";
import DashboardsDrawer from "./DashboardsDrawer";
import MetricsDrawer from "./MetricsDrawer";
import ReportsDrawer from "./ReportsDrawer";
import SettingsDrawer from "./SettingsDrawer";
import type { SidebarCounts, SidebarTab } from "./types";
import Skeleton from "@/components/ui/Skeleton";

export default function ChatSidebar({
  workspaceId,
  workspaces,
  workspacesLoading = false,
  chatId,
  activeTab,
  drawerOpen,
  onTabChange,
  onToggleDrawer,
  onSelectWorkspace,
  onSelectChat,
  onNewChat,
  onConnectDatabase,
}: {
  workspaceId: string | null;
  workspaces: Workspace[];
  workspacesLoading?: boolean;
  chatId: string | null;
  activeTab: SidebarTab;
  drawerOpen: boolean;
  onTabChange: (tab: SidebarTab) => void;
  onToggleDrawer: () => void;
  onSelectWorkspace: (id: string) => void;
  onSelectChat: (id: string | null) => void;
  onNewChat: () => void;
  onConnectDatabase: (reconnectTarget?: DatabaseConnection | null) => void;
}) {
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [createWorkspaceOpen, setCreateWorkspaceOpen] = useState(false);
  const workspaceTriggerRef = useRef<HTMLButtonElement>(null);

  const activeWorkspace = workspaces.find((w) => w.id === workspaceId) ?? null;
  const workspaceInitial = activeWorkspace?.name?.trim().slice(0, 1).toUpperCase() || "W";

  // Queries to power live counts on items
  const { data: chats = [] } = useGetChatsQuery(workspaceId ?? "", { skip: !workspaceId });
  const { data: files = [] } = useGetFilesQuery(workspaceId ?? "", { skip: !workspaceId });
  const { data: databases = [] } = useGetDatabasesQuery(workspaceId ?? "", { skip: !workspaceId });
  const { data: dashboards = [] } = useGetDashboardsQuery(workspaceId ?? "", { skip: !workspaceId });
  const { data: charts = [] } = useGetWorkspaceChartsQuery(workspaceId ?? "", { skip: !workspaceId });
  const { data: reports = [] } = useGetWorkspaceReportsQuery(workspaceId ?? "", { skip: !workspaceId });

  const counts: SidebarCounts = {
    chats: chats.length,
    files: files.length,
    databases: databases.length,
    dashboards: dashboards.length,
    metrics: charts.length,
    reports: reports.length,
  };

  // Keyboard shortcuts: Ctrl+N / Cmd+N for new chat
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;
      if (isCmdOrCtrl && e.key.toLowerCase() === "n") {
        e.preventDefault();
        onNewChat();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onNewChat]);

  function handleSelectTab(tab: SidebarTab) {
    if (tab === "home") {
      onSelectChat(null);
      return;
    }
    onTabChange(tab);
  }

  return (
    <div className="relative flex h-full shrink-0">
      {/* 1. Primary Navigation Sidepanel (Compressed / Icons Only) */}
      <SideNavPanel
        activeTab={activeTab}
        drawerOpen={true}
        chatId={chatId}
        counts={counts}
        onToggleDrawer={() => {}}
        onSelectTab={handleSelectTab}
      />

      {createWorkspaceOpen && (
        <CreateWorkspaceModal
          onClose={() => setCreateWorkspaceOpen(false)}
          onCreated={(newWorkspaceId) => onSelectWorkspace(newWorkspaceId)}
        />
      )}

      {/* 2. Secondary Sub-Drawer Panel (Non-collapsible) */}
      <aside className="relative flex h-full w-72 sm:w-80 shrink-0 flex-col border-r border-border bg-card shadow-sm">
        {/* Workspace Select Bar */}
        <div className="shrink-0 border-b border-border px-3 py-2.5">
          <div className="relative w-full">
            <button
              ref={workspaceTriggerRef}
              type="button"
              onClick={() => setWorkspaceMenuOpen((v) => !v)}
              aria-label="Switch workspace"
              aria-expanded={workspaceMenuOpen}
              aria-haspopup="menu"
              className={`flex w-full items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left text-xs transition-colors ${
                workspaceMenuOpen
                  ? "border-accent bg-card ring-1 ring-accent"
                  : "border-border bg-bg/70 hover:border-accent/50 hover:bg-card"
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                {workspacesLoading && !activeWorkspace ? (
                  <>
                    <Skeleton className="h-6 w-6 shrink-0 rounded-lg" />
                    <Skeleton className="h-3.5 w-28" />
                  </>
                ) : (
                  <>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-accent text-[11px] font-bold text-white">
                      {workspaceInitial}
                    </span>
                    <span className="truncate font-semibold text-text">
                      {activeWorkspace
                        ? activeWorkspace.name
                        : workspaces.length === 0
                          ? "No workspaces yet"
                          : "Select workspace"}
                    </span>
                    {activeWorkspace?.is_default && (
                      <span className="shrink-0 rounded-full bg-accent/15 px-1.5 py-0.5 text-[10px] font-semibold text-accent-dark">
                        Default
                      </span>
                    )}
                  </>
                )}
              </div>
              <ChevronsUpDown className="size-4 shrink-0 text-muted" />
            </button>

            <WorkspaceMenu
              selectedId={workspaceId}
              onSelect={onSelectWorkspace}
              onCreateNew={() => setCreateWorkspaceOpen(true)}
              isOpen={workspaceMenuOpen}
              onClose={() => setWorkspaceMenuOpen(false)}
              triggerRef={workspaceTriggerRef}
            />
          </div>
        </div>

        {workspaceId ? (
          <div className="flex min-h-0 w-full flex-1 flex-col">
            {activeTab === "chats" && (
              <ChatsDrawer
                workspaceId={workspaceId}
                selectedId={chatId}
                onSelect={(id) => onSelectChat(id)}
              />
            )}

            {activeTab === "dashboards" && (
              <DashboardsDrawer
                workspaceId={workspaceId}
              />
            )}

            {activeTab === "files" && (
              <FilesDrawer
                workspaceId={workspaceId}
              />
            )}

            {activeTab === "databases" && (
              <DatabasesDrawer
                workspaceId={workspaceId}
                onConnect={onConnectDatabase}
              />
            )}

            {activeTab === "metrics" && (
              <MetricsDrawer
                workspaceId={workspaceId}
              />
            )}

            {activeTab === "reports" && (
              <ReportsDrawer
                workspaceId={workspaceId}
              />
            )}

            {activeTab === "settings" && (
              <SettingsDrawer
                selectedId={workspaceId}
                onSelect={onSelectWorkspace}
              />
            )}
          </div>
        ) : (
          <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center p-4 text-center text-xs text-muted">
            <p>Please select or create a workspace to view content.</p>
          </div>
        )}
      </aside>
    </div>
  );
}
