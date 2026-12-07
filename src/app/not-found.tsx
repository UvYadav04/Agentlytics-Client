import Link from "next/link";
import { ArrowLeft, Compass, FileQuestion, FileSearch, Sparkles } from "lucide-react";
import SiteFooter from "@/components/marketing/SiteFooter";

const QUICK_LINKS = [
  {
    href: "/ai-document-analyzer",
    label: "Universal Document Analyzer",
    desc: "Analyze PDFs, spreadsheets, JSON, and databases",
  },
  {
    href: "/examples",
    label: "Live Examples",
    desc: "See a real document analysis conversation",
  },
  {
    href: "/get-started",
    label: "Get Started",
    desc: "Start your free trial with $5 in starter credits",
  },
  {
    href: "/about",
    label: "How It Works",
    desc: "Explore our isolated agent architecture",
  },
];

export default function NotFound() {
  return (
    <>
      <main className="relative flex min-h-[78vh] flex-col justify-center overflow-hidden px-6 py-16 sm:py-24">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
        <div className="glow-blob animate-float-a -left-24 -top-24 h-80 w-80 bg-accent opacity-25" />
        <div className="glow-blob animate-float-b right-0 top-1/4 h-72 w-72 bg-gold opacity-20" />
        <div className="glow-blob animate-float-c -bottom-16 left-1/3 h-72 w-72 bg-plum opacity-20" />

        <div className="relative z-10 mx-auto grid w-full max-w-5xl items-center gap-12 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-rust/30 bg-rust/10 px-3.5 py-1 text-xs font-semibold text-rust">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rust" />
              404 &middot; Page not found
            </span>

            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl xl:text-5xl">
              We couldn&apos;t{" "}
              <span className="bg-gradient-to-r from-accent to-rust bg-clip-text text-transparent">
                trace this route.
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-muted sm:text-base lg:mx-0">
              The page you&apos;re looking for may have moved, expired, or never existed.
              Just like our analysis agents, we won&apos;t guess—here are the verified
              places to continue.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-white shadow-card transition-all hover:bg-accent-dark hover:shadow-[0_0_40px_-8px_rgba(204,120,92,0.6)]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Home
              </Link>
              <Link
                href="/login?trial=1"
                className="inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent-soft/70 px-5 py-3 text-sm font-medium text-accent-dark shadow-card transition-all hover:border-accent hover:bg-accent-soft"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Free trial &middot; $5 credits
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="overflow-hidden rounded-card border border-accent/20 bg-card shadow-[0_20px_60px_-20px_rgba(204,120,92,0.35)]">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rust/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-gold/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-plum/70" />
                </div>
                <span className="flex items-center gap-1.5 text-xs text-muted">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rust" />
                  Route lookup &middot; 404
                </span>
              </div>

              <div className="space-y-4 p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 rounded-xl border border-border bg-bg px-3.5 py-2.5 shadow-card">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-dark">
                      <FileSearch className="h-4 w-4 animate-icon-breathe" aria-hidden="true" />
                    </span>
                    <div className="text-left leading-tight">
                      <div className="text-xs font-semibold text-text">Searching routes</div>
                      <div className="text-[11px] text-muted">Checking index</div>
                    </div>
                  </div>

                  <svg
                    viewBox="0 0 64 20"
                    className="h-5 w-14 shrink-0 text-accent"
                    aria-hidden="true"
                  >
                    <line
                      x1="2"
                      y1="10"
                      x2="62"
                      y2="10"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      className="animate-flow-dash"
                    />
                  </svg>

                  <div className="flex items-center gap-2 rounded-xl border border-rust/30 bg-rust/10 px-3.5 py-2.5">
                    <FileQuestion className="h-5 w-5 animate-icon-breathe text-rust" aria-hidden="true" />
                    <span className="text-sm font-bold text-rust">404</span>
                  </div>
                </div>

                <div className="rounded-xl border border-dashed border-border bg-bg/70 p-4 text-left">
                  <div className="flex items-center gap-2 text-xs font-semibold text-text">
                    <Compass className="h-3.5 w-3.5 text-accent-dark" aria-hidden="true" />
                    Suggested destinations
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {QUICK_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="group rounded-lg border border-border bg-card px-3 py-2 transition-colors hover:border-accent/50 hover:bg-accent-soft/30"
                      >
                        <div className="text-xs font-semibold text-text group-hover:text-accent-dark">
                          {item.label}
                        </div>
                        <div className="mt-0.5 text-[11px] leading-snug text-muted">
                          {item.desc}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="animate-chip-drift absolute -bottom-4 -left-4 hidden items-center gap-2 rounded-2xl border border-border bg-card px-3.5 py-2 shadow-card sm:flex">
              <span className="h-2 w-2 rounded-full bg-rust" />
              <span className="text-xs font-medium text-text">No matching citation found</span>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
