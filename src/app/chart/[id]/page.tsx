"use client";

import { useParams, useRouter } from "next/navigation";
import { useGetChartQuery } from "@/lib/api/apiSlice";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import AutoHeightIframe from "@/components/AutoHeightIframe";
import Skeleton from "@/components/ui/Skeleton";

function ChartPageSkeleton() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <Skeleton className="mb-4 block h-5 w-28" />
      <Skeleton className="mb-4 block h-7 w-72 max-w-full" />
      <Skeleton className="block h-[460px] w-full rounded-card" />
    </main>
  );
}

export default function ChartPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const authReady = useRequireAuth();
  const { data: chart, isError, isLoading, isFetching } = useGetChartQuery(params.id, { skip: !authReady });

  if (!authReady) {
    return <ChartPageSkeleton />;
  }
  if (isError) {
    return <div className="p-10 text-center text-rust">Failed to load chart</div>;
  }
  if (isLoading || (isFetching && !chart) || !chart) {
    return <ChartPageSkeleton />;
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <button
        onClick={() => router.back()}
        className="mb-4 flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-accent-dark"
      >
        &#8592; Back to chat
      </button>
      <h1 className="text-xl font-semibold mb-4">{chart.title}</h1>
      <AutoHeightIframe
        src={chart.url}
        title={chart.title}
        className="w-full rounded-card border border-border bg-card shadow-card"
      />
    </main>
  );
}
