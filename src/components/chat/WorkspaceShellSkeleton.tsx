"use client";

import Skeleton from "@/components/ui/Skeleton";

export function ChatMessagesSkeleton() {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="flex justify-end">
            <Skeleton className="h-10 w-64 max-w-[75%] rounded-2xl rounded-tr-sm" />
          </div>
          <div className="space-y-3 rounded-card border border-border bg-card p-5 shadow-card">
            <Skeleton className="block h-4 w-3/4" />
            <Skeleton className="block h-4 w-full" />
            <Skeleton className="block h-4 w-5/6" />
            <Skeleton className="mt-2 block h-36 w-full rounded-xl" />
          </div>
          <div className="flex justify-end">
            <Skeleton className="h-10 w-48 max-w-[70%] rounded-2xl rounded-tr-sm" />
          </div>
          <div className="space-y-2.5 rounded-card border border-border bg-card p-5 shadow-card">
            <Skeleton className="block h-4 w-2/3" />
            <Skeleton className="block h-4 w-11/12" />
          </div>
        </div>
      </div>
      <div className="shrink-0 border-t border-border bg-bg px-4 py-3 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <Skeleton className="block h-12 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export default function WorkspaceShellSkeleton() {
  return (
    <div className="flex h-[calc(100vh-57px)] bg-bg">
      {/* Left icon rail */}
      <aside className="flex h-full w-16 shrink-0 flex-col items-center justify-between border-r border-border bg-card px-2 py-3">
        <div className="flex w-full flex-col items-center gap-1">
          {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
            <Skeleton key={idx} className="block h-11 w-full rounded-xl" />
          ))}
        </div>
        <div className="flex w-full flex-col items-center gap-1 border-t border-border/70 pt-2">
          <Skeleton className="block h-11 w-full rounded-xl" />
          <div className="flex h-11 w-full items-center justify-center">
            <Skeleton className="h-7 w-7 rounded-full" />
          </div>
        </div>
      </aside>

      {/* Secondary drawer */}
      <aside className="hidden h-full w-72 shrink-0 flex-col border-r border-border bg-card sm:flex sm:w-80">
        <div className="border-b border-border px-3 py-2.5">
          <Skeleton className="block h-[42px] w-full rounded-xl" />
        </div>
        <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-5 w-7 rounded-full" />
          </div>
          <Skeleton className="h-7 w-14 rounded-lg" />
        </div>
        <div className="border-b border-border/70 p-3">
          <Skeleton className="block h-8 w-full rounded-xl" />
        </div>
        <div className="space-y-2 p-2">
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <Skeleton key={idx} className="block h-9 w-full rounded-xl" />
          ))}
        </div>
      </aside>

      {/* Main panel */}
      <main className="flex min-w-0 flex-1 flex-col items-center justify-center px-6">
        <div className="w-full max-w-2xl space-y-5">
          <Skeleton className="mx-auto block h-8 w-72 max-w-full" />
          <Skeleton className="mx-auto block h-4 w-96 max-w-full" />
          <Skeleton className="block h-28 w-full rounded-2xl" />
        </div>
      </main>
    </div>
  );
}
