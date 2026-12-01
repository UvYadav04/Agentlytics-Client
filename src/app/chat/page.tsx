"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function LegacyChatRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const workspaceId = searchParams.get("workspace");
    const chatId = searchParams.get("chat");
    const connect = searchParams.get("connect");

    if (workspaceId && chatId) {
      router.replace(`/workspace/${encodeURIComponent(workspaceId)}/chat/${encodeURIComponent(chatId)}`);
    } else if (workspaceId) {
      const qs = connect ? `?connect=${encodeURIComponent(connect)}` : "";
      router.replace(`/workspace/${encodeURIComponent(workspaceId)}${qs}`);
    } else {
      const qs = connect ? `?connect=${encodeURIComponent(connect)}` : "";
      router.replace(`/workspace${qs}`);
    }
  }, [router, searchParams]);

  return (
    <div className="flex h-[calc(100vh-57px)] items-center justify-center text-sm text-muted">
      <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
      <span className="ml-2">Redirecting...</span>
    </div>
  );
}

export default function LegacyChatPage() {
  return (
    <Suspense fallback={null}>
      <LegacyChatRedirect />
    </Suspense>
  );
}
