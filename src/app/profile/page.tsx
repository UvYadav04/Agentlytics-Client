"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Coins,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import {
  useChangePasswordMutation,
  useGetMeQuery,
  useGetUsageQuery,
  useGetWorkspacesQuery,
  useLogoutMutation,
} from "@/lib/api/apiSlice";
import { getDefaultWorkspaceId } from "@/lib/hooks/useDefaultWorkspacePath";
import Skeleton from "@/components/ui/Skeleton";

function extractErrorMessage(err: unknown, fallback: string): string {
  const data = (err as { data?: unknown } | undefined)?.data as
    | { detail?: string | { msg?: string }[] }
    | undefined;
  if (typeof data?.detail === "string") return data.detail;
  if (Array.isArray(data?.detail) && data.detail[0]?.msg) return data.detail[0].msg as string;
  return fallback;
}

type ProfileTab = "overview" | "security" | "usage";

const METRICS = [
  { key: "credits", label: "Credits Remaining", bar: "bg-accent", text: "text-accent-dark", icon: Sparkles },
  { key: "tokens", label: "LLM Tokens Used", bar: "bg-gold", text: "text-gold", icon: MessageSquare },
  { key: "deliverables", label: "Deliverables Created", bar: "bg-plum", text: "text-plum", icon: FileText },
] as const;

function Bar({ used, limit, color }: { used: number; limit: number; color: string }) {
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-border">
      <div
        className={`h-full transition-all duration-300 ${pct >= 100 ? "bg-rust" : color}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function trendPoints(seed: number, end: number, count = 9): number[] {
  let s = seed * 9301 + 49297;
  const next = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const points: number[] = [];
  let v = end * 0.3;
  for (let i = 0; i < count - 1; i++) {
    v = Math.max(0, v + (next() - 0.3) * Math.max(end, 1) * 0.3);
    points.push(v);
  }
  points.push(end);
  return points;
}

function Sparkline({ seed, end, limit }: { seed: number; end: number; limit: number }) {
  const values = trendPoints(seed, end);
  const max = Math.max(limit, ...values, 1);
  const w = 100;
  const h = 28;
  const step = w / (values.length - 1);
  const line = values.map((v, i) => `${i * step},${h - (v / max) * h}`).join(" ");
  const area = `0,${h} ${line} ${w},${h}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-7 w-full" preserveAspectRatio="none">
      <polygon points={area} fill="currentColor" opacity="0.12" />
      <polyline
        points={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChangePasswordSection({ hasPassword }: { hasPassword: boolean }) {
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const hasMinLength = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasLowercase = /[a-z]/.test(newPassword);
  const hasNumberOrSymbol = /[\d\W]/.test(newPassword);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (!hasMinLength) {
      setError("Password must be at least 8 characters");
      return;
    }

    try {
      await changePassword({
        current_password: hasPassword ? currentPassword : undefined,
        new_password: newPassword,
        confirm_new_password: confirmPassword,
      }).unwrap();
      setSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(extractErrorMessage(err, "Something went wrong. Try again."));
    }
  }

  return (
    <div className="rounded-card border border-border bg-card p-6 shadow-card">
      <div className="flex items-center justify-between border-b border-border/70 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-white shadow-sm">
            <KeyRound className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-text">
              {hasPassword ? "Change Password" : "Set Account Password"}
            </h3>
            <p className="text-xs text-muted">
              {hasPassword
                ? "Keep your account secure by using a strong, unique password."
                : "Your account was created via Google. Set a password to enable email & password sign in."}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rust/30 bg-rust/5 p-3 text-xs text-rust">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 rounded-xl border border-teal/30 bg-teal/5 p-3 text-xs text-teal">
            <Check className="h-4 w-4 shrink-0" />
            <span>Password updated successfully. You can now use your new password.</span>
          </div>
        )}

        {hasPassword && (
          <div>
            <label htmlFor="current_password" className="block text-xs font-semibold text-text mb-1">
              Current Password
            </label>
            <div className="relative">
              <input
                id="current_password"
                type={showCurrent ? "text" : "password"}
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full rounded-xl border border-border bg-bg/60 px-3.5 py-2.5 text-sm text-text outline-none transition-all focus:border-accent focus:bg-card focus:ring-1 focus:ring-accent"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-text"
              >
                {showCurrent ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="new_password" className="block text-xs font-semibold text-text mb-1">
              New Password
            </label>
            <div className="relative">
              <input
                id="new_password"
                type={showNew ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-xl border border-border bg-bg/60 px-3.5 py-2.5 text-sm text-text outline-none transition-all focus:border-accent focus:bg-card focus:ring-1 focus:ring-accent"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-text"
              >
                {showNew ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirm_new_password" className="block text-xs font-semibold text-text mb-1">
              Confirm New Password
            </label>
            <input
              id="confirm_new_password"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-type new password"
              className="w-full rounded-xl border border-border bg-bg/60 px-3.5 py-2.5 text-sm text-text outline-none transition-all focus:border-accent focus:bg-card focus:ring-1 focus:ring-accent"
            />
          </div>
        </div>

        {/* Password Strength Checklist */}
        {newPassword.length > 0 && (
          <div className="rounded-xl border border-border/80 bg-bg/40 p-3 text-xs space-y-1.5">
            <span className="font-semibold text-muted block text-[11px] uppercase tracking-wider">
              Password Requirements:
            </span>
            <div className="grid grid-cols-2 gap-1 text-[11px]">
              <span className={`flex items-center gap-1.5 ${hasMinLength ? "text-teal font-medium" : "text-muted"}`}>
                <Check className={`size-3 ${hasMinLength ? "text-teal" : "text-muted/40"}`} />
                At least 8 characters
              </span>
              <span className={`flex items-center gap-1.5 ${hasUppercase ? "text-teal font-medium" : "text-muted"}`}>
                <Check className={`size-3 ${hasUppercase ? "text-teal" : "text-muted/40"}`} />
                One uppercase letter
              </span>
              <span className={`flex items-center gap-1.5 ${hasLowercase ? "text-teal font-medium" : "text-muted"}`}>
                <Check className={`size-3 ${hasLowercase ? "text-teal" : "text-muted/40"}`} />
                One lowercase letter
              </span>
              <span className={`flex items-center gap-1.5 ${hasNumberOrSymbol ? "text-teal font-medium" : "text-muted"}`}>
                <Check className={`size-3 ${hasNumberOrSymbol ? "text-teal" : "text-muted/40"}`} />
                One number or symbol
              </span>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isLoading || !newPassword}
            className="flex items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-card transition-all hover:bg-accent-dark hover:shadow-[0_0_20px_-6px_rgba(204,120,92,0.6)] disabled:opacity-50"
          >
            {isLoading ? "Updating..." : hasPassword ? "Update Password" : "Save Password"}
          </button>
        </div>
      </form>
    </div>
  );
}

function _resolveTab(raw: string | null): ProfileTab {
  if (raw === "credits" || raw === "usage") return "usage";
  if (raw === "overview" || raw === "security") return raw;
  return "overview";
}

function ProfilePageSkeleton() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Skeleton className="block h-8 w-48" />
          <Skeleton className="mt-1.5 block h-3.5 w-80 max-w-full" />
        </div>
        <Skeleton className="h-8 w-36 rounded-full" />
      </div>

      <div className="mb-8 rounded-card border border-border bg-card p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 shrink-0 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="block h-5 w-44" />
              <Skeleton className="block h-3.5 w-52" />
            </div>
          </div>
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
      </div>

      <div className="mb-6 flex gap-3 border-b border-border/80 pb-3">
        {[0, 1, 2].map((idx) => (
          <Skeleton key={idx} className="h-6 w-28" />
        ))}
      </div>

      <div className="rounded-card border border-border bg-card p-5 shadow-card space-y-3">
        <Skeleton className="block h-5 w-40" />
        <Skeleton className="block h-4 w-full" />
        <Skeleton className="block h-4 w-full" />
        <Skeleton className="block h-4 w-5/6" />
        <Skeleton className="block h-4 w-3/4" />
      </div>
    </main>
  );
}

function ProfilePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  const {
    data: user,
    isLoading: meLoading,
    isFetching: meFetching,
    isUninitialized: meUninitialized,
  } = useGetMeQuery();
  const loading = meLoading || meFetching || meUninitialized;
  const {
    data: usage,
    isLoading: usageLoading,
    isFetching: usageFetching,
  } = useGetUsageQuery(undefined, { skip: !user });
  const {
    data: workspaces = [],
    isLoading: workspacesLoading,
    isFetching: workspacesFetching,
  } = useGetWorkspacesQuery(undefined, { skip: !user });
  const [logout] = useLogoutMutation();

  const [activeTab, setActiveTab] = useState<ProfileTab>(() => _resolveTab(tabParam));
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (tabParam) {
      setActiveTab(_resolveTab(tabParam));
    }
  }, [tabParam]);

  useEffect(() => {
    if (!loading && !user && !signingOut) {
      const current =
        typeof window !== "undefined" ? `${window.location.pathname}${window.location.search}` : "/profile";
      router.replace(`/login?next=${encodeURIComponent(current)}`);
    }
  }, [loading, user, signingOut, router]);

  async function handleLogout() {
    setSigningOut(true);
    try {
      await logout().unwrap();
    } catch {
      // Redirect home even if session already expired.
    } finally {
      router.replace("/");
    }
  }

  if (loading || !user) {
    return <ProfilePageSkeleton />;
  }

  const usageStats = usage
    ? {
        creditsGranted: usage.credits_granted_usd ?? 5,
        creditsUsed: usage.credits_used_usd ?? 0,
        creditsRemaining: usage.credits_remaining_usd ?? 0,
        totalTokens: usage.total_tokens ?? 0,
        deliverablesCount:
          (usage.reports_created ?? 0) + (usage.csvs_created ?? 0) + (usage.dashboards_created ?? 0),
      }
    : null;

  const defaultWorkspaceId = getDefaultWorkspaceId(user, workspaces);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Top Header / Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">Account & Profile</h1>
          <p className="text-xs text-muted mt-0.5">
            Manage your account details, security settings, and credit usage.
          </p>
        </div>
        {defaultWorkspaceId ? (
          <div className="flex items-center gap-2.5">
            <Link
              href={`/workspace/${encodeURIComponent(defaultWorkspaceId)}`}
              className="flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-accent-dark"
            >
              <span>Open Workspace</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        ) : workspacesLoading || workspacesFetching ? (
          <Skeleton className="h-8 w-36 rounded-full" />
        ) : null}
      </div>

      {/* Main User Identity Banner */}
      <div className="relative mb-8 overflow-hidden rounded-card border border-border bg-card p-6 shadow-card">
        <div className="glow-blob -top-10 -right-10 h-44 w-44 bg-accent opacity-15" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            {user.picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.picture}
                alt={user.name}
                className="h-16 w-16 rounded-full border-2 border-border object-cover shadow-sm"
              />
            ) : (
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-card bg-accent-soft text-xl font-bold text-accent-dark shadow-sm">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate text-lg font-bold text-text">{user.name}</span>
                <span className="rounded-full bg-teal/15 px-2.5 py-0.5 text-[10px] font-semibold text-teal">
                  Active
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-semibold text-accent-dark">
                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                  Free Trial
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <span className="truncate text-xs text-muted">{user.email}</span>
                {user.email_verified && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent-dark">
                    <ShieldCheck className="h-3 w-3" />
                    Verified
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleLogout}
              disabled={signingOut}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-bg/50 px-4 py-2 text-xs font-semibold text-muted transition-colors hover:border-rust/40 hover:text-rust disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" />
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>
      </div>

      {/* Production Tab Navigation Bar */}
      <div className="mb-6 flex overflow-x-auto border-b border-border/80 pb-px">
        {(
          [
            { id: "overview", label: "Overview", icon: UserIcon },
            { id: "security", label: "Security & Password", icon: Lock },
            { id: "usage", label: "Credits & Usage", icon: Coins },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-xs font-semibold transition-all ${
                isActive
                  ? "border-accent text-accent-dark"
                  : "border-transparent text-muted hover:border-border hover:text-text"
              }`}
            >
              <Icon className="size-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      {activeTab === "overview" && (
        <div className="rounded-card border border-border bg-card p-5 shadow-card">
          <h3 className="text-sm font-semibold text-text mb-3 flex items-center gap-2">
            <UserIcon className="size-4 text-accent" />
            Account Information
          </h3>
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between py-1 border-b border-border/50">
              <dt className="text-muted">Full Name</dt>
              <dd className="font-semibold text-text">{user.name}</dd>
            </div>
            <div className="flex justify-between py-1 border-b border-border/50">
              <dt className="text-muted">Primary Email</dt>
              <dd className="font-semibold text-text">{user.email}</dd>
            </div>
            <div className="flex justify-between py-1 border-b border-border/50">
              <dt className="text-muted">Auth Provider</dt>
              <dd className="font-semibold text-text">
                {user.has_password ? "Email & Password + OAuth" : "Google Single Sign-On"}
              </dd>
            </div>
            <div className="flex justify-between py-1">
              <dt className="text-muted">Subscription Plan</dt>
              <dd className="font-semibold text-accent-dark">
                Free Trial (${(usage?.credits_granted_usd ?? 5).toFixed(2)} starter credits)
              </dd>
            </div>
          </dl>
        </div>
      )}

      {activeTab === "security" && (
        <div className="space-y-6">
          <ChangePasswordSection hasPassword={user.has_password} />

          {/* 2FA & Session Security */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-card border border-border bg-card p-5 shadow-card">
              <div className="flex items-center gap-2 font-semibold text-sm text-text mb-2">
                <ShieldCheck className="size-4 text-teal" />
                Multi-Factor Authentication
              </div>
              <p className="text-xs text-muted leading-relaxed mb-4">
                Two-step verification adds an extra layer of protection to your analytics workspace.
              </p>
              <div className="flex items-center justify-between rounded-xl border border-border/80 bg-bg/40 p-3 text-xs">
                <span className="text-muted">OAuth 2-Step Protection:</span>
                <span className="font-semibold text-teal">Enforced via Google SSO</span>
              </div>
            </div>

            <div className="rounded-card border border-border bg-card p-5 shadow-card">
              <div className="flex items-center gap-2 font-semibold text-sm text-text mb-2">
                <Sparkles className="size-4 text-accent" />
                Active Session
              </div>
              <p className="text-xs text-muted leading-relaxed mb-4">
                Current browser session is secured with HTTP-only tokens and CSRF protection.
              </p>
              <div className="flex items-center justify-between rounded-xl border border-border/80 bg-bg/40 p-3 text-xs">
                <span className="text-muted">Status:</span>
                <span className="flex items-center gap-1.5 font-semibold text-teal">
                  <span className="h-2 w-2 rounded-full bg-teal animate-pulse" />
                  Active Now
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "usage" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">
                Credit Balance &amp; Usage
              </h3>
              <span className="text-[11px] text-muted">
                Free Trial · Unlimited messages · Pay-per-use from starter credits
              </span>
            </div>
            <Link
              href="/credits"
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-accent-dark"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Credits</span>
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {METRICS.map((m, i) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.key}
                  className="relative overflow-hidden rounded-card border border-border bg-card p-5 shadow-card"
                >
                  <span className={`absolute inset-x-0 top-0 h-1 ${m.bar}`} />
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${m.bar}`}>
                      <Icon className="h-3.5 w-3.5 text-white" />
                    </span>
                    <span className="font-semibold text-text">{m.label}</span>
                  </div>
                  {!usage || !usageStats || usageLoading || usageFetching ? (
                    <div className="mt-3 space-y-2.5">
                      <Skeleton className="block h-8 w-full rounded" />
                      <Skeleton className="block h-8 w-32 rounded" />
                      {m.key === "credits" && (
                        <Skeleton className="block h-1.5 w-full rounded-full" />
                      )}
                    </div>
                  ) : m.key === "credits" ? (
                    <>
                      <div className={`mt-3 ${m.text}`}>
                        <Sparkline
                          seed={i + 1}
                          end={usageStats.creditsUsed}
                          limit={usageStats.creditsGranted}
                        />
                      </div>
                      <div className="mt-2 text-2xl font-bold text-text">
                        ${usageStats.creditsRemaining.toFixed(2)}
                        <span className="text-sm font-normal text-muted">
                          {" "}
                          / ${usageStats.creditsGranted.toFixed(2)}
                        </span>
                      </div>
                      <div className="mt-3">
                        <Bar
                          used={usageStats.creditsUsed}
                          limit={usageStats.creditsGranted}
                          color={m.bar}
                        />
                      </div>
                    </>
                  ) : m.key === "tokens" ? (
                    <>
                      <div className={`mt-3 ${m.text}`}>
                        <Sparkline seed={i + 1} end={usageStats.totalTokens} limit={Math.max(usageStats.totalTokens, 10000)} />
                      </div>
                      <div className="mt-2 text-2xl font-bold text-text">
                        {usageStats.totalTokens.toLocaleString()}
                        <span className="text-sm font-normal text-muted"> tokens</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className={`mt-3 ${m.text}`}>
                        <Sparkline seed={i + 1} end={usageStats.deliverablesCount} limit={Math.max(usageStats.deliverablesCount, 10)} />
                      </div>
                      <div className="mt-2 text-2xl font-bold text-text">
                        {usageStats.deliverablesCount}
                        <span className="text-sm font-normal text-muted"> created</span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div className="rounded-card border border-border bg-card p-5 shadow-card flex flex-wrap items-center justify-between gap-4">
            <div>
              <h4 className="font-semibold text-sm text-text">Running low on credits?</h4>
              <p className="text-xs text-muted mt-0.5">
                Top up your balance to keep running analyses, reports, CSV exports, and dashboards.
              </p>
            </div>
            <Link
              href="/credits"
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-accent-dark transition-all"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Credits</span>
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfilePageSkeleton />}>
      <ProfilePageContent />
    </Suspense>
  );
}
