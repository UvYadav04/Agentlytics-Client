"use client";

import { useGetMeQuery, useGetUsageQuery } from "@/lib/api/apiSlice";

function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

export default function UsageIndicator() {
  const { data: user } = useGetMeQuery();
  const { data: usage } = useGetUsageQuery(undefined, { skip: !user });

  if (!usage) return null;

  const remaining = usage.credits_remaining_usd ?? 0;
  const granted = usage.credits_granted_usd ?? 5;
  const lowCredits = remaining <= 0.5;

  return (
    <div className="hidden sm:flex items-center gap-3 text-xs text-muted">
      <span className={lowCredits ? "font-semibold text-rust" : "font-medium text-text"}>
        ${remaining.toFixed(2)} / ${granted.toFixed(2)} credits
      </span>
      <span className="w-1 h-1 rounded-full bg-border" />
      <span>{formatTokens(usage.total_tokens ?? 0)} tokens</span>
      <span className="w-1 h-1 rounded-full bg-border" />
      <span>
        {usage.reports_created} reports · {usage.csvs_created ?? 0} csv · {usage.dashboards_created ?? 0} dash
      </span>
    </div>
  );
}
