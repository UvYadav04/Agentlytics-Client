"use client";

import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { BarChart3, ExternalLink, FileSpreadsheet, FileText, Sparkles } from "lucide-react";
import { useGetExampleChatQuery } from "@/lib/api/apiSlice";
import type {
  ChatMessage,
  ExampleChatChart,
  ExampleChatFile,
  ExampleChatReport,
  ExampleChatResponse,
} from "@/lib/types";
import AutoHeightIframe from "@/components/AutoHeightIframe";
import MarkdownTable from "@/components/chat/MarkdownTable";
import Skeleton from "@/components/ui/Skeleton";

const MARKDOWN_COMPONENTS: Components = { table: MarkdownTable };

function normalizeExamplePayload(data: ExampleChatResponse | ChatMessage[] | undefined): {
  title: string;
  description: string | null;
  messages: ChatMessage[];
  chartsById: Map<string, ExampleChatChart>;
  reportsById: Map<string, ExampleChatReport>;
  filesById: Map<string, ExampleChatFile>;
} {
  if (!data) {
    return {
      title: "Live Universal Document Analysis Example",
      description: null,
      messages: [],
      chartsById: new Map(),
      reportsById: new Map(),
      filesById: new Map(),
    };
  }

  if (Array.isArray(data)) {
    return {
      title: "Live Universal Document Analysis Example",
      description: null,
      messages: data,
      chartsById: new Map(),
      reportsById: new Map(),
      filesById: new Map(),
    };
  }

  return {
    title: data.title || "Live Universal Document Analysis Example",
    description: data.description ?? null,
    messages: data.messages ?? [],
    chartsById: new Map((data.charts ?? []).map((c) => [c.id, c])),
    reportsById: new Map((data.reports ?? []).map((r) => [r.id, r])),
    filesById: new Map((data.files ?? []).map((f) => [f.id, f])),
  };
}

function ExampleSkeleton() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-end">
        <Skeleton className="h-12 w-72 rounded-card" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="mt-3 h-48 w-full rounded-card" />
      </div>
    </div>
  );
}

export default function ExampleChatView() {
  const { data, isLoading, isFetching, isError } = useGetExampleChatQuery();
  const normalized = normalizeExamplePayload(data);
  const loading = !data && (isLoading || isFetching);

  return (
    <div className="overflow-hidden rounded-card border border-accent/20 bg-card shadow-[0_20px_60px_-20px_rgba(204,120,92,0.3)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-bg/60 px-5 py-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="h-2.5 w-2.5 rounded-full bg-rust/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-gold/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-plum/70" />
          <span className="ml-2 truncate text-xs font-semibold text-text">
            {normalized.title}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent-dark">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          Read-only live showcase
        </span>
      </div>

      {normalized.description && (
        <div className="border-b border-border bg-card px-5 py-3 text-xs text-muted">
          {normalized.description}
        </div>
      )}

      {loading ? (
        <ExampleSkeleton />
      ) : isError || normalized.messages.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-sm font-medium text-text">
            Live example conversation is currently unavailable.
          </p>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted">
            Once the showcase chat is configured on the API server, this page automatically renders
            the full conversation, citations, and charts without requiring sign-in.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/get-started"
              className="rounded-full bg-accent px-5 py-2 text-xs font-medium text-white shadow-card transition-colors hover:bg-accent-dark"
            >
              Try with your own documents
            </Link>
            <Link
              href="/ai-document-analyzer"
              className="rounded-full border border-border bg-bg px-5 py-2 text-xs font-medium text-text transition-colors hover:border-accent hover:text-accent-dark"
            >
              Explore Universal Document Analyzer
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6 bg-bg/40 px-5 py-6 sm:px-7">
          {normalized.messages.map((m) => {
            const resolvedCharts = (m.chart_ids ?? [])
              .map((id) => normalized.chartsById.get(id))
              .filter((c): c is ExampleChatChart => Boolean(c));

            const resolvedReport = m.report_id ? normalized.reportsById.get(m.report_id) : undefined;
            const resolvedCsvs = (m.csv_file_ids ?? [])
              .map((id) => normalized.reportsById.get(id))
              .filter((r): r is ExampleChatReport => Boolean(r));

            const resolvedFiles = (m.files_used ?? []).map(
              (id) => normalized.filesById.get(id) ?? { id, filename: `Source ${id.slice(0, 8)}` }
            );

            return (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className="max-w-3xl">
                  {m.role === "user" ? (
                    <p className="rounded-card border border-border bg-card px-4 py-2.5 text-sm sm:text-base whitespace-pre-wrap shadow-card">
                      {m.content}
                    </p>
                  ) : (
                    <div className="rounded-card border border-border bg-card px-5 py-4 shadow-card">
                      <div className="markdown text-sm sm:text-base">
                        <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
                          {m.content}
                        </ReactMarkdown>
                      </div>

                      {resolvedFiles.length > 0 && (
                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                          <span className="text-[11px] font-medium text-muted">Sources used:</span>
                          {resolvedFiles.map((file) => (
                            <span
                              key={file.id}
                              className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent-dark"
                            >
                              <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
                              {file.filename}
                            </span>
                          ))}
                        </div>
                      )}

                      {resolvedCharts.length > 0 && (
                        <div className="mt-4 space-y-3">
                          {resolvedCharts.map((chart) => (
                            <div
                              key={chart.id}
                              className="overflow-hidden rounded-card border border-border bg-bg"
                            >
                              <div className="flex items-center justify-between border-b border-border px-3 py-2">
                                <span className="flex items-center gap-1.5 text-xs font-medium text-text">
                                  <BarChart3 className="h-3.5 w-3.5 text-accent-dark" aria-hidden="true" />
                                  {chart.title || "Generated Chart"}
                                </span>
                              </div>
                              <AutoHeightIframe src={chart.url} title={chart.title} className="w-full" />
                            </div>
                          ))}
                        </div>
                      )}

                      {(resolvedReport || resolvedCsvs.length > 0) && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {resolvedReport && (
                            resolvedReport.url ? (
                              <a
                                href={resolvedReport.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs font-medium transition-colors hover:border-plum hover:text-plum"
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-plum" />
                                {resolvedReport.title || "Report"}
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs font-medium text-muted">
                                <span className="h-1.5 w-1.5 rounded-full bg-plum" />
                                {resolvedReport.title || "Report generated"}
                              </span>
                            )
                          )}
                          {resolvedCsvs.map((csv) =>
                            csv.url ? (
                              <a
                                key={csv.id}
                                href={csv.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs font-medium transition-colors hover:border-teal hover:text-teal"
                              >
                                <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                {csv.title || "CSV export"}
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                            ) : null
                          )}
                        </div>
                      )}

                      {m.follow_up_questions && m.follow_up_questions.length > 0 && (
                        <div className="mt-4 border-t border-border pt-3">
                          <div className="mb-2 text-[11px] font-medium text-muted">
                            Suggested follow-ups
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {m.follow_up_questions.map((q) => (
                              <span
                                key={q}
                                className="rounded-full border border-border bg-bg px-3 py-1 text-xs text-muted"
                              >
                                {q}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
