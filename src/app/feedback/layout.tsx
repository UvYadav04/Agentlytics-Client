import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Feedback & Feature Requests",
  description:
    "Share feedback, feature requests, or bug reports with the TraceRow team to help improve our universal AI document analyzer.",
  path: "/feedback",
});

export default function FeedbackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
