"use client";

import Link from "next/link";
import { useGetMeQuery } from "@/lib/api/apiSlice";

export default function FooterWorkspaceLink() {
  const { data: user } = useGetMeQuery();
  return (
    <Link href={user ? "/workspace" : "/login"} className="transition-colors hover:text-text">
      Workspace
    </Link>
  );
}
