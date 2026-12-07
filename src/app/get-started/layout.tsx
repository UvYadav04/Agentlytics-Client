import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Get Started Free - $5 Trial Credits",
  description:
    "Start your free trial with $5 in credits. Upload PDFs, CSV, Excel, JSON, or connect Google Sheets and databases for instant, cited AI analysis.",
  path: "/get-started",
});

export default function GetStartedLayout({ children }: { children: React.ReactNode }) {
  return children;
}
