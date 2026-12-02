"use client";

import Link from "next/link";
import { Coins, Plus } from "lucide-react";

export default function OutOfCreditsBanner({
  variant = "centered",
}: {
  variant?: "centered" | "bar";
}) {
  if (variant === "bar") {
    return (
      <div className="border-t border-border bg-card px-4 py-3.5 sm:px-6">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 rounded-card border border-rust/25 bg-rust/5 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rust/10 text-rust">
              <Coins className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-text">You are out of credits</p>
              <p className="text-xs text-muted">
                Add credits to continue chatting and running analyses in this workspace.
              </p>
            </div>
          </div>

          <Link
            href="/credits"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-accent-dark hover:shadow-[0_0_20px_-6px_rgba(204,120,92,0.6)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Credits</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
      <div className="relative w-full max-w-md overflow-hidden rounded-card border border-border bg-card p-8 shadow-card">
        <div className="glow-blob -top-12 -right-12 h-36 w-36 bg-accent opacity-15" />

        <div className="relative mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rust/10 text-rust">
          <Coins className="h-6 w-6" />
        </div>

        <h2 className="relative text-lg font-bold tracking-tight text-text">
          You are out of credits
        </h2>
        <p className="relative mt-2 text-sm leading-relaxed text-muted">
          You&apos;ve used all of your available credits. Add credits to continue asking questions and generating charts, reports, and dashboards.
        </p>

        <div className="relative mt-6 flex justify-center">
          <Link
            href="/credits"
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-accent-dark hover:shadow-[0_0_20px_-6px_rgba(204,120,92,0.6)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Credits</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
