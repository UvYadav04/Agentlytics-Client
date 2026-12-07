"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGetMeQuery } from "@/lib/api/apiSlice";
import { useDefaultWorkspaceState } from "@/lib/hooks/useDefaultWorkspacePath";
import BrandMark from "@/components/marketing/BrandMark";
import UsageIndicator from "@/components/UsageIndicator";
import Skeleton from "@/components/ui/Skeleton";
import { SITE_NAME } from "@/lib/site";

const HIDDEN_ON = ["/login", "/signup", "/forgot-password"];

export default function Navbar() {
  const pathname = usePathname();
  const { data: user, isLoading, isFetching, isUninitialized } = useGetMeQuery();
  const { href: workspaceHref, isWorkspaceLoading } = useDefaultWorkspaceState("");

  const loading = isLoading || isFetching || isUninitialized;
  const isWorkspacePage = pathname.startsWith("/workspace") || pathname === "/chat";

  if (HIDDEN_ON.includes(pathname)) return null;

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-bg/90 backdrop-blur">
      <div className="flex w-full items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <BrandMark />
          <span className="font-semibold tracking-tight">{SITE_NAME}</span>
        </Link>

        <nav className="flex items-center gap-4">
          {!isWorkspacePage && (
            <>
              <Link
                href="/"
                className="hidden text-sm font-medium text-muted transition-colors hover:text-accent-dark sm:inline"
              >
                Home
              </Link>
              <Link
                href="/showcase"
                className="hidden text-sm font-medium text-muted transition-colors hover:text-accent-dark sm:inline"
              >
                Showcase
              </Link>
              {/* <Link
                href="/guides"
                className="hidden text-sm font-medium text-muted transition-colors hover:text-accent-dark md:inline"
              >
                Guides
              </Link> */}
              <Link
                href="/about"
                className="hidden text-sm font-medium text-muted transition-colors hover:text-accent-dark sm:inline"
              >
                About
              </Link>

              {loading || (user && isWorkspaceLoading) ? (
                <Skeleton className="hidden h-8 w-[126px] rounded-full sm:inline-block" />
              ) : user && workspaceHref ? (
                <Link
                  href={workspaceHref}
                  className="hidden rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-white shadow-card transition-colors hover:bg-accent-dark sm:inline-block"
                >
                  My Workspace
                </Link>
              ) : null}
            </>
          )}

          <UsageIndicator />

          {loading ? (
            <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          ) : user ? (
            <Link href="/profile" title="Profile" className="shrink-0 transition-transform hover:scale-105">
              {user.picture ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.picture}
                  alt={user.name}
                  className="h-8 w-8 rounded-full border border-border"
                />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent-dark">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
              )}
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-full border border-border px-4 py-1.5 text-sm font-medium text-text transition-colors hover:border-accent hover:text-accent-dark"
            >
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
