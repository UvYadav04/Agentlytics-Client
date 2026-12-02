import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy, Security & Data Terms",
  description:
    "How TraceRow protects your files, databases, and queries with zero model training, AES-256 encryption, read-only SQL guardrails, and GDPR compliance.",
  path: "/privacy",
});

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
