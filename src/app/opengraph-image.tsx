export const runtime = "edge";

import { renderOgImage } from "@/lib/ogImage";

export const alt = "TraceRow - Universal AI document analyzer for PDF, CSV, Excel, JSON, text files, Google Sheets and databases";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    title: "Universal AI Document & Data Analyzer.",
    subtitle: "Analyze PDFs, spreadsheets, JSON, text files, Google Sheets and live databases in plain English - with charts, reports and exact source citations.",
  });
}
