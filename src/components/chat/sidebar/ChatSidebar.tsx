"use client";

import { useEffect, useRef, useState } from "react";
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

export default function ChatSidebar({
  workspaceId,
  workspaces,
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
        workspaceId={workspaceId}
        workspaces={workspaces}
        workspaceMenuOpen={workspaceMenuOpen}
        workspaceTriggerRef={workspaceTriggerRef}
        counts={counts}
        onToggleDrawer={() => {}}
        onToggleWorkspaceMenu={() => setWorkspaceMenuOpen((v) => !v)}
        onOpenCreateWorkspace={() => {
          setWorkspaceMenuOpen(false);
          setCreateWorkspaceOpen(true);
        }}
        onSelectTab={handleSelectTab}
      />

      <WorkspaceMenu
        selectedId={workspaceId}
        onSelect={onSelectWorkspace}
        onCreateNew={() => setCreateWorkspaceOpen(true)}
        isOpen={workspaceMenuOpen}
        onClose={() => setWorkspaceMenuOpen(false)}
        triggerRef={workspaceTriggerRef}
      />

      {createWorkspaceOpen && (
        <CreateWorkspaceModal
          onClose={() => setCreateWorkspaceOpen(false)}
          onCreated={(newWorkspaceId) => onSelectWorkspace(newWorkspaceId)}
        />
      )}

      {/* 2. Secondary Sub-Drawer Panel (Non-collapsible) */}
      <aside className="relative flex h-full w-72 sm:w-80 shrink-0 flex-col border-r border-border bg-card shadow-sm">
        {workspaceId ? (
          <div className="flex h-full w-72 sm:w-80 flex-col">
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
          <div className="flex h-full w-72 sm:w-80 flex-col items-center justify-center p-4 text-center text-xs text-muted">
            <p>Please select or create a workspace to view content.</p>
          </div>
        )}
      </aside>
    </div>
  );
}
