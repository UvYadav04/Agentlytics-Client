"use client";

import Link from "next/link";
import { useGetMeQuery } from "@/lib/api/apiSlice";
import { useDefaultWorkspaceHref } from "@/lib/hooks/useDefaultWorkspacePath";

export default function FooterWorkspaceLink() {
  const { data: user } = useGetMeQuery();
  const workspaceHref = useDefaultWorkspaceHref("/login");
  return (
    <Link href={user ? workspaceHref : "/login"} className="transition-colors hover:text-text">
      Workspace
    </Link>
  );
}
