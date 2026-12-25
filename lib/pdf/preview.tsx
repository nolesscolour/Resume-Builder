"use client";

// Live preview = the real PDF. Generates the same document Export downloads
// (react-pdf), then draws each page to an image with pdf.js. What you see is
// what you get: same fonts, same line breaks, same page breaks.

import { useEffect, useRef, useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { CVPdfDocument } from "./document";
import { PAPER_SIZES, type PaperSize } from "./themes";
import type { CVData } from "@/lib/schema";

type PdfJs = typeof import("pdfjs-dist");

const DEBOUNCE_MS = 350;
// Render sharper than the display size so text stays crisp on retina and zoom.
const MAX_PIXEL_RATIO = 2.5;

let pdfjsPromise: Promise<PdfJs> | null = null;

function loadPdfJs(): Promise<PdfJs> {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      // pdf.js 4 uses Promise.withResolvers (Safari < 17.4 lacks it).
      const P = Promise as unknown as { withResolvers?: unknown };
      if (typeof P.withResolvers !== "function") {
        P.withResolvers = function <T>() {
          let resolve!: (v: T | PromiseLike<T>) => void;
          let reject!: (r?: unknown) => void;
          const promise = new Promise<T>((res, rej) => {
            resolve = res;
            reject = rej;
          });
          return { promise, resolve, reject };
        };
      }
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerPort = new Worker(
        new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url),
        { type: "module" },
      );
      return pdfjs;
    })().catch((err) => {
      pdfjsPromise = null; // allow a retry on the next render
      throw err;
    });
  }
  return pdfjsPromise;
}

type Props = {
  data: CVData;
  paperSize: PaperSize;
  onPageCount?: (n: number) => void;
};

export function PdfPreview({ data, paperSize, onPageCount }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [pages, setPages] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "rendering" | "error">("idle");
  const generation = useRef(0);
  const onPageCountRef = useRef(onPageCount);
  useEffect(() => {
    onPageCountRef.current = onPageCount;
  }, [onPageCount]);

  // Track container width. A hidden container (display:none) reports 0 and
  // skips rendering, so the desktop panel costs nothing on mobile.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0]?.contentRect.width ?? 0);
      setWidth((prev) => (Math.abs(prev - w) > 4 ? w : prev));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const key = JSON.stringify(data) + "|" + paperSize;

  useEffect(() => {
    if (width <= 0) return;
    const myGen = ++generation.current;
    const timer = window.setTimeout(async () => {
      setStatus("rendering");
      try {
        const blob = await pdf(
          <CVPdfDocument data={data} themeId={data.theme} paperSize={paperSize} />,
        ).toBlob();
        if (myGen !== generation.current) return;

        const pdfjs = await loadPdfJs();
        const doc = await pdfjs.getDocument({ data: await blob.arrayBuffer() }).promise;
        const ratio = Math.min(window.devicePixelRatio || 1, 2) * (MAX_PIXEL_RATIO / 2);
        const urls: string[] = [];
        try {
          for (let i = 1; i <= doc.numPages; i++) {
            if (myGen !== generation.current) break;
            const page = await doc.getPage(i);
            const base = page.getViewport({ scale: 1 });
            const viewport = page.getViewport({ scale: (width / base.width) * ratio });
            const canvas = document.createElement("canvas");
            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("Canvas 2D context unavailable");
            await page.render({ canvasContext: ctx, viewport }).promise;
            const url = await new Promise<string>((resolve, reject) =>
              canvas.toBlob(
                (b) => (b ? resolve(URL.createObjectURL(b)) : reject(new Error("toBlob failed"))),
                "image/png",
              ),
            );
            urls.push(url);
            page.cleanup();
          }
        } finally {
          doc.destroy();
        }

        if (myGen !== generation.current) {
          urls.forEach(URL.revokeObjectURL);
          return;
        }
        setPages((old) => {
          old.forEach(URL.revokeObjectURL);
          return urls;
        });
        onPageCountRef.current?.(urls.length);
        setStatus("idle");
      } catch (err) {
        if (myGen !== generation.current) return;
        console.error("Preview render failed", err);
        setStatus("error");
      }
    }, pages.length === 0 ? 0 : DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
    // `key` captures every input that changes the document.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, width]);

  // Free image memory on unmount.
  useEffect(() => () => setPages((old) => (old.forEach(URL.revokeObjectURL), [])), []);

  const paper = PAPER_SIZES[paperSize];
  const aspect = `${paper.widthPt} / ${paper.heightPt}`;

  return (
    <div ref={containerRef} className="relative w-full">
      {status === "rendering" && pages.length > 0 && (
        <span className="absolute -top-5 right-0 font-mono text-[10px] text-ink-faint">
          Updating…
        </span>
      )}
      {status === "error" && (
        <p className="mb-3 text-[12px] text-red-700">
          The preview couldn&apos;t render in this browser. Export PDF still works.
        </p>
      )}
      <div className="flex flex-col gap-6">
        {pages.length === 0 ? (
          <div
            className="w-full bg-paper shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(58,52,30,0.18)] flex items-center justify-center"
            style={{ aspectRatio: aspect }}
          >
            <span className="font-mono text-[11px] text-ink-faint">
              {status === "error" ? "Preview unavailable" : "Rendering preview…"}
            </span>
          </div>
        ) : (
          pages.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt={`CV page ${i + 1} of ${pages.length}`}
              className="w-full h-auto bg-paper shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(58,52,30,0.18)]"
              style={{ aspectRatio: aspect }}
              draggable={false}
            />
          ))
        )}
      </div>
    </div>
  );
}
