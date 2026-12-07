import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronRight, FileSearch } from "lucide-react";
import ExampleChatView from "@/components/marketing/ExampleChatView";
import JsonLd from "@/components/marketing/JsonLd";
import PrimaryCTA from "@/components/marketing/PrimaryCTA";
import SiteFooter from "@/components/marketing/SiteFooter";
import { pageMetadata } from "@/lib/site";
import { breadcrumbSchema } from "@/lib/structuredData";

export const metadata: Metadata = pageMetadata({
  title: "Live Document Analysis Example - TraceRow Showcase",
  description:
    "Explore a real, unedited TraceRow AI document analysis conversation. See plain-English questions answered with deterministic calculations, charts, and exact file citations.",
  path: "/examples",
  keywords: [
    "AI document analyzer example",
    "universal document analyzer demo",
    "TraceRow example",
    "AI PDF analysis example",
    "AI spreadsheet analysis example",
    "document Q&A with citations example",
  ],
});

const HIGHLIGHTS = [
  {
    title: "Zero login required",
    body: "Inspect how TraceRow handles real multi-step questions, tables, and outputs right in the browser.",
  },
  {
    title: "Cited to real sources",
    body: "Every finding points back to the files and rows analyzed—never invented numbers.",
  },
  {
    title: "One workspace for any file",
    body: "Upload PDF, CSV, Excel, JSON, or TXT files, connect Google Sheets, or query PostgreSQL and MongoDB.",
  },
];

export default function ExamplesPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Examples", path: "/examples" },
        ])}
      />
      <main>
        <section className="relative overflow-hidden px-6 pb-12 pt-10 sm:pt-14">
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
                  Examples
                </li>
              </ol>
            </nav>

            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
                <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                Live Showcase
              </span>
              <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl xl:text-5xl">
                See the universal{" "}
                <span className="bg-gradient-to-r from-accent to-rust bg-clip-text text-transparent">
                  AI document analyzer
                </span>{" "}
                in action.
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                Below is a real TraceRow conversation pulled directly from a live workspace. No mockups, no cherry-picked
                screenshots—read the exact questions, structured tables, charts, and source citations produced by our
                isolated analysis agents.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {HIGHLIGHTS.map((item) => (
                <div key={item.title} className="rounded-card border border-border bg-card p-5 shadow-card">
                  <CheckCircle2 className="h-4 w-4 text-accent-dark" aria-hidden="true" />
                  <h2 className="mt-2.5 text-sm font-semibold">{item.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 pb-20">
          <div className="mx-auto max-w-5xl">
            <ExampleChatView />
          </div>
        </section>

        <section className="border-t border-border bg-card/60 px-6 py-16">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Ready to analyze your own documents?
            </h2>
            <p className="mt-3 max-w-xl text-sm text-muted sm:text-base">
              Upload PDFs, CSV, Excel, JSON, or TXT files—or connect Google Sheets, PostgreSQL, or MongoDB—and get
              traceable answers in seconds.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <PrimaryCTA guestLabel="Try TraceRow free" />
              <Link
                href="/compare"
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-text shadow-card transition-all hover:border-accent hover:text-accent-dark"
              >
                Compare TraceRow vs alternatives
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
