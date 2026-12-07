import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Sign Up Free - $5 Trial Credits",
  description:
    "Create a free TraceRow account with $5 starter credits to analyze PDFs, spreadsheets, JSON, text files, and databases with verifiable citations.",
  path: "/signup",
});

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
