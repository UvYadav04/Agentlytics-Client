import { notFound } from "next/navigation";

export default function GuidesIndexPage() {
  notFound();
}

/*
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronRight, Clock } from "lucide-react";
import JsonLd from "@/components/marketing/JsonLd";
import PrimaryCTA from "@/components/marketing/PrimaryCTA";
import SiteFooter from "@/components/marketing/SiteFooter";
import { GUIDES } from "@/content/guides";
import { pageMetadata } from "@/lib/site";
import { breadcrumbSchema } from "@/lib/structuredData";

export const metadata: Metadata = pageMetadata({
  title: "AI Document Analysis Guides & Playbooks",
  description:
    "Practical guides on analyzing PDFs, Excel, CSV, JSON, and databases together with AI—without hallucinations and with exact source citations.",
  path: "/guides",
  keywords: [
    "universal document analyzer guides",
    "AI document analysis guide",
    "deterministic AI analysis",
    "cross-reference PDF and Excel with AI",
    "AI document Q&A best practices",
  ],
});

export default function GuidesIndexPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
        ])}
      />
      <main>
        <section className="relative overflow-hidden px-6 pb-14 pt-10 sm:pt-14">
          <div className="glow-blob animate-float-a -left-24 -top-24 h-80 w-80 bg-accent opacity-20" />
          <div className="glow-blob animate-float-b -right-16 top-20 h-72 w-72 bg-gold opacity-20" />

          <div className="relative mx-auto max-w-5xl">
            <nav aria-label="Breadcrumb" className="mb-8 text-xs text-muted">
              <ol className="flex items-center gap-1.5">
                <li>
                  <Link href="/" className="transition-colors hover:text-text">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-3 w-3" />
                </li>
                <li aria-current="page" className="text-text">
                  Guides
                </li>
              </ol>
            </nav>

            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Guides
              </span>
              <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl xl:text-5xl">
                Guides to{" "}
                <span className="bg-gradient-to-r from-accent to-rust bg-clip-text text-transparent">
                  verifiable document analysis.
                </span>
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                Playbooks for analyzing PDFs, spreadsheets, JSON exports, and databases together—and avoiding the
                silent calculation errors common in generic AI chat tools.
              </p>
            </div>
          </div>
        </section>

        <section className="px-6 pb-20">
          <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
            {GUIDES.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="group flex h-full flex-col rounded-card border border-border bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:border-accent/30 hover:shadow-[0_0_35px_-12px_rgba(204,120,92,0.4)]"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-muted">
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-medium text-accent-dark">
                    {guide.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {guide.readTime}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-semibold leading-snug text-text group-hover:text-accent-dark">
                  {guide.title}
                </h2>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{guide.description}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent-dark">
                  Read guide
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="border-t border-border bg-card/60 px-6 py-16">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Put these workflows to work in TraceRow
            </h2>
            <p className="mt-3 max-w-xl text-sm text-muted sm:text-base">
              See a live showcase conversation or start a free workspace with your own documents.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <PrimaryCTA guestLabel="Get started free" />
              <Link
                href="/examples"
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-text shadow-card transition-all hover:border-accent hover:text-accent-dark"
              >
                View live example
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
*/
