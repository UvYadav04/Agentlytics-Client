export type ComparisonRow = {
  capability: string;
  tracerow: string;
  chatpdf: string;
  chatgpt: string;
  julius: string;
};

export type CompetitorBreakdown = {
  name: string;
  bestFor: string;
  gap: string;
  whyTraceRow: string;
};

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    capability: "Universal formats in one workspace",
    tracerow: "PDF, CSV, Excel, JSON, TXT, Google Sheets, PostgreSQL & MongoDB",
    chatpdf: "PDFs only",
    chatgpt: "Files per chat session (context limits apply)",
    julius: "Spreadsheets, CSV & select DBs (weak on multi-PDF citations)",
  },
  {
    capability: "Deterministic math & full-dataset queries",
    tracerow: "Runs real code over every row + live read-only SQL/Mongo",
    chatpdf: "Text retrieval only (no full-table computation)",
    chatgpt: "Sandboxed code, prone to timeouts or silent sampling on large files",
    julius: "Code execution for tabular data",
  },
  {
    capability: "Source traceability & citations",
    tracerow: "Every answer cites exact file, sheet, row, or PDF page",
    chatpdf: "Page citations for PDFs only",
    chatgpt: "Often omits row/page provenance across multi-file prompts",
    julius: "Shows code output, limited document passage citations",
  },
  {
    capability: "Cross-document + spreadsheet synthesis",
    tracerow: "Isolated sub-agents inspect PDFs and tables in parallel",
    chatpdf: "Not built for spreadsheets or databases",
    chatgpt: "Single context window mixes noisy text across files",
    julius: "Focused primarily on single-table stats/charts",
  },
  {
    capability: "Live dashboards & exportable reports",
    tracerow: "Charts, live-refreshing DB dashboards, reports & CSV exports",
    chatpdf: "Text Q&A only",
    chatgpt: "Static inline plots that disappear with the chat",
    julius: "Static charts & notebooks",
  },
];

export const COMPETITOR_BREAKDOWNS: CompetitorBreakdown[] = [
  {
    name: "TraceRow vs ChatPDF",
    bestFor: "ChatPDF is built for quick Q&A over standalone PDFs.",
    gap: "It cannot run deterministic calculations over Excel/CSV files, connect Google Sheets or databases, or generate dashboards.",
    whyTraceRow:
      "Use TraceRow when your workflow spans PDFs and numbers—like reconciling a vendor contract PDF against an invoice spreadsheet or database.",
  },
  {
    name: "TraceRow vs ChatGPT",
    bestFor: "ChatGPT is a general-purpose assistant for drafting and ad-hoc file prompts.",
    gap: "Uploading multiple files into one prompt mixes contexts, risks hallucinated totals when code isn't run, and lacks persistent live dashboards.",
    whyTraceRow:
      "TraceRow isolates specialized agents per line of inquiry, enforces deterministic tool calls, and attaches an auditable file/row/page trace to every answer.",
  },
  {
    name: "TraceRow vs Julius AI",
    bestFor: "Julius AI is strong for notebook-style spreadsheet exploration.",
    gap: "It treats documents and page-cited PDF synthesis as secondary and doesn't focus on cross-referencing contracts, reports, and live DBs together.",
    whyTraceRow:
      "TraceRow acts as a universal AI document analyzer—combining page-cited PDF retrieval, spreadsheet code execution, and read-only PostgreSQL/MongoDB analytics.",
  },
];

export const COMPARE_FAQS: { question: string; answer: string }[] = [
  {
    question: "What is the best alternative to ChatPDF when I also have Excel or CSV files?",
    answer:
      "TraceRow is built for workflows that mix documents and tabular data. You get page-cited PDF answers alongside deterministic computations over CSV, Excel, JSON, Google Sheets, PostgreSQL, and MongoDB in the same workspace.",
  },
  {
    question: "Why use a dedicated AI document analyzer instead of pasting files into ChatGPT?",
    answer:
      "General chatbots blend every uploaded file into one shared context, which increases hallucinations on multi-document tasks. TraceRow routes structured tables to code execution and documents to indexed retrieval, using isolated agents that cite the exact source row or page.",
  },
  {
    question: "Can TraceRow replace separate PDF chat and BI dashboard tools?",
    answer:
      "For many teams, yes. You can query PDFs and text documents, run calculations across spreadsheets, and build live-refreshing charts and dashboards on PostgreSQL or MongoDB inside one workspace.",
  },
];
