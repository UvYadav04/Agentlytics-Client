import { notFound } from "next/navigation";

export const dynamicParams = false;

export function generateStaticParams() {
  return [];
}

export default function GuideDetailPage() {
  notFound();
}

/*
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight, Clock } from "lucide-react";
import JsonLd from "@/components/marketing/JsonLd";
import PrimaryCTA from "@/components/marketing/PrimaryCTA";
import SiteFooter from "@/components/marketing/SiteFooter";
import { GUIDES, getGuide } from "@/content/guides";
import { pageMetadata } from "@/lib/site";
import { articleSchema, breadcrumbSchema } from "@/lib/structuredData";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const guide = getGuide(params.slug);
  if (!guide) return {};
  return pageMetadata({
    title: guide.metaTitle,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    keywords: guide.keywords,
  });
}

export default function GuideDetailPage({ params }: { params: { slug: string } }) {
  const guide = getGuide(params.slug);
  if (!guide) notFound();

  const path = `/guides/${guide.slug}`;
  const others = GUIDES.filter((item) => item.slug !== guide.slug);

  return (
    <>
      <JsonLd
        data={[
          articleSchema({
            title: guide.title,
            description: guide.description,
            path,
            publishedAt: guide.publishedAt,
            updatedAt: guide.updatedAt,
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Guides", path: "/guides" },
            { name: guide.title, path },
          ]),
        ]}
      />
      <main>
        <article className="px-6 pb-20 pt-10 sm:pt-14">
          <div className="mx-auto max-w-3xl">
            <nav aria-label="Breadcrumb" className="mb-8 text-xs text-muted">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li>
                  <Link href="/" className="transition-colors hover:text-text">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-3 w-3" />
                </li>
                <li>
                  <Link href="/guides" className="transition-colors hover:text-text">
                    Guides
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-3 w-3" />
                </li>
                <li aria-current="page" className="truncate text-text">
                  {guide.title}
                </li>
              </ol>
            </nav>

            <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
              <span className="rounded-full bg-accent-soft px-3 py-1 font-medium text-accent-dark">
                {guide.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {guide.readTime}
              </span>
              <span>Updated {guide.updatedAt}</span>
            </div>

            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {guide.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted">{guide.description}</p>

            <div className="mt-10 space-y-10 border-t border-border pt-10">
              {guide.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="text-xl font-bold tracking-tight text-text sm:text-2xl">
                    {section.heading}
                  </h2>
                  <div className="mt-3 space-y-4 text-sm leading-relaxed text-muted sm:text-base">
                    {section.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                  {section.bullets && (
                    <ul className="mt-4 space-y-2.5 rounded-card border border-border bg-card p-5 text-sm leading-relaxed text-text shadow-card">
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            <div className="mt-12 rounded-card border border-accent/25 bg-accent-soft/40 p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-text">
                Try this workflow in TraceRow
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Explore our{" "}
                <Link href={`/${guide.relatedSolutionSlug}`} className="font-medium text-accent-dark underline">
                  {guide.relatedSolutionLabel}
                </Link>{" "}
                or inspect a real workspace conversation in our{" "}
                <Link href="/examples" className="font-medium text-accent-dark underline">
                  live example showcase
                </Link>
                .
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <PrimaryCTA guestLabel="Start free workspace" />
                <Link
                  href="/compare"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-dark hover:underline"
                >
                  Compare TraceRow vs alternatives
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {others.length > 0 && (
              <div className="mt-14 border-t border-border pt-10">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-lg font-semibold">More guides</h2>
                  <Link
                    href="/guides"
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent-dark hover:underline"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    All guides
                  </Link>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {others.map((other) => (
                    <Link
                      key={other.slug}
                      href={`/guides/${other.slug}`}
                      className="rounded-card border border-border bg-card p-5 shadow-card transition-colors hover:border-accent/40"
                    >
                      <div className="text-xs font-medium text-accent-dark">{other.category}</div>
                      <h3 className="mt-1.5 font-semibold leading-snug text-text">{other.title}</h3>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
*/
