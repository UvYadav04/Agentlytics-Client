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

export function useDefaultWorkspaceHref(fallback = "/login", query = ""): string {
  const { data: user } = useGetMeQuery();
  const { data: workspaces } = useGetWorkspacesQuery(undefined, { skip: !user });
  const id = getDefaultWorkspaceId(user, workspaces);
  if (!id) return fallback;
  return `/workspace/${encodeURIComponent(id)}${query}`;
}
