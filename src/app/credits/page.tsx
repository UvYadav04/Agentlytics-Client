"use client";

import Link from "next/link";
import { ArrowLeft, Coins, CreditCard, Sparkles } from "lucide-react";
import { useGetMeQuery, useGetUsageQuery } from "@/lib/api/apiSlice";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import Skeleton from "@/components/ui/Skeleton";

export default function AddCreditsPage() {
  const authReady = useRequireAuth();
  const {
    data: user,
    isLoading: userLoading,
    isFetching: userFetching,
    isUninitialized: userUninitialized,
  } = useGetMeQuery();
  const {
    data: usage,
    isLoading: usageLoading,
    isFetching: usageFetching,
  } = useGetUsageQuery(undefined, { skip: !user });

  const loadingBalance =
    !authReady ||
    !user ||
    userLoading ||
    userFetching ||
    userUninitialized ||
    Boolean(user && (usageLoading || usageFetching));

  if (!authReady || !user) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <Skeleton className="mb-6 h-4 w-40" />
        <div className="rounded-card border border-border bg-card p-8 shadow-card space-y-4">
          <Skeleton className="mx-auto h-14 w-14 rounded-2xl" />
          <Skeleton className="mx-auto h-6 w-48" />
          <Skeleton className="mx-auto h-4 w-72 max-w-full" />
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Link
        href="/profile?tab=usage"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-accent-dark"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Credits &amp; Usage</span>
      </Link>

      <div className="relative overflow-hidden rounded-card border border-border bg-card p-8 text-center shadow-card">
        <div className="glow-blob -top-12 -right-12 h-44 w-44 bg-accent opacity-15" />

        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent-dark">
          <CreditCard className="h-7 w-7" />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-[11px] font-semibold text-gold">
          <Sparkles className="h-3 w-3" />
          Payment Coming Soon
        </span>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-text">
          Payments Coming Soon
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted leading-relaxed">
          Self-serve credit top-ups and billing checkout are currently being finalized and will be available soon.
        </p>

        {loadingBalance ? (
          <Skeleton className="mx-auto mt-6 h-[34px] w-60 rounded-full" />
        ) : usage ? (
          <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-bg px-4 py-2 text-xs font-semibold text-text">
            <Coins className="h-4 w-4 text-accent-dark" />
            <span>
              Current Balance: ${(usage.credits_remaining_usd ?? 0).toFixed(2)} remaining
            </span>
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/profile?tab=usage"
            className="rounded-full border border-border bg-bg px-5 py-2.5 text-xs font-semibold text-text transition-colors hover:border-accent hover:text-accent-dark"
          >
            View Usage Breakdown
          </Link>
          <Link
            href="/feedback"
            className="rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-accent-dark"
          >
            Request Early Top-Up
          </Link>
        </div>
      </div>
    </main>
  );
}
