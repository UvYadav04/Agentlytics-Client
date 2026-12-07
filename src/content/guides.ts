export type GuideSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type GuideArticle = {
  slug: string;
  metaTitle: string;
  title: string;
  description: string;
  category: string;
  readTime: string;
  publishedAt: string;
  updatedAt: string;
  keywords: string[];
  relatedSolutionSlug: string;
  relatedSolutionLabel: string;
  sections: GuideSection[];
};

export const GUIDES: GuideArticle[] = [
  {
    slug: "how-to-analyze-multiple-documents-with-ai",
    metaTitle: "Analyze Multiple PDFs, Sheets & DBs with AI",
    title: "How to Analyze Multiple PDFs, Spreadsheets, and Databases Together with AI",
    description:
      "Combine PDFs, CSV/Excel exports, and databases in one AI workspace while keeping calculations deterministic and answers cited to the source.",
    category: "Workflow Guide",
    readTime: "5 min read",
    publishedAt: "2026-12-07",
    updatedAt: "2026-12-07",
    keywords: [
      "analyze multiple documents with AI",
      "universal document analyzer",
      "cross-reference PDF and Excel with AI",
      "multi-document AI analysis",
    ],
    relatedSolutionSlug: "ai-document-analyzer",
    relatedSolutionLabel: "Universal Document Analyzer",
    sections: [
      {
        heading: "Why single-file chatbots break down on real work",
        paragraphs: [
          "Real business questions rarely live inside a single clean file. A quarterly review usually spans a board PDF, an Excel revenue workbook, a CSV export from Stripe or HubSpot, and maybe a PostgreSQL or MongoDB database.",
          "When you paste multiple files into a standard chatbot, all content gets flattened into one shared text window. Numeric tables lose structure, long PDFs get truncated, and the model cannot tell you which row or page backed a claim.",
        ],
      },
      {
        heading: "Route each document to the right deterministic pipeline",
        paragraphs: [
          "A universal AI document analyzer avoids flattening everything into raw text. Instead, structured files and unstructured documents are handled by separate, purpose-built tools:",
        ],
        bullets: [
          "Tabular files (CSV, Excel, JSON, Google Sheets): normalized into queryable tables so totals, joins, and pivots run via real code.",
          "Unstructured documents (PDF, TXT): parsed, chunked by page and section, and indexed for semantic passage retrieval.",
          "Live databases (PostgreSQL, MongoDB): queried directly with read-only permissions so results reflect current production data.",
        ],
      },
      {
        heading: "Isolate lines of inquiry and require citations",
        paragraphs: [
          "When you ask a cross-document question—such as comparing SLA clauses in a vendor PDF against outage counts in a CSV—specialized agents should investigate each source in an isolated context and return only verified findings with file, row, or page citations.",
          "Before trusting any AI summary for finance, legal, or executive reporting, check that every number traces back to a real query and every quote links to a specific page.",
        ],
      },
    ],
  },
  {
    slug: "deterministic-ai-analysis-vs-llm-guessing",
    metaTitle: "Deterministic AI Analysis vs LLM Guessing",
    title: "Why AI Chatbots Get Numbers Wrong — And How Deterministic Document Analysis Fixes It",
    description:
      "Language models predict text, not arithmetic. Learn how pairing LLMs with deterministic code execution and citations eliminates calculation errors.",
    category: "Architecture",
    readTime: "4 min read",
    publishedAt: "2026-12-07",
    updatedAt: "2026-12-07",
    keywords: [
      "deterministic AI data analysis",
      "prevent AI math hallucinations",
      "AI document analyzer accuracy",
      "verifiable AI citations",
    ],
    relatedSolutionSlug: "ai-csv-analyzer",
    relatedSolutionLabel: "AI CSV Analyzer",
    sections: [
      {
        heading: "The root cause of LLM math hallucinations",
        paragraphs: [
          "Large language models are exceptional at understanding intent, translating plain English into structured steps, and summarizing text. However, asking an LLM to sum 5,000 spreadsheet rows inside its token stream is inherently unreliable.",
          "Even small formatting quirks—currency symbols, missing cells, or multi-tab spreadsheets—cause raw text prompts to approximate totals instead of computing them.",
        ],
      },
      {
        heading: "Separating reasoning from computation",
        paragraphs: [
          "In a deterministic document analysis architecture, the AI model never guesses a number from memory. Instead, it writes and executes real analysis tools against the full dataset in an isolated sandbox, inspects the exact computed output, and explains the result.",
        ],
        bullets: [
          "Every sum, average, median, and percentage change comes from code execution over 100% of rows.",
          "Every chart is plotted from the computed series—never hand-drawn by the model.",
          "Every answer exposes an investigation trace showing which files and queries ran.",
        ],
      },
      {
        heading: "What to look for when evaluating an AI document analyzer",
        paragraphs: [
          "If a tool cannot tell you which row, sheet, or PDF page produced a number, treat the answer as an unverified draft. Look for deterministic tool execution, row/page provenance, and replayable investigation trails.",
        ],
      },
    ],
  },
  {
    slug: "extract-verify-financial-tables-pdf-excel",
    metaTitle: "Cross-Check PDF Contracts & Excel with AI",
    title: "How to Cross-Check PDF Contracts & Financial Reports Against Excel Spreadsheets",
    description:
      "Step-by-step guide to reconciling PDF agreements, invoices, and financial reports against Excel workbooks using plain-English AI analysis.",
    category: "Use Case",
    readTime: "5 min read",
    publishedAt: "2026-12-07",
    updatedAt: "2026-12-07",
    keywords: [
      "compare PDF and Excel with AI",
      "reconcile PDF contract with spreadsheet",
      "AI financial document analyzer",
      "AI PDF and Excel analyzer",
    ],
    relatedSolutionSlug: "ai-pdf-analyzer",
    relatedSolutionLabel: "AI PDF Analyzer",
    sections: [
      {
        heading: "Where manual reconciliation wastes hours",
        paragraphs: [
          "Finance, ops, and legal teams routinely cross-check figures locked in PDF reports or signed agreements against active Excel trackers. Doing this by hand—Ctrl+F in a 90-page PDF while writing VLOOKUPs in Excel—is slow and error-prone.",
        ],
      },
      {
        heading: "A 3-step AI reconciliation workflow",
        paragraphs: [
          "You can automate the first pass while keeping full auditability by putting both files in one workspace:",
        ],
        bullets: [
          "1. Upload both the PDF document and the Excel/CSV ledger into the same workspace.",
          "2. Ask a targeted comparison question, e.g., 'List any invoice amounts in q4-ledger.xlsx that exceed the cap in master-agreement.pdf, citing both row and page.'",
          "3. Review the flagged discrepancies directly using the returned page and row citations, then export the exception list as a clean CSV or written report.",
        ],
      },
      {
        heading: "Turning one-off checks into repeatable reporting",
        paragraphs: [
          "Once you verify the reconciliation logic, you can generate charts of variances by vendor or category and export a shareable report for stakeholders without rebuilding pivot tables each month.",
        ],
      },
    ],
  },
];

export function getGuide(slug: string): GuideArticle | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}
