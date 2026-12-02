"use client";

import Link from "next/link";
import { FileText, FileSpreadsheet, LayoutDashboard } from "lucide-react";
import {
  useGetDashboardsQuery,
  useGetWorkspaceChartsQuery,
  useGetWorkspaceReportsQuery,
} from "@/lib/api/apiSlice";
import SidebarSection from "./SidebarSection";
import Skeleton from "@/components/ui/Skeleton";

export type RightSection = "dashboards" | "charts" | "reports" | "csv" | null;

export default function DashboardPanel({
  workspaceId,
  section,
  onSectionChange,
}: {
  workspaceId: string;
  section: RightSection;
  onSectionChange: (section: RightSection) => void;
}) {
  const { data: charts = [], isLoading: chartsLoading } = useGetWorkspaceChartsQuery(workspaceId);
  const { data: dashboards = [], isLoading: dashboardsLoading } = useGetDashboardsQuery(workspaceId);
  const { data: allReports = [], isLoading: reportsLoading } = useGetWorkspaceReportsQuery(workspaceId);
  const reports = allReports.filter((r) => r.format !== "csv");
  const csvFiles = allReports.filter((r) => r.format === "csv");

  return (
    <aside className="hidden w-72 shrink-0 flex-col gap-3 overflow-y-auto p-3 lg:flex">
      <SidebarSection
        title="Dashboards"
        count={dashboards.length}
        dotColor="bg-gold"
        open={section === "dashboards"}
        onToggle={() => onSectionChange(section === "dashboards" ? null : "dashboards")}
      >
        <div className="max-h-56 space-y-1.5 overflow-y-auto">
          {dashboardsLoading ? (
            [0, 1, 2].map((idx) => <Skeleton key={idx} className="block h-8 w-full rounded-lg" />)
          ) : dashboards.length === 0 ? (
            <p className="px-1 py-2 text-xs text-muted">
              Ask for a live dashboard on a connected database, e.g. &quot;revenue by region for the past 3 months&quot;.
            </p>
          ) : null}
          {dashboards.map((d) => (
            <Link
              key={d.id}
              href={`/dashboard/${d.id}`}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-gold/10 hover:text-accent-dark"
            >
              <LayoutDashboard className="h-3.5 w-3.5 shrink-0 text-muted" />
              <span className="min-w-0 flex-1 truncate">{d.name}</span>
              {d.source !== "parquet" && (
                <span className="shrink-0 rounded-full bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent-dark">
                  Live
                </span>
              )}
            </Link>
          ))}
        </div>
      </SidebarSection>

      <SidebarSection
        title="Charts"
        count={charts.length}
        dotColor="bg-accent"
        open={section === "charts"}
        onToggle={() => onSectionChange(section === "charts" ? null : "charts")}
      >
        <div className="max-h-[28rem] space-y-2 overflow-y-auto">
          {chartsLoading ? (
            [0, 1, 2].map((idx) => <Skeleton key={idx} className="block h-14 w-full rounded-card" />)
          ) : charts.length === 0 ? (
            <p className="px-1 py-2 text-xs text-muted">
              Charts generated in this workspace will show up here.
            </p>
          ) : null}
          {charts.map((c) => (
            <Link
              key={c.id}
              href={`/chart/${c.id}`}
              className="group relative block overflow-hidden rounded-card border border-border bg-bg p-2.5 shadow-card transition-all hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-[0_0_25px_-12px_rgba(204,120,92,0.5)]"
            >
              <span className="absolute inset-y-0 left-0 w-1 bg-accent opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="truncate text-sm">{c.title}</div>
              <div className="mt-0.5 text-[11px] text-muted">
                {new Date(c.created_at).toLocaleDateString()}
              </div>
            </Link>
          ))}
        </div>
      </SidebarSection>

      <SidebarSection
        title="Reports"
        count={reports.length}
        dotColor="bg-plum"
        open={section === "reports"}
        onToggle={() => onSectionChange(section === "reports" ? null : "reports")}
      >
        <div className="max-h-56 space-y-1.5 overflow-y-auto">
          {reportsLoading ? (
            [0, 1, 2].map((idx) => <Skeleton key={idx} className="block h-8 w-full rounded-lg" />)
          ) : reports.length === 0 ? (
            <p className="px-1 py-2 text-xs text-muted">
              Reports generated in this workspace will show up here.
            </p>
          ) : null}
          {reports.map((r) => (
            <Link
              key={r.id}
              href={`/report/${r.id}`}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-plum/10 hover:text-plum"
            >
              <FileText className="h-3.5 w-3.5 shrink-0 text-muted" />
              <span className="truncate">{r.title}</span>
            </Link>
          ))}
        </div>
      </SidebarSection>

      <SidebarSection
        title="CSV Files"
        count={csvFiles.length}
        dotColor="bg-teal"
        open={section === "csv"}
        onToggle={() => onSectionChange(section === "csv" ? null : "csv")}
      >
        <div className="max-h-56 space-y-1.5 overflow-y-auto">
          {reportsLoading ? (
            [0, 1, 2].map((idx) => <Skeleton key={idx} className="block h-8 w-full rounded-lg" />)
          ) : csvFiles.length === 0 ? (
            <p className="px-1 py-2 text-xs text-muted">
              CSV exports generated in this workspace will show up here.
            </p>
          ) : null}
          {csvFiles.map((r) => (
            <Link
              key={r.id}
              href={`/report/${r.id}`}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-teal/10 hover:text-teal"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-muted" />
              <span className="truncate">{r.title}</span>
            </Link>
          ))}
        </div>
      </SidebarSection>
    </aside>
  );
}
