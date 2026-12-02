"use client";

import Link from "next/link";
import { BarChart2, LineChart } from "lucide-react";
import { useGetWorkspaceChartsQuery } from "@/lib/api/apiSlice";
import Skeleton from "@/components/ui/Skeleton";

export default function MetricsDrawer({
  workspaceId,
  onClose,
}: {
  workspaceId: string;
  onClose?: () => void;
}) {
  const { data: charts = [], isLoading, isFetching } = useGetWorkspaceChartsQuery(workspaceId);
  const chartsLoading = isLoading || (isFetching && charts.length === 0);

  return (
    <div className="flex h-full flex-col bg-card text-text">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold tracking-tight text-text">Charts</span>
          {chartsLoading ? (
            <Skeleton className="h-5 w-7 rounded-full" />
          ) : (
            <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-dark">
              {charts.length}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3">
        {chartsLoading ? (
          <div className="space-y-1.5">
            {[0, 1, 2].map((idx) => (
              <Skeleton key={idx} className="block h-[62px] w-full rounded-xl" />
            ))}
          </div>
        ) : charts.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center text-xs text-muted">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <LineChart className="size-6" />
            </div>
            <p className="mt-3 font-semibold text-text">No charts generated yet</p>
            <p className="mt-1 text-[11px] text-muted">
              Ask questions in chat like &quot;chart monthly sales trends&quot; to produce interactive charts.
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {charts.map((c) => (
              <Link
                key={c.id}
                href={`/chart/${c.id}`}
                className="group flex flex-col rounded-xl border border-border bg-card p-3 shadow-sm transition-all hover:border-accent hover:bg-accent-soft/20"
              >
                <div className="flex items-center gap-2.5">
                  <BarChart2 className="size-4 shrink-0 text-accent" />
                  <span className="truncate text-xs font-medium text-text group-hover:text-accent-dark">
                    {c.title}
                  </span>
                </div>
                <span className="mt-1.5 pl-6 text-[10px] text-muted">
                  {new Date(c.created_at).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
