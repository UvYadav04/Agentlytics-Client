"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/config";
import type { FileViewInfo } from "@/lib/types";
import { ViewerMessage } from "./TableView";
import Skeleton from "@/components/ui/Skeleton";

export default function PdfView({ info, onUnavailable }: { info: FileViewInfo; onUnavailable?: () => void }) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!info.raw) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    fetch(`${API_BASE_URL}/files/${info.id}/view/raw`, { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(typeof body?.detail === "string" ? body.detail : "This PDF couldn't be loaded.");
        }
        return res.blob();
      })
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(new Blob([blob], { type: "application/pdf" }));
        setBlobUrl(objectUrl);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [info.id, info.raw]);

  const src = info.raw ? blobUrl : info.url;

  if (error) return <ViewerMessage message={error} onDownload={onUnavailable} />;
  if (!src) {
    return (
      <div className="flex h-full items-center justify-center bg-bg/50 p-6">
        <div className="h-full max-h-[640px] w-full max-w-2xl space-y-4 rounded-xl border border-border bg-card p-8 shadow-card">
          <Skeleton className="block h-6 w-1/2" />
          <Skeleton className="block h-4 w-full" />
          <Skeleton className="block h-4 w-11/12" />
          <Skeleton className="block h-4 w-4/5" />
          <Skeleton className="mt-4 block h-44 w-full rounded-lg" />
          <Skeleton className="block h-4 w-full" />
          <Skeleton className="block h-4 w-5/6" />
        </div>
      </div>
    );
  }
  return <iframe src={src} title={info.filename} className="h-full w-full border-0 bg-card" />;
}
