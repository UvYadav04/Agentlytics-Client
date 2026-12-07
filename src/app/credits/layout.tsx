import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/site";

export const metadata: Metadata = privatePageMetadata("Credits & Billing");

export default function CreditsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
