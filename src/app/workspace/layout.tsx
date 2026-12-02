import { Suspense } from "react";
import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/site";
import WorkspaceShell from "@/components/chat/WorkspaceShell";
import WorkspaceShellSkeleton from "@/components/chat/WorkspaceShellSkeleton";

export const metadata: Metadata = privatePageMetadata("Workspace");

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<WorkspaceShellSkeleton />}>
        <WorkspaceShell />
      </Suspense>
      {children}
    </>
  );
}
