"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useDefaultWorkspaceState } from "@/lib/hooks/useDefaultWorkspacePath";
import Skeleton from "@/components/ui/Skeleton";

const BASE_CLASS =
  "inline-flex items-center justify-center rounded-full bg-accent px-6 py-3 font-medium text-white shadow-card transition-all hover:bg-accent-dark hover:shadow-[0_0_40px_-8px_rgba(204,120,92,0.6)]";

const TRIAL_CLASS =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-accent/35 bg-accent-soft/70 px-5 py-3 font-medium text-accent-dark shadow-card transition-all hover:border-accent hover:bg-accent-soft";

export default function PrimaryCTA({
  guestLabel = "Get started free",
  memberLabel = "My Workspace",
  memberHref,
  showFreeTrial = true,
  className = "",
}: {
  guestLabel?: string;
  memberLabel?: string;
  memberHref?: string;
  showFreeTrial?: boolean;
  className?: string;
}) {
  const { user, href: defaultWorkspaceHref, isAuthLoading, isWorkspaceLoading } =
    useDefaultWorkspaceState("/get-started");
  const resolvedMemberHref = memberHref ?? defaultWorkspaceHref;

  if (isAuthLoading || (!memberHref && isWorkspaceLoading)) {
    return <Skeleton className={`inline-block h-12 w-[172px] rounded-full ${className}`} />;
  }

  if (user) {
    return (
      <Link href={resolvedMemberHref} className={`${BASE_CLASS} ${className}`}>
        {memberLabel}
      </Link>
    );
  }

  if (!showFreeTrial) {
    return (
      <Link href="/get-started" className={`${BASE_CLASS} ${className}`}>
        {guestLabel}
      </Link>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-3">
      <Link href="/get-started" className={`${BASE_CLASS} ${className}`}>
        {guestLabel}
      </Link>
      <Link href="/login?trial=1" className={TRIAL_CLASS}>
        <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Free trial · $5 credits</span>
      </Link>
    </span>
  );
}
