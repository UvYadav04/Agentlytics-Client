"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGetMeQuery, useGetWorkspacesQuery } from "@/lib/api/apiSlice";
import { getDefaultWorkspaceId } from "@/lib/hooks/useDefaultWorkspacePath";

export function useRedirectIfAuthed(redirectTo?: string): boolean {
  const router = useRouter();
  const { data: user } = useGetMeQuery();
  const { data: workspaces } = useGetWorkspacesQuery(undefined, {
    skip: !user || Boolean(redirectTo) || Boolean(user.default_workspace_id),
  });

  const defaultId = getDefaultWorkspaceId(user, workspaces);
  const target = redirectTo || (defaultId ? `/workspace/${encodeURIComponent(defaultId)}` : null);

  useEffect(() => {
    if (user && target) router.replace(target);
  }, [user, target, router]);

  return !!user;
}
