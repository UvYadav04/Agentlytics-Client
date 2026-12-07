import { notFound } from "next/navigation";

export default function ComparePage() {
  notFound();
}

/*
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronRight, Layers } from "lucide-react";
import FaqList from "@/components/marketing/FaqList";
import JsonLd from "@/components/marketing/JsonLd";
import PrimaryCTA from "@/components/marketing/PrimaryCTA";
import SiteFooter from "@/components/marketing/SiteFooter";
import { COMPARE_FAQS, COMPARISON_ROWS, COMPETITOR_BREAKDOWNS } from "@/content/comparisons";
import { pageMetadata } from "@/lib/site";
import { breadcrumbSchema, faqSchema } from "@/lib/structuredData";

export const metadata: Metadata = pageMetadata({
  title: "TraceRow vs ChatPDF, ChatGPT & Julius AI",
  description:
    "Compare TraceRow with ChatPDF, ChatGPT, and Julius AI. See why a universal document analyzer with deterministic math and citations wins.",
  path: "/compare",
  keywords: [
    "universal document analyzer comparison",
    "ChatPDF alternative",
    "Julius AI alternative",
    "ChatGPT vs AI document analyzer",
    "best AI document analyzer",
    "AI document analyzer with citations",
  ],
});

export default function ComparePage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Compare", path: "/compare" },
          ]),
          faqSchema(COMPARE_FAQS),
        ]}
      />
      <main>
        <section className="relative overflow-hidden px-6 pb-14 pt-10 sm:pt-14">
          <div className="glow-blob animate-float-a -left-24 -top-24 h-80 w-80 bg-accent opacity-20" />
          <div className="glow-blob animate-float-b -right-16 top-20 h-72 w-72 bg-plum opacity-15" />

          <div className="relative mx-auto max-w-6xl">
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
                  Compare
                </li>
              </ol>
            </nav>

            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-plum px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                Comparison
              </span>
              <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl xl:text-5xl">
                TraceRow vs ChatPDF, ChatGPT &amp;{" "}
                <span className="bg-gradient-to-r from-accent to-rust bg-clip-text text-transparent">
                  single-purpose tools.
                </span>
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                Most AI tools only handle one format or rely on unverified text generation. TraceRow is a universal AI
                document analyzer designed to combine PDFs, spreadsheets, JSON, text files, Google Sheets, and live
                databases—with deterministic computation and exact source citations.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <PrimaryCTA guestLabel="Try TraceRow free" />
                <Link
                  href="/examples"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-text shadow-card transition-all hover:border-accent hover:text-accent-dark"
                >
                  View live example
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 pb-20">
          <div className="mx-auto max-w-6xl">
            <div className="overflow-x-auto rounded-card border border-border bg-card shadow-card">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-bg/70 text-xs uppercase tracking-wide text-muted">
                    <th className="px-5 py-4 font-semibold">Capability</th>
                    <th className="px-5 py-4 font-semibold text-accent-dark">TraceRow</th>
                    <th className="px-5 py-4 font-semibold">ChatPDF</th>
                    <th className="px-5 py-4 font-semibold">ChatGPT</th>
                    <th className="px-5 py-4 font-semibold">Julius AI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.capability} className="align-top">
                      <th scope="row" className="px-5 py-4 font-semibold text-text">
                        {row.capability}
                      </th>
                      <td className="bg-accent-soft/30 px-5 py-4 font-medium text-text">
                        <span className="inline-flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark" aria-hidden="true" />
                          <span>{row.tracerow}</span>
                        </span>
                      </td>
                      <td className="px-5 py-4 text-muted">{row.chatpdf}</td>
                      <td className="px-5 py-4 text-muted">{row.chatgpt}</td>
                      <td className="px-5 py-4 text-muted">{row.julius}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-card/60 px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
              Detailed breakdowns
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-sm text-muted sm:text-base">
              Where a universal AI document analyzer fits compared to specialized or general chat tools.
            </p>
            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {COMPETITOR_BREAKDOWNS.map((item) => (
                <article
                  key={item.name}
                  className="flex h-full flex-col rounded-card border border-border bg-card p-6 shadow-card"
                >
                  <h3 className="text-lg font-semibold text-text">{item.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    <strong className="text-text">Where it shines:</strong> {item.bestFor}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">
                    <strong className="text-text">Where it falls short:</strong> {item.gap}
                  </p>
                  <p className="mt-3 flex-1 rounded-lg border border-accent/20 bg-accent-soft/40 p-3.5 text-sm leading-relaxed text-text">
                    <strong className="text-accent-dark">Why TraceRow:</strong> {item.whyTraceRow}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-border px-6 py-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
              Comparison FAQs
            </h2>
            <div className="mt-10">
              <FaqList faqs={COMPARE_FAQS} />
            </div>
            <div className="mt-12 text-center">
              <Link
                href="/guides"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-dark hover:underline"
              >
                Read our universal document analysis guides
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
