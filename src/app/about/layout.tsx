import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "How Universal Document Analysis Works",
  description:
    "See how TraceRow turns PDF, CSV, Excel, JSON, TXT, Sheets, and databases into verified answers using isolated agents, deterministic tools, and citations.",
  path: "/about",
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
