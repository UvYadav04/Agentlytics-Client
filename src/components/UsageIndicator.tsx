"use client";

import Link from "next/link";
import { Coins } from "lucide-react";
import { useGetMeQuery, useGetUsageQuery } from "@/lib/api/apiSlice";

export default function UsageIndicator() {
  const { data: user } = useGetMeQuery();
  const { data: usage } = useGetUsageQuery(undefined, { skip: !user });

  if (!user || !usage) return null;

  const remaining = usage.credits_remaining_usd ?? 0;
  const lowCredits = remaining <= 0.5;

  return (
    <Link
      href="/profile?tab=usage"
      title={`Remaining credits: $${remaining.toFixed(2)} of $${(usage.credits_granted_usd ?? 5).toFixed(2)} — Click to manage credits & usage`}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
        lowCredits
          ? "border-rust/40 bg-rust/10 text-rust hover:bg-rust/15"
          : "border-border bg-card text-text hover:border-accent hover:text-accent-dark"
      }`}
    >
      <Coins className={`h-3.5 w-3.5 ${lowCredits ? "text-rust" : "text-accent-dark"}`} />
      <span>${remaining.toFixed(2)}</span>
      <span className="hidden sm:inline font-normal text-muted">credits</span>
    </Link>
  );
}
