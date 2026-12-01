import { Suspense } from "react";
import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/site";
import WorkspaceShell from "@/components/chat/WorkspaceShell";

export const metadata: Metadata = privatePageMetadata("Workspace");

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <WorkspaceShell />
      {children}
    </Suspense>
  );
}
