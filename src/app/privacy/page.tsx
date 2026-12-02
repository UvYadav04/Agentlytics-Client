"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Database, FileText, Lock, Shield, ShieldCheck } from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";

type PrivacyDocTab = "privacy" | "security" | "retention" | "compliance" | "terms";

const TABS: { id: PrivacyDocTab; label: string }[] = [
  { id: "privacy", label: "Data Privacy Policy" },
  { id: "security", label: "Security Architecture" },
  { id: "retention", label: "Retention & Compute" },
  { id: "compliance", label: "GDPR & Compliance" },
  { id: "terms", label: "Data Terms" },
];

function resolveDocTab(raw: string | null): PrivacyDocTab {
  if (raw === "privacy" || raw === "security" || raw === "retention" || raw === "compliance" || raw === "terms") {
    return raw;
  }
  return "privacy";
}

function PrivacyPageSkeleton() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 space-y-6">
      <div>
        <Skeleton className="block h-7 w-72 max-w-full" />
        <Skeleton className="mt-2 block h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-36 w-full rounded-card" />
        ))}
      </div>
      <Skeleton className="h-72 w-full rounded-card" />
    </main>
  );
}

function PrivacyPageContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeDoc, setActiveDoc] = useState<PrivacyDocTab>(() => resolveDocTab(tabParam));

  useEffect(() => {
    if (tabParam) {
      setActiveDoc(resolveDocTab(tabParam));
    }
  }, [tabParam]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-accent-dark"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-text">
            Privacy, Security &amp; Data Protection
          </h1>
          <p className="mt-1 text-xs text-muted">
            Governance specifications, compliance frameworks, and data handling protocols for TraceRow.
          </p>
        </div>
      </div>

      {/* Privacy & Trust Highlights */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-card border border-border bg-card p-5 shadow-card">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-teal/15 text-teal">
            <ShieldCheck className="size-5" />
          </div>
          <h2 className="text-sm font-semibold text-text">Zero Model Training</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Your uploaded spreadsheets, documents, and query results are never retained or used to train public or proprietary AI models.
          </p>
        </div>

        <div className="rounded-card border border-border bg-card p-5 shadow-card">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
            <Lock className="size-5" />
          </div>
          <h2 className="text-sm font-semibold text-text">Encrypted Credentials</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            All database connection URIs are encrypted at rest using AES-256-GCM. Credentials are never sent to the browser or written to logs.
          </p>
        </div>

        <div className="rounded-card border border-border bg-card p-5 shadow-card">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-gold/20 text-gold">
            <Database className="size-5" />
          </div>
          <h2 className="text-sm font-semibold text-text">Read-Only Guardrails</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Database access is strictly read-only. Destructive SQL (DROP, DELETE, ALTER, TRUNCATE) is parsed and blocked before execution.
          </p>
        </div>
      </div>

      {/* Interactive Documentation Navigator */}
      <div className="rounded-card border border-border bg-card p-6 shadow-card">
        <div className="flex items-center gap-2.5 border-b border-border/70 pb-4">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-dark">
            <Shield className="size-4" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-text">Privacy &amp; Security Documentation</h2>
            <p className="text-xs text-muted">
              Select a section below to inspect our privacy guarantees, architecture controls, and data terms.
            </p>
          </div>
        </div>

        {/* Documentation Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-b border-border/50 pb-3">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveDoc(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeDoc === tab.id
                  ? "bg-accent-soft font-semibold text-accent-dark"
                  : "text-muted hover:bg-bg hover:text-text"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="mt-5 text-xs leading-relaxed text-text">
          {activeDoc === "privacy" && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-text">1. Scope and Customer Ownership</h3>
              <p className="text-muted">
                You retain complete ownership of all files, queries, generated charts, and reports created within your workspace.
                TraceRow acts solely as a data processor executing deterministic computations on your instructions.
              </p>
              <h3 className="text-sm font-semibold text-text">2. LLM Processing &amp; Privacy Guarantees</h3>
              <p className="text-muted">
                Questions are dispatched to enterprise AI infrastructure subject to commercial zero-data-retention SLAs.
                Inputs and query extracts are processed strictly in transient memory to generate code, analyze tables, or render visualizations, and are immediately purged.
              </p>
              <h3 className="text-sm font-semibold text-text">3. Third-Party Disclosures</h3>
              <p className="text-muted">
                We do not sell, rent, monetize, or broker customer data to third-party ad networks, data brokers, or external entities under any circumstances.
              </p>
            </div>
          )}

          {activeDoc === "security" && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-text">1. Deterministic Sandbox Execution</h3>
              <p className="text-muted">
                Computations over CSVs, Excel workbooks, and PDF tables are executed inside ephemeral, sandboxed worker processes with restricted network access and isolated CPU/memory quotas.
              </p>
              <h3 className="text-sm font-semibold text-text">2. Database Authentication &amp; Secret Isolation</h3>
              <p className="text-muted">
                PostgreSQL and MongoDB credentials require read-only permission roles. Secret tokens and connection strings are stored using authenticated AES-256-GCM encryption keys managed in encrypted volume stores.
              </p>
              <h3 className="text-sm font-semibold text-text">3. Transport Layer Security</h3>
              <p className="text-muted">
                All communications between your browser, our API gateways, and external database servers enforce modern TLS 1.3 protocol encryption.
              </p>
            </div>
          )}

          {activeDoc === "retention" && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-text">1. Ephemeral Query Results</h3>
              <p className="text-muted">
                Database dashboards and charts re-run saved read-only queries against your live database upon load. We do not store raw database tables on our servers.
              </p>
              <h3 className="text-sm font-semibold text-text">2. File Lifecycle</h3>
              <p className="text-muted">
                Uploaded files remain within your designated workspace until explicitly removed. Deleting a file or deleting a workspace instantly triggers physical deletion from storage buckets.
              </p>
              <h3 className="text-sm font-semibold text-text">3. Automatic Cache Expiration</h3>
              <p className="text-muted">
                Temporary analysis caches and preview extracts expire and are automatically cleared within 30 days of inactivity.
              </p>
            </div>
          )}

          {activeDoc === "compliance" && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-text">1. GDPR Data Subject Rights</h3>
              <p className="text-muted">
                In compliance with the General Data Protection Regulation (GDPR), users have full rights to:
                Access personal data (Art. 15), Data Portability via JSON export (Art. 20), and Complete Erasure &amp; Right to Be Forgotten (Art. 17).
              </p>
              <h3 className="text-sm font-semibold text-text">2. SOC 2 Type II Alignment</h3>
              <p className="text-muted">
                Our infrastructure and operational security controls are aligned with the AICPA SOC 2 Type II Trust Services Criteria for Security, Availability, and Confidentiality.
              </p>
            </div>
          )}

          {activeDoc === "terms" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-muted">
                <FileText className="size-3.5 text-accent" />
                <span>Last Updated: November 2026 &middot; Version 2.4</span>
              </div>
              <h3 className="text-sm font-semibold text-text">1. Information We Collect</h3>
              <p className="text-muted">
                When you create an account, we collect your name, email address, authentication identifiers, and workspace metadata. When you connect a database, we collect hostnames, database names, and encrypted credentials solely for executing read queries authorized by you.
              </p>
              <h3 className="text-sm font-semibold text-text">2. How We Use Information</h3>
              <p className="text-muted">
                We use collected information strictly to authenticate your sessions, maintain your workspaces, process deterministic calculations over your data, and provide cited AI investigations. We never train generative AI models on customer documents or database entries.
              </p>
              <h3 className="text-sm font-semibold text-text">3. Data Security &amp; Storage</h3>
              <p className="text-muted">
                Data is encrypted in transit using TLS 1.3 and at rest using AES-256. Database connection strings are stored encrypted and decrypted only inside isolated worker environments with ephemeral lifecycles.
              </p>
              <h3 className="text-sm font-semibold text-text">4. Data Deletion &amp; Portability</h3>
              <p className="text-muted">
                You may request a copy of your stored workspace data or permanently delete your account at any time. Deletion requests are processed immediately and propagate across all backup mirrors within 14 business days.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function PrivacyPage() {
  return (
    <Suspense fallback={<PrivacyPageSkeleton />}>
      <PrivacyPageContent />
    </Suspense>
  );
}
