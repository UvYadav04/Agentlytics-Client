"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import BrandMark from "@/components/marketing/BrandMark";
import { SOLUTIONS } from "@/content/solutions";
import { SITE_NAME } from "@/lib/site";

const MARKETING_PATHS = new Set<string>([
  "/",
  "/about",
  "/get-started",
  ...SOLUTIONS.map((solution) => `/${solution.slug}`),
]);

function isChatRoute(pathname: string): boolean {
  return (
    pathname === "/chat" ||
    pathname.startsWith("/chat/") ||
    pathname === "/workspace" ||
    pathname.startsWith("/workspace/")
  );
}

export default function AppFooter() {
  const pathname = usePathname() || "/";

  if (isChatRoute(pathname) || MARKETING_PATHS.has(pathname)) {
    return null;
  }

  return (
    <footer className="border-t border-border/80 bg-card/50 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs text-muted sm:flex-row sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-text transition-colors hover:text-accent-dark"
          >
            <BrandMark className="h-5 w-5" />
            <span>{SITE_NAME}</span>
          </Link>
          <span className="text-border" aria-hidden="true">
            |
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-teal">
            <ShieldCheck className="size-3.5 shrink-0" />
            <span>Zero model training &middot; AES-256</span>
          </span>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5"
        >
          <Link href="/privacy?tab=privacy" className="transition-colors hover:text-accent-dark">
            Privacy Policy
          </Link>
          <Link href="/privacy?tab=security" className="transition-colors hover:text-accent-dark">
            Security
          </Link>
          <Link href="/privacy?tab=compliance" className="transition-colors hover:text-accent-dark">
            Retention &amp; GDPR
          </Link>
          <Link href="/privacy?tab=terms" className="transition-colors hover:text-accent-dark">
            Data Terms
          </Link>
          <Link href="/feedback" className="transition-colors hover:text-accent-dark">
            Feedback
          </Link>
        </nav>
      </div>
    </footer>
  );
}
