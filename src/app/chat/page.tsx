"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useGetMeQuery, useGetWorkspacesQuery } from "@/lib/api/apiSlice";
import { getDefaultWorkspaceId } from "@/lib/hooks/useDefaultWorkspacePath";
import WorkspaceShellSkeleton from "@/components/chat/WorkspaceShellSkeleton";

function LegacyChatRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    data: user,
    isLoading: meLoading,
    isFetching: meFetching,
    isUninitialized: meUninitialized,
  } = useGetMeQuery();
  const authLoading = meLoading || meFetching || meUninitialized;
  const { data: workspaces } = useGetWorkspacesQuery(undefined, {
    skip: !user || Boolean(user.default_workspace_id),
  });

  useEffect(() => {
    const workspaceId = searchParams.get("workspace");
    const chatId = searchParams.get("chat");
    const connect = searchParams.get("connect");

    if (workspaceId && chatId) {
      router.replace(`/workspace/${encodeURIComponent(workspaceId)}/chat/${encodeURIComponent(chatId)}`);
      return;
    }
    if (workspaceId) {
      const qs = connect ? `?connect=${encodeURIComponent(connect)}` : "";
      router.replace(`/workspace/${encodeURIComponent(workspaceId)}${qs}`);
      return;
    }

    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    const defaultId = getDefaultWorkspaceId(user, workspaces);
    if (defaultId) {
      const qs = connect ? `?connect=${encodeURIComponent(connect)}` : "";
      router.replace(`/workspace/${encodeURIComponent(defaultId)}${qs}`);
    }
  }, [router, searchParams, user, authLoading, workspaces]);

  return <WorkspaceShellSkeleton />;
}

export default function LegacyChatPage() {
  return (
    <Suspense fallback={<WorkspaceShellSkeleton />}>
      <LegacyChatRedirect />
    </Suspense>
  );
}
