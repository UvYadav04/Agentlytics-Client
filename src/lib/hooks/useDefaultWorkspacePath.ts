"use client";

import { useGetMeQuery, useGetWorkspacesQuery } from "@/lib/api/apiSlice";
import type { User, Workspace } from "@/lib/types";

export function getDefaultWorkspaceId(
  user?: User | null,
  workspaces?: Workspace[]
): string | null {
  if (workspaces && workspaces.length > 0) {
    return (workspaces.find((w) => w.is_default) ?? workspaces[0]).id;
  }
  return user?.default_workspace_id ?? null;
}

export function useDefaultWorkspaceState(fallback = "/login", query = "") {
  const {
    data: user,
    isLoading: userLoading,
    isFetching: userFetching,
    isUninitialized: userUninitialized,
  } = useGetMeQuery();
  const {
    data: workspaces,
    isLoading: workspacesLoading,
    isFetching: workspacesFetching,
  } = useGetWorkspacesQuery(undefined, { skip: !user });

  const id = getDefaultWorkspaceId(user, workspaces);
  const href = id ? `/workspace/${encodeURIComponent(id)}${query}` : fallback;
  const isAuthLoading = userLoading || userFetching || userUninitialized;
  const isWorkspaceLoading = Boolean(user && !id && (workspacesLoading || workspacesFetching));

  return {
    user,
    href,
    workspaceId: id,
    isAuthLoading,
    isWorkspaceLoading,
    isLoading: isAuthLoading || isWorkspaceLoading,
  };
}

export function useDefaultWorkspaceHref(fallback = "/login", query = ""): string {
  return useDefaultWorkspaceState(fallback, query).href;
}
